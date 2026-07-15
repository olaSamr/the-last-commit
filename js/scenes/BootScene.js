// BootScene.js - first scene that loads
// generates all sprites and shows a brief loading screen
// in a real game this would load actual assets but we're procedurally generating everything

class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // nothing to preload from files - we generate everything
        // but we need the scene context to create textures
    }

    create() {
        // show loading text while we generate sprites
        const loadText = this.add.text(400, 300, 'Compiling sprites...', {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#00ff00'
        }).setOrigin(0.5);

        // generate all sprite textures
        const generator = new SpriteGenerator(this);
        generator.generateAll();

        // brief delay so the player sees the loading screen (feels more authentic)
        this.time.delayedCall(500, () => {
            loadText.setText('Build successful. Launching...');
            this.time.delayedCall(300, () => {
                this.scene.start('MenuScene');
            });
        });
    }
}
