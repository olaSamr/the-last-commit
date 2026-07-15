# The Last Commit

A 2D pixel art RPG where a developer gets trapped inside their own codebase. Fight bugs (literal pixel bugs), solve quests from programming concepts personified as NPCs, and defeat the final boss: a Legacy Monolith that hasn't been refactored since 2009.

## How to Play

Open `index.html` in a browser. That's it. No build step, no npm install, no webpack config from hell. Just double-click the file.

```bash
# or if you're fancy
open index.html
# or
python3 -m http.server 8080  # then go to localhost:8080
```

## Controls

| Key | Action |
|-----|--------|
| Arrow Keys | Move (tile-based) |
| Space/Enter | Interact / Advance dialogue / Select |
| I | Open inventory |
| S | Save game |
| ESC | Return to menu |

## Game Structure

Three areas, each progressively harder:

1. **The Repository** - Starting town. Safe paths, shops, NPCs with quests. Enemies spawn on the outskirts only. Think starter village but everything is named after git commands.

2. **The Dependency Forest** - Mid-game area. Denser encounters, tougher enemies (race conditions, memory leaks, infinite loops). The trees are literally curly braces. The ground is `import` statements.

3. **The Legacy Dungeon** - Final area. Written in a dead language by devs who left the company. The encounter rate is brutal. The final boss has 400 HP and takes 30% less damage from everything.

## Combat System

Turn-based, Final Fantasy-style but with keyboard shortcuts:
- **Attack** - basic hit using your equipped keyboard weapon
- **Skills** - unlocked every level (debug_strike, console.log, try/catch, unit_test, git_bisect, force_push, refactor, rm -rf /)
- **Items** - coffee heals HP, energy drinks buff attack, rubber ducks cure status effects
- **Defend** - try/catch reduces incoming damage by 50%
- **Flee** - 60% chance (bosses: 0%)

### Damage Formula
```
damage = (attacker_atk * skill_multiplier) - (defender_def * 0.5)
variance = +/- 15%
crit_chance = 10% (1.5x damage)
```

### Boss Patterns
Bosses cycle through a 4-move pattern. At 50% HP they enter phase 2 with a different (harder) pattern. The final boss also spawns minions in phase 2.

## Skills Learned By Level

| Level | Skill | Effect |
|-------|-------|--------|
| 1 | Debug Strike | 1.0x damage, bonus vs null-types |
| 2 | Console.log() | 1.2x damage, reliable |
| 3 | Try/Catch | Defensive stance, -50% incoming |
| 4 | Unit Test | 1.5x damage, +30% crit chance |
| 5 | Git Bisect | 1.8x damage, guaranteed hit |
| 6 | Force Push | 2.0x damage, ignores 50% armor |
| 7 | Refactor | 2.2x damage, bypasses boss fortification |
| 8 | rm -rf / | 3.0x damage, 20% recoil to self |

## Technical Details

- **Engine**: Phaser 3.60 (loaded via CDN)
- **Art**: Procedurally generated via Canvas API. Every sprite is drawn with `fillRect` and `fillText`. No external image files.
- **Audio**: Web Audio API oscillators. Every sound effect is synthesized in real-time. Sounds like a Game Boy and I'm not sorry.
- **Save System**: localStorage. Auto-saves on area transitions, manual save with S key.
- **Map System**: 25x19 tile grids at 32px per tile. Tile types encoded as integers in a 2D array.
- **No dependencies**: Zero npm packages. Zero build tools. One HTML file, a bunch of JS files, and a dream.

## Architecture (for the curious)

```
the-last-commit/
├── index.html          # entry point, loads phaser CDN + all scripts
├── js/
│   ├── main.js         # phaser config and global game state
│   ├── sprites.js      # procedural sprite generation (all art lives here)
│   ├── data/
│   │   ├── items.js    # all items, weapons, armor, key items
│   │   ├── enemies.js  # enemy stats, boss patterns, encounter tables
│   │   ├── npcs.js     # NPC data with conditional dialogue trees
│   │   ├── quests.js   # quest definitions and skill unlock table
│   │   └── maps.js     # 2D tile arrays for each area
│   ├── systems/
│   │   ├── audio.js    # Web Audio oscillator-based SFX and music
│   │   ├── save.js     # localStorage save/load with version migration
│   │   ├── inventory.js # item management, equipping, buying
│   │   ├── dialogue.js # typewriter text box system
│   │   └── combat.js   # turn-based battle engine with damage formulas
│   └── scenes/
│       ├── BootScene.js      # sprite generation and loading
│       ├── MenuScene.js      # title screen with matrix-style bg
│       ├── RepositoryScene.js # main exploration scene (base for all areas)
│       ├── ForestScene.js    # mid-game area
│       ├── DungeonScene.js   # final area
│       ├── BattleScene.js    # turn-based combat overlay
│       ├── DialogueScene.js  # full-screen story text
│       ├── InventoryScene.js # inventory + shop overlay
│       ├── GameOverScene.js  # death screen (styled as a stack trace)
│       └── VictoryScene.js   # ending screen
└── README.md           # you are here
```

## Design Philosophy

- The world IS code. The ground has syntax, trees are curly braces, water is a data stream.
- Every enemy is a real programming bug/concept. Their attacks make conceptual sense (memory leaks grow HP each turn, infinite loops hit multiple times, race conditions are fast).
- NPCs are programming tools/concepts personified. The Git Wizard tracks history, the Stack Overflow Oracle knows everything but marks your question as duplicate.
- Item names are dev humor. Your weapon is a keyboard. Your armor is noise-cancelling headphones. Health potions are coffee.
- The game over screen is a stack trace. Because of course it is.

## Estimated Playtime

20-40 minutes depending on how much you explore and how many side quests you do. The critical path is: get quest from PM -> clear quest -> get forest key -> explore forest -> find credentials -> enter dungeon -> beat final boss.

## Known "Features" (Not Bugs)

- The sprite generation uses `Math.random()` so some tiles look slightly different on each boot. This is intentional. It's procedural art.
- Boss music is just aggressive beeps. The Web Audio API was not designed for this but we persist.
- The game auto-saves before boss fights because losing to a boss and redoing 10 minutes of walking is not fun and I refuse to inflict that.
