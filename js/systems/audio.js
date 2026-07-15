// audio.js - procedural sound effects using Web Audio API
// no audio files needed. we synthesize everything from oscillators.
// it sounds like a gameboy had a baby with a dial-up modem. on purpose.

class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicEnabled = true;
        this.volume = 0.3;
        this.musicVolume = 0.15;
        this.currentMusic = null;
        this.musicInterval = null;
    }

    // lazy init - browsers require user interaction before audio context
    init() {
        if (this.ctx) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio not available. Playing in silence like a mime.');
            this.enabled = false;
        }
    }

    // base oscillator helper - creates a tone at frequency for duration
    playTone(freq, duration, type = 'square', volumeMod = 1) {
        if (!this.enabled || !this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(this.volume * volumeMod, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duration);
    }

    // play a sequence of notes with timing
    playSequence(notes, tempo = 150) {
        if (!this.enabled || !this.ctx) return;
        notes.forEach(([freq, duration, delay], i) => {
            setTimeout(() => {
                this.playTone(freq, duration / 1000, 'square', 0.6);
            }, delay || (i * tempo));
        });
    }

    // === SOUND EFFECTS ===

    // menu select boop
    menuSelect() {
        this.init();
        this.playTone(440, 0.08, 'square', 0.5);
        setTimeout(() => this.playTone(660, 0.08, 'square', 0.5), 50);
    }

    // menu confirm
    menuConfirm() {
        this.init();
        this.playTone(523, 0.06, 'square', 0.5);
        setTimeout(() => this.playTone(659, 0.06, 'square', 0.5), 60);
        setTimeout(() => this.playTone(784, 0.1, 'square', 0.5), 120);
    }

    // menu cancel / back
    menuCancel() {
        this.init();
        this.playTone(330, 0.08, 'square', 0.4);
        setTimeout(() => this.playTone(220, 0.12, 'square', 0.4), 60);
    }

    // footstep - quiet click
    footstep() {
        this.init();
        const freq = 100 + Math.random() * 50;
        this.playTone(freq, 0.03, 'triangle', 0.2);
    }

    // dialogue text appearing character by character
    textBlip() {
        this.init();
        const freq = 300 + Math.random() * 100;
        this.playTone(freq, 0.02, 'square', 0.15);
    }

    // player attack hit
    attackHit() {
        this.init();
        this.playTone(200, 0.05, 'sawtooth', 0.6);
        setTimeout(() => this.playTone(150, 0.08, 'sawtooth', 0.4), 30);
        setTimeout(() => this.playTone(80, 0.12, 'sawtooth', 0.3), 60);
    }

    // enemy attack
    enemyAttack() {
        this.init();
        this.playTone(400, 0.06, 'sawtooth', 0.5);
        setTimeout(() => this.playTone(200, 0.1, 'sawtooth', 0.4), 40);
    }

    // critical hit - more dramatic
    criticalHit() {
        this.init();
        this.playTone(600, 0.04, 'sawtooth', 0.7);
        setTimeout(() => this.playTone(800, 0.04, 'square', 0.6), 30);
        setTimeout(() => this.playTone(400, 0.06, 'sawtooth', 0.5), 60);
        setTimeout(() => this.playTone(100, 0.15, 'sawtooth', 0.4), 90);
    }

    // heal sound - ascending pleasant tones
    heal() {
        this.init();
        this.playSequence([
            [523, 80, 0],
            [587, 80, 80],
            [659, 80, 160],
            [784, 120, 240]
        ]);
    }

    // damage taken
    playerHurt() {
        this.init();
        this.playTone(150, 0.1, 'sawtooth', 0.6);
        setTimeout(() => this.playTone(100, 0.15, 'sawtooth', 0.5), 80);
    }

    // enemy defeated
    enemyDefeat() {
        this.init();
        this.playSequence([
            [400, 60, 0],
            [500, 60, 60],
            [600, 60, 120],
            [800, 150, 180]
        ]);
    }

    // level up fanfare
    levelUp() {
        this.init();
        this.playSequence([
            [523, 80, 0],    // C
            [587, 80, 100],  // D
            [659, 80, 200],  // E
            [784, 80, 300],  // G
            [880, 80, 400],  // A
            [1047, 200, 500] // C octave up
        ]);
    }

    // chest open
    chestOpen() {
        this.init();
        this.playSequence([
            [262, 100, 0],
            [330, 100, 100],
            [392, 100, 200],
            [523, 200, 300]
        ]);
    }

    // quest complete
    questComplete() {
        this.init();
        this.playSequence([
            [523, 100, 0],
            [659, 100, 120],
            [784, 100, 240],
            [1047, 100, 360],
            [784, 100, 480],
            [1047, 300, 600]
        ]);
    }

    // boss appear - ominous
    bossAppear() {
        this.init();
        this.playTone(80, 0.5, 'sawtooth', 0.6);
        setTimeout(() => this.playTone(60, 0.5, 'sawtooth', 0.5), 400);
        setTimeout(() => this.playTone(40, 0.8, 'sawtooth', 0.4), 800);
    }

    // boss defeated - triumphant
    bossDefeat() {
        this.init();
        const notes = [523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1397];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.15, 'square', 0.5), i * 80);
        });
    }

    // game over
    gameOver() {
        this.init();
        this.playSequence([
            [400, 200, 0],
            [350, 200, 250],
            [300, 200, 500],
            [250, 400, 750]
        ]);
    }

    // portal/warp sound
    portal() {
        this.init();
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                this.playTone(200 + i * 80, 0.08, 'sine', 0.3);
            }, i * 40);
        }
    }

    // save game
    saveSound() {
        this.init();
        this.playTone(880, 0.05, 'sine', 0.4);
        setTimeout(() => this.playTone(1100, 0.08, 'sine', 0.4), 80);
    }

    // === BACKGROUND MUSIC (simple looping patterns) ===

    startMusic(area) {
        if (!this.musicEnabled) return;
        this.stopMusic();
        this.init();
        if (!this.ctx) return;

        const patterns = {
            repository: {
                notes: [262, 330, 392, 330, 294, 349, 392, 349],
                tempo: 400,
                type: 'sine'
            },
            forest: {
                notes: [196, 233, 262, 233, 196, 175, 196, 233],
                tempo: 500,
                type: 'triangle'
            },
            dungeon: {
                notes: [131, 156, 131, 147, 131, 123, 131, 110],
                tempo: 600,
                type: 'sawtooth'
            },
            battle: {
                notes: [330, 392, 440, 392, 330, 294, 330, 262],
                tempo: 250,
                type: 'square'
            },
            boss: {
                notes: [110, 131, 110, 98, 110, 131, 147, 131],
                tempo: 350,
                type: 'sawtooth'
            }
        };

        const pattern = patterns[area] || patterns.repository;
        let noteIndex = 0;

        this.musicInterval = setInterval(() => {
            if (!this.musicEnabled || !this.ctx) {
                this.stopMusic();
                return;
            }
            const freq = pattern.notes[noteIndex % pattern.notes.length];
            this.playTone(freq, pattern.tempo / 1200, pattern.type, this.musicVolume / this.volume);
            noteIndex++;
        }, pattern.tempo);

        this.currentMusic = area;
    }

    stopMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
        this.currentMusic = null;
    }

    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (!this.musicEnabled) {
            this.stopMusic();
        }
        return this.musicEnabled;
    }

    toggleSound() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopMusic();
        }
        return this.enabled;
    }
}

// singleton instance
const audioManager = new AudioManager();
