# Plan: Nova, the layer above Eclipse

Draft of 2026-11-17, written while Chase plays the current build. **Prototype built the same day (v0.15)**: the reset, stardust with its tail, the 18-star tree as drawn below, the five stardust upgrades and Clear skies, the sky on the Observatory page, the Nova tab and the white-out. **Measured and tuned on 2026-12-21 (v0.17)**: see "Measured" below, which replaces the guesses in this draft. "Next" at the end is what to build now. The parts agreed on 2026-11-15 are in `CLAUDE.md` under "Plan for the next layer"; this file fills in the rest. Every number is a starting guess, to be set by the simulator. The questions for Chase are at the end.

## The reset

- **Opens at 30 stars charted.** The Nova tab appears and the Observatory sky changes (see "The moment" below).
- **Wiped**: every world, the Atlas, starlight, corona and everything it bought (upgrades, world upgrades, expansions, Aperture, charges), sightings, stars, lenses and instruments.
- **Kept**: stardust, the tree, options, statistics.
- After a Nova the game starts again at Cinder with nothing, the same order as the first time, and whatever the tree grants.

## Stardust

What Nova pays. It depends only on how far the run got, and nothing multiplies it.

**Stardust = 10 × 1.2^(stars − 30)**, rounded down.

| Stars at the Nova | 30 | 34 | 38 | 42 | 48 |
|---|---|---|---|---|---|
| Stardust | 10 | 20 | 42 | 89 | 266 |

Leaving at 30 is allowed. Staying to the end pays about 27 times as much. That is the same shape as corona, where leaving early and going deep are both reasonable.

**Past 48 stars** there are no more stars until a new world adds a constellation, so stardust would stop growing. Proposal: once all 48 are charted, every doubling of the corona found in total after the 48th star counts as one more star. The tail is slow but never ends.

## The tree

### How it is paid for

- Stardust is spent on nodes. Each node costs more than the one before it, counted by how many you own (first guess: 1, 1, 2, 2, 3, 3, 4… stardust).
- **A respec is free at each Nova.** Everything spent comes back and the tree can be bought again in another shape, the same way charges move at an Eclipse.
- A node can only be bought if it touches a node you own, or touches the bottom row.

### What it looks like

The tree is the sky above the Observatory's six constellations. It is drawn bottom to top, as Chase asked. The six constellations are the bottom row. Each is the starting point for the part of the sky above its world, so the region above The Kiln is mostly Cinder's nodes, and so on. The middle of the sky, above all six, holds what is about every world: speed, the Atlas, the telescopes.

Kinds of node, as agreed:

| Kind | Looks like | Effect | Budget in points |
|---|---|---|---|
| Travel | a small faint star | a small number: speed ×1.03, telescopes ×1.1 | 1 |
| Notable | a named bright star | changes one rule in one world or system | about 5 |
| Keystone | a large star with a ring | a trade that changes how a whole run plays | about 10 |
| Edge | the last star of a path | repeatable, a small gain each time, price rising | infinite sink |

"Points" here is the budget used to price nodes against each other, not a currency the player sees.

### As data

One file, `src/sky.js`. Each node is a plain record:

```js
{ id: 'k1', x: 410, y: 820, kind: 'travel', links: ['k0', 'k2'],
  name: '', effect: { stat: 'pace.all', mult: 1.03 } }
```

`effect` is data, never code. A notable that changes a rule names a flag (`{ flag: 'cinder.bankedEmbers' }`) that the world reads through `links.js`. The page, the simulator and any balance script all read the same list.

## The moment (the paradigm shift)

- **At 30 stars:** the Observatory page grows upward. Above the six constellations a much larger sky fades in: hundreds of faint stars, unlit and unnamed, joined by faint lines down to the constellations you charted. At the top is one star brighter than the rest. The Nova tab appears. No text explains it.
- **On the first Nova:** the page goes white, every tab but Cinder and the sky disappears, and the game is at its very first screen again. The sky is still there, with the six constellations dark and the stars above them now able to be bought.
- From then on the tree and the Observatory are one tall page. The constellations at the bottom are charted again every run, and the tree grows above them.

## The first, tiny tree (build this first)

Twenty nodes, as `CLAUDE.md` says: one cluster, one keystone, enough to measure the first and second Nova before drawing more.

Middle of the sky (all worlds):

1. Travel ×4: every world runs 1.03× faster each (×1.13 together).
2. Notable **First light**: every Nova starts with Totality bought. (Changed 2026-12-21: Totality comes with every Nova, and First light gives Dawn side.)
3. Travel ×2: Atlas upgrades cost 2× less each.
4. Notable **Old maps**: the Cartographer is free and owned from the start of every Nova.

Above the Observatory (the telescope cluster):

5. Travel ×4: telescopes 1.1× faster each.
6. Notable **Star memory**: after a Nova, the first star of each constellation needs no sightings, only the world shining.
7. Notable **Wide field**: every world without a telescope on it still gathers sightings at a tenth of the rate.
8. Keystone **Fixed stars**: telescopes gather 10× as many sightings, but a telescope that has been moved cannot be moved again for an hour.

Above The Kiln and The Anvil (two world notables to test the pattern):

9. Notable **Banked fire** (Cinder): burning down halves the embers instead of resetting them.
10. Notable **Lightning rod** (Stormfront): aimed strikes also pay half the thunder a ground strike would.

The edge:

11. **Further out**: every world runs 1.05× faster. Repeatable; each one costs more than the last.

That is 18 nodes counting each travel node; two more travel nodes can join paths once the sky is drawn.

### Why these

Most of the first run is not world speed. It is the 35-hour climb to the first Eclipse and then about 17 hours of real-time charting. The second run should be about 3× faster in all, not 100×. Speed nodes alone would only shrink the first part. So the tree aims at three things:

- **The climb**: speed nodes, plus First light and Old maps, so the dull rebuild after a full wipe is shorter.
- **The Observatory**: telescope nodes, Star memory and Wide field. The sky runs in real time and would otherwise be the floor on every run.
- **Rules**: one keystone and two notables, to test whether rule changes feel worth a node.

Watch for the known traps:

- Four travel nodes at ×1.03 are mild, but they multiply corona speed.
- Nothing in this tree multiplies all starlight.

## Targets and how to measure

- **First Nova:** attentive player about 3 days. The stand-in reaches 30 stars somewhere between the last expansion (2d 16h) and 48 stars (3d 9h); the exact time is not measured. AFK player: not measured, but at least 10 days.
- **Second Nova:** about 3× faster than the first for the same player, so about a day attentive.
- **Measure** by recording one full run per player to the first Nova and saving each as a checkpoint, as was done for Eclipse. Then test the second run from there with a few fixed builds: all speed, all telescopes, spread thin, and the keystone. If one build is more than about twice as fast as the others, fix that build.
- Then add new worlds as regions of the sky, one slice each.

## Chase's answers (2026-11-17)

- The tail past 48 stars (each doubling of corona found counts as a star): agreed.
- The tree is the Observatory page grown upward, "for now".
- Starting gifts like First light and Old maps are wanted.
- **Stardust upgrades** as well as the tree, FE000000 style: the reset currency is spent on more than one thing, and some of those upgrades are infinite. This also answers the starlight question: a stardust upgrade can open a repeatable starlight upgrade in the Atlas, the way the Observatory opened Aperture for corona.
- **Nova opens at 30 stars.** Stars 31 to 38 are mostly waiting (real-time sightings and long runs for records, with the same decisions as before 30), so a higher bar would add a day of the same loop. Staying past 30 is the player's choice, paid for by stardust's ×1.2 a star.
- **Stardust is spent** on tree nodes (each costing more than the last, all refunded at a Nova) and on stardust upgrades (permanent). Points from stardust milestones were the alternative and are dropped. Stardust put into permanent upgrades is stardust not in the tree.

## Stardust upgrades (draft)

Permanent, never refunded. The tree is for choices that change from run to run; these are for what every run wants, and for the sinks that never run out.

| Upgrade | Effect | Price |
|---|---|---|
| Clear skies | Opens a repeatable starlight upgrade in the Atlas: sightings ×1.25 a level, price ×10 a level. It resets at an Eclipse with the rest of the Atlas, and it touches no world, so it cannot feed the starlight loops. | one-off |
| Remembered lenses | Lenses are kept through a Nova. | one-off |
| First charge | Every Nova starts with one charge. | one-off |
| Nebula | Telescopes ×1.2. | repeatable, price ×3 a level |
| Remnant | Every world runs 1.05× faster. | repeatable, price ×4 a level |

Prices are set once the first Nova's stardust is measured. Remnant is speed, which multiplies with everything else, so it gets the steepest price.

## Open questions for Chase (as first asked)

1. **Is 3 days for the first Nova all right?** Opening at 30 stars puts it near 3 days for an attentive player, short of the 4 to 6 days first planned. Raising the bar to 38 stars would add most of a day.
2. **Should the tree be the Observatory page grown upward, or a tab of its own?** I recommend the same page: that is what makes the sky the map.
3. **Is stardust spent on nodes at a rising price all right?** The alternative is points earned at stardust milestones, as Path of Exile levels work.
4. **Are starting gifts like First light and Old maps all right?** These are nodes that give you an upgrade from the start of a Nova. They are FE000000-style, and they cut the most tedious part of a full wipe.
5. **Starlight still has no sink that never runs out** (rule 12). Should it get one in this slice, for example a repeatable Atlas upgrade, or wait?

## Measured (2026-12-21)

From `node sim/nova.js`. Time to 30 stars:

| Run | Every few seconds | Every half hour |
|---|---|---|
| First run | 2d 16h | 9d 9h |
| Second, nothing bought | 1d 5h | 7d 11h |
| Second, all speed | 17h | 5d 17h |
| Second, stardust upgrades | 19h 45m | 8d 20h |
| Second, telescopes | 1d 0h | 7d 11h |
| Second, Atlas path | 22h 45m | 8d 2h |
| Second, First charge | 21h 45m | 7d 2h |
| Second, spread thin | 21h 45m | 5d 20h |

The attentive player's Novas here paid 17 stardust (it reached 33 stars before the check saw 30); the other player's paid 10 to 12. Star counts are checked every 15 minutes (half an hour for the second player). Staying to 38 stars takes the attentive player 4 to 5 hours more a run (22h all speed) for about three times the stardust, so staying is the better deal.

What was changed because of it:

- **Totality comes with every Nova.** As a tree star it was the only choice: with it the second run was 2.9× faster, without it 1.2 to 1.4×. First light now gives Dawn side.
- **A star that gives a corona upgrade gives it at once.** It used to arrive only at the next Nova, a whole run after it was paid for.

What it says about the layer:

- For the attentive player the second run is on target: 2.7× to 3.9× faster, whatever is bought.
- **For the player who looks in every half hour it is not: 1.1× to 1.65×.** World speed barely helps, because that player waits on their own visits: most of the run is the stretch from the first Eclipse to the Star forge, where every world is still rebuilt by hand.
- Leaving at 30 stars again and again does little: the third run is 1.0 to 1.4× faster than the second. Eighteen stars and five upgrades run out of things worth wanting. The layer needs somewhere to go, which is the new worlds.

## Next

**1. Stars that play the old worlds (needs Chase's yes, rule 4).** After a Nova the six worlds are old content. One notable above each constellation makes that world do its hand resets by itself: Cinder burns down, Tidewater storms, Grove falls, Clockwork rewinds, Hollow collapses, Stormfront passes, each at a multiple the player sets, as the Bookbinder already does for folds. The dial in each world stays manual. This fills the four empty constellations and is aimed at the 1.1× to 1.65× above.

**2. The first new world, as a region of the sky.** A path of about eight stars leaves the top of the middle and ends in one large star that opens the world. A player reaches it on the second or third Nova. It comes after Stormfront in the order, has its own constellation (so there are more than 48 stars, and stardust has somewhere to climb), and hands something back to older worlds. Two candidates:

- **Orrery** (recommended). Bodies on circular tracks around a lamp. You set how long each takes to go round. When bodies line up they pay, by how many are in line and how rarely that happens: short matching periods line up all the time for little, awkward ones line up seldom for a great deal. Resets fling the bodies off and leave new ones with new properties. The hand control is the periods. No other world is about timing several things against each other. It ties back by putting an older world on a track: while that body is in line, that world runs faster. (Clockwork has a part called the Orrery complication; one of the two needs another name.)
- **Loom**. Threads from the older worlds, woven a row at a time into cloth. Which thread goes next to which decides what the cloth is worth. Cutting the cloth is the reset. It leans on older worlds more, but choosing neighbours is already what Clockwork's train and Hollow's lattice are about.

**3. More of the tree around it**, with a second keystone. Test with new builds in `sim/nova.js`.

## The big tree (agreed 2026-12-21; every world's part built in v0.26)

**As built (v0.26)**: 125 stars, 161 stardust for all of it, in `src/sky.js`. Trunk 3; middle path up past two pairs of general wheels (Atlas prices and telescopes, then starlight and telescopes) with First light (every world 1.15x), Second light (+1 charge) and Fixed stars at the top; two arms of 4 with Dawn side and Dusk side at their forks; and for each world one or two small stars on the way in, its lock, and a wheel of nine small stars round a big one. Cinder's and Stormfront's locks are exactly 10 stardust away, what a first Nova at thirty stars pays; the others 11. The six locks are in `LOCKS.md`. Everything below is how it got there.

**Measured (v0.26)**, the second run against the first (attentive 2d 18h, AFK 9d 9h). Each build spends one Nova's stardust, 14 and 10.

| Second run | Attentive | AFK |
|---|---|---|
| Nothing (v0.17) | 2.24x | 1.26x |
| Left arm, Dawn side, start of the middle | 3.94x | 1.66x |
| Right arm, Dusk side, start of the middle | 4.00x | not run |
| Middle, then the Atlas wheel | 3.47x | not run |
| Middle, then telescopes | 3.18x | not run |
| Cinder's lock first | 3.14x | 1.07x |
| **Stormfront's lock first** | 4.26x | **2.48x** |
| Stardust upgrades only | 3.30x | not run |

Going for every lock, run by run: attentive 16h, 14h 30m, 15h 45m, 9h, 9h; AFK 3d 19h, 2d 20h, 2d 13h, 1d 16h. The attentive player gains about a sixth from all six worlds playing themselves (13h 32m against 16h 15m in a like-for-like run), nearly all of it Stormfront.

The AFK 1.07x for Cinder is the stand-in's doing, not the lock's: with the left arm it eclipses 61 to 65 times instead of 36 and sits between 16 and 20 stars for nearly three days, with or without the lock. Like for like, Cinder playing itself is worth 8 to 10 hours of that run, and over a day if its lock is already beaten when the run starts.

Stormfront is the lock to do first by a long way. That is because the AFK player's aimed strikes hold the cloud up until they look again.

Decided without Chase, since he asked for all of it at once: Dawn side moved from the middle to the left arm, with Dusk side opposite (he had been asked twice and not answered; measured below it evens the builds out). Worlds beaten play themselves completely.

Replaces points 1 and 3 of "Next". Chase drew it: one Start at the bottom, a trunk to a hub, two small general wheels up the middle, an arm each side. Each arm sends two paths down and one up to a large wheel per world (Cinder and Tidewater low left, Hollow and Stormfront low right, Grove up left, Clockwork up right). More general wheels above those, new worlds at the top. About 110 stars. The last star of a wheel is a big one, as in Path of Exile.

- **Prices** are flat: 1 for a small star, 3 for a big one, 2 for a lock. (Rising prices would make 110 stars cost over 3,000; a Nova pays 10 to 17 at 30 to 33 stars.)
- **Refund** stays free at each Nova.
- **Locks** (Chase's idea; an exception he made himself to "no challenge runs"). One per world, on a travel star beside its wheel, never on a main arm and not blocking the wheel. Buying it lets you start its challenge. A challenge covers one world until that world folds, can be given up and retried, and needs no quick reactions. Beaten once, it stays beaten through refunds, and gives that world's automation for good.
- **Automation**: the world does its own resets once the gain is a multiple the player sets. It may take over the world's hand control as well: by Nova the worlds are past content, and only the current layer has to stay manual (Chase, 2026-12-22). The Nova page lists all six, greyed out until their lock is beaten.
- **A lock must not lean on outside help**, or it is trivial late in a run and impossible early. During one, nothing from the Atlas, Eclipse or other worlds multiplies that world; game speed and its automation upgrades still work. So a build for that world makes it easier, and a run that has gone deep makes it faster: two ways to beat each.

### First slice (36 stars, 45 stardust)

| Part | Stars | What they do |
|---|---|---|
| Trunk | 3 small | Every world runs 1.03x faster |
| Middle path | 3 small, 1 big | Every world runs 1.03x faster; big: First light |
| Atlas wheel | 5 small, 1 big | Atlas upgrades cost 1.5x less; big: Old maps |
| Telescope wheel | 5 small, 1 big | Telescopes are 1.1x faster; big: Star memory |
| Left arm | 6 small | Cinder, Tidewater and Grove run 1.05x faster |
| Cinder wheel | 9 small, 1 big | 2x kindling heat x1.25, 2x ash gain x1.5, 2x embers 1.25x faster, ash bed power +0.01, flues +0.3% bellows strength, glass gain x1.5; big: Banked fire |
| Cinder's lock | 1 | Reach 4,900 degrees with 3 Ash upgrades at a time, no smelting (v0.25; see below) |

Further out, Wide field, Fixed stars and Lightning rod wait for the parts of the tree they belong to.

### What makes a lock good (agreed 2026-12-21, v0.25)

Chase: a constraint alone is lame, and a lock that anyone beats by buying what lights up is an event, not a challenge. But needing the right tree stars and the right choices inside is too much at once. So:

- **The answer is always inside the lock.** The tree makes it faster, never possible.
- **Waiting must not beat it.** A bad set-up stalls, a good one goes through, and trying again is cheap.
- **Limited places, a few upgrades made far stronger, and a trick to find.** The buffs are Chase's idea. They only exist inside the lock, so nothing else needs rebalancing, and they mark where to look. The world starts over when the lock ends.
- Each world's lock asks its own question, from a choice that world already has. Not "pick 3" six times.

**Cinder's**: 3 of 8 Ash upgrades at a time, 4,900 degrees. Without the buffs one set (Deep ash bed, Double bellows, Firebrick lining) was 2.5 times better than any other and swapping gained nothing, because a hotter fire also makes more ash. With Hot ashes at x5 a point it pays to gather ash with it and swap it out for the hot burn. Of 3,080 swaps, 41 come within twice the best time; all of them use Deep ash bed and Hot ashes. A warm hearth and Clinker are nearly useless, left as wrong answers.

In the built game, with 3 Cinder stars (damper never touched; using it well about halves the swap time in the fast copy):

| How it is played | Attentive 23x | Attentive 70x | AFK 23x | AFK 70x |
|---|---|---|---|---|
| First three on the page | 2d 3h | 17h | 2d 3h | 17h |
| Best single set | 10h 18m | 3h 23m | 10h 48m | 3h 53m |
| Swap once | 3h 8m | 1h 2m | 3h 37m | 1h 32m |
| Swap once, no Cinder stars | 4h 2m | 1h 19m | 4h 32m | 1h 49m |
| Swap once, all nine small stars | 1h 19m | 26m | 1h 49m | 1h 9m |

When to swap is forgiving: anywhere from 2e27 to 1e29 ash costs at most a quarter more time. `LOCK_PLAY=swap|stay|first` picks how the stand-in plays it.

### Measured before building

What one star is worth, Cinder on its own, attentive, 1x speed, time to shine: 2.17h with none, 1.82h to 2.04h with any one small star, 0.82h with the whole wheel.

Bans that do not work as a lock: bellows or kindling (Cinder never gets going), ash upgrades (stuck near 1,000 degrees), the damper (costs only 60 degrees).

The first lock numbers (3,422 degrees) were wrong: the test never unlocked embers. World-hours to reach a temperature with no smelting, in the built game with Falling ash:

| Cinder stars | 3,422 | 4,000 | 4,400 | **4,500** |
|---|---|---|---|---|
| 0 | 1.0 | 8.1 | 30.5 | **62.3** |
| 3 | 0.8 | 5.7 | 21.9 | **44.3** |
| 6 | 0.6 | 3.6 | 12.9 | **25.4** |
| Whole wheel | 0.4 | 2.5 | 9.8 | **18.1** |

What automation could be worth to the AFK player, second run, from a stand-in tending one world every few seconds. An upper limit: it also folds, buys and aims. Time to the Star forge:

| Tended | Star forge |
|---|---|
| Nothing | 4d 12h |
| Tidewater or Grove | 4d 12h to 4d 15h |
| Cinder, Clockwork or Hollow | 3d 22h to 3d 23h |
| **Stormfront** | **2d 5h** |
| All six | 1d 6h |

So Stormfront is the world to do second.

### Measured after building (v0.23)

The first version of the lock (4,500 degrees, no smelting, nothing to pick) inside a real run: attentive with 3 Cinder stars, 1h 55m begun after the first Eclipse (23x speed), 38m begun after the fifth (70x). Looking in every half hour with the whole wheel's small stars, 46m at 23x. That player's first Nova pays 10 and the lock is 11 away, so it is a second Nova goal for them.

The second run, against the first (attentive 2d 18h, AFK 9d 10h):

| Build | Attentive | AFK |
|---|---|---|
| Nothing | 2.24x | 1.26x |
| Middle, then left arm | 3.88x | 1.79x |
| Middle, then Atlas wheel | 4.33x | 1.79x |
| Middle, then telescopes | 4.00x | 1.71x |
| Cinder's lock and wheel | 2.8x | 1.31x |
| Stardust upgrades only | 3.30x | 1.06x |
| First charge | 2.61x | 1.33x |

**First light is too good**: everything with it is near 4x, everything without it is behind. Tried in a scratch copy: Dawn side as a big star where the left arm forks, and a plain 1.15x speed as the middle's big star.

| Build | Attentive | AFK |
|---|---|---|
| Middle, then left arm | 3.18x | 1.43x |
| Middle, then Atlas wheel | 3.47x | 1.13x |
| Middle, then telescopes | 3.18x | not run |
| Cinder's lock and wheel | 3.38x | 1.66x |
| Left arm and Cinder's wheel, no lock | 3.38x | not run |
| Stardust upgrades only | 3.30x | 1.06x |

Attentive builds then sit within a tenth of each other. For the AFK player Dawn side is still the thing to have, wherever it is; Dusk side on the right arm would give that side the same pull. Waiting for Chase.
