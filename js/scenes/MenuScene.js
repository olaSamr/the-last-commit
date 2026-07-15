// MenuScene.js - title screen and main menu
// has that retro game feel with blinking "press start" energy
// also handles continue/new game selection

class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
        this.selectedOption = 0;
        this.menuOptions = [];
    }

    create() {
        audioManager.init();

        // background - dark with falling code (matrix style but tasteful)
        this.cameras.main.setBackgroundColor('#0a0a1a');

        // falling code effect
        this.codeParticles = [];
        for (let i = 0; i < 30; i++) {
            const symbols = ['{', '}', ';', '//', '()', '[]', '=>', '&&', '||', '!=', '++', '--'];
            const text = this.add.text(
                Math.random() * 800,
                Math.random() * 600,
                symbols[Math.floor(Math.random() * symbols.length)],
                {
                    fontSize: `${8 + Math.random() * 8}px`,
                    fontFamily: 'monospace',
                    color: `rgba(0, ${100 + Math.floor(Math.random() * 155)}, 0, ${0.2 + Math.random() * 0.3})`
                }
            );
            this.codeParticles.push({
                text,
                speed: 0.3 + Math.random() * 0.7
            });
        }

        // title
        this.add.text(400, 120, 'THE LAST COMMIT', {
            fontSize: '42px',
            fontFamily: 'monospace',
            color: '#00ff88',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // subtitle
        this.add.text(400, 170, 'A Developer\'s RPG', {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#668866'
        }).setOrigin(0.5);

        // tagline
        this.add.text(400, 200, '// trapped in your own codebase', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#444466'
        }).setOrigin(0.5);

        // menu options
        this.menuOptions = [];
        const hasSave = SaveManager.hasSave();

        if (hasSave) {
            const saveInfo = SaveManager.getSaveInfo();
            this.menuOptions.push({
                label: `Continue (Lv.${saveInfo.level} - ${saveInfo.area})`,
                action: 'continue'
            });
        }

        this.menuOptions.push({ label: 'New Game', action: 'new' });
        this.menuOptions.push({ label: `Sound: ON`, action: 'sound' });
        this.menuOptions.push({ label: `Music: ON`, action: 'music' });

        // render menu options
        this.optionTexts = [];
        this.menuOptions.forEach((option, i) => {
            const y = 320 + i * 40;
            const text = this.add.text(400, y, option.label, {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: i === 0 ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
            this.optionTexts.push(text);
        });

        // cursor indicator
        this.cursor = this.add.text(280, 320, '>', {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#00ff88'
        }).setOrigin(0.5);

        // blinking cursor effect
        this.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => {
                this.cursor.setVisible(!this.cursor.visible);
            }
        });

        // controls hint
        this.add.text(400, 560, 'Arrow Keys: Move | Space/Enter: Select | I: Inventory | S: Save', {
            fontSize: '10px',
            fontFamily: 'monospace',
            color: '#444444'
        }).setOrigin(0.5);

        // credits
        this.add.text(400, 585, 'v1.0 // made with phaser 3 and procedural pixel art', {
            fontSize: '9px',
            fontFamily: 'monospace',
            color: '#333333'
        }).setOrigin(0.5);

        // keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // prevent key repeat spam
        this.lastKeyTime = 0;
        this.keyDelay = 200;
    }

    update(time) {
        // animate falling code
        this.codeParticles.forEach(p => {
            p.text.y += p.speed;
            if (p.text.y > 620) {
                p.text.y = -20;
                p.text.x = Math.random() * 800;
            }
        });

        // menu navigation with debounce
        if (time - this.lastKeyTime < this.keyDelay) return;

        if (this.cursors.up.isDown) {
            this.selectedOption = (this.selectedOption - 1 + this.menuOptions.length) % this.menuOptions.length;
            this.updateCursor();
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.down.isDown) {
            this.selectedOption = (this.selectedOption + 1) % this.menuOptions.length;
            this.updateCursor();
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.enterKey.isDown || this.spaceKey.isDown) {
            this.selectOption();
            this.lastKeyTime = time;
        }
    }

    updateCursor() {
        this.cursor.y = 320 + this.selectedOption * 40;
        this.optionTexts.forEach((text, i) => {
            text.setColor(i === this.selectedOption ? '#ffffff' : '#666666');
        });
    }

    selectOption() {
        const action = this.menuOptions[this.selectedOption].action;
        audioManager.menuConfirm();

        switch (action) {
            case 'continue':
                const saveData = SaveManager.load();
                if (saveData) {
                    SaveManager.applyLoad(saveData);
                    this.startGame();
                }
                break;

            case 'new':
                // reset game state to defaults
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
                        skills: ['debug_strike'],
                    },
                    inventory: ['coffee', 'coffee'],
                    equippedWeapon: 'basic_keyboard',
                    equippedArmor: 'basic_hoodie',
                    gold: 25,
                    quests: {},
                    completedQuests: [],
                    flags: {},
                    currentArea: 'repository',
                    defeatedBosses: [],
                    totalPlayTime: 0,
                    sessionStart: Date.now()
                };
                this.startGame();
                break;

            case 'sound':
                const soundOn = audioManager.toggleSound();
                this.optionTexts[this.selectedOption].setText(`Sound: ${soundOn ? 'ON' : 'OFF'}`);
                break;

            case 'music':
                const musicOn = audioManager.toggleMusic();
                this.optionTexts[this.selectedOption].setText(`Music: ${musicOn ? 'ON' : 'OFF'}`);
                break;
        }
    }

    startGame() {
        const area = window.gameState.currentArea;
        const sceneMap = {
            'repository': 'RepositoryScene',
            'forest': 'ForestScene',
            'dungeon': 'DungeonScene'
        };
        this.scene.start(sceneMap[area] || 'RepositoryScene');
    }
}
