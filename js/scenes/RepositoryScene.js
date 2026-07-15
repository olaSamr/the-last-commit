// RepositoryScene.js - starting area "The Repository"
// safe-ish town with NPCs, a shop, and tutorial encounters on the outskirts
// tile-based movement with 32px grid. phaser handles the physics but we do
// custom logic for grid snapping, dialogue triggers, and encounter checks.

class RepositoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'RepositoryScene' });
    }

    create() {
        this.areaId = 'repository';
        window.gameState.currentArea = 'repository';
        this.setupArea();
    }

    // shared area setup logic - all three area scenes call this pattern
    setupArea() {
        const mapData = MAPS[this.areaId];
        audioManager.startMusic(this.areaId);

        // render tilemap
        this.renderMap(mapData);

        // create player sprite
        this.createPlayer();

        // create NPCs
        this.createNPCs(mapData);

        // HUD overlay
        this.createHUD();

        // dialogue system
        this.dialogue = new DialogueManager(this);
        this.dialogue.createUI();

        // input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
        this.sKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        // movement state
        this.isMoving = false;
        this.moveTimer = 0;
        this.moveDelay = 150; // ms between moves - feels snappy but not too fast
        this.stepCount = 0;

        // encounter cooldown (don't get into fights immediately after one)
        this.encounterCooldown = 0;

        // notification system
        this.notification = null;
        this.notificationTimer = null;

        // area name popup on entry
        this.showAreaName(MAPS[this.areaId].name);
    }

    renderMap(mapData) {
        // render each tile as a sprite based on the map data
        // using groups for collision detection
        this.wallGroup = this.add.group();
        this.tileSprites = [];

        const tileTextures = {
            0: this.areaId === 'dungeon' ? 'tile_dungeon_floor' :
               this.areaId === 'forest' ? 'tile_forest_ground' : 'tile_grass',
            1: this.areaId === 'dungeon' ? 'tile_dungeon_wall' : 'tile_wall',
            2: 'tile_tree',
            3: 'tile_water',
            4: 'tile_path',
            5: 'tile_building',
            6: 'tile_portal',
            7: 'tile_chest',
            8: 'tile_sign'
        };

        for (let y = 0; y < MAP_HEIGHT; y++) {
            for (let x = 0; x < MAP_WIDTH; x++) {
                const tileId = mapData.tiles[y][x];
                const texture = tileTextures[tileId] || 'tile_grass';
                const sprite = this.add.image(x * 32 + 16, y * 32 + 16, texture);
                sprite.setDepth(0);

                // check if chest is already opened
                if (tileId === 7) {
                    const chest = mapData.chests?.find(c => c.x === x && c.y === y);
                    if (chest && this.isChestOpened(chest)) {
                        sprite.setAlpha(0.4); // dim opened chests
                    }
                }
            }
        }
    }

    createPlayer() {
        const state = window.gameState.player;
        // spawn at saved position or default
        const spawnX = this.spawnX !== undefined ? this.spawnX * 32 + 16 : state.x;
        const spawnY = this.spawnY !== undefined ? this.spawnY * 32 + 16 : state.y;

        this.player = this.add.sprite(spawnX, spawnY, `player_down_0`);
        this.player.setDepth(10);

        // track grid position
        this.playerGridX = Math.floor(spawnX / 32);
        this.playerGridY = Math.floor(spawnY / 32);
    }

    createNPCs(mapData) {
        this.npcSprites = {};

        if (!mapData.npcs) return;

        mapData.npcs.forEach(npcId => {
            const npc = NPCS[npcId];
            if (!npc || npc.area !== this.areaId) return;

            const sprite = this.add.sprite(npc.x * 32 + 16, npc.y * 32 + 16, npc.sprite);
            sprite.setDepth(5);
            sprite.npcId = npcId;

            // subtle idle animation - bob up and down
            this.tweens.add({
                targets: sprite,
                y: sprite.y - 2,
                duration: 1000 + Math.random() * 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });

            this.npcSprites[npcId] = sprite;
        });
    }

    createHUD() {
        // semi-transparent HUD bar at top
        const hudBg = this.add.graphics();
        hudBg.fillStyle(0x0a0a1a, 0.85);
        hudBg.fillRect(0, 0, 800, 40);
        hudBg.setScrollFactor(0);
        hudBg.setDepth(900);

        // HP display
        this.hudHpText = this.add.text(10, 8, '', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#00cc00'
        }).setScrollFactor(0).setDepth(901);

        // HP bar
        this.hudHpBar = this.add.graphics().setScrollFactor(0).setDepth(901);

        // Level and XP
        this.hudLevelText = this.add.text(200, 8, '', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#aaaaff'
        }).setScrollFactor(0).setDepth(901);

        // Gold
        this.hudGoldText = this.add.text(380, 8, '', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#ffdd00'
        }).setScrollFactor(0).setDepth(901);

        // Area name
        this.hudAreaText = this.add.text(500, 8, '', {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: '#888888'
        }).setScrollFactor(0).setDepth(901);

        // Controls hint (bottom)
        this.add.text(10, 580, 'SPACE:Talk/Interact | I:Inventory | S:Save | ESC:Menu', {
            fontSize: '9px',
            fontFamily: 'monospace',
            color: '#444444'
        }).setScrollFactor(0).setDepth(901);

        this.updateHUD();
    }

    updateHUD() {
        const p = window.gameState.player;
        this.hudHpText.setText(`HP: ${p.hp}/${p.maxHp}`);
        this.hudLevelText.setText(`Lv.${p.level} XP:${p.xp}/${CombatManager.getXPToNext()}`);
        this.hudGoldText.setText(`Gold: ${window.gameState.gold}`);
        this.hudAreaText.setText(MAPS[this.areaId]?.name || '');

        // hp bar visual
        this.hudHpBar.clear();
        this.hudHpBar.fillStyle(0x333333);
        this.hudHpBar.fillRect(10, 24, 120, 8);
        const hpPercent = p.hp / p.maxHp;
        const hpColor = hpPercent > 0.5 ? 0x00cc00 : hpPercent > 0.25 ? 0xcccc00 : 0xcc0000;
        this.hudHpBar.fillStyle(hpColor);
        this.hudHpBar.fillRect(10, 24, Math.floor(120 * hpPercent), 8);
    }

    showAreaName(name) {
        const areaText = this.add.text(400, 80, name, {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#ffffff',
            backgroundColor: '#0a0a1a88',
            padding: { x: 16, y: 8 }
        }).setOrigin(0.5).setDepth(950);

        this.tweens.add({
            targets: areaText,
            alpha: 0,
            delay: 2000,
            duration: 1000,
            onComplete: () => areaText.destroy()
        });
    }

    showNotification(text, color = '#ffffff') {
        if (this.notification) this.notification.destroy();
        if (this.notificationTimer) this.notificationTimer.remove();

        this.notification = this.add.text(400, 560, text, {
            fontSize: '12px',
            fontFamily: 'monospace',
            color: color,
            backgroundColor: '#1a1a2a',
            padding: { x: 8, y: 4 }
        }).setOrigin(0.5).setDepth(950);

        this.notificationTimer = this.time.delayedCall(3000, () => {
            if (this.notification) {
                this.notification.destroy();
                this.notification = null;
            }
        });
    }

    update(time) {
        if (this.dialogue.isActive()) {
            // only handle dialogue input when dialogue is open
            if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey)) {
                this.dialogue.advance();
            }
            return;
        }

        // handle non-movement inputs
        if (Phaser.Input.Keyboard.JustDown(this.iKey)) {
            this.openInventory();
            return;
        }
        if (Phaser.Input.Keyboard.JustDown(this.sKey)) {
            if (SaveManager.save()) {
                this.showNotification('Game saved!', '#00ff88');
            }
            return;
        }
        if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
            audioManager.stopMusic();
            this.scene.start('MenuScene');
            return;
        }

        // interaction check (space near NPC/chest/sign)
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.tryInteract();
            return;
        }

        // movement
        if (time - this.moveTimer < this.moveDelay) return;

        let dx = 0, dy = 0;
        let newFacing = window.gameState.player.facing;

        if (this.cursors.left.isDown) { dx = -1; newFacing = 'left'; }
        else if (this.cursors.right.isDown) { dx = 1; newFacing = 'right'; }
        else if (this.cursors.up.isDown) { dy = -1; newFacing = 'up'; }
        else if (this.cursors.down.isDown) { dy = 1; newFacing = 'down'; }

        if (dx === 0 && dy === 0) {
            // idle frame
            this.player.setTexture(`player_${newFacing}_0`);
            return;
        }

        const newX = this.playerGridX + dx;
        const newY = this.playerGridY + dy;

        // check walkability
        if (!isWalkable(this.areaId, newX, newY)) {
            window.gameState.player.facing = newFacing;
            this.player.setTexture(`player_${newFacing}_0`);
            return;
        }

        // check NPC collision (can't walk through NPCs)
        if (this.isNPCAt(newX, newY)) {
            window.gameState.player.facing = newFacing;
            this.player.setTexture(`player_${newFacing}_0`);
            return;
        }

        // move player
        this.playerGridX = newX;
        this.playerGridY = newY;
        window.gameState.player.facing = newFacing;

        // animate movement
        const walkFrame = (this.stepCount % 2) + 1;
        this.player.setTexture(`player_${newFacing}_${walkFrame}`);

        this.tweens.add({
            targets: this.player,
            x: newX * 32 + 16,
            y: newY * 32 + 16,
            duration: this.moveDelay - 20,
            ease: 'Linear'
        });

        this.moveTimer = time;
        this.stepCount++;
        audioManager.footstep();

        // save position
        window.gameState.player.x = newX * 32 + 16;
        window.gameState.player.y = newY * 32 + 16;

        // check tile events after moving
        this.checkTileEvents(newX, newY);

        // random encounter check
        if (this.encounterCooldown > 0) {
            this.encounterCooldown--;
        } else {
            this.checkRandomEncounter(newX, newY);
        }
    }

    tryInteract() {
        // check one tile in the direction we're facing
        const facing = window.gameState.player.facing;
        let checkX = this.playerGridX;
        let checkY = this.playerGridY;

        switch (facing) {
            case 'up': checkY--; break;
            case 'down': checkY++; break;
            case 'left': checkX--; break;
            case 'right': checkX++; break;
        }

        // check for NPC
        const npcId = this.getNPCAt(checkX, checkY);
        if (npcId) {
            this.talkToNPC(npcId);
            return;
        }

        // also check the tile we're standing on
        this.checkStandingInteraction();
    }

    checkStandingInteraction() {
        const mapData = MAPS[this.areaId];
        const tile = getTileAt(this.areaId, this.playerGridX, this.playerGridY);

        // chest interaction
        if (tile === 7) {
            const chest = mapData.chests?.find(c => c.x === this.playerGridX && c.y === this.playerGridY);
            if (chest && !this.isChestOpened(chest)) {
                this.openChest(chest);
            }
        }

        // sign interaction
        if (tile === 8) {
            const sign = mapData.signs?.find(s => s.x === this.playerGridX && s.y === this.playerGridY);
            if (sign) {
                this.dialogue.start('Sign', [sign.text]);
            }
        }
    }

    checkTileEvents(x, y) {
        const mapData = MAPS[this.areaId];
        const tile = getTileAt(this.areaId, x, y);

        // portal check
        if (tile === 6) {
            const portal = mapData.portals?.find(p => p.x === x && p.y === y);
            if (portal) {
                this.usePortal(portal);
            }
        }

        // boss zone check
        if (mapData.bossZone && x === mapData.bossZone.x && y === mapData.bossZone.y) {
            if (!window.gameState.flags[mapData.bossZone.flag]) {
                this.triggerBossFight(mapData.bossZone.boss, mapData.bossZone.flag);
            }
        }
        if (mapData.midBossZone && x === mapData.midBossZone.x && y === mapData.midBossZone.y) {
            if (!window.gameState.flags[mapData.midBossZone.flag]) {
                this.triggerBossFight(mapData.midBossZone.boss, mapData.midBossZone.flag);
            }
        }
    }

    usePortal(portal) {
        // check requirements
        if (portal.requires && !window.gameState.flags[portal.requires]) {
            this.showNotification('The path is blocked. You need something to open it.', '#ff4444');
            // push player back
            const facing = window.gameState.player.facing;
            if (facing === 'right') this.playerGridX--;
            else if (facing === 'left') this.playerGridX++;
            else if (facing === 'down') this.playerGridY--;
            else if (facing === 'up') this.playerGridY++;
            this.player.x = this.playerGridX * 32 + 16;
            this.player.y = this.playerGridY * 32 + 16;
            return;
        }

        audioManager.portal();
        SaveManager.save();

        // transition to target area
        const sceneMap = {
            'repository': 'RepositoryScene',
            'forest': 'ForestScene',
            'dungeon': 'DungeonScene'
        };

        const targetScene = sceneMap[portal.target];
        if (targetScene) {
            // fade out
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.time.delayedCall(500, () => {
                audioManager.stopMusic();
                this.scene.start(targetScene, { spawnX: portal.spawnX, spawnY: portal.spawnY });
            });
        }
    }

    openChest(chest) {
        const chestKey = `${this.areaId}_chest_${chest.x}_${chest.y}`;
        if (window.gameState.flags[chestKey]) return;

        window.gameState.flags[chestKey] = true;
        InventoryManager.addItem(chest.item);
        audioManager.chestOpen();

        const item = ITEMS[chest.item];
        this.dialogue.start('Chest', [`Found: ${item.name}!`, item.description]);
        this.showNotification(`Got ${item.name}!`, '#ffdd00');
    }

    isChestOpened(chest) {
        const chestKey = `${this.areaId}_chest_${chest.x}_${chest.y}`;
        return !!window.gameState.flags[chestKey];
    }

    talkToNPC(npcId) {
        const npc = NPCS[npcId];
        if (!npc) return;

        const dialogueEntry = getNPCDialogue(npcId);
        if (!dialogueEntry) return;

        audioManager.menuConfirm();

        // if this is a shop NPC, open shop after dialogue
        const onComplete = () => {
            if (dialogueEntry.onComplete) {
                dialogueEntry.onComplete();
            }
            if (dialogueEntry.opensShop) {
                this.openShop(npc);
            }
            this.updateHUD();
        };

        this.dialogue.start(npc.name, dialogueEntry.text, onComplete);
    }

    openShop(npc) {
        // launch the inventory scene in shop mode
        this.scene.pause();
        this.scene.launch('InventoryScene', {
            mode: 'shop',
            shopItems: npc.shopInventory,
            returnScene: this.scene.key,
            onClose: () => {
                this.scene.resume();
                this.updateHUD();
            }
        });
    }

    openInventory() {
        this.scene.pause();
        this.scene.launch('InventoryScene', {
            mode: 'inventory',
            returnScene: this.scene.key,
            onClose: () => {
                this.scene.resume();
                this.updateHUD();
            }
        });
    }

    isNPCAt(x, y) {
        const mapData = MAPS[this.areaId];
        if (!mapData.npcs) return false;
        return mapData.npcs.some(npcId => {
            const npc = NPCS[npcId];
            return npc && npc.area === this.areaId && npc.x === x && npc.y === y;
        });
    }

    getNPCAt(x, y) {
        const mapData = MAPS[this.areaId];
        if (!mapData.npcs) return null;
        return mapData.npcs.find(npcId => {
            const npc = NPCS[npcId];
            return npc && npc.area === this.areaId && npc.x === x && npc.y === y;
        });
    }

    checkRandomEncounter(x, y) {
        const mapData = MAPS[this.areaId];
        if (!mapData.encounterZones) return;
        if (!mapData.encounterZones.isEncounterTile(x, y)) return;

        // roll for encounter
        if (Math.random() < mapData.encounterRate) {
            this.triggerRandomEncounter();
        }
    }

    triggerRandomEncounter() {
        const enemies = getRandomEncounter(this.areaId);
        audioManager.stopMusic();

        // flash effect
        this.cameras.main.flash(300, 255, 255, 255);

        this.time.delayedCall(300, () => {
            this.scene.pause();
            this.scene.launch('BattleScene', {
                enemies: enemies,
                area: this.areaId,
                returnScene: this.scene.key,
                onEnd: (result) => {
                    this.scene.resume();
                    this.encounterCooldown = 5; // 5 steps before next possible encounter
                    this.updateHUD();
                    audioManager.startMusic(this.areaId);

                    if (result.fled) {
                        this.showNotification('Escaped!', '#ffdd00');
                    } else if (result.won) {
                        // quest progress checking happens in battle scene
                    }
                }
            });
        });
    }

    triggerBossFight(bossId, flagKey) {
        const boss = JSON.parse(JSON.stringify(ENEMIES[bossId]));
        audioManager.stopMusic();
        audioManager.bossAppear();

        this.cameras.main.shake(500, 0.01);

        this.dialogue.start('???', [
            `${boss.name} appears!`,
            boss.description
        ], () => {
            this.scene.pause();
            this.scene.launch('BattleScene', {
                enemies: [boss],
                area: this.areaId,
                isBoss: true,
                bossFlag: flagKey,
                returnScene: this.scene.key,
                onEnd: (result) => {
                    this.scene.resume();
                    this.updateHUD();
                    audioManager.startMusic(this.areaId);

                    if (result.won) {
                        window.gameState.flags[flagKey] = true;
                        window.gameState.defeatedBosses.push(bossId);

                        // special handling for final boss
                        if (bossId === 'boss_legacy_monolith') {
                            audioManager.stopMusic();
                            this.scene.start('VictoryScene');
                        } else {
                            this.showNotification('Boss defeated!', '#ffdd00');
                            // forest boss sets forest_complete flag
                            if (bossId === 'boss_tech_debt') {
                                window.gameState.flags.forest_complete = true;
                            }
                        }
                        SaveManager.save();
                    }
                }
            });
        });
    }

    // called when scene receives data (e.g., spawn position from portal)
    init(data) {
        if (data && data.spawnX !== undefined) {
            this.spawnX = data.spawnX;
            this.spawnY = data.spawnY;
        } else {
            this.spawnX = undefined;
            this.spawnY = undefined;
        }
    }
}
