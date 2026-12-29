// Navigation and saved connections. Existing device/Telegraf handlers remain in app.js.
let workspaceView = "connection";
let workspaceReady = false;
let profileEditorMode = "update";
let profileEditorId = "";
let profileChangePending = false;
const workspaceGroups = {
  start: [["start", "Assistenten", "Assistants", "start"]],
  device: [["connection", "Gerät & Verbindung", "Device & connection", "firmware"]],
  firmware: [["install", "Installation & Update", "Install & update", "firmware"],
    ["maintenance", "Wartung", "Maintenance", "firmware"], ["migration", "Migration", "Migration", "migration"]],
  tools: [["tools","Braurechner","Brewing calculators","tools"]],
  data: [["designer", "Maischeplaner", "Mash planner", "designer"], ["management", "Explorer", "Explorer", "management"], ["backup", "Sichern & Wiederherstellen", "Backup & restore", "backup"]],
  brewday: [["batch", "Mein Sud", "My batch", "brewday"], ["yeast", "Hefebedarf", "Yeast calculator", "brewday"],
    ["ph", "Sud Kontrolle", "Batch monitoring", "brewday"],
    ["water", "Brauwasser Aufbereitung", "Water treatment", "brewday"], ["earl", "Earls Kochmaischverfahren", "Earl’s decoction", "brewday"],
    ...(typeof BrewDay === "undefined" ? [] : BrewDay.entries)],
  service: [["logging", "Serial Monitor", "Serial monitor", "logging"], ["telegraf", "Telegraf", "Telegraf", "telegraf"], ["testrunner", "Test Runner", "Test runner", "testrunner"]]
};
function workspaceText(de, en) { return currentLang === "de" ? de : en; }
function workspaceProfiles() {
  return appConfig.profiles_enabled && appConfig.device_profiles?.length ? appConfig.device_profiles : [{id:"primary", url:appConfig.device_url, port:appConfig.serial_port,
    name:appConfig.serial_port ? "" : workspaceText("Standardverbindung", "Default connection")}];
}
function deviceProfileName(index, count, profile = {}) { return profile.name?.trim() || (count === 1 ? "Brautomat" : index === 0 ? "Master" : `worker${index}`); }
function refreshWorkspaceProfiles() {
  if (typeof syncExplorerContext === "function") syncExplorerContext();
  if (!workspaceReady) return;
  document.getElementById("settingsInventoryPath").value = appConfig.inventory_root || "";
  const profiles = workspaceProfiles();
  const enabled = !!appConfig.profiles_enabled;
  const active = enabled ? (appConfig.active_device_id || profiles[0].id) : profiles[0].id;
  const select = document.getElementById("activeDeviceSelect");
  const headerSelect = document.getElementById("headerProfileSelect");
  const temporary = typeof temporarySerialConnection !== "undefined" && temporarySerialConnection;
  select.replaceChildren();
  if (temporary) {
    const unknown = new Option("-", "");
    unknown.disabled = true;
    select.add(unknown);
  }
  profiles.forEach((p, index) => select.add(new Option(deviceProfileName(index, profiles.length, p), p.id)));
  select.value = temporary ? "" : active;
  select.disabled = !enabled;
  headerSelect.replaceChildren(...profiles.map((p, index) => new Option(deviceProfileName(index, profiles.length, p), p.id)));
  headerSelect.value = active;
  document.getElementById("enableProfiles").checked = enabled;
  document.getElementById("settingsProfileControls").hidden = !enabled;
  const chosen = profiles.find(p => p.id === active) || profiles[0];
  const actualPort = document.getElementById("portSelect").value;
  document.getElementById("activeDeviceAddress").textContent = [actualPort,
    document.getElementById("deviceUrl").value
  ].filter(Boolean).join(" · ");
  document.getElementById("settingsActiveDevice").textContent = [temporary ? "-" : deviceProfileName(profiles.indexOf(chosen), profiles.length, chosen), document.getElementById("activeDeviceAddress").textContent].filter(Boolean).join(" · ");
  document.getElementById("addDeviceProfile").disabled = profiles.length >= 20;
  const editorSelect=document.getElementById("settingsProfileSelect");
  const editing=editorSelect.value;
  editorSelect.replaceChildren();
  const savedProfiles=enabled && (appConfig.device_profiles?.length || appConfig.serial_port) ? profiles : [];
  savedProfiles.forEach((p,index)=>editorSelect.add(new Option(deviceProfileName(index,savedProfiles.length,p)+" · "+p.port+" · "+p.url,p.id)));
  if(!savedProfiles.length)editorSelect.add(new Option(workspaceText("Keine gespeicherten Profile", "No saved profiles"), ""));
  editorSelect.value=savedProfiles.length ? (savedProfiles.some(p=>p.id===editing)?editing:active) : "";
  document.getElementById("editDeviceProfile").disabled = !editorSelect.value;
  // Saved profiles are optional; USB selection remains available for test devices.
  for (const id of ["portSelect", "serialPortSelect"]) document.getElementById(id).disabled = false;
  document.getElementById("deviceUrl").readOnly = !!activeConnectionProfile();
  renderWorkspaceConnections();
}
function translateWorkspace() {
  if (typeof translateDesigner === "function") translateDesigner();
  if (!workspaceReady) return;
  const labels = {
    activeDeviceLabel:["Aktives Gerät", "Active device"], editDeviceProfile:["Profil bearbeiten", "Edit profile"],
    addDeviceProfile:["Gerät hinzufügen", "Add device"], workspaceConnectionTitle:["Gerät & Verbindung", "Device & connection"],
    workspaceSettingsTitle:["Einstellungen", "Settings"], workspaceMaintenanceTitle:["Wartung", "Maintenance"],
    workspaceDevicesTitle:["Geräte", "Devices"],
    settingsInventoryLabel:["Lokales Inventar", "Local inventory"],
    enableProfilesLabel:["Geräteprofile aktivieren", "Enable device profiles"],
    editShortcuts:["Schnellzugriff bearbeiten","Edit quick access"], profilePortLabel:["COM-Port", "Serial port"],
    profileNameLabel:["Profilname (optional)", "Profile name (optional)"],
    profileUrlLabel:["Geräte-URL", "Device URL"], profileSave:["Speichern", "Save"], profileCancel:["Abbrechen", "Cancel"],
    profileRemove:["Gerät entfernen", "Remove device"], profileHelp:["COM-Port und URL sind Pflicht. Die URL muss noch nicht erreichbar sein.", "Serial port and URL are required. The URL does not have to be reachable yet."]
  };
  for (const [id, pair] of Object.entries(labels)) document.getElementById(id).textContent = workspaceText(...pair);
  const inventoryPick = document.getElementById("settingsInventoryPick");
  inventoryPick.title = workspaceText("Inventarverzeichnis auswählen", "Choose inventory directory");
  inventoryPick.setAttribute("aria-label", inventoryPick.title);
  const settings=document.getElementById("workspaceSettingsButton");
  const title=workspaceText("Einstellungen","Settings");
  settings.title=title;settings.setAttribute("aria-label",title);
  settings.querySelector("span").textContent=title;
  document.getElementById("sectionNavigation").setAttribute("aria-label",workspaceText("Unterbereiche","Sections"));
  document.getElementById("headerProfileSelect").setAttribute("aria-label", workspaceText("Geräteprofil", "Device profile"));
  setRailState();
  renderWorkspaceNavigation();
  if (typeof translateStart === "function") translateStart();
}
const workspaceIcons={
 gear:'M10 2h4l.6 2.6 2 .9 2.3-1.3 2 3.5-2 1.8v4.8l2 1.8-2 3.5-2.3-1.3-2 .9L14 22h-4l-.6-2.8-2-.9-2.3 1.3-2-3.5 2-1.8V9.5l-2-1.8 2-3.5 2.3 1.3 2-.9zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 panel:'M3 4h18v16H3zM9 4v16',next:'M9 6l6 6-6 6',
 start:'M4 20l13-13 3 3L7 23zM13 11l3 3M5 2v6M2 5h6M19 16v6M16 19h6',
 device:'M3 4h18v13H3zM12 17v4M7 21h10M6 13h3l2-5 3 6 2-3h2',
 firmware:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3M16 2v3M8 19v3M16 19v3M2 8h3M2 16h3M19 8h3M19 16h3',
 plan:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 water:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12zM9 14q0 3 3 3',
 edit:'M3 7h3m5 0h10M3 17h10m5 0h3M6 4h5v6H6zM13 14h5v6h-5z',
 backup:'M3 5h18v4H3zM5 9v12h14V9M10 13h4',
 update:'M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3',
 move:'M3 7h18l-4-4m4 14H3l4 4',
 pin:'M6 3h12v18l-6-4-6 4z',
 folder:'M2 5h8l2 3h10v12H2z',
 kettle:'M4 10h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM2 12h2m16 0h2M8 7c2-2-2-3 0-5m4 5c2-2-2-3 0-5m4 5c2-2-2-3 0-5',
 batch:'M6 4H4v17h16V4h-2M9 2h6v5H9zM8 12h8M8 16h6',

 service:'M3 5h18v14H3zM6 10h3l2-3 3 9 2-5h2',
 ph:'M8 3h8M10 3v7L4 20q0 1 1 1h14q1 0 1-1L14 10V3M8 15h8',
 cooling:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1',
 tools:'M5 2h14v20H5zM8 6h8v3H8zM9 13h.1M12 13h.1M15 13h.1M9 17h.1M12 17h.1M15 17h.1',
};
function setRailState(){
  const rail=document.getElementById("workspaceRail"),toggle=document.getElementById("railToggle");
  const overlay=window.matchMedia("(max-width: 930px)").matches;
  const open=overlay?rail.classList.contains("revealed"):!document.body.classList.contains("rail-closed");
  rail.classList.toggle("compact",!open);
  toggle.setAttribute("aria-expanded",String(open));
  toggle.title=open?workspaceText("Navigation einklappen","Collapse navigation"):workspaceText("Navigation öffnen","Open navigation");
  toggle.setAttribute("aria-label",toggle.title);
}
function initializeRail(settingsCard,settingsButton){
  const rail=document.getElementById("workspaceRail");
  const toggle=document.getElementById("railToggle");
  navIcon(toggle,"panel");
  try{document.body.classList.toggle("rail-closed",localStorage.getItem("workspace.collapsed")==="true");}catch{}
  const narrow=window.matchMedia("(max-width: 930px)");
  toggle.addEventListener("click",()=>{
    if(narrow.matches)rail.classList.toggle("revealed");
    else{
      const closed=document.body.classList.toggle("rail-closed");
      if(!isExtra(workspaceView))try{localStorage.setItem("workspace.collapsed",String(closed));}catch{}
    }
    setRailState();
  });
  const hide=()=>{rail.classList.remove("revealed");setRailState();};
  narrow.addEventListener("change",hide);
  document.addEventListener("pointerdown",e=>{if(rail.classList.contains("revealed")&&!rail.contains(e.target))hide();});
  rail.addEventListener("keydown",e=>{if(e.key==="Escape"){hide();toggle.focus();}});
  rail.addEventListener("click",e=>{if(e.target.closest("[data-view],#workspaceSettingsButton"))hide();});
  rail.appendChild(settingsButton);
  const update=document.getElementById("checkServiceToolUpdate");
  update.classList.remove("icon-button");
  document.getElementById("openGuide").classList.remove("icon-button");
  const actions=document.createElement("div");
  actions.className="actions";
  const edit=document.createElement("button");
  edit.type="button";edit.id="editShortcuts";edit.className="ghost";
  edit.addEventListener("click",()=>showShortcuts(true));
  actions.append(edit,update);
  settingsCard.querySelector(".header-side").after(actions);
  for(const [id,key] of Object.entries({setup:"device",update:"update",migration:"move",backup:"backup"})){
    navIcon(document.querySelector('[data-assistant="'+id+'"]'),key);
  }
  new MutationObserver(()=>renderSidebar()).observe(document.getElementById("tabTestRunner"),{attributes:true,attributeFilter:["class"]});
}
const brewSections = [
  ["Wasser & Maische","Water & mash",["batch","ph","water","brew-liquor","brew-blend","brew-strike","brew-infusion","earl"]],
  ["Würze & Kochen","Wort & boil",["brew-hops","brew-evaporation","brew-gravity","brew-efficiency"]],
  ["Messen & Umrechnen","Measurements",["brew-extract","brew-hydrometer","brew-refractometer","brew-temperature","brew-volume"]],
  ["Gärung & Abfüllung","Fermentation & packaging",["yeast","brew-alcohol","brew-priming","brew-pressure","brew-carbon"]]
];
function brewHeading(text) {
  const heading = document.createElement("strong");
  heading.textContent = text;
  return heading;
}
function navIcon(target,key){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("class","nav-icon");
  const path=document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",workspaceIcons[key]);
  svg.appendChild(path);
  target.prepend(svg);
}
const navRows=new Map(Object.values(workspaceGroups).flat().map(row=>[row[0],row]));
const coreBrew=["batch","designer","water","ph","tools"];
const viewIcons={
  start:"start",connection:"device",install:"firmware",maintenance:"gear",migration:"move",
  backup:"backup",management:"folder",logging:"service",telegraf:"service",testrunner:"service",
  batch:"batch",designer:"plan",water:"water",ph:"ph",tools:"tools",
  earl:"kettle"
};
const firmwareViews=["install","maintenance","migration"];
const serviceViews=["logging","telegraf","testrunner"];
const isExtra=id=>workspaceGroups.brewday.some(row=>row[0]===id)&&!coreBrew.includes(id);
function availableView(id){
  return navRows.has(id)&&(id!=="testrunner"||!document.getElementById("tabTestRunner").classList.contains("hidden-panel"));
}
function viewTitle(id){
  return workspaceText(...navRows.get(id).slice(1,3));
}
let lastCalculator;
try{lastCalculator=localStorage.getItem("brewday.lastCalculator");}catch{}
let previousRailClosed;
function calculatorGroups(){
  return brewSections.map(([de,en,ids])=>[workspaceText(de,en),ids.filter(isExtra)]);
}
function favoriteGroups(){
  return [
    [workspaceText("Assistenten","Assistants"),["start"]],
    ["Brautomat",["connection","management","backup"]],
    ["Firmware",firmwareViews],["Service",serviceViews],
    [workspaceText("Brautag","Brew day"),coreBrew],...calculatorGroups()
  ];
}
let favorites=[];
try{
  const ids=JSON.parse(localStorage.getItem("workspace.favorites")??localStorage.getItem("brewday.favorites"));
  if(Array.isArray(ids))favorites=[...new Set(ids.map(id=>id==="brew-cooling"?"ph":id).filter(id=>navRows.has(id)))];
}catch{}
function navButton(title,action,icon){
  const button=document.createElement("button");
  button.type="button";
  button.title=title;
  button.setAttribute("aria-label",title);
  const label=document.createElement("span");
  label.textContent=title;
  button.appendChild(label);
  if(icon)navIcon(button,icon);
  button.addEventListener("click",action);
  return button;
}
function viewButton(id,icon,active=false,title=viewTitle(id)){
  const button=navButton(title,()=>navigateWorkspace(id),icon);
  button.dataset.view=id;
  if(active)button.setAttribute("aria-current","page");
  return button;
}
function showShortcuts(edit){
  const dialog=document.getElementById("quickDialog");
  const heading=document.createElement("h2");
  heading.id="quickTitle";
  heading.textContent=workspaceText("Schnellzugriff","Quick access");
  const list=document.createElement("div"),actions=document.createElement("div");
  list.className="quick-list";actions.className="actions";
  dialog.replaceChildren(heading,list,actions);
  const close=()=>dialog.close();
  if(edit){
    for(const [name,ids] of favoriteGroups()){
      const section=document.createElement("section");
      section.appendChild(brewHeading(name));
      for(const id of ids.filter(availableView)){
        const label=document.createElement("label"),box=document.createElement("input");
        label.className="checkline";
        box.type="checkbox";box.value=id;box.checked=favorites.includes(id);
        label.append(box,viewTitle(id));section.appendChild(label);
      }
      list.appendChild(section);
    }
    const save=navButton(workspaceText("Speichern","Save"),()=>{
      const selected=Array.from(list.querySelectorAll("input:checked"),n=>n.value);
      const next=[...favorites.filter(id=>!availableView(id)),...selected];
      try{localStorage.setItem("workspace.favorites",JSON.stringify(next));}
      catch(e){window.alert(String(e));return;}
      favorites=next;close();renderWorkspaceNavigation();
    });
    save.className="primary";
    actions.appendChild(save);
  }else{
    for(const id of favorites.filter(availableView)){
      list.appendChild(navButton(viewTitle(id),()=>{close();navigateWorkspace(id);}));
    }
    actions.appendChild(navButton(workspaceText("Bearbeiten","Edit"),()=>showShortcuts(true),"edit"));
  }
  actions.appendChild(navButton(workspaceText("Abbrechen","Cancel"),close));
  if(!dialog.open)dialog.showModal();
}
function renderSidebar(){
  const root=document.getElementById("mainNavigation");
  const scroll=root.scrollTop;
  const focused=root.contains?.(document.activeElement)?document.activeElement.dataset.view:null;
  const fromQuick=focused&&document.activeElement.closest(".quick-block");
  const add=(id,parent=root,active=workspaceView===id,title=viewTitle(id))=>{
    parent.appendChild(viewButton(id,viewIcons[id]||"tools",active,title));
  };
  root.replaceChildren();
  const pins=favorites.filter(availableView);
  const quick=workspaceText("Schnellzugriff","Quick access");
  if(pins.length){
    const block=document.createElement("div");
    block.className="quick-block";
    const edit=navButton(quick,()=>showShortcuts(true),"edit");
    edit.className="quick-edit";
    const compact=navButton(quick,()=>showShortcuts(false),"pin");
    compact.className="quick-open";
    block.append(edit,compact);
    for(const id of pins)add(id,block);
    root.appendChild(block);
  }
  add("start");
  root.appendChild(brewHeading("Brautomat"));
  add("connection");
  add("install",root,firmwareViews.includes(workspaceView),"Firmware");
  add("backup");
  add("management");
  add("logging",root,serviceViews.includes(workspaceView),"Service");
  root.appendChild(brewHeading(workspaceText("Brautag","Brew day")));
  for(const id of coreBrew)add(id,root,workspaceView===id||id==="tools"&&isExtra(workspaceView));
  root.scrollTop=scroll;
  if(focused){
    const parent=fromQuick?".quick-block":":scope";
    root.querySelector(parent+' > [data-view="'+focused+'"]')?.focus({preventScroll:true});
  }
  const settings=document.getElementById("workspaceSettingsButton");
  if(workspaceView==="settings")settings.setAttribute("aria-current","page");
  else settings.removeAttribute("aria-current");
  const sub=document.getElementById("sectionNavigation");
  sub.replaceChildren();
  const ids=firmwareViews.includes(workspaceView)?firmwareViews:
    serviceViews.includes(workspaceView)?serviceViews:[];
  for(const id of ids.filter(availableView))sub.appendChild(viewButton(id,null,id===workspaceView));
  renderCalculatorNavigation();
}
function renderCalculatorNavigation(){
  const hub=document.getElementById("calculatorGroups");
  hub.hidden=!isExtra(workspaceView);
  if(hub.hidden){
    if(previousRailClosed!==undefined){
      document.body.classList.toggle("rail-closed",previousRailClosed);
      previousRailClosed=undefined;
      setRailState();
    }
    return;
  }
  if(previousRailClosed===undefined){
    previousRailClosed=document.body.classList.contains("rail-closed");
    document.body.classList.add("rail-closed");
    setRailState();
  }
  if(lastCalculator!==workspaceView){
    lastCalculator=workspaceView;
    try{localStorage.setItem("brewday.lastCalculator",lastCalculator);}catch{}
  }
  hub.setAttribute("aria-label",viewTitle("tools"));
  const focused=hub.contains?.(document.activeElement);
  const scroll=hub.scrollTop;
  hub.replaceChildren();
  let selected;
  for(const [name,keys] of calculatorGroups()){
    const section=document.createElement("section");
    section.appendChild(brewHeading(name));
    for(const id of keys){
      const button=viewButton(id,null,id===workspaceView);
      if(id===workspaceView)selected=button;
      section.appendChild(button);
    }
    hub.appendChild(section);
  }
  if(focused)selected.focus({preventScroll:true});
  // activateTab reveals the brewday panel after navigation has rendered.
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{
    if(!selected.isConnected||hub.hidden)return;
    hub.scrollTop=scroll;
    if(selected.offsetTop<hub.scrollTop||selected.offsetTop+selected.offsetHeight>hub.scrollTop+hub.clientHeight)
      hub.scrollTop=selected.offsetTop-hub.clientHeight/2;
  });
}
function renderWorkspaceNavigation(){
  renderSidebar();
  const selected=Object.keys(workspaceGroups).find(key=>workspaceGroups[key].some(row=>row[0]===workspaceView));
  if(typeof BrewDay!=="undefined")BrewDay.show(workspaceView,currentLang);
  if(document.body.dataset.workspaceView!==workspaceView&&typeof window!=="undefined")window.scrollTo(0,0);
  document.body.dataset.workspaceView=workspaceView;
  document.body.dataset.workspaceGroup=selected||"settings";
  renderWorkspaceConnections();
}
function renderWorkspaceConnections() {
  if (!workspaceReady || typeof lastDeviceStatus === "undefined") return;
  const head = document.getElementById("workspaceConnections");
  const assistant = workspaceView === "start";
  head.hidden = false;
  document.getElementById("headerProfileSelect").hidden = assistant || !appConfig.profiles_enabled;
  const s = typeof startState === "undefined" ? null : startState;
  const state = lastDeviceStatus || {};
  const guided = assistant && s;
  const checking = guided ? !s.device || (s.busy && s.verifyPending) ||
    s.error === "guided_multiple" || s.error === "guided_device_changed" :
    (!state.state || document.getElementById("deviceConnectionState").dataset.state === "checking");
  const network = guided ? !!s.device?.base_url : state.state === "online";
  const usb = guided ? !!(s.device?.port && (s.device.firmware || s.device.mac)) : state.serial_confirmed === true;
  const icons = [
    ["usbConnectionStatus", usb, ["USB verbunden", "USB connected"], ["USB nicht verbunden", "USB disconnected"], ["USB noch nicht geprüft", "USB not checked yet"]],
    ["networkConnectionStatus", network, ["Geräte-API erreichbar", "Device API reachable"], ["Geräte-API nicht erreichbar", "Device API unreachable"], ["Netzwerk noch nicht geprüft", "Network not checked yet"]]
  ];
  for (const [id, connected, online, offline, pending] of icons) {
    const icon = document.getElementById(id);
    icon.dataset.state = checking ? "pending" : connected ? "on" : "off";
    icon.setAttribute("aria-label", workspaceText(...(checking ? pending : connected ? online : offline)));
  }
  const portSelect = document.getElementById("portSelect");
  const { missingProfilePort, detectedUsbPorts } = portSelect.dataset;
  const override = activeProfilePortOverride();
  if (!guided && !checking && !usb && missingProfilePort) {
    const missing = override
      ? workspaceText("Temporärer Port " + missingProfilePort + " nicht verfügbar.", "Temporary port " + missingProfilePort + " unavailable.")
      : workspaceText("Profilport " + missingProfilePort + " nicht verfügbar.", "Profile port " + missingProfilePort + " unavailable.");
    const detected = detectedUsbPorts ? workspaceText(" USB-Adapter erkannt: " + detectedUsbPorts + ".", " USB adapters detected: " + detectedUsbPorts + ".") : "";
    document.getElementById("usbConnectionStatus").setAttribute("aria-label", missing + detected);
  }
  const profile = activeConnectionProfile();
  const port = portSelect.value;
  const mismatch = profile && port && state.serial_port === port && state.serial_mismatch;
  const showTemporary = override?.port && port === override.port;
  const status = document.getElementById("profilePortStatus");
  status.hidden = !mismatch && !showTemporary;
  document.getElementById("profilePortActions").hidden = status.hidden;
  status.textContent = mismatch ? text("flashUsbMismatch") : showTemporary
    ? workspaceText(port + " für diese Sitzung · Profil: " + (profile.port || "—"),
      port + " for this session · Profile: " + (profile.port || "—")) : "";
  status.classList.toggle("warning", Boolean(mismatch));
  const save = document.getElementById("saveProfilePort");
  save.hidden = !showTemporary || !!mismatch || !verifiedSerialUrl();
  save.disabled = checking || profileChangePending;
  save.textContent = workspaceText(port + " im Profil speichern", "Save " + port + " to profile");
  const details = [port, state.base_url, state.firmware].filter(Boolean).join(" · ");
  for (const id of ["connectionTarget", "firmwareTarget"]) document.getElementById(id).textContent = details;
}

async function saveWorkspaceProfilePort() {
  const profile = activeConnectionProfile();
  const override = activeProfilePortOverride(profile);
  const port = document.getElementById("portSelect").value;
  if (!override?.port || override.port !== port || !verifiedSerialUrl() || lastDeviceStatus.serial_mismatch || profileChangePending) return;
  const feedback = document.getElementById("connectionFeedback");
  feedback.textContent = "";
  try {
    await submitDeviceProfile({action:"update", id:profile.id, url:profile.url, port});
  } catch (error) {
    feedback.textContent = error.message;
  }
}
function navigateWorkspace(view) {
  if(view==="designer"&&typeof BrewDay!=="undefined"&&BrewDay.openPlan)return BrewDay.openPlan();
  selectWorkspaceView(view);
}
function selectWorkspaceView(view) {
  if(view==="tools")view=isExtra(lastCalculator)?lastCalculator:calculatorGroups()[0][1][0];
  if(view==="testrunner"&&!availableView(view))view="logging";
  if (view !== workspaceView && typeof startState !== "undefined" && startState?.busy) return;
  if (view !== "management" && typeof explorerCanLeave === "function" && !explorerCanLeave()) return;
  workspaceView = view;
  const row = Object.values(workspaceGroups).flat().find(item => item[0] === view);
  activateTab(row ? row[3] : "settings");
}
function workspaceTabActivated(tab) {
  if (!workspaceReady) return;
  const current = Object.values(workspaceGroups).flat().find(item => item[0] === workspaceView);
  if (!current || current[3] !== tab) workspaceView = tab === "firmware" ? "connection" : tab;
  renderWorkspaceNavigation();
}
async function submitDeviceProfile(payload) {
  const inactiveEdit=["update","remove"].includes(payload.action)&&payload.id!==(appConfig.active_device_id||"primary");
  if(inactiveEdit){
    if(profileChangePending)return;
    profileChangePending=true;
    try{appConfig=await api("/api/device-profiles",{method:"POST",body:payload});refreshWorkspaceProfiles();document.getElementById("deviceProfileDialog").close();}
    finally{profileChangePending=false;}
    return;
  }
  if (typeof pd !== "undefined" && !designerCanLeave()) throw new Error(workspaceText("Gerätewechsel abgebrochen.", "Device change cancelled."));
  if (profileChangePending) return;
  if (typeof explorerCanLeave === "function" && !explorerCanLeave()) throw new Error(workspaceText("Gerätewechsel abgebrochen.", "Device change cancelled."));
  // Wait for current startup detection instead of changing connection fields mid-request.
  if (checkDeviceInFlight || appStartupPendingTasks > 0 || maintenanceBusy || maintenanceStatusPending || !document.getElementById("wifiSpinner").classList.contains("hidden-spinner")) throw new Error(workspaceText("Bitte die laufende Geräteprüfung abwarten.", "Please wait for the current device check."));
  profileChangePending = true;
  try {
    await api("/api/device-profiles", {method:"POST", body:payload});
    window.sessionStorage?.setItem("workspaceAfterProfileChange", workspaceView);
    // Old requests remain tied to old DOM values until this document is discarded.
    if (typeof pd !== "undefined") pd.allowUnload = true;
    window.location.reload();
  } catch (error) { profileChangePending = false; throw error; }
}
async function openDeviceProfile(mode) {
  profileEditorMode = mode;
  document.getElementById("profileError").textContent = "";
  const profiles = workspaceProfiles();
  const current = profiles.find(p => p.id === document.getElementById("settingsProfileSelect").value) || profiles[0];
  profileEditorId=current.id;
  const dialog = document.getElementById("deviceProfileDialog");
  const portSelect = document.getElementById("profilePort"); portSelect.replaceChildren();
  portSelect.add(new Option(workspaceText("Port auswählen", "Select port"), ""));
  document.getElementById("profileName").value = mode === "add" ? "" : (current.name || "");
  document.getElementById("profileName").placeholder = mode === "add" ? workspaceText("z. B. Singledevice", "e.g. Single device") : deviceProfileName(profiles.indexOf(current), profiles.length);
  document.getElementById("profileUrl").value = mode === "add" ? "" : current.url;
  document.getElementById("deviceProfileTitle").textContent = mode === "add" ? workspaceText("Gerät hinzufügen", "Add device") : workspaceText("Geräteprofil bearbeiten", "Edit device profile");
  document.getElementById("profileRemove").hidden = mode === "add";
  dialog.showModal();
  try {
    const data = await api("/api/ports");
    if (!dialog.open) return;
    const ports = new Set((data.ports || []).map(p => p.port));
    profiles.forEach(profile => { if (profile.port) ports.add(profile.port); });
    ports.forEach(port => portSelect.add(new Option(port, port)));
    portSelect.value = mode === "add" ? "" : current.port;
  } catch (error) { document.getElementById("profileError").textContent = error.message; }
}
function initializeWorkspace() {
  if (workspaceReady) return;
  const firmware = document.querySelector('[data-panel="firmware"]');
  const cards = [...firmware.children];
  cards[0].classList.add("workspace-install"); cards[1].classList.add("workspace-webfiles"); cards[2].classList.add("workspace-wifi");
  const connection = document.createElement("section"); connection.className = "card workspace-connection";
  const heading = document.createElement("h2"); heading.id = "workspaceConnectionTitle"; connection.appendChild(heading);
  const headerDevice = document.querySelector(".header-device");
  const deviceDetails = document.createElement("span"); deviceDetails.className = "workspace-device-details";
  const deviceAddress = document.getElementById("activeDeviceAddress");
  deviceAddress.before(deviceDetails);
  deviceDetails.append(deviceAddress, document.getElementById("activeFirmware"));
  document.querySelector(".workspace-device").appendChild(document.getElementById("deviceConnectionState"));
  const headerActions = document.querySelector(".hero-actions");
  for (const id of ["checkServiceToolUpdate", "openGuide"]) headerActions.appendChild(document.getElementById(id));
  connection.appendChild(headerDevice);
  const portSelect = document.getElementById("portSelect");
  const portLabel = portSelect.closest("label");
  const portActions = document.createElement("div"); portActions.className = "input-action";
  portActions.appendChild(portSelect);
  portActions.appendChild(document.getElementById("refreshPorts"));
  portLabel.appendChild(portActions);
  connection.append(portLabel, document.getElementById("flashUsbDeviceStatus"), document.getElementById("profilePortActions"));
  connection.querySelector("#saveProfilePort").addEventListener("click", saveWorkspaceProfilePort);
  const target = document.createElement("p"); target.className = "workspace-target"; target.id = "connectionTarget";
  const connectionFeedback = document.createElement("p"); connectionFeedback.className = "workspace-target warning";
  connectionFeedback.id = "connectionFeedback"; connectionFeedback.setAttribute("role", "status");
  connection.append(target, connectionFeedback);
  const firmwareTarget = document.createElement("p"); firmwareTarget.className = "workspace-target"; firmwareTarget.id = "firmwareTarget";
  const firmwareFeedback = document.createElement("p"); firmwareFeedback.className = "workspace-target warning";
  firmwareFeedback.id = "firmwareFeedback"; firmwareFeedback.setAttribute("role", "status");
  cards[0].querySelector("h2").after(firmwareTarget, firmwareFeedback, cards[0].querySelector(".firmware-release"));
  firmware.prepend(connection);
  const maintenance = document.createElement("section"); maintenance.className = "card workspace-maintenance";
  const mh = document.createElement("h2"); mh.id = "workspaceMaintenanceTitle"; maintenance.appendChild(mh);
  maintenance.appendChild(document.querySelector(".maintenance-actions")); firmware.appendChild(maintenance);
  const settings = document.createElement("section"); settings.className = "tab-panel span-2"; settings.dataset.panel = "settings";
  const settingsCard = document.createElement("section"); settingsCard.className = "card span-2";
  const sh = document.createElement("h2"); sh.id = "workspaceSettingsTitle"; settingsCard.appendChild(sh);
  settingsCard.appendChild(document.querySelector(".header-side"));
  const showStart = document.createElement("label");
  showStart.className = "checkline start-preference";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = "startOpenPreference";
  const label = document.createElement("span");
  label.id = "startOpenPreferenceLabel";
  showStart.append(checkbox, label);
  const startStatus = document.createElement("p");
  startStatus.id = "startPreferenceStatus";
  startStatus.setAttribute("role", "status");
  settingsCard.append(showStart, startStatus);
  const waterSettings = document.createElement("section");
  waterSettings.id = "brewWaterSettings";
  waterSettings.className = "workspace-settings-devices";
  settingsCard.appendChild(waterSettings);
  const devices = document.createElement("section"); devices.className = "workspace-settings-devices";
  const devicesHeading = document.createElement("h3"); devicesHeading.id = "workspaceDevicesTitle";
  const enableLabel = document.createElement("label"); enableLabel.className = "checkline";
  const enableProfiles = document.createElement("input"); enableProfiles.type = "checkbox"; enableProfiles.id = "enableProfiles";
  const enableText = document.createElement("span"); enableText.id = "enableProfilesLabel";
  enableLabel.append(enableProfiles, enableText);
  const profileControls = document.createElement("div"); profileControls.id = "settingsProfileControls";
  const modeStatus = document.createElement("p"); modeStatus.className = "workspace-target warning"; modeStatus.setAttribute("role", "status");
  const selectedDevice = document.createElement("p"); selectedDevice.id = "settingsActiveDevice"; selectedDevice.className = "muted";
  const deviceActions = document.createElement("div"); deviceActions.className = "actions";
  for (const id of ["editDeviceProfile", "addDeviceProfile"]) deviceActions.appendChild(document.getElementById(id));
  const profileSelect=document.createElement("select");profileSelect.id="settingsProfileSelect";profileSelect.setAttribute("aria-label",workspaceText("Profil zum Bearbeiten","Profile to edit"));
  profileControls.append(selectedDevice, profileSelect, deviceActions);
  devices.append(devicesHeading, enableLabel, modeStatus, profileControls); settingsCard.appendChild(devices);
  enableProfiles.addEventListener("change", async () => {
    enableProfiles.disabled = true;
    modeStatus.textContent = "";
    try { await submitDeviceProfile({action:"mode", enabled:enableProfiles.checked}); }
    catch (error) { modeStatus.textContent = error.message; }
    finally { enableProfiles.disabled = false; enableProfiles.checked = !!appConfig.profiles_enabled; }
  });
  const inventory = document.createElement("section"); inventory.className="workspace-settings-devices";
  const inventoryLabel=document.createElement("label");inventoryLabel.id="settingsInventoryLabel";inventoryLabel.htmlFor="settingsInventoryPath";
  const inventoryActions=document.createElement("div");inventoryActions.className="input-action settings-inventory-row";
  const inventoryPath=document.createElement("input");inventoryPath.id="settingsInventoryPath";inventoryPath.readOnly=true;
  const inventoryPick=document.createElement("button");inventoryPick.id="settingsInventoryPick";inventoryPick.type="button";inventoryPick.className="ghost";
  const inventoryIcon=document.createElement("i");inventoryIcon.className="icon-folder-open button-icon";inventoryIcon.setAttribute("aria-hidden","true");inventoryPick.appendChild(inventoryIcon);
  const inventoryStatus=document.createElement("p");inventoryStatus.id="settingsInventoryStatus";inventoryStatus.setAttribute("role","status");
  inventoryPick.addEventListener("click",async()=>{
    if(typeof explorerCanLeave === "function" && !explorerCanLeave())return;
    inventoryPick.disabled=true;inventoryStatus.textContent="";
    try {
      const result=await api("/api/inventory/root/pick",{method:"POST",body:{}});
      if(result.selected)await saveConfig({inventory_root:result.selected});
    } catch(error){inventoryStatus.textContent=String(error);}
    finally{inventoryPick.disabled=false;}
  });
  inventoryActions.append(inventoryPath,inventoryPick);inventory.append(inventoryLabel,inventoryActions,inventoryStatus);settingsCard.appendChild(inventory);
  settings.appendChild(settingsCard); document.querySelector("main.layout").appendChild(settings);
  const settingsButton=navButton(workspaceText("Einstellungen","Settings"),()=>selectWorkspaceView("settings"),"gear");
  settingsButton.id="workspaceSettingsButton";
  initializeRail(settingsCard,settingsButton);
  const feedback = document.getElementById("profileFeedback");
  headerActions.before(feedback);
  document.getElementById("activeDeviceSelect").addEventListener("change", async event => {
    try { await submitDeviceProfile({action:"select", id:event.target.value}); }
    catch (error) { feedback.textContent = error.message; refreshWorkspaceProfiles(); }
  });
  document.getElementById("headerProfileSelect").addEventListener("change", async event => {
    feedback.textContent = connectionFeedback.textContent = firmwareFeedback.textContent = "";
    try { await submitDeviceProfile({action:"select", id:event.target.value}); }
    catch (error) { feedback.textContent = connectionFeedback.textContent = firmwareFeedback.textContent = error.message; refreshWorkspaceProfiles(); }
  });
  const tooltip = document.getElementById("connectionTooltip");
  for (const id of ["usbConnectionStatus", "networkConnectionStatus"]) {
    const icon = document.getElementById(id);
    const show = () => { tooltip.textContent = icon.getAttribute("aria-label"); tooltip.hidden = false; };
    const hide = () => { tooltip.hidden = true; };
    icon.addEventListener("mouseenter", show);
    icon.addEventListener("focus", show);
    icon.addEventListener("click", show);
    icon.addEventListener("mouseleave", hide);
    icon.addEventListener("blur", hide);
    icon.addEventListener("keydown", event => { if (event.key === "Escape") hide(); });
  }
  document.getElementById("addDeviceProfile").addEventListener("click", () => openDeviceProfile("add"));
  document.getElementById("editDeviceProfile").addEventListener("click", () => openDeviceProfile("update"));
  document.getElementById("closeDeviceProfile").addEventListener("click", () => document.getElementById("deviceProfileDialog").close());
  document.getElementById("profileCancel").addEventListener("click", () => document.getElementById("deviceProfileDialog").close());
  document.getElementById("deviceProfileForm").addEventListener("submit", async event => {
    event.preventDefault();
    try { await submitDeviceProfile({action:profileEditorMode, id:profileEditorId, name:document.getElementById("profileName").value, port:document.getElementById("profilePort").value, url:document.getElementById("profileUrl").value}); }
    catch (error) { document.getElementById("profileError").textContent = error.message; }
  });
  document.getElementById("profileRemove").addEventListener("click", async () => {
    if (!window.confirm(workspaceText("Dieses Geräteprofil entfernen? Gerätedaten bleiben unverändert.", "Remove this profile? Device data remains unchanged."))) return;
    try { await submitDeviceProfile({action:"remove", id:profileEditorId}); }
    catch (error) { document.getElementById("profileError").textContent = error.message; }
  });
  workspaceReady = true; refreshWorkspaceProfiles(); translateWorkspace();
  new MutationObserver(renderWorkspaceNavigation).observe(document.getElementById("tabTestRunner"), {attributes:true, attributeFilter:["class"]});
}
