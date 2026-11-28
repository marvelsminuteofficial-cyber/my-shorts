# SCRIPT.md — Short 1: "Slow as Molasses"

Working title: **Slow as Molasses** (alt: "The Tank That Was Too Thin").
Style: `cartoon-3d-short` — flat bean-head characters in a painted 3D Boston, 1919.
Target: 55-70 s, ~2.8 words/s (permanent channel narrator, `make_voice.py`), no captions, English, one steady voice tone.

---

## Facts (verified 2026-11-27)

| Fact | Value |
|---|---|
| Date / time | 15 January 1919, ~12:30 pm |
| Place | Purity Distilling Co., 529 Commercial Street, North End, Boston |
| Tank | 50 ft (15 m) tall, 90 ft (27 m) diameter, built 1915 |
| Contents | 2.3 million US gal (8,700 m³) ≈ 12,000 t of molasses (density 1.4 t/m³, 40 % denser than water) |
| Wave | up to 25 ft (8 m) at its peak, ~35 mph (56 km/h) |
| Toll | 21 dead, ~150 injured |
| Weather | rose from 2 °F (−17 °C) to 41 °F (5 °C) in a day; warm molasses delivered by ship the day before |
| Tank condition | leaked from the first fill in 1915; painted brown to hide the leaks; groaned when filled; filled to capacity only 8 times |
| Who signed off | Arthur Jell, USIA treasurer, no architectural or engineering training; skipped the water leak test |
| Steel | half as thick as it should have been even by 1919 standards (2014 engineering analysis); lacked manganese, so brittle; cracks started at rivet holes; failure at a manhole cover near the base |
| Failure mode | vertical split (hoop stress), rivets shot out "like machine-gun fire"; a tank panel knocked out a support of the Boston Elevated Railway; a streetcar tipped; a truck was thrown into the harbour |
| Cleanup | ~2 weeks, hundreds of workers, salt water from a fireboat, sand; harbour brown until summer; molasses tracked into subways, trains, phone handsets |
| Lawsuit | 119 residents, class action; USIA blamed anarchists; court investigator Hugh W. Ogden found USIA responsible after 3 years; $628,000 paid (~$11.7 M today), ~$7,000 per victim |
| Aftermath | Massachusetts (and other states) began requiring licensed architects and civil engineers to oversee such structures |
| Today | Langone Park: Little League diamond, playground, bocce courts; the tank's concrete base still sits ~20 in (51 cm) under the diamond; smell of molasses reported on hot days for decades |

**Physics (one idea):** hoop stress in a thin-walled cylinder, σ = p·r/t. Bottom pressure = ρgh ≈ 1.4 × 9.81 × 15
≈ 206 kPa ≈ 2 atm. With r = 13.7 m and t = 6 mm, σ ≈ 470 MPa — far past the yield of 1919 mild steel (~250 MPa).
Hoop stress is twice the axial stress, so a cylinder always splits **lengthwise**.

**Everyday analogy:** a sausage splits along its length, never across. A tank is a ring of steel holding a column
of liquid; cut the wall in half and you double the stress.

**Sources**
- Wikipedia, "Great Molasses Flood" (accessed 2026-11-27): tank dimensions, 2.3 M gal, 8 m / 56 km/h, 21 dead /
  150 injured, weather, leaks, Jell, lawsuit, $628,000, Langone Park.
- Puleo, Stephen, *Dark Tide: The Great Boston Molasses Flood of 1919* (Beacon Press, 2004) — narrative, Prohibition
  race, "painted brown", groaning, rivets.
- Jabr, Ferris, "The Science of the Great Molasses Flood", *Scientific American*, 17 July 2013 — non-Newtonian
  behaviour, 25 ft peak.
- Mayville, Ronald, "The Great Boston Molasses Tank Failure of 1919" (2014) — steel half the required thickness,
  hoop-stress analysis.
- Schworm, Peter, *Boston Globe*, 15 Jan 2015 — steel lacked manganese, brittle.
- Harvard SEAS study (2016) — cold-syrup scale model, credibility of the reported speed, thickening as it cooled.

---

## Voice script

Hook:
In nineteen nineteen, a wall of molasses moved through Boston at fifty-six kilometres an hour. Twenty-one people died.

Setting:
The North End, January. A steel tank held two point three million gallons. Its walls were half as thick as they should have been, and it had leaked since the day it was built. The man in charge had no engineering training.

Snap:
On the fourteenth, the temperature jumped twenty-two degrees. At half past twelve the tank split, and the rivets flew like machine-gun fire.

Wave:
Twelve thousand tonnes of syrup, forty percent heavier than water, eight metres high, knocked out the elevated railway.

Deadpan:
Luckily, the company had fixed the leaks. Unfortunately, they had fixed them with paint.

Explanation:
A tank is a ring of steel holding a column of liquid. Cutting the wall in half doubles the stress, so it split like a sausage, never across.

Consequence:
One hundred and nineteen residents sued. A court investigator blamed the company, which paid six hundred and twenty-eight thousand dollars.

Callback:
The site is a Little League field now. Slow as molasses, except once.

---

## Shot plan notes (for step 4, not final)

- Hook: aerial push-in over the waterfront tank, 1919 skyline, tank casting a long shadow. Ends on the wave
  breaking against the El structure.
- Setting: street level, dockworkers rolling barrels; the tank looming over three-storey brick houses; a
  Prohibition-era detail (saloon door / newspaper) without any caption.
- Action: the tank from below, rivet seam in close-up, a brown drip down the paint; a worker's hand touching it.
- Snap: interior of the tank wall, the seam tearing; rivets firing; the El support folding; a streetcar tipping.
- Wave: 8 m wall of molasses down Commercial Street, people running uphill (Copp's Hill), a truck lifted.
- Explanation: a cutaway of the tank as a ring of steel, arrows outward; then the sausage split. Same shot
  language as the swing analogy in the bridge short: one clear object, no labels.
- Consequence: a courtroom, the court investigator's gavel, a licence certificate on a wall (no text).
- Callback: the same street in 2026, kids on a Little League diamond, the tank's base half a metre down; final
  frame on the plaque-less grass, warm evening light.

Characters (ours): a tank foreman, a boy on Copp's Hill, a firefighter from Engine 31, a court investigator. No real
victim is depicted; the 21 deaths stay off-screen.
