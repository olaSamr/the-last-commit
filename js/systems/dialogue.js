// dialogue.js - NPC text box system
// the typewriter effect makes everything feel more dramatic
// even "here's your quest" feels epic at 30ms per character

class DialogueManager {
    constructor(scene) {
        this.scene = scene;
        this.active = false;
        this.currentText = [];
        this.currentIndex = 0;
        this.displayedText = '';
        this.charIndex = 0;
        this.typing = false;
        this.typeSpeed = 25; // ms per character
        this.onComplete = null;
        this.typeTimer = null;

        // UI elements
        this.box = null;
        this.nameText = null;
        this.bodyText = null;
        this.continuePrompt = null;
    }

    // create the dialogue box UI (call once per scene)
    createUI() {
        const width = 720;
        const height = 140;
        const x = 40;
        const y = 430;

        // semi-transparent dark box
        this.box = this.scene.add.graphics();
        this.box.fillStyle(0x0a0a1a, 0.92);
        this.box.fillRoundedRect(x, y, width, height, 8);
        this.box.lineStyle(2, 0x4a4a8a, 1);
        this.box.strokeRoundedRect(x, y, width, height, 8);
        this.box.setScrollFactor(0);
        this.box.setDepth(1000);
        this.box.setVisible(false);

        // NPC name label
        this.nameText = this.scene.add.text(x + 16, y + 8, '', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#88ccff',
            fontStyle: 'bold'
        });
        this.nameText.setScrollFactor(0);
        this.nameText.setDepth(1001);
        this.nameText.setVisible(false);

        // dialogue body text
        this.bodyText = this.scene.add.text(x + 16, y + 30, '', {
            fontSize: '13px',
            fontFamily: 'monospace',
            color: '#e0e0e0',
            wordWrap: { width: width - 32 },
            lineSpacing: 4
        });
        this.bodyText.setScrollFactor(0);
        this.bodyText.setDepth(1001);
        this.bodyText.setVisible(false);

        // "press space to continue" prompt
        this.continuePrompt = this.scene.add.text(x + width - 180, y + height - 24, '[SPACE] continue', {
            fontSize: '10px',
            fontFamily: 'monospace',
            color: '#666'
        });
        this.continuePrompt.setScrollFactor(0);
        this.continuePrompt.setDepth(1001);
        this.continuePrompt.setVisible(false);
    }

    // start a dialogue sequence
    start(npcName, texts, onComplete) {
        this.active = true;
        this.currentText = texts;
        this.currentIndex = 0;
        this.onComplete = onComplete;

        this.box.setVisible(true);
        this.nameText.setVisible(true);
        this.nameText.setText(npcName);
        this.bodyText.setVisible(true);
        this.continuePrompt.setVisible(false);

        this.showCurrentLine();
    }

    // display current line with typewriter effect
    showCurrentLine() {
        const text = this.currentText[this.currentIndex];
        this.displayedText = '';
        this.charIndex = 0;
        this.typing = true;
        this.bodyText.setText('');
        this.continuePrompt.setVisible(false);

        // typewriter timer
        if (this.typeTimer) this.typeTimer.remove();
        this.typeTimer = this.scene.time.addEvent({
            delay: this.typeSpeed,
            callback: () => {
                if (this.charIndex < text.length) {
                    this.displayedText += text[this.charIndex];
                    this.bodyText.setText(this.displayedText);
                    this.charIndex++;

                    // blip sound every few characters (not every one, that'd be annoying)
                    if (this.charIndex % 3 === 0) {
                        audioManager.textBlip();
                    }
                } else {
                    this.typing = false;
                    this.continuePrompt.setVisible(true);
                    this.typeTimer.remove();
                }
            },
            loop: true
        });
    }

    // advance dialogue (called on space press)
    advance() {
        if (!this.active) return;

        if (this.typing) {
            // skip to end of current line
            this.typing = false;
            if (this.typeTimer) this.typeTimer.remove();
            this.displayedText = this.currentText[this.currentIndex];
            this.bodyText.setText(this.displayedText);
            this.continuePrompt.setVisible(true);
            return;
        }

        // move to next line
        this.currentIndex++;
        audioManager.menuSelect();

        if (this.currentIndex >= this.currentText.length) {
            // dialogue complete
            this.close();
        } else {
            this.showCurrentLine();
        }
    }

    // close dialogue box
    close() {
        this.active = false;
        if (this.typeTimer) this.typeTimer.remove();

        this.box.setVisible(false);
        this.nameText.setVisible(false);
        this.bodyText.setVisible(false);
        this.continuePrompt.setVisible(false);

        if (this.onComplete) {
            this.onComplete();
            this.onComplete = null;
        }
    }

    // check if dialogue is currently active
    isActive() {
        return this.active;
    }

    // cleanup
    destroy() {
        if (this.typeTimer) this.typeTimer.remove();
        if (this.box) this.box.destroy();
        if (this.nameText) this.nameText.destroy();
        if (this.bodyText) this.bodyText.destroy();
        if (this.continuePrompt) this.continuePrompt.destroy();
    }
}
