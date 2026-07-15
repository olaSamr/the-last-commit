// DungeonScene.js - "The Legacy Dungeon"
// final area. the architecture here is from a forgotten era.
// comments are in languages nobody speaks anymore. the patterns are arcane.
// highest encounter rate, toughest enemies, final boss at the end.

class DungeonScene extends Phaser.Scene {
    constructor() {
        super({ key: 'DungeonScene' });
    }

    init(data) {
        if (data && data.spawnX !== undefined) {
            this.spawnX = data.spawnX;
            this.spawnY = data.spawnY;
        } else {
            this.spawnX = undefined;
            this.spawnY = undefined;
        }
    }

    create() {
        this.areaId = 'dungeon';
        window.gameState.currentArea = 'dungeon';
        RepositoryScene.prototype.setupArea.call(this);

        // dungeon-specific: flickering light effect
        this.createFlickerEffect();

        // ominous ambient - screen darkens at edges
        this.createVignette();
    }

    createFlickerEffect() {
        // occasional screen flicker like old CRT monitor
        this.time.addEvent({
            delay: 3000 + Math.random() * 5000,
            loop: true,
            callback: () => {
                this.cameras.main.flash(50, 30, 0, 30, true);
            }
        });
    }

    createVignette() {
        // dark overlay at edges for atmosphere
        const vignette = this.add.graphics();
        vignette.setDepth(800);

        // top and bottom dark gradients (simplified as semi-transparent bars)
        vignette.fillStyle(0x000000, 0.3);
        vignette.fillRect(0, 0, 800, 30);
        vignette.fillRect(0, 570, 800, 30);
        vignette.fillRect(0, 0, 20, 600);
        vignette.fillRect(780, 0, 20, 600);
    }

    update(time) {
        RepositoryScene.prototype.update.call(this, time);
    }

    // proxy all methods
    renderMap(mapData) { return RepositoryScene.prototype.renderMap.call(this, mapData); }
    createPlayer() { return RepositoryScene.prototype.createPlayer.call(this); }
    createNPCs(mapData) { return RepositoryScene.prototype.createNPCs.call(this, mapData); }
    createHUD() { return RepositoryScene.prototype.createHUD.call(this); }
    updateHUD() { return RepositoryScene.prototype.updateHUD.call(this); }
    showAreaName(name) { return RepositoryScene.prototype.showAreaName.call(this, name); }
    showNotification(text, color) { return RepositoryScene.prototype.showNotification.call(this, text, color); }
    tryInteract() { return RepositoryScene.prototype.tryInteract.call(this); }
    checkStandingInteraction() { return RepositoryScene.prototype.checkStandingInteraction.call(this); }
    checkTileEvents(x, y) { return RepositoryScene.prototype.checkTileEvents.call(this, x, y); }
    usePortal(portal) { return RepositoryScene.prototype.usePortal.call(this, portal); }
    openChest(chest) { return RepositoryScene.prototype.openChest.call(this, chest); }
    isChestOpened(chest) { return RepositoryScene.prototype.isChestOpened.call(this, chest); }
    talkToNPC(npcId) { return RepositoryScene.prototype.talkToNPC.call(this, npcId); }
    openShop(npc) { return RepositoryScene.prototype.openShop.call(this, npc); }
    openInventory() { return RepositoryScene.prototype.openInventory.call(this); }
    isNPCAt(x, y) { return RepositoryScene.prototype.isNPCAt.call(this, x, y); }
    getNPCAt(x, y) { return RepositoryScene.prototype.getNPCAt.call(this, x, y); }
    checkRandomEncounter(x, y) { return RepositoryScene.prototype.checkRandomEncounter.call(this, x, y); }
    triggerRandomEncounter() { return RepositoryScene.prototype.triggerRandomEncounter.call(this); }
    triggerBossFight(bossId, flagKey) { return RepositoryScene.prototype.triggerBossFight.call(this, bossId, flagKey); }
}
