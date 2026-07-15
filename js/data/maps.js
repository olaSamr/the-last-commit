// maps.js - tile map data for each area
// 25x19 tiles at 32px each = 800x608 (close enough to 800x600)
// legend: 0=ground, 1=wall, 2=tree, 3=water, 4=path, 5=building, 6=portal, 7=chest, 8=sign
// each area is a 2D array. phaser renders these as tilemaps.

const MAP_WIDTH = 25;
const MAP_HEIGHT = 19;

const MAPS = {
    repository: {
        name: 'The Repository',
        encounterRate: 0.03, // 3% per step in grass - low for starting area
        tiles: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,2,0,0,0,0,0,4,0,0,0,0,0,0,2,0,0,0,0,0,0,1],
            [1,0,5,5,0,0,0,0,0,0,4,0,0,0,5,5,0,0,0,0,0,2,0,0,1],
            [1,0,5,5,0,0,0,0,0,0,4,0,0,0,5,5,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,4,4,4,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,2,0,0,0,0,0,0,4,4,8,4,4,0,0,0,0,0,2,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,4,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,4,0,0,0,4,0,0,0,0,0,0,0,0,0,7,0,1],
            [1,0,0,0,5,0,0,0,4,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,5,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,7,0,0,0,0,0,0,0,0,1],
            [1,2,0,0,0,0,0,2,0,0,4,0,0,0,0,0,0,0,0,2,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,2,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,6,1],
            [1,0,0,0,2,0,0,0,0,0,4,0,0,0,0,0,2,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        // npcs placed by their x,y from the NPC data
        npcs: ['git_wizard', 'project_manager', 'shopkeeper', 'oracle', 'linter'],
        // portal at (23, 16) leads to forest
        portals: [
            { x: 23, y: 16, target: 'forest', spawnX: 1, spawnY: 9 }
        ],
        chests: [
            { x: 22, y: 8, item: 'coffee', opened: false },
            { x: 15, y: 12, item: 'energy_drink', opened: false }
        ],
        signs: [
            { x: 10, y: 6, text: 'Welcome to The Repository.\nA safe place to commit.\n(East exit: Dependency Forest)' }
        ],
        encounterZones: {
            // only encounter bugs in the outskirts (rows 0-3 and 14-18)
            isEncounterTile: (x, y) => {
                return (y <= 3 || y >= 14 || x <= 2 || x >= 20) &&
                       MAPS.repository.tiles[y][x] === 0;
            }
        }
    },

    forest: {
        name: 'The Dependency Forest',
        encounterRate: 0.06, // 6% - more dangerous
        tiles: [
            [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
            [2,0,0,0,2,0,0,0,0,2,0,0,0,0,2,0,0,0,0,2,0,0,0,0,2],
            [2,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,2,0,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2],
            [2,0,0,2,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,3,3,0,0,2],
            [2,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,3,3,3,3,3,0,2],
            [2,0,0,0,0,0,2,0,0,0,0,4,4,4,4,4,0,0,0,3,3,3,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,4,4,0,0,0,4,4,0,0,0,0,0,0,0,2],
            [6,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,4,4,4,4,4,4,4,4,6],
            [2,0,0,0,0,0,0,0,0,0,4,4,0,0,0,4,4,0,0,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0,0,2],
            [2,0,0,0,7,0,0,0,2,0,0,0,0,8,0,0,0,0,2,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,0,2],
            [2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,2,0,0,0,0,2,0,0,0,0,0,2,0,0,0,0,0,2],
            [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
            [2,0,0,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,0,2,0,0,0,2],
            [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2]
        ],
        npcs: ['docker_whale', 'forest_shopkeeper', 'mutex_guard'],
        portals: [
            { x: 0, y: 9, target: 'repository', spawnX: 22, spawnY: 16 },
            { x: 24, y: 9, target: 'dungeon', spawnX: 1, spawnY: 9, requires: 'has_admin_creds' }
        ],
        chests: [
            { x: 4, y: 12, item: 'strong_coffee', opened: false },
            { x: 22, y: 13, item: 'revert_commit', opened: false }
        ],
        signs: [
            { x: 13, y: 12, text: 'The Dependency Forest\nnode_modules goes deep here\nWatch for memory leaks' }
        ],
        encounterZones: {
            isEncounterTile: (x, y) => {
                const tile = MAPS.forest.tiles[y]?.[x];
                return tile === 0; // any open ground in forest is dangerous
            }
        },
        // boss encounter triggers at specific location
        bossZone: { x: 20, y: 5, boss: 'boss_tech_debt', flag: 'beat_tech_debt' }
    },

    dungeon: {
        name: 'The Legacy Dungeon',
        encounterRate: 0.08, // 8% - very dangerous
        tiles: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,0,0,0,1,1,0,0,0,1,1,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,7,0,1],
            [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0,0,0,1],
            [6,4,4,4,4,4,4,4,4,4,4,0,0,0,4,4,4,4,4,4,4,4,4,0,1],
            [1,0,0,0,0,0,0,0,0,0,4,4,4,4,4,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1],
            [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,1,1,0,0,0,1,1,0,0,0,1,1,0,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,7,0,1,0,0,0,0,0,0,8,0,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        npcs: ['legacy_dev', 'dungeon_shopkeeper'],
        portals: [
            { x: 0, y: 9, target: 'forest', spawnX: 23, spawnY: 9 }
        ],
        chests: [
            { x: 22, y: 5, item: 'legendary_keyboard', opened: false },
            { x: 2, y: 16, item: 'revert_commit', opened: false }
        ],
        signs: [
            { x: 11, y: 16, text: '// HERE BE DRAGONS\n// Last modified: 2009\n// Author: unknown (left company)' }
        ],
        encounterZones: {
            isEncounterTile: (x, y) => {
                const tile = MAPS.dungeon.tiles[y]?.[x];
                return tile === 0;
            }
        },
        // final boss in the back room
        bossZone: { x: 22, y: 9, boss: 'boss_legacy_monolith', flag: 'beat_monolith' },
        // mid-boss
        midBossZone: { x: 12, y: 3, boss: 'boss_race_condition', flag: 'beat_deadlock_dragon' }
    }
};

// helper to get tile type at position
function getTileAt(area, x, y) {
    const map = MAPS[area];
    if (!map || y < 0 || y >= MAP_HEIGHT || x < 0 || x >= MAP_WIDTH) return 1; // walls
    return map.tiles[y][x];
}

// check if a tile is walkable
function isWalkable(area, x, y) {
    const tile = getTileAt(area, x, y);
    // 0=ground, 4=path, 6=portal, 8=sign are walkable
    return tile === 0 || tile === 4 || tile === 6 || tile === 7 || tile === 8;
}
