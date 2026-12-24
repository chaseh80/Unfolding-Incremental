# The six locks, world by world

Built in v0.26 for a walkthrough with Chase; Tidewater's and Grove's were replaced in v0.27. Cinder and Stormfront he likes. The rest is not settled until he has played it.

Each lock is a puzzle for one world. Beating it makes that world play itself for good, and it stays beaten through refunds. 

**The test for a lock (Chase, 2026-12-22)**: it has to be "a different way to play and think about that world". In practice it takes a habit the player has in that world and makes it wrong, using that world's own parts and numbers. A puzzle dressed in the world's colours fails, however good a puzzle it is.

| World | The habit it breaks | The lock in one line |
|---|---|---|
| Cinder | Own every upgrade and leave them on | 3 Ash upgrades at a time, reach 4,900°C |
| Tidewater | Mend whichever half lags | 2e13 salt in one tide, with 10 tides |
| Grove | Let a forest get old before it falls | 1e45 trees in 10 seasons |
| Clockwork | Sort the train for one direction | One train worth ×30,000,000 forwards and backwards |
| Hollow | Go down a column | A lattice worth ×100,000,000 on 28 facets |
| Stormfront | Strike the ground until it stops paying | A strike of 1e30 with 10 strikes |

Cinder's is played in Cinder itself and takes game time. The other five are played on a board of their own, a **Lock** tab on the world's page: no waiting, the world carries on underneath, and trying costs nothing.

The rules they all follow: the answer is always inside the lock, waiting never beats it, and the tree makes it easier but is never needed. Every 5 stars of a world's own wheel help (an extra tide, season, strike, 2 facets, or a goal a third lower; a whole wheel helps twice).

## Trying them

With the server running on 8321, these open straight into each one. They use test saves and leave the real save alone.

- Tidewater: http://localhost:8321/?devsave=sim/out/save-lock-tidewater.txt
- Grove: http://localhost:8321/?devsave=sim/out/save-lock-grove.txt
- Clockwork: http://localhost:8321/?devsave=sim/out/save-lock-clockwork.txt
- Hollow: http://localhost:8321/?devsave=sim/out/save-lock-hollow.txt
- Stormfront: http://localhost:8321/?devsave=sim/out/save-lock-stormfront.txt
- Cinder, partway in: http://localhost:8321/?devsave=sim/out/save-tree-trial.txt
- The Nova page with all six ready to begin: http://localhost:8321/?devsave=sim/out/save-locks.txt
- The tree just after a first Nova, 17 stardust: http://localhost:8321/?devsave=sim/out/save-tree-new.txt

## What to decide, world by world

**Cinder.** Settled in v0.25. It is the only one that takes hours; the other five take minutes. Is that a good odd one out, or should it become a board too?

**Tidewater.** The first version was Mastermind with tides painted on; Chase: "it has literally nothing to do with tidewater". Now: before each of 10 tides all the salt goes into channels, pans, pools or the moon, and the sluice is stuck half open, so nothing evens the halves up. A tide leaves whatever did least. Pools and moon are far stronger than usual. Every order was played (1,048,576): mending what lags reaches 1e6, taking turns 1e12.6, always the best next tide 1e13.1, and 290 reach 2e13. Tried and dropped: a limited amount of sea with the length of each tide to choose, where the answer was always short tides and one long one.

**Grove.** The first version was a clearing to plant, a nice board that had nothing to do with roots, canopy or seed. Now: 10 seasons, each spent on roots, canopy, seed, or felling the forest, which starts again from one tree with richer sap. Every order was played (278,125): no forest that is never felled passes 1e22.5, felling once stops at 1e44.4, and 141 orders reach 1e45. Tried and dropped: seasons without felling, where turn about with roots last always won.

**Clockwork.** The world's own puzzle with one new rule: the train is also read from right to left, where a flywheel does a governor's job, the worm stops its other neighbour and the pinion copies the other way. The best one-way train is worth 2.9 billion forwards and 53,000 backwards. 4 of 181,440 trains win. Always making the best single swap gets there 14% of the time. The answer never changes, so it can be looked up.

**Hollow.** Same lattice, some nodes do something else (picked out in the text). Going straight down any column ends hundreds of times short. 125 builds are possible and 2 win. The answer never changes.

**Stormfront.** Seven places to strike, and every record makes the storm stronger. Early is small, late is wasted. Always taking the best-looking next strike ends at 1e23, taking turns between the ground and everything else at 1e26, the best order found 1e35. More than 11,000 orders reach 1e30.

## What each world does once beaten

It plays completely: buying, resets, and its hand control as well (the damper, the tides, the sap, the train, the lattice, the mast and letting aimed strikes go). It does not fold, and leaves what the Eclipse expansions add (reef, heartwood, complications, the sky) to the player. On the Nova page each has an on switch and how big a gain it resets for; Stormfront also has how long it holds a strike the player aimed.

## Answers (spoilers)

- Cinder: gather ash with Deep ash bed, Hot ashes and Firebrick lining. Past about 1e28 ash swap to Deep ash bed, Charcoal clamp and Firebrick lining.
- Clockwork: brass, ratchet, brass, governor, idler, flywheel, escapement, worm.
- Hollow: Slow growth, Strata, West bridge, Prism, East bridge, Salt seam, Seed bed, Resonance.
- Stormfront: mast, Cinder, Tidewater, ground, Clockwork, ground, Hollow, Grove, ground, ground.
- Tidewater: pools, channels, pans, pools, moon, pools, pans, moon, moon, channels.
- Grove: canopy, roots, seed, fell, canopy, roots, seed, fell, canopy, roots.
