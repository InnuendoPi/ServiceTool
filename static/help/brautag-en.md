# Brew day calculations

## My batch

**Data.** Use batch saves one active batch in local SQLite storage.
Confirming × removes the active batch with its readings, water treatment,
pH history and yeast stock. No new backup is created.

Selecting a Brewfather recipe or batch loads it immediately. Batch entries
show the number, recipe name and brew date when available.
MMuM uses a JSON file. Gram amounts are divided by 1000. Malt types
and EBC extracted from names are editable suggestions.
Brewfather imports use explicit EBC values first, otherwise
`EBC = color × 1.97`, rounded to one decimal place.
Expert settings under Malts reveal the pH (DI) field.
Entered values remain in use when the field is hidden.
Use Preview for KBH2. Inventory and Drafts open the plan picker and
import available recipe data. Refresh reads the current
selection again, preserving local changes per field for the same entry.
Local fields such as DI pH are combined with new amounts for uniquely
matched malts. Manual quantity changes or ambiguous matches preserve the
previous grain bill and total. Edited hop lists are kept as a whole.
Renaming a batch preserves its measurements.

**Mash plan.** New batches default to the newest matching draft or
inventory plan. Use batch saves the selection. Choose an inventory plan
or draft under Mash plan to link it without changing the batch data.
Unlink removes the manual association when saving the batch and
keeps the original plan. Create from recipe
uses the locally stored recipe when opening the planner. Changes to
the recipe preserve the previous plan. The local MMuM ID uses the
name, author and date. If any of these are missing, only identical
recipe data will match.

**Mapping.** Mash and sparge water use litres, grist uses kilograms.
When the total is missing, complete grain weights supply the sum.
Brewfather SG is converted to °P by inverting the SG equation.
Pitch volume refers to wort in the fermenter. Pre-boil and knockout
volumes are separate. The planned knockout volume comes from
`equipment.postBoilKettleVol` in the Brewfather recipe.
Planned knockout volume at 20 °C = hot volume × 0.96.
Changing only the planned knockout volume keeps the
treatment, pH history and yeast stock.

**Sources.** KBH2 tables Sud, Malzschuettung, Hopfengaben and Hefegaben.
Brewfather API v2, Recipes and Batches. Density and extract.

## Yeast calculator

**Cell demand.** Litres of wort × °P × pitch rate in million/mL/°P
gives billions of viable cells. Ale rates are 0.75 below 15 °P and
1.0 from 15 °P. Lager rates are double.

**Quantity without a starter.** Divide demand by cells per gram, pack
or millilitre. Round packs up. The following estimates are editable.

- Dry yeast uses 10 billion/g and the entered pack weight.
- Liquid yeast uses 100 billion/pack and assumes 100% viability without
  a date. With a date, the model subtracts 0.7 percentage points per
  day down to zero, where no pack count can be calculated.
- Harvested yeast uses 1,000 million viable cells/mL.

**Starter and propagation.** For a positive but insufficient supply of
liquid or harvested yeast, ServiceTool solves the White model for
required starter volume at 9 °P without aeration bonuses. Each step
respects the optional volume limit. Its estimated final count becomes
the next step’s starting count. A shortfall may remain after three
steps. These are estimates for brewing yeast.

**Source.**
[Brewer’s Friend · Yeast Pitch Rate and Starter Calculator](https://www.brewersfriend.com/yeast-pitch-rate-and-starter-calculator/)

## Batch monitoring

**pH correction.** Measure a sample at room temperature. The difference
from the target pH, buffering capacity and acid strength determine the
dose in mL. ServiceTool limits each step to half the difference or
0.1 pH, whichever is smaller.

**Batch data.** Without a batch, entries and readings last until a batch
is selected or the page reloads. Edit active batch data in My batch.

**Mashing.** Enter mash water and grist. Identified malts contribute by
weight. Otherwise the estimate uses 35 mEq per kg per pH unit.

**Boiling.** The factor of 32 mEq per kg per pH unit from Narziß applies
to knockout wort. It is an approximation at boil start. A follow-up
reading in the same phase can reduce the next dose.

**Acid contributions.** Treatment, acid malt and confirmed doses count once.
Planned knockout volume determines the concentration in mg/L.

**Kettle readings.** The measured temperature is used to convert volume
to 20 °C. This volume and °P give extract mass.
Evaporation rate applies only to measurements taken before dilution.

[Malt buffering · Riffe & Spencer](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16)
· [Wort acidification · Narziß](https://application.wiley-vch.de/books/sample/3527325336_c01.pdf#page=101)
· [Boil start · TUM](https://mediatum.ub.tum.de/doc/603637/603637.pdf#page=107)
· [Density · MEBAK](https://www.mebak.org/en/methode/b-590-07-902/apparent-specific-gravity-pycnometer/3093)

### pH correction

**Targets.** Defaults refer to samples at room temperature. The selected
target determines the calculation.

- Mash and start of boil. The brau!magazin recommendation is pH 5.4 to
  5.6 for mash and 5.4 for wort. ServiceTool defaults to 5.4 for both.
  Herrmann tested 5.4 at the start of the boil in wheat beer trial WS2.
  That trial does not establish a universal target.
- Porter and stout. The default of 5.5 falls within Brungard’s range
  of 5.4 to 5.6 for mash and kettle wort.
- Before flameout. The brau!magazin article suggests optional
  acidification to 5.2 ten minutes before flameout. Table 1.30 reports
  trials at wort pH 5.2. The discussion covers split or late additions.
  The 5.2 default applies only to the late acidification option.

**Acid balance.** Each acid has its own scale. The line shows the
applied water treatment,
acid malt and confirmed corrections. The diamond includes the proposed
addition. Editing the mL value updates the preview. Only Confirm addition
records a dose. SQLite retains readings and corrections for the active
batch. A confirmed reset clears the applied treatment and pH history
while retaining kettle measurements.

Without water treatment, acid malt and pH additions still count. Enter
planned knockout volume in My batch for mg/L.
At 45 L, 4 mL of 80% lactic acid for treatment
and 3 mL of corrections give 147.4 mg/L. Another 5 mL gives 252.8 mg/L
at 947.84 mg per mL. See Water treatment for the taste threshold.

**First dose.** Mash buffer B = Σ(kg × |Bᵢ|) in mEq per pH unit.
With complete weights, omit late additions. Use the arithmetic mean
of reported magnitudes per identified product from Table V. Weyermann
Munich I gives (45.6 + 52.3) / 2 = 48.95. Actual lots can differ.
If any product is unidentified, use B = 35 × kg for the whole mashed
grist. Incomplete weights fall back to total batch grist.
Mash volume in L equals water in L plus 0.67 × grist in kg.

For wort use B = 32 × total grist in kg. The 0.32 equivalents per
100 kg for 0.1 pH refer to knockout wort. Applying this at boil start
is an approximation. Narziß reports 0.64 for acid added during mashing
with first wort pH as the endpoint.

[Vey, TUM, Eq. 5.16](https://mediatum.ub.tum.de/doc/603562/document.pdf#page=44)
uses 0.3 L of sour wort containing 0.8% lactic acid per kg of grist
per pH unit for sizing equipment. This supports using grist mass.
Trial WS2 documents timing and target pH. Neither source establishes
a universal dosing factor at boil start.
[Wort buffering](https://onlinelibrary.wiley.com/doi/abs/10.1002/jib.286)
also depends on wort composition.

- Difference = reading minus target. If zero or negative, add nothing.
- Step = the smaller of half the difference and 0.1 pH.
- Dose in mL = B × step / strength in mEq/mL.
- See Water treatment for strength. Round down to 0.01 mL.

**Example.** 5 kg of grist, 5.7 to 5.4, 80% lactic acid. First dose
5 × 35 × 0.1 / 10.227 gives 1.71 mL.

**Next reading.** If 1 mL takes pH from 5.7 to 5.5, the observed response
is 5 mL/pH. The next step towards 5.4 is 0.05, requiring 0.25 mL.
The model caps this dose. ServiceTool uses observed drops of at least
0.02 pH at the same stage, style, grist, mash volume, acid and strength.
These step limits are application choices.

**Sources.**

- brau!magazin, Oxidation und Bieralterung, § 2.1.
- M. Herrmann, TU München, Tab. 3.7, WS2.
- Die Bierbrauerei, Bd. 2, Die Technologie der Würzebereitung,
  [Wiley-VCH, § 1.3.9, Tab. 1.28, 1.30](https://application.wiley-vch.de/books/sample/3527325336_c01.pdf#page=106).
- D. Mark Riffe & Mick Spencer, [A Homebrewing Perspective on Mash pH III,
  Table V](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16).
- M. Brungard, Bru’n Water, Is a pH above 5.4 ok?
- Braukaiser, Beer color to mash pH (v2.0), (23).
- The Influence of Brewing Water on the pH of Wort and Beer (1953),
  A. J. deLange (2008), PDF p. 4.
- Blue Bottle Brewing, Calculations.
- [Bru’n Water, Water Knowledge § 4.3](https://www.brunwater.com/water-knowledge)

### Kettle readings

**Kettle volume.** Read volume and temperature together. Defaults are
50 °C pre-boil and 75 °C post-boil. Enter temperature-corrected °P.

V20 = measured volume × ρ(T) / ρ(20). Water density approximates wort
expansion (see [Convert volume](#convert-volume)). For example, 50 L
at 50 °C corresponds to about 49.49 L at 20 °C. If ice has already
melted into the wort, the volume difference shows only the net loss.

Water density ρ(20) = 0.9982071 kg/L per
[MEBAK B-590.07.902](https://www.mebak.org/en/methode/b-590-07-902/apparent-specific-gravity-pycnometer/3093).

- Extract mass E in kg = pre-boil V20 × ρ(20) × SG(P) × P / 100.
  P is extract in °P. SG(P) = 1 + P / (258.6 − 0.87955 × P).
- [Brewhouse yield](#brewhouse-yield) in % = post-boil V20 × ρ(20)
  × SG(P) × P / grain mass in kg. Use volume and extract P from the
  same post-boil measurement.
  [MEBAK K-410.01.002](https://www.mebak.org/methode/k-410-01-002/sudhausausbeute-heisswuerzeausbeute/637)
- The post-boil prediction substitutes planned knockout volume at
  20 °C and solves for P by bisection assuming constant extract mass.
- Evaporation in L/h = (pre-boil V20 − post-boil V20) × 60 / boil minutes.
  Boil time comes from the linked mash plan or, if missing, the recipe.
  Measure before dilution. Ice, water and withdrawals affect the balance.
  No rate is shown without a duration or if volume increases.

**Transfer.** KBH2 lists volumes at 20 °C for manual entry. Post-boil
volume precedes hop separation. Both Brewfather kettle volumes are
V20 / 0.96 using the [Brewfather default of 4%](https://docs.brewfather.app/getting-started/setting-up-your-equipment-profile).
Custom shrinkage settings are not applied. Brewfather also receives
gravity as SG and the last measured mash pH. Blank fields leave existing
values unchanged. Comparing requires batches.read, sending batches.write.

**Sources.** Braukaiser, Efficiency. American Brewers Guild, Brewhouse
Calculations. Brewfather API, Update Batch.

### Dilute & chill

**Dilution.** P is measured extract, Z target extract in °Plato. For
water use volumes at 20 °C. For ice use current volume V in L and current
temperature T in °C.

- Wort mass m in kg = V × SG(P) × water density at T.
- Addition x in kg = m × (P / Z − 1). Water in L = x / density at 20 °C.
- See Density & extract for SG and Convert volume for water density.

**Cooling.** Ice at E °C requires `F = 333.535 − 2.1 × E` kJ/kg to
warm and melt. Wort heat capacity in kJ/K is
`C = m × 4.1868 × (1 − 0.007 × P)`.

- For dilution with ice the final temperature is
  `(C × T − x × F) / (C + 4.1868 × x)`. A negative numerator means
  some ice remains.
- For cooling to K °C use `x = C × (T − K) / (F + 4.1868 × K)`.
  At or below target, x is zero.
- Final extract N = m × P / (m + x). Final volume at 20 °C =
  (m + x) / (SG(N) × water density at 20 °C).

**Example.** 25 L at 91 °C and 14 °P weighs about 25.48 kg.
Cooling to 77 °C with ice at −18 °C takes about 1.94 kg ice, yielding
13.01 °P. Diluting to 12 °P instead takes 4.25 kg ice and gives 63 °C.

The model omits the kettle and heat losses, approximates thermal
expansion with water and extrapolates above 20 °P. The target is
adjustable. No isomerization rate is calculated.

**Sources.** ASHRAE, Beverages, Table 1. NIST, heat of fusion.
University of Washington, ice. UCLA, heat balance. Oak Ridge National
Laboratory, water density. American Brewers Guild, °Plato.

## Water treatment

**Batch data.** Without a batch, both calculators share inputs until
a batch is selected or the page reloads. Grist weight is used for
pH correction. Mash pH prediction requires a batch with malt data.
Edit active batch data in My batch. The water target remains adjustable.

**Water profile.** ServiceTool uses source water, target profile and
water volumes to suggest blending, salts and acids. In “Configure water
treatment”, select the acid for mash water and mash or choose “None”.
Sparge water can use a separate acid and strength. These settings carry
over to new batches.

**Mash pH.** The prediction uses malts, mash water and residual alkalinity.
Additional mash acid depends on grist buffering. Insufficient malt data
prevent a prediction. Measure actual pH after mashing in.

**Sparge water.** The acid dose depends on alkalinity. For a pH target,
we use the measured and target pH to calculate the change in carbonate
equilibrium.

**Flavour.** Each scale shows one acid’s contribution per litre of
planned knockout volume. The lactic acid taste threshold of about
400 mg/L varies with beer and taster.

[Targets · brau!magazin](https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/)
· [Mash pH · MMuM](https://www.maischemalzundmehr.de/index.php?inhaltmitte=exp_maischph)
· [Malt buffering · Riffe & Spencer](https://sonsofalchemy.org/wp-content/uploads/2019/01/GristpHBuff.pdf#page=16)
· [Carbonate system · USGS](https://pubs.usgs.gov/twri/twri9a6/twri9a66/twri9a_6.6.pdf#page=38)

### Water profile and treatment

**Blending.** With 25% reverse osmosis water the model retains 75% of each
raw water concentration and the alkalinity adjustment. RO water is assumed
to contain zero minerals.

**Target water profile.** The recipe style stays unchanged. A manual
assignment saved locally for this style takes precedence over a complete
recipe target, then an unambiguous style match. Otherwise the selection
stays blank.

- Style ranges follow brau!magazin section 2.2. Sodium uses the general
  range in section 2.1.
- Bru’n Water 1.25, sheet “4. Water Adjustment”, B84:H99 and complete
  personal Brewfather recipe targets specify six individual ion values.
  HCO₃ refers to mash water. Residual alkalinity is displayed and does
  not enter the objective as an additional target.
- [WeldWerks, New England IPA](https://www.beerandbrewing.com/unlock-the-secrets-of-new-england-style-ipas)
  gives 150–175 mg/L chloride and 75–100 mg/L sulfate. Only these two
  mineral ranges contribute to the Hazy IPA recommendation.

**Salts.** Per g/L, the increase in mg/L equals 1000 × mass of the ion in
the formula / molar mass of the salt including water of crystallization.
For 1 g calcium chloride dihydrate in 10 L, calcium increases by
100 × 40.08 / 147.01 = 27.26 mg/L and chloride by
100 × 70.90 / 147.01 = 48.23 mg/L.

- Gypsum and Epsom salt supply calcium or magnesium plus sulfate.
- NaCl supplies sodium and chloride, NaHCO₃ sodium and bicarbonate.
- MgCl₂ · 6 H₂O contains two chlorides, about 349 mg per gram.
- Only fully CO₂-dissolved chalk counts. One mole supplies one mole of
  calcium and two moles of bicarbonate.

**Liquid calcium chloride.** For 1 g dihydrate, the equivalent at 33 wt%
and 1.3148 g/mL is `(110.98 / 147.01) / (0.33 × 1.3148)` or 1.74 mL.

**Residual alkalinity.** With ions in mg/L, RA in °dH equals
`2.8 × HCO₃ / 61.02 − (Ca / 40.08 + Mg / 48.62) / (0.1783 × 3.5)`
plus the RA adjustment. Without hardness, 61.02 mg/L bicarbonate gives
2.8 °dH.

**Acid strength.** For p in wt%, density ρ in g/mL and molar mass M in
g/mol, use `10 × ρ × p / M` mmol/mL. Density is linearly interpolated
at 20 °C. For 88% lactic acid use the midpoint of the product specification.
With h = 10 to the power of −target pH, approximate effective protons
per molecule at 25 °C as follows.

- Lactic, M = 90.08, factor `1 / (1 + 10^(3.86 − pH))`
- Hydrochloric, M = 36.46, factor 1
- Sulfuric, M = 98.08, factor `1 + 1 / (1 + h / 0.01)`
- Phosphoric, M = 97.995, factor `(1 + 2b) / (h / 0.0069 + 1 + b)`
  with b = 0.000000062 / h.

The phosphoric acid range is 0.5 to 85 wt%, with a default of 10 wt%.
At 75 wt%, 1 mL of solution contains 1.58 × 0.75 = 1.185 g H₃PO₄.
The same conversion applies to mash water, sparge water and pH correction.

- Brouwland, Brewferm phosphoric acid, safety data sheet § 9
  for 75 wt% at 20 °C.
- JICA, Phosphoric Acid (20 °C), PDF page 71 for the other
  reference points above 20 wt%.

At pH 5.4, 1 mL of 80% lactic acid at 1.1848 g/mL gives
10.522 × 0.972 = 10.227 mEq. One mEq neutralizes 61.02 mg bicarbonate.
Hydrochloric acid adds 35.45 mg chloride per mmol, sulfuric acid
96.06 mg sulfate per mmol. Precipitation and grist buffering are omitted.

**Selection.** The search varies RO in 5% steps and enabled salts up to
1 g/L. It uses at most one mash acid without offsetting it with chalk
or baking soda. Without a complete grist model, acid treatment stops
at the available bicarbonate. The separate pH correction uses your
measurement.

The search minimizes squared distances outside the ranges. Divisors for
RA, Ca, Mg, sulfate, chloride and Na are 2, 25, 10, 50, 50 and 50.
Ties favor lower effort. Custom ranges opens the minimum and maximum
table. Single targets use the deviation from the stated value.
The HCO₃ divisor is 2 °dH × 61.02 / 2.8 in mg/L. Missing targets are
excluded from the score.
A second profile replaces automatic RO dilution. Its fraction f gives
(1 − f) × A + f × B per parameter. Anhydrous CaCl₂ mass equals dihydrate
mass × 110.98 / 147.01.

**Source water.** For ions in mg/L, K = Ca/20.04 + Mg/12.155 + Na/22.99
and A = Cl/35.45 + SO₄/48.03 + HCO₃/61.02 in mEq/L. The partial balance
100 × (K − A) / (K + A) flags differences beyond 10% for review.
Other ions may be missing. Hardness in °dH is 2.8 × (Ca/20.04 + Mg/12.155).
Alkalinity as mg/L CaCO₃ ≈ 50 × HCO₃/61.02.
SO₄/Cl is the mass ratio in total treated water.

**Interactive adjustment.** Drag, tap or use the arrow keys to request a
value. The line shows the request and the blue diamond shows the calculated
result. Only the last slider used sets a preference. Calculate and Reset
clear the preference and recalculate the recommendation from the source
water using the current settings.
After applying a treatment, Calculate changes to Reset to source water.
This removes the applied treatment and keeps the water profiles,
settings and pH history.

The target water profile provides the initial proposal. During
manual adjustment the green bands serve as guides. The calculator adjusts
the doses of enabled treatments. For a water parameter it divides the
requested change by the effect per dose unit. The flavour slider targets
SO₄ / (SO₄ + Cl). A 75% share corresponds to a ratio of 3:1. The limits
of the flavour scale below apply independently of beer style.

The closest result to the requested value takes priority. Ties favour
smaller changes from the initial proposal using the divisors above,
then lower effort. The search is approximate. Mash pH is recalculated.

**Flavour tendency.** At 45 mg/L sulfate and 75 mg/L chloride, SO₄/Cl
is 0.60. The diamond sits at 45 / (45 + 75) = 37.5% of the scale.
The midpoint indicates equal mass concentrations. Chloride can enhance
fullness and sulfate can accentuate dryness. The ratio alone cannot
predict beer flavour.

The scale appears at 25 to 100 mg/L chloride following Bru’n Water,
Water Knowledge. ServiceTool also limits it to at most 250 mg/L sulfate
based on the guidance in brau!magazin, Von der Wasseranalyse zum
Brauwasser, Table 1. At zero chloride the ratio is undefined.

These effects refer to the planned brewing water including blending,
salts and acids. Malt and fermentation change concentrations in beer.
The ranges from
[brau!magazin, section 2.1](https://braumagazin.de/article/von-der-wasseranalyse-zum-brauwasser/)
are a guide.

- Chloride at 50–100 mg/L or sodium up to 100 mg/L can enhance body.
  At 300 mg/L chloride or more, sodium and potassium can contribute
  to a salty taste.
- Sulfate at 200–250 mg/L can accentuate hop bitterness.
- Magnesium above the general range of 0–20 mg/L may taste tart or
  astringent depending on the beer style.

**Sparge.** “Acidify sparge water” uses the selected water after blending
and a separate choice of acid and concentration. The default alkalinity
target of 25 mg/L as CaCO₃ is a planning value. Divide the positive
alkalinity difference by 50 for mEq/L. Expert settings allow a different
target or calculation from measured water pH and target pH.
Alternatively, for a closed carbonate system near 25 °C at pH x,
b = 10^(x − 10.33) and q(x) = (1 + 2b) / (10^(6.35 − x) + 1 + b).
For A = HCO₃ equivalent / 61.02 and w(x) = 1000 × (10^(x−14) − 10^(−x))
in mEq/L, target alkalinity at ideal activities is
(A − w(start)) × q(target) / q(start) + w(target).
[USGS 6.6.5.B](https://pubs.usgs.gov/twri/twri9a6/twri9a66/twri9a_6.6.pdf#page=38).
Divide mEq/L consumed by mEq/mL to get mL/L. This omits CO₂ exchange
and other buffers.

**Mash pH.** Use each malt's distilled-water pH when available.
Otherwise base malt uses 6.156 − 0.255 × ln(EBC), minimum 4.65.
Crystal uses 6.069 − 0.289 × ln(EBC), roast uses 4.65.
For a complete grist, add `0.013 × (1 + mash L/kg) × RA in °dH / 2.8`
to `−log10(Σ mass fraction × 10^(−pH))`. The published MMuM example
evaluates to 5.471 at zero RA. The article reports 5.48.

**Grist.** Percentage = individual mass / total mass × 100.
Late additions are excluded from the initial mash pH. Total malt must
match grist within 1 g. Missing data suppress the estimate. The 350 EBC
check uses the crossover in the MMuM model as a guide to review malt type.

**Acid malt.** At 2% by weight, 100 g in 10 L supplies 200 mg/L lactic
acid. The MMuM approximation gives 200 / 90.08 = 2.22 mmol/L, lowering
effective RA by 6.22 °dH. Strength is adjustable from 1 to 3%.
Acid malt contributes through its acid content only. Remaining malt pH
fractions are normalized to 100%. Mash thickness uses all early grain.

**Optimization.** With a complete grist model and an enabled acid,
target pH takes priority over mineral ranges. Water targets guide salt
selection. The calculator separates two additions.

- Mash water. Acid lowers residual alkalinity and predicted mash pH
  until the target is reached or bicarbonate runs out.
- Mash. The remaining estimate is
  `mL = (pH after water treatment − target) × B / (mEq/mL)`.
  Only grain present at mash-in counts. When RA is set manually,
  any further bicarbonate neutralization is part of the mash dose.

B follows First dose above. Braukaiser assumes 35 mEq/(kg × pH)
in equation 23 as used for the fallback. Combining this
with the MMuM prediction is a ServiceTool approximation. The mash dose
leaves prepared water RA unchanged. Chloride and sulfate from both
additions count towards mineral totals. Flavour impact includes both
additions and the sparge dose once. Applying treatment saves the mash
target for pH correction.

Without an enabled acid, the search penalizes deviations outside
target ± 0.1 with divisor 0.1. The display flags deviations above
0.1 pH. Check the actual mash pH before correcting.

**Timing.** By default mash and sparge receive equal salt doses per litre.
Alternatively, add salts to mash water only. Expert settings let you
reserve individual salts for the kettle in either case.
For 20 L mash and 10 L sparge, 0.1 g/L gypsum means 2 g
and 1 g, 3 g in mash or 3 g in kettle. Mash contributions are 0.1,
0.15 and 0 g/L respectively. Baking soda and dissolved chalk stay in
mash water. RA and bicarbonate refer to mash water before grain.
Other minerals use total liquor including kettle salts before evaporation.

**Flavour impact.** Current includes acid malt, applied mash and sparge
water treatment and confirmed pH additions. Preview shows the balance
after applying the proposed water treatment. The planned mash dose stays
in the additions table. It counts only once confirmed in Measurements
& corrections. Applying treatment again preserves the readings.
Per mmol use 89.072 mg lactate, 35.45 mg chloride, 96.06 mg
sulfate or 94.97 mg phosphate as PO₄ equivalent.

The scale converts lactate to lactic acid. For 4,249.1 mg lactate and
45 L knockout volume, `4,249.1 × 90.08 / 89.072 / 45 ≈ 95.5 mg/L`.
Planned knockout volume is optional in My batch. Without it, the
scales show mass in mg, with lactic acid expressed as lactate.

Hydrochloric, sulfuric and phosphoric acids contribute chloride,
sulfate and phosphate respectively. Each neutral scale adjusts to the
contribution from that acid alone. Its endpoint has no sensory meaning.

[Bru’n Water](https://www.brunwater.com/water-knowledge) cites Briggs
et al. (1981) for an approximate lactic acid taste threshold of
400 mg/L in beer. Values above the scale
remain visible. The model assumes full transfer and omits losses,
precipitation and fermentation contributions. The calculated addition
alone cannot predict flavour.

**Sources.** MMuM mash pH equations 2–6 and Wasserrechner § 6.2.
Braukaiser, Beer color to mash pH (v2.0), equation 23.
USGS Alkalinity Calculator. Bru’n Water, Water Knowledge and
5.5 Enhancements. brau!magazin, Von der Wasseranalyse zum Brauwasser.
CIAAW atomic weights. CRC Handbook densities and acid dissociation.
FCC lactic acid 88%. UCSD pKa. Braukaiser dissolved chalk.

## Mash & sparge water

Mash water = grain × L/kg. Total water = pre-boil volume plus grain ×
absorption per kg plus dead space. Sparge water = total minus mash water.
Use volumes at the same temperature.

**Example.** 5 kg × 4 L/kg gives 20 L mash water. For 27 L pre-boil,
5 L absorbed and 1 L dead space, total water is 33 L and sparge is 13 L.

**Sources.** American Homebrewers Association, Batch Sparging.
Braukaiser, Understanding Efficiency.

## Blend water

Total mass = target volume × density at target. The hot mass fraction
is `(target − cold) / (hot − cold)`. Divide each mass by its density.
Heat losses and changes in specific heat are omitted.

**Example.** For 20 L at 65 °C from 15 and 95 °C, the hot mass fraction
is 62.5%. Use about 12.75 L hot and 7.36 L cold water.

**Sources.** UCLA, Specific Heat and Phase Changes. Oak Ridge National
Laboratory, Water Density. See Convert volume for the equation.

## Strike temperature

For grain in kg and water in L, use
`T = target + 0.41 × grain × (target − grain temperature) / water`.
0.41 represents the heat capacity of grain relative to water.
The vessel can absorb additional heat.

**Example.** 5 kg at 20 °C and 20 L for a 65 °C mash require
65 + 0.41 × 5 × 45 / 20 = 69.61 °C.

**Sources.** Brewer’s Friend, Strike Water. American Brewers Guild,
Brewhouse Calculations, p. 6.

## Infusion

Add `(water + 0.41 × grain) × (target − current) / (hot − target)` L.
Use water already in the mash in L and grain in kg. Vessel and heat
losses are omitted.

**Example.** Raise 20 L and 5 kg from 62 to 65 °C with 98 °C water.
22.05 × 3 / 33 gives about 2.00 L.

**Sources.** Brewer’s Friend, Strike Water. American Brewers Guild,
Brewhouse Calculations.

## Earl’s decoction

Split grain and water by their respective percentages. Use at most 80%
of the grain and at least 2.5 L/kg in the first stage. See Strike
temperature for the first infusion.

**Second infusion.** A = first water in L − boil loss + 0.41 × first
grain in kg. With rest target T and all temperatures in °C, use

`T₂ = T + (0.41 × kg grain 2 × (T − grain °C) − A × (hot − T)) / L water 2`

**Example.** Split 5 kg at 70% and 20 L equally, grain at 20 °C,
target 62 °C. First infusion at 68.03 °C. With 0.5 L loss and
boiled mash at 98 °C, A = 10.935. Second infusion at 25.22 °C.
Vessel heat is omitted. Rest times are editable recipe settings.

**Source.** Earl Scheid, Excel workbook `Earl_Kochmaischverfahren.xls`.

## Adjust bittering hops

At equal utilization, keep alpha acid mass constant. New weight =
recipe weight × recipe alpha percentage / available alpha percentage.

**Example.** 20 g at 5% contains 1 g alpha acids. Use 16.67 g at 6%.
This matches bittering potential, not aroma.

**Source.** Brew Your Own, Hop Pairing & Substitution.

## Evaporation rate

Use volumes at 20 °C. Divide volume lost by hours boiled. For percent
per hour multiply by 100 and divide by starting volume. Samples removed
during the boil affect the result.

**Example.** 25 to 22 L in 60 minutes gives 3 L/h or 12%/h.

**Source.** brau!magazin, Berechnungen in der Brauerei.

## Adjust extract

At 20 °C, extract mass stays constant during dilution and evaporation.
For V in L, reading P and target Z in °Plato, use

`Final volume = V × SG(P) × P / (SG(Z) × Z)`.

Water addition = `V × SG(P) × (P / Z − 1)`. For evaporation, divide
the volume loss by the rate in L/h and multiply by 60 for minutes.
This assumes a constant rate.

**Example.** 25 L at 14 °P diluted to 12 °P needs 4.40 L water and
yields 29.40 L. See Density & extract for SG.

**Sources.** American Brewers Guild, Brewhouse Calculations.
brau!magazin, Berechnungen in der Brauerei.

## Brewhouse yield

Extract mass in kg = knockout volume × water density at measurement
temperature × SG × °Plato / 100. Divide by grist in kg and multiply
by 100 for percent. Water density approximates wort expansion.

**Example.** 20 L at 20 °C, 12 °P and 5 kg malt give
20 × 0.9982 × 1.04838 × 12 / 5 ≈ 50.23%.

**Sources.** brau!magazin, Berechnungen in der Brauerei.
American Brewers Guild, Brewhouse Calculations. Oak Ridge National Laboratory.

## Density & extract

For unfermented wort at 20 °C with P in °Plato and k = 227.1 / 258.2,
specific gravity SG is approximated by

- `SG = 1 + P / (258.6 − k × P)`
- `P = 258.6 × (SG − 1) / (1 + k × (SG − 1))`
- °Brix = P × wort correction factor. Divide by the factor to reverse.

**Example.** 12 °P gives SG 1.04838 and 12.48 °Brix at factor 1.04.
The rounded ASHRAE table lists SG 1.0485.

**Sources.** American Brewers Guild, Brewhouse Calculations, p. 1.
MMuM, Refraktometer. ASHRAE, Beverages, Table 1.

## Hydrometer correction

Convert °Plato to SG first. This polynomial uses Fahrenheit.
T = 1.8 × °C + 32.

`F(T) = 1.00130346 − 0.000134722124 × T + 0.00000204052596 × T²`
minus `0.00000000232820948 × T³`.

Corrected SG = reading × F(sample) / F(calibration). For °Plato
see Density & extract.

**Example.** SG 1.050 at 25 °C and calibration at 20 °C gives
about 1.0512. The correction approximates water density.

**Sources.** BrewForge, Hydrometer Temperature Correction.
American Brewers Guild, Brewhouse Calculations.

## Refractometer · final gravity

Divide both Brix readings by the wort correction factor. For initial A
and final B the empirical linear Terrill equation gives

`SG = 1 − 0.00085683 × A + 0.0034941 × B`.

**Example.** 13 and 7 °Brix with factor 1.04 give SG 1.01281.
Density & extract converts this to an apparent extract of 3.28 °P.
Use this estimate at the end of fermentation.

**Sources.** MMuM, Refraktometer, equation 2 by Sean Terrill.
American Brewers Guild, Brewhouse Calculations.

## Convert temperature

°F = 1.8 × °C + 32. Conversely, °C = (°F − 32) / 1.8.
Kelvin = °C + 273.15. Subtract 273.15 for the inverse.

**Example.** 20 °C equals 68 °F and 293.15 K.

**Source.** NIST, SI Units – Temperature.

## Convert volume

At constant mass, final volume = measured volume × initial density
/ final density. Water density in kg/L for T in °C is approximately

`ρ = 1 − (T + 288.9414) × (T − 3.9863)² / (508929.2 × (T + 68.12963))`.

**Example.** 100 L at 100 °C becomes about 100 × 0.9581 / 0.9982 =
95.98 L at 20 °C. Wort may differ.

**Source.** Oak Ridge National Laboratory, Water Density.

## Alcohol & attenuation

For original P and apparent final extract S in °Plato, use

- Real extract R = 0.1808 × P + 0.8192 × S.
- Approximate ABV = (P − R) / (2.0665 − 0.010665 × P) / 0.795.
- Apparent attenuation = 100 × (1 − S / P).
- Real attenuation = 100 × (1 − R / P).

**Example.** P = 12 and S = 2.4 give 80% apparent and 65.54% real
attenuation. The simplified estimate gives 5.10% ABV. The more precise
density calculation in brau!magazin gives 5.07%.

**Sources.** MMuM, Spindelrechner, equations 1–5.
brau!magazin, Einfache Berechnung des Alkoholgehalts, example 04.

## Priming · fully fermented

For fully fermented beer without pressure, estimate residual CO₂ at zero
gauge pressure and the highest temperature since fermentation ended.
See CO₂ content. D = target minus residual CO₂ in g/L. V = beer in L.
The estimated yield is 0.5 g CO₂ per g fermentable extract.

- Table sugar in g = V × D / 0.5.
- For priming wort of extract P assume the same attenuation as the batch.
  R is the real extract from Alcohol & attenuation.
  Yield in g/L = 10 × 0.9982 × SG(P) × (P − R) × 0.5.
- Priming wort in L = V × D / (yield − target). This accounts for
  additional volume. Yield must exceed target.

**Example.** 20 L at 20 °C, target 5 g/L and residual CO₂ of 1.658 g/L
require about 134 g of sugar. Remaining fermentation and CO₂ losses
change the result.

**Sources.** Braukaiser, Kräusening. MMuM, Speise- and Spindelrechner.
American Brewers Guild, Brewhouse Calculations.

## Equilibrium pressure

At equilibrium under CO₂ with T in °C, use
`k = 10 × exp(−10.73797 + 2617.25 / (273.15 + T))`.
Gauge pressure in bar = target CO₂ in g/L / k − 1.013.
Ambient pressure is assumed to be 1.013 bar.

**Example.** At 20 °C, 5 g/L requires about 2.04 bar gauge pressure.

**Sources.** Braukaiser, Carbonation Tables. MMuM, Speiserechner.

## CO₂ content

At equilibrium under CO₂ with T in °C and gauge pressure p in bar,
assuming atmospheric pressure of 1.013 bar, use

`CO₂ in g/L = (p + 1.013) × 10 × exp(−10.73797 + 2617.25 / (273.15 + T))`.

**Example.** At 20 °C and 1 bar gauge pressure expect 3.29 g/L.

**Sources.** Braukaiser, Carbonation Tables. MMuM, Speiserechner.
