import json
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import patch

from designer import DesignerStore, kbh_water, recipe_origin


class BatchPlans(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.store = DesignerStore(self.root / "designer")
        self.raw = dict(Rezeptquelle="MMuM", Maischform="infusion", Name="Hell",
                        Datum="11.10.2014", Autor="Ricardo", Einmaischtemperatur=60,
                        Rasten=[dict(Temperatur=63, Zeit=30)], Malze=[])

    def test_rename_preserves_link_and_rolls_back_on_error(self):
        import app
        folder = self.root / "Rezepte"
        (folder / "A").mkdir(parents=True)
        (folder / "A/Alt.json").write_text(json.dumps(self.raw), encoding="utf-8")

        def load(path):
            return self.store.inventory("inventory-load", {"path": "/Rezepte/" + path},
                                        folder, inventory_root=self.root)["inventory_ref"]["id"]

        with patch.object(app, "DATA_ROOT", self.root), patch.object(app, "inventory_local_dir", return_value=folder):
            uid = load("A/Alt.json")
            self.store.handle("brew-save", dict(value={"batch": {"name": "Test", "planId": uid}}, revision=0))
            app.rename_local_inventory("mashplans", "A/Alt.json", "Neu.json")
            app.rename_local_inventory("mashplans", "A", "B")
            plan = self.store.inventory("brew-open", {"revision": 1}, folder, inventory_root=self.root)
            self.assertEqual(plan["inventory_ref"]["id"], uid)
            with patch.object(app, "save_inventory_info", side_effect=OSError("test")), self.assertRaises(OSError):
                app.rename_local_inventory("mashplans", "B/Neu.json", "Undo.json")
            self.assertEqual(load("B/Neu.json"), uid)

    def test_brewfather_hot_volumes(self):
        from designer import brewfather_values
        self.assertEqual(brewfather_values({"readings": dict(preL=50, preC=50, postL=45, postC=75)}),
                         dict(measuredBoilSize=51.553, measuredKettleSize=45.775))
        self.assertEqual(brewfather_values({"readings": dict(postL=48)}), dict(measuredKettleSize=50))

    def test_readings_and_brewfather_confirmation(self):
        batch = dict(ref=dict(kind="batches", id="b1"), recipe=dict(_id="b1"), pitch=99, og=9)
        row = dict(acid="lactic", percent=80, at=1, initial=5.6, target=5.4, grain=5)
        value = dict(batch=batch, readings=dict(preP=12, preL=50, firstP=16,
                     pitchP=11, pitchL=44, minutes=60),
                     acid=dict(readings=[dict(row, phase="mash"), dict(row, phase="mash", initial=5.42),
                                         dict(row, phase="boil", initial=5.2)]))
        self.store.handle("brew-save", dict(value=value, revision=0))
        req = dict(id="b1", revision=1)
        remote = dict(_id="b1", measuredBoilSize=52.083, measuredPreBoilGravity=1.04)
        with patch("designer.load_config", return_value={"recipe_sources": {}}), patch("designer.brewfather") as api:
            api.return_value = remote
            for bad in [dict(req, id="b2"), dict(req, revision=0)]:
                with self.assertRaises(ValueError):
                    self.store.handle("brew-compare", bad)
            api.assert_not_called()
            changes = self.store.handle("brew-compare", req)["changes"]
            self.assertEqual(changes, {"measuredMashPh": [None, 5.42],
                                       "measuredPreBoilGravity": [1.04, 1.04838]})
            req["confirm"] = changes
            for other in [dict(remote, _id="b2"), dict(remote, measuredMashPh=5.3)]:
                api.return_value = other
                with self.assertRaises(ValueError):
                    self.store.handle("brew-transfer", req)
            self.assertFalse(any(c.kwargs for c in api.call_args_list))
            updated = {key: pair[1] for key, pair in changes.items()}
            api.side_effect = [remote, True, remote, remote, True, dict(remote, **updated), dict(remote, **updated)]
            with self.assertRaisesRegex(ValueError, "verification"):
                self.store.handle("brew-transfer", req)
            self.assertEqual(self.store.handle("brew-transfer", req), {"updated": 2})
            self.assertEqual(api.call_args_list[-2].kwargs, {"patch": updated})
            self.assertEqual(self.store.handle("brew-compare", req), {"changes": {}})
            batch["ref"]["kind"] = "recipes"
            self.store.handle("brew-save", dict(value=value, revision=1))
            with self.assertRaises(ValueError):
                self.store.handle("brew-compare", dict(req, revision=2))

    def test_invalid_readings(self):
        for bad in [[], {"postP": 41}, {"preL": -1}, {"postC": 101}, {"firstP": True}, {"pitchL": -1}, {"status": "Completed"}]:
            with self.assertRaises(ValueError):
                self.store.handle("brew-save", dict(value=dict(readings=bad), revision=0))

    def test_patch_transport(self):
        from designer import brewfather
        cfg = {"brewfather_user": "test", "brewfather_key": "test"}
        with patch("designer.request.build_opener") as opener:
            for key in ("measuredOg", "measuredBatchSize", "measuredFirstWortGravity"):
                with self.assertRaises(ValueError):
                    brewfather(cfg, "batches", "id", patch={key: 1.05})
            opener.assert_not_called()
            send = opener.return_value.open
            response = send.return_value.__enter__.return_value
            response.read.return_value = b"Updated"
            brewfather(cfg, "batches", "id", patch={"measuredPostBoilGravity": 1.05})
            req = send.call_args.args[0]
            self.assertEqual(req.get_method(), "PATCH")
            self.assertEqual(req.full_url, "https://api.brewfather.app/v2/batches/id")
            self.assertEqual(json.loads(req.data), {"measuredPostBoilGravity": 1.05})
            response.read.return_value = b"Nothing to update"
            with self.assertRaises(ValueError):
                brewfather(cfg, "batches", "id", patch={"measuredPostBoilGravity": 1.05})

    def call(self, action, **data):
        return self.store.inventory(action, data, self.root / "Rezepte", inventory_root=self.root)

    def test_manual_link_survives_publish_and_can_be_removed(self):
        other = dict(self.raw, Autor="Other")
        draft = self.store.handle("import", dict(recipe=other))
        draft = self.store.handle("save", dict(draft=draft))
        link = dict(origin=recipe_origin(self.raw)["id"], id=draft["id"])
        self.assertFalse(self.call("brew-plans", recipe=self.raw)["plans"])
        self.store.handle("brew-save", dict(value=dict(planLinks=[link]), revision=0))
        self.assertEqual(self.call("brew-plans", recipe=self.raw)["plans"][0]["id"], draft["id"])
        inv = self.call("inventory-publish", draft=draft)
        row = self.call("brew-plans", recipe=self.raw)["plans"][0]
        self.assertEqual(row["id"], inv["inventory_ref"]["id"])
        self.assertEqual(row["linkIds"], [draft["id"]])
        with self.assertRaises(ValueError):
            self.store.handle("brew-save", dict(value=dict(planLinks=[dict(link, id="../x")]), revision=1))
        self.store.handle("brew-save", dict(value=dict(planLinks=[]), revision=1))
        self.assertFalse(self.call("brew-plans", recipe=self.raw)["plans"])
        self.assertEqual(self.call("inventory-load", path=row["path"])["source"]["original"], other)

    def test_identity_and_revision(self):
        origin = recipe_origin(self.raw)
        changed = recipe_origin(dict(self.raw, Einmaischtemperatur=61))
        self.assertEqual(origin["id"], changed["id"])
        self.assertNotEqual(origin["revision"], changed["revision"])
        self.assertNotEqual(origin["id"], recipe_origin(dict(self.raw, Autor="Other"))["id"])
        self.assertEqual(recipe_origin(dict(reversed(list(self.raw.items())))), origin)
        self.assertNotEqual(recipe_origin(dict(_id="a"))["id"], recipe_origin(dict(_id="a", recipe={}))["id"])
        kbh = dict(Sud=dict(ID=1))
        self.assertNotEqual(recipe_origin(kbh, "A")["id"], recipe_origin(kbh, "B")["id"])

    def test_brewfather_recipe_and_batch_do_not_cross_match(self):
        recipe = dict(_id="abc", name="Hell", mash=dict(steps=[]))
        for kind, raw in (("recipes", recipe), ("batches", dict(_id="abc", recipe=recipe))):
            with patch("designer.brewfather", return_value=raw):
                source = self.store.handle("brew-source", dict(kind=kind, id="abc", withOrigin=True))
                draft = self.store.handle("bf-import", dict(kind=kind, id="abc"))
            self.store.handle("save", dict(draft=draft))
            rows = self.call("brew-plans", recipe=source["raw"], origin=source["origin"])["plans"]
            self.assertEqual([x["id"] for x in rows], [draft["id"]])

    def test_legacy_kbh_and_database_boundary(self):
        raw = dict(Sud=dict(ID=1, Sudname="Hell"), Maischplan=[], Hopfengaben=[])
        draft = self.store.handle("import", dict(recipe=raw))
        self.store.handle("save", dict(draft=draft))
        full = dict(raw, Malzschuettung=[], Hefegaben=[])
        origin = recipe_origin(full, "A")
        rows = self.call("brew-plans", recipe=full, origin=origin)["plans"]
        self.assertEqual([x["id"] for x in rows], [draft["id"]])
        draft["source"].update(original=full, origin=recipe_origin(full, "B"))
        self.store.handle("save", dict(draft=draft))
        self.assertEqual(self.call("brew-plans", recipe=full, origin=origin)["plans"], [])

    def test_draft_versions_publish_and_missing(self):
        first = self.store.handle("import", dict(recipe=self.raw))
        first["name"] = "Eigener Plan"
        first = self.store.handle("save", dict(draft=first))
        second = self.store.handle("save", dict(draft=first, new_version=True))
        self.store.handle("save", dict(draft=first))
        rows = self.call("brew-plans", recipe=dict(self.raw, Einmaischtemperatur=61), planId=first["id"])["plans"]
        self.assertEqual([r["id"] for r in rows], [second["id"], first["id"]])
        self.assertTrue(rows[1]["pinned"] and rows[1]["changed"])
        self.assertEqual(self.call("brew-plans", recipe=dict(self.raw, Autor="Other"))["plans"], [])
        batch = dict(planId=second["id"], recipe=self.raw)
        self.store.handle("brew-save", dict(value=dict(batch=batch), revision=0))
        self.assertEqual(self.call("brew-open", revision=1)["id"], second["id"])
        self.call("inventory-publish", draft=second)
        self.assertEqual(self.call("brew-open", revision=1)["name"], "Eigener Plan")
        self.call("inventory-delete", path="/Rezepte/Eigener Plan.json")
        with self.assertRaises(ValueError):
            self.call("brew-open", revision=1)

    def test_convert_offline_then_reopen_edited_plan(self):
        batch = dict(planId="a"*32, convert=True, recipe=self.raw)
        self.store.handle("brew-save", dict(value=dict(batch=batch), revision=0))
        with self.assertRaises(ValueError):
            self.call("brew-open", revision=0)
        plan = self.call("brew-open", revision=1)
        self.assertEqual(plan["id"], batch["planId"])
        plan["steps"][0]["Rast"] = "Bearbeitet"
        self.store.handle("save", dict(draft=plan))
        self.assertEqual(self.call("brew-open", revision=1)["steps"][0]["Rast"], "Bearbeitet")


class WaterProfiles(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.store = DesignerStore(self.root)
        self.profile = dict(name="Brunnen", ca=50, mg=7, na=12, cl=30, so4=40, hco3=145)

    def test_existing_archive_survives_deselect(self):
        import apsw
        self.store.handle("brew-save", dict(value={"batch": {"name": "active"}}, revision=0))
        db = apsw.Connection(str(self.store.root / "brewday.sqlite"))
        try:
            db.execute("INSERT INTO paused_batches VALUES (0,?,?)", ("old", '{"batch":{"name":"old"}}'))
        finally:
            db.close()
        result = self.store.handle("brew-save", dict(revision=1, switchBatch="deselect"))
        self.assertEqual(result["paused"], [{"id": 0, "name": "old"}])
        self.assertEqual(result["value"], {})

    def test_deselect_and_water_links(self):
        save = lambda **kw: self.store.handle("brew-save", kw)
        common = dict(waterLinks=[dict(style="Unbekannt", key="custom:Test")],
                      planLinks=[dict(origin="example", id="a"*32)])
        data = dict(common, batch=dict(name="Sud", recipe={"name": "Test"}), acid=dict(readings=[]),
                    readings={}, stock=dict(count=1))
        save(revision=0, value=data)
        empty = save(revision=1, switchBatch="deselect")
        self.assertEqual(empty["value"], common)
        self.assertNotIn("paused", empty)
        for revision, switch in [(1, 1), (2, 99), (2, "deselect")]:
            with self.assertRaises(ValueError):
                save(revision=revision, switchBatch=switch)
        self.assertEqual(self.store.handle("brew-get", {}), empty)
        self.assertEqual(save(revision=2, value=data)["value"], data)
        for links in [common["waterLinks"] * 2, [{"key": "x"}], {}]:
            with self.assertRaises(ValueError):
                save(revision=3, value=dict(data, waterLinks=links))
        self.assertEqual(self.store.handle("brew-get", {})["value"], data)

    def test_brew_workspace_roundtrip_and_revision(self):
        initial = self.store.handle("brew-get", {})
        self.assertEqual(initial, dict(revision=0, value={}))
        data = dict(batch=dict(name="Kölsch", grain=3), stock=dict(count=2), targets=[], yeasts=[])
        saved = self.store.handle("brew-save", dict(value=data, revision=0))
        self.assertEqual(saved, dict(value=data, revision=1))
        for bad in (dict(value={}, revision=0), dict(value=dict(stock=[]), revision=1),
                    dict(value=dict(batch=dict(og=float("nan"))), revision=1)):
            with self.assertRaises(ValueError):
                self.store.handle("brew-save", bad)
        self.assertEqual(DesignerStore(self.root).handle("brew-get", {}), saved)

    def test_water_defaults_reopen_and_validation(self):
        prefs = dict(acidify=True, spargeAcid="phosphoric", spargePct=75, chloride=False,
                     timing="mash", gypsum=True, kettle_gypsum=True, second="two", share=20)
        data = dict(waterDefaults=prefs, batch=dict(name="Helles"))
        self.store.handle("brew-save", dict(value=data, revision=0))
        for bad in ([], dict(inlet=6), dict(dose=3), dict(chloride="false"), dict(timing="x"),
                    dict(spargeAcid="hydrochloric", spargePct=75), dict(share=101)):
            with self.assertRaises(ValueError):
                self.store.handle("brew-save", dict(value=dict(waterDefaults=bad), revision=1))
        self.assertEqual(DesignerStore(self.root).handle("brew-get", {})["value"], data)

    def test_acid_log_reopen_replace_and_conflict(self):
        value = dict(batch=dict(name="Helles"))
        self.store.handle("brew-save", dict(value=value, revision=0))
        addition = dict(acid="lactic", percent=80, dose=4)
        reading = dict(addition, phase="mash", grain=5, initial=5.7, target=5.4, at=1)
        value["acid"] = dict(plan=dict(additions=[addition]), litres=45, readings=[reading])
        saved = self.store.handle("brew-save", dict(value=value, revision=1))
        other = DesignerStore(self.root)
        self.assertEqual(other.handle("brew-get", {}), saved)
        for invalid in ([], dict(litres=-1), dict(readings=[{}]), dict(plan=dict(additions=[None]))):
            with self.assertRaises(ValueError):
                other.handle("brew-save", dict(revision=2, value=dict(value, acid=invalid)))
        self.assertEqual(other.handle("brew-get", {}), saved)
        value["acid"]["plan"] = dict(additions=[dict(addition, dose=2)])
        updated = other.handle("brew-save", dict(value=value, revision=2))
        with self.assertRaises(ValueError):
            self.store.handle("brew-save", saved)
        self.assertEqual(self.store.handle("brew-get", {}), updated)
        self.assertEqual(updated["value"]["acid"]["readings"], [reading])
        self.assertEqual(len(updated["value"]["acid"]["plan"]["additions"]), 1)

    def test_brew_source_has_ingredients_only_on_request(self):
        path = self.root / "source.sqlite"
        db = sqlite3.connect(path)
        try:
            db.executescript("""
                CREATE TABLE Sud(ID INTEGER, Sudname TEXT);
                INSERT INTO Sud VALUES(1,'Test');
                CREATE TABLE Global(ID INTEGER);
                INSERT INTO Global VALUES(1);
            """)
            for name in ("Maischplan", "Hopfengaben", "WeitereZutatenGaben", "Malzschuettung"):
                db.execute(f'CREATE TABLE {name}(ID INTEGER, SudID INTEGER, Name TEXT)')
                db.executemany(f'INSERT INTO {name} VALUES(?,?,?)', [(1,1,"A"),(2,2,"B")])
            db.commit()
        finally:
            db.close()
        before = path.read_bytes()
        with patch("designer.load_config", return_value={"recipe_sources": {"kbh_path": str(path)}}):
            result = self.store.handle("brew-source", dict(kind="KBH2", id=1))
        self.assertEqual([x["Name"] for x in result["Malzschuettung"]], ["A"])
        self.assertNotIn("Hefegaben", result)
        self.assertEqual(path.read_bytes(), before)

    def test_manual_profile_persistence_and_invalid_replacement(self):
        self.assertEqual(self.store.handle("water-list", {}), [])
        self.store.handle("water-save", {"profile": self.profile})
        for bad in (-1, float("nan"), None, True, 5001):
            with self.assertRaises(ValueError):
                self.store.handle("water-save", {"profile": dict(self.profile, mg=bad)})
        saved, = DesignerStore(self.root).handle("water-list", {})
        self.assertEqual({k: saved[k] for k in self.profile}, self.profile)
        self.assertTrue(saved["preferred"])
        self.assertEqual(self.store.handle("water-delete", saved), [])

    def test_migration_default_and_stale_changes(self):
        old = self.root / "water.json"
        old.write_text(json.dumps({"Brunnen": self.profile}))
        first, = self.store.handle("water-list", {})
        self.assertTrue((self.root / "water.sqlite").exists())
        other = dict(self.profile, name="Test")
        second = self.store.handle("water-save", {"profile": other})[1]
        rows = self.store.handle("water-default", second)
        self.assertEqual([p["preferred"] for p in rows], [1, 0])
        self.store.handle("water-save", {"profile": dict(second, mg=30)})
        with self.assertRaises(ValueError):
            self.store.handle("water-save", {"profile": second})
        self.store.handle("water-delete", first)
        self.assertEqual(len(self.store.handle("water-list", {})), 1)
        self.assertTrue(old.exists())

    @patch("designer.brewfather")
    def test_source_only_and_explicit_refresh(self, fetch):
        raw = dict(name="Test", _id="w", calcium=50, magnesium=7, sodium=12,
                   chloride=30, sulfate=40, bicarbonate=145)
        recipe = {"_id": "r", "water": {"source": raw, "total": {"calcium": 100}}}
        fetch.return_value = [recipe] * 50
        query = {"kind": "recipes", "source": "Brewfather"}
        page = self.store.handle("water-import", query)
        self.assertEqual(page["next"], "r")
        p = page["profiles"][0]
        self.assertEqual(p["ca"], 50)
        self.assertEqual(self.store.handle("water-list", {}), [])
        saved, = self.store.handle("water-save", {"profile": p})
        fetch.return_value = recipe
        raw["calcium"] = 20
        refresh = dict(query, ref=p["ref"])
        self.assertEqual(self.store.handle("water-import", refresh)["profiles"][0]["ca"], 20)
        raw["_id"] = "changed"
        self.assertEqual(self.store.handle("water-import", refresh)["profiles"], [])
        del raw["calcium"]
        fetch.return_value = [{"_id": "b", "recipe": recipe}]
        self.assertTrue(self.store.handle("water-import", dict(query, kind="batches"))["profiles"][0]["incomplete"])
        fetch.side_effect = ValueError("429")
        with self.assertRaises(ValueError):
            self.store.handle("water-import", refresh)
        self.assertEqual(self.store.handle("water-list", {}), [saved])

    def test_kbh_water_legacy_and_current(self):
        path = self.root / "Test #1.sqlite"
        self.assertEqual(kbh_water(""), [])
        self.store.config_path.write_text(json.dumps({"recipe_sources": {"kbh_path": str(path)}}))
        db = sqlite3.connect(path)
        try:
            db.execute("CREATE TABLE Wasser (ID INTEGER PRIMARY KEY, Name TEXT, "
                       "Hydrogencarbonat REAL, Calcium REAL, Magnesium REAL, "
                       "Sulfat REAL, Chlorid REAL, Natrium REAL)")
            db.execute("INSERT INTO Wasser VALUES (1, 'Brunnen', 145, 50, 7, 40, 30, 12)")
            db.commit()
            self.assertEqual(kbh_water(path), [dict(self.profile, adjustment=0)])
            db.execute("ALTER TABLE Wasser ADD COLUMN RestalkalitaetAdd REAL DEFAULT 1.5")
            db.commit()
        finally:
            db.close()
        before = path.read_bytes()
        self.assertEqual(self.store.handle("kbh-water", {}), [dict(self.profile, adjustment=1.5)])
        query = {"source": "KBH2"}
        p, = self.store.handle("water-import", query)["profiles"]
        self.assertEqual(p["adjustment"], 1.5)
        self.assertEqual(self.store.handle("water-import", dict(query, ref=p["ref"]))["profiles"], [p])
        self.assertEqual(path.read_bytes(), before)
        self.assertEqual(self.store.handle("water-list", {}), [])

