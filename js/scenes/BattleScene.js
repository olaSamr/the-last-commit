// BattleScene.js - turn-based combat
// overlaid on top of the exploration scene (launched, not started)
// layout: enemies on top, player status bottom-left, actions bottom-right
// the battle flows: player chooses action -> player acts -> enemies act -> repeat
// boss fights add pattern displays and phase transitions

class BattleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BattleScene' });
    }

    init(data) {
        this.enemyData = data.enemies || [];
        this.area = data.area || 'repository';
        this.isBoss = data.isBoss || false;
        this.bossFlag = data.bossFlag || null;
        this.returnScene = data.returnScene;
        this.onEnd = data.onEnd;
    }

    create() {
        // full screen battle backdrop
        this.cameras.main.setBackgroundColor('#0d0d1a');

        // init combat manager
        this.combat = new CombatManager();
        this.combat.initBattle(this.enemyData);

        // state machine: 'select_action', 'select_target', 'select_skill', 'select_item', 'animating', 'enemy_turn', 'victory', 'defeat'
        this.battleState = 'select_action';
        this.selectedAction = 0;
        this.selectedTarget = 0;
        this.selectedSkill = 0;
        this.selectedItem = 0;

        // start battle music
        audioManager.startMusic(this.isBoss ? 'boss' : 'battle');

        // draw battle UI
        this.createBattleUI();
        this.createEnemyDisplay();
        this.createPlayerStatus();
        this.createActionMenu();

        // input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        this.lastKeyTime = 0;
        this.keyDelay = 180;

        // battle log display
        this.logText = this.add.text(20, 300, '', {
            fontSize: '11px',
            fontFamily: 'monospace',
            color: '#aaaaaa',
            wordWrap: { width: 760 }
        });

        // boss intro
        if (this.isBoss) {
            this.cameras.main.shake(300, 0.01);
        }
    }

    createBattleUI() {
        // battle area divider
        const divider = this.add.graphics();
        divider.lineStyle(1, 0x333355);
        divider.lineBetween(0, 340, 800, 340);

        // area background at top
        const topBg = this.add.graphics();
        topBg.fillStyle(0x0a0a2a, 0.8);
        topBg.fillRect(0, 0, 800, 340);
    }

    createEnemyDisplay() {
        this.enemySprites = [];
        this.enemyHpBars = [];
        this.enemyNameTexts = [];

        const spacing = 800 / (this.combat.enemies.length + 1);

        this.combat.enemies.forEach((enemy, i) => {
            const x = spacing * (i + 1);
            const y = 150;

            // enemy sprite
            const sprite = this.add.sprite(x, y, enemy.sprite);
            if (enemy.isBoss) {
                sprite.setScale(1.5); // bosses are bigger
            }
            this.enemySprites.push(sprite);

            // enemy name
            const nameText = this.add.text(x, y + 40, enemy.name, {
                fontSize: '10px',
                fontFamily: 'monospace',
                color: '#ff8888'
            }).setOrigin(0.5);
            this.enemyNameTexts.push(nameText);

            // HP bar
            const hpBarBg = this.add.graphics();
            hpBarBg.fillStyle(0x333333);
            hpBarBg.fillRect(x - 40, y + 50, 80, 8);

            const hpBar = this.add.graphics();
            this.enemyHpBars.push(hpBar);
            this.updateEnemyHpBar(i);
        });
    }

    updateEnemyHpBar(index) {
        const enemy = this.combat.enemies[index];
        if (!enemy) return;

        const hpBar = this.enemyHpBars[index];
        if (!hpBar) return;

        const spacing = 800 / (this.combat.enemies.length + 1);
        const x = spacing * (index + 1) - 40;
        const y = this.enemySprites[index] ? this.enemySprites[index].y + 50 : 200;

        hpBar.clear();
        const percent = Math.max(0, enemy.currentHp / enemy.maxHp);
        const color = percent > 0.5 ? 0xcc0000 : percent > 0.25 ? 0xcc6600 : 0xff0000;
        hpBar.fillStyle(color);
        hpBar.fillRect(x, y, Math.floor(80 * percent), 8);
    }

    createPlayerStatus() {
        const p = window.gameState.player;

        // player display area (bottom left)
        const statusBg = this.add.graphics();
        statusBg.fillStyle(0x1a1a2a, 0.9);
        statusBg.fillRect(10, 350, 250, 100);
        statusBg.lineStyle(1, 0x4a4a6a);
        statusBg.strokeRect(10, 350, 250, 100);

        // player sprite
        this.add.sprite(40, 390, 'player_down_0');

        // stats text
        this.playerHpText = this.add.text(65, 360, '', {
            fontSize: '12px', fontFamily: 'monospace', color: '#00cc00'
        });
        this.playerLevelText = this.add.text(65, 378, `Lv.${p.level} ${p.name}`, {
            fontSize: '11px', fontFamily: 'monospace', color: '#aaaaff'
        });
        this.playerStatsText = this.add.text(65, 396, '', {
            fontSize: '10px', fontFamily: 'monospace', color: '#888888'
        });

        this.updatePlayerStatus();
    }

    updatePlayerStatus() {
        const p = window.gameState.player;
        this.playerHpText.setText(`HP: ${p.hp}/${p.maxHp}`);
        this.playerStatsText.setText(`ATK:${InventoryManager.getTotalAttack()} DEF:${InventoryManager.getTotalDefense()}`);
    }

    createActionMenu() {
        // action menu (bottom right)
        this.menuBg = this.add.graphics();
        this.menuBg.fillStyle(0x1a1a2a, 0.9);
        this.menuBg.fillRect(280, 350, 510, 240);
        this.menuBg.lineStyle(1, 0x4a4a6a);
        this.menuBg.strokeRect(280, 350, 510, 240);

        this.actionTexts = [];
        this.showMainMenu();
    }

    showMainMenu() {
        this.battleState = 'select_action';
        this.selectedAction = 0;
        this.clearMenuTexts();

        const actions = ['Attack', 'Skills', 'Items', 'Defend', 'Flee'];
        actions.forEach((action, i) => {
            const text = this.add.text(310, 365 + i * 28, action, {
                fontSize: '14px',
                fontFamily: 'monospace',
                color: i === 0 ? '#ffffff' : '#888888'
            });
            this.actionTexts.push(text);
        });

        this.menuCursor = this.add.text(290, 365, '>', {
            fontSize: '14px', fontFamily: 'monospace', color: '#00ff88'
        });
        this.actionTexts.push(this.menuCursor);
    }

    showSkillMenu() {
        this.battleState = 'select_skill';
        this.selectedSkill = 0;
        this.clearMenuTexts();

        const skills = window.gameState.player.skills;
        skills.forEach((skillId, i) => {
            const skillData = Object.values(SKILL_UNLOCKS).find(s => s.skill === skillId);
            const label = skillData ? `${skillData.name} (x${skillData.damage.toFixed(1)})` : skillId;
            const text = this.add.text(310, 365 + i * 24, label, {
                fontSize: '12px',
                fontFamily: 'monospace',
                color: i === 0 ? '#ffffff' : '#888888'
            });
            this.actionTexts.push(text);
        });

        // back option
        const backText = this.add.text(310, 365 + skills.length * 24, '[Back]', {
            fontSize: '12px', fontFamily: 'monospace', color: '#666666'
        });
        this.actionTexts.push(backText);

        this.menuCursor = this.add.text(290, 365, '>', {
            fontSize: '12px', fontFamily: 'monospace', color: '#00ff88'
        });
        this.actionTexts.push(this.menuCursor);
    }

    showItemMenu() {
        this.battleState = 'select_item';
        this.selectedItem = 0;
        this.clearMenuTexts();

        // get consumable items only
        this.battleItems = window.gameState.inventory
            .filter(id => ITEMS[id] && ITEMS[id].type === 'consumable')
            .filter((id, index, self) => self.indexOf(id) === index); // unique

        if (this.battleItems.length === 0) {
            const text = this.add.text(310, 365, 'No usable items!', {
                fontSize: '12px', fontFamily: 'monospace', color: '#ff6666'
            });
            this.actionTexts.push(text);
            const backText = this.add.text(310, 389, '[Back]', {
                fontSize: '12px', fontFamily: 'monospace', color: '#666666'
            });
            this.actionTexts.push(backText);
            this.battleItems = ['__back__'];
        } else {
            this.battleItems.forEach((itemId, i) => {
                const item = ITEMS[itemId];
                const count = InventoryManager.countItem(itemId);
                const text = this.add.text(310, 365 + i * 24, `${item.name} x${count}`, {
                    fontSize: '12px', fontFamily: 'monospace', color: i === 0 ? '#ffffff' : '#888888'
                });
                this.actionTexts.push(text);
            });
            const backText = this.add.text(310, 365 + this.battleItems.length * 24, '[Back]', {
                fontSize: '12px', fontFamily: 'monospace', color: '#666666'
            });
            this.actionTexts.push(backText);
            this.battleItems.push('__back__');
        }

        this.menuCursor = this.add.text(290, 365, '>', {
            fontSize: '12px', fontFamily: 'monospace', color: '#00ff88'
        });
        this.actionTexts.push(this.menuCursor);
    }

    showTargetMenu() {
        this.battleState = 'select_target';
        this.selectedTarget = 0;

        // highlight first living enemy
        const living = this.combat.enemies.filter(e => e.currentHp > 0);
        if (living.length === 0) return;

        // find first living enemy index
        this.selectedTarget = this.combat.enemies.findIndex(e => e.currentHp > 0);
        this.highlightTarget(this.selectedTarget);
    }

    highlightTarget(index) {
        // reset all enemy sprites to normal
        this.enemySprites.forEach((sprite, i) => {
            if (this.combat.enemies[i].currentHp > 0) {
                sprite.setTint(i === index ? 0xffff88 : 0xffffff);
            }
        });
    }

    clearMenuTexts() {
        this.actionTexts.forEach(t => t.destroy());
        this.actionTexts = [];
        if (this.menuCursor) {
            this.menuCursor.destroy();
            this.menuCursor = null;
        }
    }

    setLog(text) {
        this.logText.setText(text);
    }

    update(time) {
        if (time - this.lastKeyTime < this.keyDelay) return;

        switch (this.battleState) {
            case 'select_action':
                this.handleMainMenu(time);
                break;
            case 'select_skill':
                this.handleSkillMenu(time);
                break;
            case 'select_item':
                this.handleItemMenu(time);
                break;
            case 'select_target':
                this.handleTargetSelect(time);
                break;
            case 'animating':
            case 'enemy_turn':
            case 'victory':
            case 'defeat':
                // these states are timer-driven, not input-driven
                break;
        }
    }

    handleMainMenu(time) {
        const numActions = 5;

        if (this.cursors.up.isDown) {
            this.selectedAction = (this.selectedAction - 1 + numActions) % numActions;
            this.updateMenuHighlight(this.selectedAction, numActions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.down.isDown) {
            this.selectedAction = (this.selectedAction + 1) % numActions;
            this.updateMenuHighlight(this.selectedAction, numActions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.spaceKey.isDown || this.enterKey.isDown) {
            this.executeMainAction(this.selectedAction);
            this.lastKeyTime = time;
            audioManager.menuConfirm();
        }
    }

    handleSkillMenu(time) {
        const skills = window.gameState.player.skills;
        const numOptions = skills.length + 1; // +1 for back

        if (this.cursors.up.isDown) {
            this.selectedSkill = (this.selectedSkill - 1 + numOptions) % numOptions;
            this.updateMenuHighlight(this.selectedSkill, numOptions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.down.isDown) {
            this.selectedSkill = (this.selectedSkill + 1) % numOptions;
            this.updateMenuHighlight(this.selectedSkill, numOptions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.spaceKey.isDown || this.enterKey.isDown) {
            if (this.selectedSkill >= skills.length) {
                // back
                this.showMainMenu();
            } else {
                this.pendingSkill = skills[this.selectedSkill];
                this.showTargetMenu();
            }
            this.lastKeyTime = time;
            audioManager.menuConfirm();
        } else if (this.escKey.isDown) {
            this.showMainMenu();
            this.lastKeyTime = time;
            audioManager.menuCancel();
        }
    }

    handleItemMenu(time) {
        const numOptions = this.battleItems.length;

        if (this.cursors.up.isDown) {
            this.selectedItem = (this.selectedItem - 1 + numOptions) % numOptions;
            this.updateMenuHighlight(this.selectedItem, numOptions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.down.isDown) {
            this.selectedItem = (this.selectedItem + 1) % numOptions;
            this.updateMenuHighlight(this.selectedItem, numOptions);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.spaceKey.isDown || this.enterKey.isDown) {
            const selected = this.battleItems[this.selectedItem];
            if (selected === '__back__') {
                this.showMainMenu();
            } else {
                this.executeItemUse(selected);
            }
            this.lastKeyTime = time;
            audioManager.menuConfirm();
        } else if (this.escKey.isDown) {
            this.showMainMenu();
            this.lastKeyTime = time;
            audioManager.menuCancel();
        }
    }

    handleTargetSelect(time) {
        const enemies = this.combat.enemies;

        if (this.cursors.left.isDown || this.cursors.up.isDown) {
            // find previous living enemy
            let newTarget = this.selectedTarget;
            do {
                newTarget = (newTarget - 1 + enemies.length) % enemies.length;
            } while (enemies[newTarget].currentHp <= 0 && newTarget !== this.selectedTarget);
            this.selectedTarget = newTarget;
            this.highlightTarget(this.selectedTarget);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.right.isDown || this.cursors.down.isDown) {
            let newTarget = this.selectedTarget;
            do {
                newTarget = (newTarget + 1) % enemies.length;
            } while (enemies[newTarget].currentHp <= 0 && newTarget !== this.selectedTarget);
            this.selectedTarget = newTarget;
            this.highlightTarget(this.selectedTarget);
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.spaceKey.isDown || this.enterKey.isDown) {
            this.executeAttack(this.selectedTarget);
            this.lastKeyTime = time;
        } else if (this.escKey.isDown) {
            this.enemySprites.forEach(s => s.clearTint());
            this.showMainMenu();
            this.lastKeyTime = time;
            audioManager.menuCancel();
        }
    }

    updateMenuHighlight(selected, total) {
        // update text colors and cursor position
        const visibleTexts = this.actionTexts.filter(t => t !== this.menuCursor);
        visibleTexts.forEach((text, i) => {
            if (i < total) {
                text.setColor(i === selected ? '#ffffff' : '#888888');
            }
        });
        if (this.menuCursor) {
            const targetText = visibleTexts[selected];
            if (targetText) {
                this.menuCursor.y = targetText.y;
            }
        }
    }

    executeMainAction(action) {
        switch (action) {
            case 0: // Attack (use first skill, select target)
                this.pendingSkill = 'debug_strike';
                this.showTargetMenu();
                break;
            case 1: // Skills
                this.showSkillMenu();
                break;
            case 2: // Items
                this.showItemMenu();
                break;
            case 3: // Defend
                this.executeDefend();
                break;
            case 4: // Flee
                this.executeFlee();
                break;
        }
    }

    executeAttack(targetIndex) {
        this.battleState = 'animating';
        this.enemySprites.forEach(s => s.clearTint());

        const result = this.combat.playerAttack(this.pendingSkill, targetIndex);
        if (!result) {
            this.showMainMenu();
            return;
        }

        // attack animation
        const targetSprite = this.enemySprites[targetIndex];
        audioManager.attackHit();

        if (result.crit) {
            audioManager.criticalHit();
            this.setLog(`CRITICAL! ${result.skill} hits ${result.target} for ${result.damage} damage!`);
        } else {
            this.setLog(`${result.skill} hits ${result.target} for ${result.damage} damage!`);
        }

        if (result.recoil) {
            this.setLog(this.logText.text + ` (Recoil: ${result.recoil})`);
        }

        // flash effect on target
        if (targetSprite) {
            this.tweens.add({
                targets: targetSprite,
                alpha: 0.2,
                duration: 100,
                yoyo: true,
                repeat: 2,
                onComplete: () => {
                    targetSprite.alpha = 1;
                    this.updateEnemyHpBar(targetIndex);

                    if (result.killed) {
                        // enemy death animation
                        this.tweens.add({
                            targets: targetSprite,
                            alpha: 0,
                            y: targetSprite.y + 20,
                            duration: 500,
                            onComplete: () => {
                                audioManager.enemyDefeat();
                                this.checkBattleEnd();
                            }
                        });
                    } else {
                        this.updatePlayerStatus();
                        this.doEnemyTurn();
                    }
                }
            });
        } else {
            this.updatePlayerStatus();
            this.checkBattleEnd();
        }
    }

    executeDefend() {
        this.battleState = 'animating';
        this.combat.playerDefend();
        this.setLog('Defensive stance! Incoming damage reduced by 50%.');
        audioManager.menuConfirm();

        this.time.delayedCall(500, () => {
            this.doEnemyTurn();
        });
    }

    executeItemUse(itemId) {
        this.battleState = 'animating';
        const result = this.combat.playerUseItem(itemId);

        if (result.success) {
            this.setLog(result.message);
            audioManager.heal();
            this.updatePlayerStatus();

            this.time.delayedCall(800, () => {
                this.doEnemyTurn();
            });
        } else {
            this.setLog(result.message);
            this.time.delayedCall(500, () => {
                this.showItemMenu();
            });
        }
    }

    executeFlee() {
        // flee chance: 60% base, reduced for bosses
        const fleeChance = this.isBoss ? 0 : 0.6;

        if (Math.random() < fleeChance) {
            this.setLog('Got away safely!');
            audioManager.menuCancel();
            this.time.delayedCall(800, () => {
                this.endBattle({ won: false, fled: true });
            });
        } else {
            if (this.isBoss) {
                this.setLog("Can't escape from a boss fight!");
            } else {
                this.setLog("Couldn't escape!");
            }
            audioManager.menuCancel();
            this.time.delayedCall(600, () => {
                this.doEnemyTurn();
            });
        }
    }

    doEnemyTurn() {
        this.battleState = 'enemy_turn';

        const results = this.combat.enemyTurn();
        let delay = 0;

        results.forEach((result, i) => {
            this.time.delayedCall(delay, () => {
                if (result.type === 'passive') {
                    this.setLog(result.message);
                    // update HP bar for growing enemies
                    const idx = this.combat.enemies.findIndex(e => e.name === result.enemy);
                    if (idx >= 0) this.updateEnemyHpBar(idx);
                } else if (result.type === 'boss_skill' && result.damage === 0) {
                    this.setLog(`${result.enemy} uses ${result.skill}!`);
                    // check if minion was spawned
                    if (this.combat.enemies.length > this.enemySprites.length) {
                        this.addNewEnemySprite();
                    }
                } else if (result.type === 'enemy_attack') {
                    const hitText = result.hits > 1 ? ` (${result.hits} hits!)` : '';
                    this.setLog(`${result.enemy} uses ${result.skill}! ${result.damage} damage${hitText}`);
                    audioManager.enemyAttack();

                    // player hurt flash
                    this.cameras.main.flash(100, 100, 0, 0);
                    this.updatePlayerStatus();
                }
            });
            delay += 600;
        });

        // after all enemies act, check if player is dead or continue
        this.time.delayedCall(delay + 300, () => {
            if (this.combat.playerDead()) {
                this.battleState = 'defeat';
                this.setLog('You have been defeated...');
                audioManager.gameOver();
                this.time.delayedCall(2000, () => {
                    this.endBattle({ won: false, fled: false });
                });
            } else {
                this.showMainMenu();
            }
        });
    }

    addNewEnemySprite() {
        // add sprite for spawned minion
        const newEnemy = this.combat.enemies[this.combat.enemies.length - 1];
        const x = 600 + Math.random() * 100;
        const y = 120 + Math.random() * 60;

        const sprite = this.add.sprite(x, y, newEnemy.sprite);
        sprite.setAlpha(0);
        this.tweens.add({ targets: sprite, alpha: 1, duration: 500 });
        this.enemySprites.push(sprite);

        const hpBar = this.add.graphics();
        this.enemyHpBars.push(hpBar);
        this.updateEnemyHpBar(this.combat.enemies.length - 1);

        const nameText = this.add.text(x, y + 40, newEnemy.name, {
            fontSize: '10px', fontFamily: 'monospace', color: '#ff8888'
        }).setOrigin(0.5);
        this.enemyNameTexts.push(nameText);
    }

    checkBattleEnd() {
        if (this.combat.allEnemiesDead()) {
            this.battleState = 'victory';
            const rewards = this.combat.getRewards();

            // apply rewards
            window.gameState.gold += rewards.gold;
            const levelUps = CombatManager.applyXP(rewards.xp);

            // check quest progress
            rewards.killedEnemies.forEach(enemyId => {
                checkQuestProgress(enemyId);
            });

            let victoryText = `Victory! +${rewards.xp} XP, +${rewards.gold} Gold`;

            if (levelUps.length > 0) {
                levelUps.forEach(lu => {
                    victoryText += `\nLEVEL UP! Now level ${lu.level}!`;
                    if (lu.skill) {
                        victoryText += `\nNew skill: ${lu.skill.name}!`;
                    }
                });
                audioManager.levelUp();
            } else {
                audioManager.enemyDefeat();
            }

            if (this.isBoss) {
                audioManager.bossDefeat();
                victoryText = `BOSS DEFEATED! ${victoryText}`;
            }

            this.setLog(victoryText);
            this.updatePlayerStatus();

            this.time.delayedCall(this.isBoss ? 3000 : 2000, () => {
                this.endBattle({ won: true, rewards });
            });
        } else {
            this.updatePlayerStatus();
            this.doEnemyTurn();
        }
    }

    endBattle(result) {
        audioManager.stopMusic();
        this.scene.stop();

        if (result.won === false && result.fled === false) {
            // player died - game over
            this.scene.stop(this.returnScene);
            this.scene.start('GameOverScene');
        } else if (this.onEnd) {
            this.onEnd(result);
        }
    }
}
