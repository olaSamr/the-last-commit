// main.js - game entry point
// phaser config lives here. 800x600 felt right for a retro rpg that doesn't
// require squinting. pixel art mode means nearest-neighbor scaling.

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    pixelArt: true, // crucial - no antialiasing on our pixel sprites
    roundPixels: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 }, // top-down rpg, no gravity needed
            debug: false
        }
    },
    scene: [
        BootScene,
        MenuScene,
        RepositoryScene,
        ForestScene,
        DungeonScene,
        BattleScene,
        DialogueScene,
        InventoryScene,
        GameOverScene,
        VictoryScene
    ],
    // scale to fit the window while maintaining aspect ratio
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

// global game state - shared across all scenes
// this is basically our "store" without redux (thank god)
window.gameState = {
    player: {
        name: 'Dev',
        hp: 100,
        maxHp: 100,
        xp: 0,
        level: 1,
        attack: 10,
        defense: 5,
        speed: 8,
        x: 400,
        y: 450,
        facing: 'down',
        // skills the player unlocks
        skills: ['debug_strike'], // start with basic attack
    },
    inventory: [],
    equippedWeapon: null,
    equippedArmor: null,
    gold: 0,
    quests: {},
    completedQuests: [],
    flags: {}, // story flags for tracking progress
    currentArea: 'repository',
    defeatedBosses: [],
    totalPlayTime: 0,
    sessionStart: Date.now()
};

// fire it up
const game = new Phaser.Game(config);
