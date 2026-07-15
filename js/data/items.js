// items.js - all items in the game
// naming convention is programmer humor meets fantasy rpg

const ITEMS = {
    // === CONSUMABLES ===
    coffee: {
        id: 'coffee',
        name: 'Hot Coffee',
        type: 'consumable',
        description: 'Restores 30 HP. The lifeblood of any developer.',
        effect: { hp: 30 },
        price: 15,
        sprite: 'item_coffee'
    },
    strong_coffee: {
        id: 'strong_coffee',
        name: 'Triple Espresso',
        type: 'consumable',
        description: 'Restores 60 HP. Your hands might shake but at least you can code.',
        effect: { hp: 60 },
        price: 35,
        sprite: 'item_coffee'
    },
    energy_drink: {
        id: 'energy_drink',
        name: 'Monster Thread',
        type: 'consumable',
        description: 'Restores 40 HP and boosts attack by 3 for the battle.',
        effect: { hp: 40, tempAttack: 3 },
        price: 25,
        sprite: 'item_energy'
    },
    rubber_duck: {
        id: 'rubber_duck',
        name: 'Rubber Duck',
        type: 'consumable',
        description: 'Debug by explaining your problems to it. Cures status effects.',
        effect: { cureStatus: true },
        price: 20,
        sprite: 'item_duck'
    },
    stack_trace: {
        id: 'stack_trace',
        name: 'Stack Trace Scroll',
        type: 'consumable',
        description: 'Reveals enemy weaknesses. +50% damage on next hit.',
        effect: { revealWeakness: true },
        price: 30,
        sprite: 'item_scroll'
    },
    revert_commit: {
        id: 'revert_commit',
        name: 'git revert',
        type: 'consumable',
        description: 'Reverts last enemy action. Basically an undo button for combat.',
        effect: { revertDamage: true },
        price: 50,
        sprite: 'item_scroll'
    },

    // === WEAPONS ===
    basic_keyboard: {
        id: 'basic_keyboard',
        name: 'Membrane Keyboard',
        type: 'weapon',
        description: 'A basic keyboard. Mushy keys but it gets the job done.',
        attack: 5,
        price: 0,
        sprite: 'item_keyboard'
    },
    mech_keyboard: {
        id: 'mech_keyboard',
        name: 'Mechanical Keyboard',
        type: 'weapon',
        description: 'Cherry MX Blues. +12 ATK. Your coworkers hate you.',
        attack: 12,
        price: 80,
        sprite: 'item_keyboard'
    },
    ergonomic_keyboard: {
        id: 'ergonomic_keyboard',
        name: 'Ergonomic Split Board',
        type: 'weapon',
        description: '+18 ATK. Looks weird but hits different (literally).',
        attack: 18,
        price: 150,
        sprite: 'item_keyboard'
    },
    legendary_keyboard: {
        id: 'legendary_keyboard',
        name: 'Model M Battlecruiser',
        type: 'weapon',
        description: '+25 ATK. From 1984. Could survive a nuclear war. And has.',
        attack: 25,
        price: 300,
        sprite: 'item_keyboard'
    },

    // === ARMOR ===
    basic_hoodie: {
        id: 'basic_hoodie',
        name: 'Company Hoodie',
        type: 'armor',
        description: 'Free from onboarding. +3 DEF. Slightly worn.',
        defense: 3,
        price: 0,
        sprite: 'item_firewall'
    },
    noise_cancelling: {
        id: 'noise_cancelling',
        name: 'Noise Cancelling Headphones',
        type: 'armor',
        description: '+7 DEF. Blocks out distractions and enemy taunts.',
        defense: 7,
        price: 60,
        sprite: 'item_firewall'
    },
    firewall_shield: {
        id: 'firewall_shield',
        name: 'Personal Firewall',
        type: 'armor',
        description: '+12 DEF. Blocks malicious packets and physical attacks.',
        defense: 12,
        price: 120,
        sprite: 'item_firewall'
    },
    containerized_armor: {
        id: 'containerized_armor',
        name: 'Docker Container Suit',
        type: 'armor',
        description: '+18 DEF. Isolated from all external damage. Works on my machine.',
        defense: 18,
        price: 250,
        sprite: 'item_firewall'
    },

    // === KEY ITEMS ===
    sector7_key: {
        id: 'sector7_key',
        name: 'Sector 7 Access Token',
        type: 'key',
        description: 'JWT token granting access to Sector 7. Expires never (bad practice).',
        price: 0,
        sprite: 'item_key'
    },
    bridge_mutex: {
        id: 'bridge_mutex',
        name: 'Mutex Lock',
        type: 'key',
        description: 'A mutex that can synchronize the bridge threads. Handle with care.',
        price: 0,
        sprite: 'item_key'
    },
    legacy_docs: {
        id: 'legacy_docs',
        name: 'Ancient Documentation',
        type: 'key',
        description: 'Last updated 2009. Most of it is wrong but the architecture diagrams help.',
        price: 0,
        sprite: 'item_scroll'
    },
    admin_creds: {
        id: 'admin_creds',
        name: 'Root Credentials',
        type: 'key',
        description: 'username: admin, password: admin. Opens the Legacy Dungeon.',
        price: 0,
        sprite: 'item_key'
    }
};

// helper to get an item by id
function getItem(id) {
    return ITEMS[id] || null;
}
