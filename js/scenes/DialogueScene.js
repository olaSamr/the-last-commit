// DialogueScene.js - standalone dialogue for cutscenes
// used for intro sequence and major story beats
// separate from the in-game dialogue manager for cases where we need full-screen text

class DialogueScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DialogueScene' });
    }

    init(data) {
        this.dialogueLines = data.lines || [];
        this.onComplete = data.onComplete || null;
        this.nextScene = data.nextScene || 'RepositoryScene';
        this.speaker = data.speaker || '';
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a1a');
        this.currentLine = 0;
        this.displayedText = '';
        this.charIndex = 0;
        this.typing = true;

        // text display
        this.speakerText = this.add.text(60, 250, this.speaker, {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#88ccff',
            fontStyle: 'bold'
        });

        this.bodyText = this.add.text(60, 280, '', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#e0e0e0',
            wordWrap: { width: 680 },
            lineSpacing: 6
        });

        this.promptText = this.add.text(400, 550, '[SPACE]', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#666'
        }).setOrigin(0.5).setVisible(false);

        // start typing first line
        this.typeCurrentLine();

        // input
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    typeCurrentLine() {
        if (this.currentLine >= this.dialogueLines.length) {
            this.endDialogue();
            return;
        }

        const text = this.dialogueLines[this.currentLine];
        this.displayedText = '';
        this.charIndex = 0;
        this.typing = true;
        this.promptText.setVisible(false);

        this.typeTimer = this.time.addEvent({
            delay: 25,
            callback: () => {
                if (this.charIndex < text.length) {
                    this.displayedText += text[this.charIndex];
                    this.bodyText.setText(this.displayedText);
                    this.charIndex++;
                    if (this.charIndex % 3 === 0) audioManager.textBlip();
                } else {
                    this.typing = false;
                    this.promptText.setVisible(true);
                    this.typeTimer.remove();
                }
            },
            loop: true
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            if (this.typing) {
                // skip to end
                this.typing = false;
                if (this.typeTimer) this.typeTimer.remove();
                this.displayedText = this.dialogueLines[this.currentLine];
                this.bodyText.setText(this.displayedText);
                this.promptText.setVisible(true);
            } else {
                // next line
                this.currentLine++;
                this.typeCurrentLine();
                audioManager.menuSelect();
            }
        }
    }

    endDialogue() {
        if (this.onComplete) this.onComplete();
        this.scene.start(this.nextScene);
    }
}
