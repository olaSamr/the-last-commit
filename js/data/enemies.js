// enemies.js - all the bugs you'll fight
// these are actual bugs. like, the programming kind. but also literal bugs.
// boss pattern cycles every 4 turns, phase 2 starts at half health

const ENEMIES = {
    // === REPOSITORY (easy area) ENEMIES ===
    null_pointer: {
        id: 'null_pointer',
        name: 'NullPointerException',
        sprite: 'enemy_null_pointer',
        hp: 30,
        maxHp: 30,
        attack: 8,
        defense: 2,
        speed: 6,
        xpReward: 15,
        goldReward: 8,
        level: 1,
        skills: ['dereference', 'undefined_access'],
        description: 'It points to nothing. And somehow that crashes everything.',
        weakness: 'null_check' // takes extra damage from debug-type attacks
    },
    syntax_error: {
        id: 'syntax_error',
        name: 'SyntaxError',
        sprite: 'enemy_syntax_error',
        hp: 25,
        maxHp: 25,
        attack: 10,
        defense: 1,
        speed: 9,
        xpReward: 12,
        goldReward: 6,
        level: 1,
        skills: ['unexpected_token', 'missing_semicolon'],
        description: 'A red squiggly line that gained sentience. Fast but fragile.'
    },
    off_by_one: {
        id: 'off_by_one',
        name: 'Off-By-One Error',
        sprite: 'enemy_null_pointer', // reuses sprite with color shift
        hp: 35,
        maxHp: 35,
        attack: 7,
        defense: 4,
        speed: 5,
        xpReward: 18,
        goldReward: 10,
        level: 2,
        skills: ['fence_post', 'boundary_violation'],
        description: 'Always one step ahead. Or behind. Never where you expect.'
    },

    // === FOREST (medium area) ENEMIES ===
    race_condition: {
        id: 'race_condition',
        name: 'Race Condition',
        sprite: 'enemy_race_condition',
        hp: 55,
        maxHp: 55,
        attack: 14,
        defense: 5,
        speed: 12,
        xpReward: 30,
        goldReward: 18,
        level: 3,
        skills: ['deadlock', 'data_race', 'thread_starvation'],
        description: 'Two threads fighting over the same resource. Unpredictable damage.'
    },
    memory_leak: {
        id: 'memory_leak',
        name: 'Memory Leak',
        sprite: 'enemy_memory_leak',
        hp: 70,
        maxHp: 70,
        attack: 10,
        defense: 8,
        speed: 3,
        xpReward: 35,
        goldReward: 22,
        level: 4,
        skills: ['heap_overflow', 'gc_pressure', 'oom_kill'],
        description: 'Keeps allocating HP each turn. Kill it fast or it becomes unstoppable.',
        // special mechanic: gains 5 HP each turn (up to max 120)
        passive: 'grows'
    },
    infinite_loop: {
        id: 'infinite_loop',
        name: 'Infinite Loop',
        sprite: 'enemy_infinite_loop',
        hp: 45,
        maxHp: 45,
        attack: 12,
        defense: 6,
        speed: 7,
        xpReward: 28,
        goldReward: 15,
        level: 3,
        skills: ['while_true', 'stack_overflow', 'cpu_burn'],
        description: 'while(true) { attack(); } - hits multiple times per turn sometimes.',
        passive: 'multiHit' // 30% chance to attack twice
    },
    deprecated_api: {
        id: 'deprecated_api',
        name: 'Deprecated API',
        sprite: 'enemy_deprecated',
        hp: 50,
        maxHp: 50,
        attack: 9,
        defense: 10,
        speed: 2,
        xpReward: 25,
        goldReward: 20,
        level: 3,
        skills: ['legacy_call', 'breaking_change', 'version_mismatch'],
        description: 'Should have been removed 3 versions ago. Still here. Still angry.'
    },

    // === DUNGEON (hard area) ENEMIES ===
    segfault: {
        id: 'segfault',
        name: 'Segmentation Fault',
        sprite: 'enemy_segfault',
        hp: 80,
        maxHp: 80,
        attack: 20,
        defense: 7,
        speed: 8,
        xpReward: 50,
        goldReward: 30,
        level: 5,
        skills: ['core_dump', 'signal_11', 'buffer_overflow'],
        description: 'Corrupts everything it touches. High damage, no mercy.'
    },
    spaghetti_code: {
        id: 'spaghetti_code',
        name: 'Spaghetti Code',
        sprite: 'enemy_memory_leak', // similar blob shape
        hp: 90,
        maxHp: 90,
        attack: 15,
        defense: 12,
        speed: 4,
        xpReward: 55,
        goldReward: 35,
        level: 6,
        skills: ['entangle', 'goto_hell', 'circular_dependency'],
        description: 'A tangled mess of logic. High defense because nobody can find where to hit it.',
        passive: 'tangled' // reduces incoming damage by 20%
    },
    zombie_process: {
        id: 'zombie_process',
        name: 'Zombie Process',
        sprite: 'enemy_null_pointer',
        hp: 60,
        maxHp: 60,
        attack: 16,
        defense: 4,
        speed: 3,
        xpReward: 40,
        goldReward: 25,
        level: 5,
        skills: ['respawn', 'orphan_attack', 'pid_overflow'],
        description: 'Dead but not gone. Has a 40% chance to revive once after being killed.',
        passive: 'undead'
    },

    // === BOSSES ===
    // boss pattern: 4-turn cycle, phase 2 at 50% hp
    boss_tech_debt: {
        id: 'boss_tech_debt',
        name: 'The Tech Debt Monster',
        sprite: 'boss_tech_debt',
        hp: 200,
        maxHp: 200,
        attack: 18,
        defense: 10,
        speed: 5,
        xpReward: 150,
        goldReward: 100,
        level: 4,
        isBoss: true,
        skills: ['accumulate', 'compound_interest', 'sprint_pressure', 'refactor_resist'],
        description: 'Born from years of "we\'ll fix it later." It\'s later now.',
        // turn 1: accumulate (buffs self), turn 2: compound_interest (scaling damage),
        // turn 3: sprint_pressure (heavy single hit), turn 4: normal attack
        // phase 2: adds 'deadline_crunch' that hits every turn for chip damage
        pattern: ['accumulate', 'compound_interest', 'sprint_pressure', 'attack'],
        phase2Pattern: ['deadline_crunch', 'compound_interest', 'sprint_pressure', 'accumulate']
    },
    boss_race_condition: {
        id: 'boss_race_condition',
        name: 'The Deadlock Dragon',
        sprite: 'boss_race_condition',
        hp: 250,
        maxHp: 250,
        attack: 22,
        defense: 8,
        speed: 14,
        xpReward: 200,
        goldReward: 150,
        level: 6,
        isBoss: true,
        skills: ['thread_fork', 'mutex_crush', 'priority_inversion', 'context_switch'],
        description: 'Multiple threads merged into one terrifying entity. Acts twice per round.',
        // attacks twice per round, pattern cycles differently
        pattern: ['thread_fork', 'mutex_crush', 'priority_inversion', 'context_switch'],
        phase2Pattern: ['thread_fork', 'thread_fork', 'mutex_crush', 'priority_inversion'],
        passive: 'doubleAction'
    },
    boss_legacy_monolith: {
        id: 'boss_legacy_monolith',
        name: 'The Legacy Monolith',
        sprite: 'boss_legacy_monolith',
        hp: 400,
        maxHp: 400,
        attack: 25,
        defense: 15,
        speed: 3,
        xpReward: 500,
        goldReward: 0, // final boss, no gold needed after
        level: 8,
        isBoss: true,
        skills: ['vendor_lock', 'migration_fail', 'undocumented_behavior', 'production_incident'],
        description: 'The original codebase. Written in a language nobody speaks anymore. It IS the system.',
        // slow but devastating. phase 2 spawns minions
        pattern: ['vendor_lock', 'undocumented_behavior', 'migration_fail', 'production_incident'],
        phase2Pattern: ['spawn_minion', 'production_incident', 'vendor_lock', 'undocumented_behavior'],
        passive: 'fortified' // takes 30% less damage from all sources
    }
};

// encounter tables for random battles by area
const ENCOUNTERS = {
    repository: [
        { enemies: ['null_pointer'], weight: 40 },
        { enemies: ['syntax_error'], weight: 35 },
        { enemies: ['null_pointer', 'syntax_error'], weight: 15 },
        { enemies: ['off_by_one'], weight: 10 }
    ],
    forest: [
        { enemies: ['race_condition'], weight: 25 },
        { enemies: ['memory_leak'], weight: 20 },
        { enemies: ['infinite_loop'], weight: 25 },
        { enemies: ['deprecated_api'], weight: 15 },
        { enemies: ['race_condition', 'infinite_loop'], weight: 10 },
        { enemies: ['memory_leak', 'deprecated_api'], weight: 5 }
    ],
    dungeon: [
        { enemies: ['segfault'], weight: 25 },
        { enemies: ['spaghetti_code'], weight: 20 },
        { enemies: ['zombie_process'], weight: 25 },
        { enemies: ['segfault', 'zombie_process'], weight: 15 },
        { enemies: ['spaghetti_code', 'segfault'], weight: 10 },
        { enemies: ['zombie_process', 'zombie_process'], weight: 5 }
    ]
};

// weighted random encounter selection
function getRandomEncounter(area) {
    const table = ENCOUNTERS[area] || ENCOUNTERS.repository;
    const totalWeight = table.reduce((sum, e) => sum + e.weight, 0);
    let roll = Math.random() * totalWeight;
    for (const encounter of table) {
        roll -= encounter.weight;
        if (roll <= 0) {
            return encounter.enemies.map(id => JSON.parse(JSON.stringify(ENEMIES[id])));
        }
    }
    // fallback - shouldn't reach here but defensive coding etc
    return [JSON.parse(JSON.stringify(ENEMIES.null_pointer))];
}
