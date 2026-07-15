// GameOverScene.js - death screen
// git reset --hard HEAD. try again.
// offers to reload from last save or start fresh

class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0000');
        audioManager.stopMusic();

        // stack trace style death message
        const errorLines = [
            'FATAL ERROR: Player.hp reached 0',
            '    at CombatManager.enemyTurn (combat.js:245)',
            '    at BattleScene.doEnemyTurn (BattleScene.js:312)',
            '    at Timer.callback (phaser.js:42069)',
            '',
            'Process terminated with exit code 1',
        ];

        errorLines.forEach((line, i) => {
            this.add.text(50, 50 + i * 20, line, {
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#ff4444'
            });
        });

        // big game over text
        this.add.text(400, 260, 'SEGFAULT', {
            fontSize: '48px',
            fontFamily: 'monospace',
            color: '#ff0000',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(400, 310, 'Core dumped.', {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#cc0000'
        }).setOrigin(0.5);

        // options
        this.selectedOption = 0;
        this.options = [];

        if (SaveManager.hasSave()) {
            this.options.push({ label: 'git checkout -- . (Load Last Save)', action: 'load' });
        }
        this.options.push({ label: 'git init (New Game)', action: 'new' });
        this.options.push({ label: 'exit 0 (Quit to Menu)', action: 'menu' });

        this.optionTexts = this.options.map((opt, i) => {
            return this.add.text(400, 400 + i * 35, opt.label, {
                fontSize: '14px',
                fontFamily: 'monospace',
                color: i === 0 ? '#ffffff' : '#666666'
            }).setOrigin(0.5);
        });

        this.cursor = this.add.text(200, 400, '>', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#ff4444'
        });

        // input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.lastKeyTime = 0;
    }

    update(time) {
        if (time - this.lastKeyTime < 200) return;

        if (this.cursors.up.isDown) {
            this.selectedOption = (this.selectedOption - 1 + this.options.length) % this.options.length;
            this.updateSelection();
            this.lastKeyTime = time;
        } else if (this.cursors.down.isDown) {
            this.selectedOption = (this.selectedOption + 1) % this.options.length;
            this.updateSelection();
            this.lastKeyTime = time;
        } else if (this.spaceKey.isDown || this.enterKey.isDown) {
            this.selectOption();
            this.lastKeyTime = time;
        }
    }

    updateSelection() {
        this.optionTexts.forEach((t, i) => t.setColor(i === this.selectedOption ? '#ffffff' : '#666666'));
        this.cursor.y = 400 + this.selectedOption * 35;
        audioManager.menuSelect();
    }

    selectOption() {
        const action = this.options[this.selectedOption].action;
        audioManager.menuConfirm();

        switch (action) {
            case 'load':
                const saveData = SaveManager.load();
                if (saveData) {
                    SaveManager.applyLoad(saveData);
                    const sceneMap = { 'repository': 'RepositoryScene', 'forest': 'ForestScene', 'dungeon': 'DungeonScene' };
                    this.scene.start(sceneMap[window.gameState.currentArea] || 'RepositoryScene');
                }
                break;
            case 'new':
                // this will be handled by MenuScene's new game logic
                this.scene.start('MenuScene');
                break;
            case 'menu':
                this.scene.start('MenuScene');
                break;
        }
    }
}
