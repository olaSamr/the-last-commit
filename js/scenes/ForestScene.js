// ForestScene.js - "The Dependency Forest"
// darker, more dangerous. encounters are more frequent.
// extends the same pattern as RepositoryScene but with forest-specific aesthetics.
// the trees are denser here and the node_modules folder goes deep.

class ForestScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ForestScene' });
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
        this.areaId = 'forest';
        window.gameState.currentArea = 'forest';

        // reuse the RepositoryScene's setup logic
        // (in a real project we'd have a base class but this is a game jam vibe)
        RepositoryScene.prototype.setupArea.call(this);

        // forest-specific: particle effect for floating code debris
        this.createAmbientParticles();
    }

    createAmbientParticles() {
        // floating import statements as particles
        this.particles = [];
        for (let i = 0; i < 12; i++) {
            const text = this.add.text(
                Math.random() * 800,
                Math.random() * 600,
                ['import', 'require', 'from', 'node_modules/', '../'][Math.floor(Math.random() * 5)],
                {
                    fontSize: '7px',
                    fontFamily: 'monospace',
                    color: '#1a3a1a'
                }
            ).setDepth(1).setAlpha(0.3);

            this.particles.push({
                text,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: -0.1 - Math.random() * 0.2
            });
        }
    }

    update(time) {
        // animate ambient particles
        if (this.particles) {
            this.particles.forEach(p => {
                p.text.x += p.speedX;
                p.text.y += p.speedY;
                if (p.text.y < -20) {
                    p.text.y = 620;
                    p.text.x = Math.random() * 800;
                }
                if (p.text.x < -50) p.text.x = 850;
                if (p.text.x > 850) p.text.x = -50;
            });
        }

        // delegate to shared update logic
        RepositoryScene.prototype.update.call(this, time);
    }

    // proxy all the methods from RepositoryScene that we need
    // this is a bit hacky but avoids needing ES6 class inheritance with Phaser scenes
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
