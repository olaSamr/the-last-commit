// VictoryScene.js - you beat the game!
// the monolith is defeated. the last commit has been merged.
// credits roll with programming jokes because of course they do.

class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VictoryScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a1a0a');
        audioManager.stopMusic();
        audioManager.bossDefeat();

        const totalTime = window.gameState.totalPlayTime + (Date.now() - window.gameState.sessionStart);

        // victory announcement
        this.add.text(400, 50, 'BUILD SUCCESSFUL', {
            fontSize: '36px',
            fontFamily: 'monospace',
            color: '#00ff88',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(400, 90, 'All tests passing. Pipeline green.', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#44aa44'
        }).setOrigin(0.5);

        // story conclusion
        const story = [
            "The Legacy Monolith crumbles.",
            "Its ancient code dissolves into clean, modern abstractions.",
            "The codebase is finally free of its technical debt.",
            "",
            "And you... you find yourself back at your terminal.",
            "The clock reads 3:47 AM. Your coffee is cold.",
            "But the build is green. The PR is approved.",
            "",
            "You type the final command:",
            "",
            "  $ git push origin main",
            "",
            "The Last Commit has been merged."
        ];

        story.forEach((line, i) => {
            this.add.text(400, 140 + i * 22, line, {
                fontSize: '12px',
                fontFamily: 'monospace',
                color: line.startsWith('  $') ? '#00ff88' : '#cccccc'
            }).setOrigin(0.5);
        });

        // stats
        const statsY = 440;
        this.add.text(400, statsY, '--- COMMIT LOG ---', {
            fontSize: '14px', fontFamily: 'monospace', color: '#888888'
        }).setOrigin(0.5);

        const stats = [
            `Level: ${window.gameState.player.level}`,
            `Play Time: ${SaveManager.formatPlayTime(totalTime)}`,
            `Bosses Defeated: ${window.gameState.defeatedBosses.length}`,
            `Quests Completed: ${window.gameState.completedQuests.length}`,
        ];

        stats.forEach((stat, i) => {
            this.add.text(400, statsY + 25 + i * 18, stat, {
                fontSize: '11px', fontFamily: 'monospace', color: '#aaaaaa'
            }).setOrigin(0.5);
        });

        // play again prompt
        this.add.text(400, 565, 'Press SPACE to return to menu', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#666666'
        }).setOrigin(0.5);

        // delete save on victory (new game+ could be added later)
        SaveManager.deleteSave();

        // input
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.scene.start('MenuScene');
        }
    }
}
