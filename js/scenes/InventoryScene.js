// InventoryScene.js - inventory management and shop interface
// overlaid scene, doesn't replace the exploration scene
// handles both inventory browsing and buying from shops
// two modes: 'inventory' (view/use/equip) and 'shop' (buy)

class InventoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'InventoryScene' });
    }

    init(data) {
        this.mode = data.mode || 'inventory'; // 'inventory' or 'shop'
        this.shopItems = data.shopItems || [];
        this.returnScene = data.returnScene;
        this.onClose = data.onClose;
    }

    create() {
        // dark overlay background
        this.add.graphics().fillStyle(0x000000, 0.8).fillRect(0, 0, 800, 600);

        // inventory panel
        const panelX = 50;
        const panelY = 40;
        const panelW = 700;
        const panelH = 520;

        const panel = this.add.graphics();
        panel.fillStyle(0x1a1a2a, 0.95);
        panel.fillRoundedRect(panelX, panelY, panelW, panelH, 8);
        panel.lineStyle(2, 0x4a4a8a);
        panel.strokeRoundedRect(panelX, panelY, panelW, panelH, 8);

        // title
        const title = this.mode === 'shop' ? 'SHOP' : 'INVENTORY';
        this.add.text(400, 60, title, {
            fontSize: '20px',
            fontFamily: 'monospace',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // player info
        const p = window.gameState.player;
        this.add.text(panelX + 20, 85, `Lv.${p.level} | HP: ${p.hp}/${p.maxHp} | Gold: ${window.gameState.gold}`, {
            fontSize: '11px', fontFamily: 'monospace', color: '#aaaaaa'
        });

        // equipment display
        const weaponName = window.gameState.equippedWeapon ? ITEMS[window.gameState.equippedWeapon]?.name : 'None';
        const armorName = window.gameState.equippedArmor ? ITEMS[window.gameState.equippedArmor]?.name : 'None';
        this.add.text(panelX + 20, 102, `Weapon: ${weaponName} | Armor: ${armorName}`, {
            fontSize: '10px', fontFamily: 'monospace', color: '#888888'
        });
        this.add.text(panelX + 20, 116, `ATK: ${InventoryManager.getTotalAttack()} | DEF: ${InventoryManager.getTotalDefense()}`, {
            fontSize: '10px', fontFamily: 'monospace', color: '#888888'
        });

        // divider
        this.add.graphics().lineStyle(1, 0x333355).lineBetween(panelX + 10, 135, panelX + panelW - 10, 135);

        // item list
        this.items = [];
        this.selectedIndex = 0;
        this.itemTexts = [];
        this.descText = null;
        this.scrollOffset = 0;
        this.maxVisible = 14;

        if (this.mode === 'shop') {
            this.buildShopList();
        } else {
            this.buildInventoryList();
        }

        this.renderItemList();

        // description area at bottom
        this.descText = this.add.text(panelX + 20, panelY + panelH - 70, '', {
            fontSize: '11px',
            fontFamily: 'monospace',
            color: '#cccccc',
            wordWrap: { width: panelW - 40 }
        });

        // controls
        const controlText = this.mode === 'shop'
            ? 'UP/DOWN: Browse | SPACE: Buy | ESC/I: Close'
            : 'UP/DOWN: Browse | SPACE: Use/Equip | ESC/I: Close';
        this.add.text(400, panelY + panelH - 20, controlText, {
            fontSize: '9px', fontFamily: 'monospace', color: '#666666'
        }).setOrigin(0.5);

        // input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);

        this.lastKeyTime = 0;
        this.keyDelay = 150;

        this.updateDescription();
    }

    buildInventoryList() {
        const grouped = InventoryManager.getGroupedInventory();
        this.items = Object.entries(grouped).map(([id, data]) => ({
            id,
            item: data.item,
            count: data.count,
            displayName: `${data.item.name} x${data.count}`,
            type: data.item.type
        }));

        // sort: consumables first, then weapons, armor, key items
        const typeOrder = { consumable: 0, weapon: 1, armor: 2, key: 3 };
        this.items.sort((a, b) => (typeOrder[a.type] || 9) - (typeOrder[b.type] || 9));
    }

    buildShopList() {
        this.items = this.shopItems.map(id => {
            const item = ITEMS[id];
            return {
                id,
                item,
                count: 0,
                displayName: `${item.name} - ${item.price}g`,
                type: item.type,
                price: item.price
            };
        });
    }

    renderItemList() {
        // clear existing
        this.itemTexts.forEach(t => t.destroy());
        this.itemTexts = [];

        const startY = 145;
        const startX = 80;

        if (this.items.length === 0) {
            const emptyText = this.add.text(startX, startY, this.mode === 'shop' ? 'Nothing for sale!' : 'Inventory is empty!', {
                fontSize: '12px', fontFamily: 'monospace', color: '#666666'
            });
            this.itemTexts.push(emptyText);
            return;
        }

        const visible = this.items.slice(this.scrollOffset, this.scrollOffset + this.maxVisible);

        visible.forEach((entry, i) => {
            const y = startY + i * 24;
            const isSelected = (i + this.scrollOffset) === this.selectedIndex;

            // type indicator color
            const typeColors = { consumable: '#44cc44', weapon: '#cc4444', armor: '#4444cc', key: '#cccc44' };
            const color = isSelected ? '#ffffff' : (typeColors[entry.type] || '#888888');

            const prefix = isSelected ? '> ' : '  ';
            const equipped = (entry.id === window.gameState.equippedWeapon || entry.id === window.gameState.equippedArmor) ? ' [E]' : '';

            const text = this.add.text(startX, y, `${prefix}${entry.displayName}${equipped}`, {
                fontSize: '12px',
                fontFamily: 'monospace',
                color
            });
            this.itemTexts.push(text);
        });

        // scroll indicators
        if (this.scrollOffset > 0) {
            const upArrow = this.add.text(720, startY, '^', {
                fontSize: '14px', fontFamily: 'monospace', color: '#666'
            });
            this.itemTexts.push(upArrow);
        }
        if (this.scrollOffset + this.maxVisible < this.items.length) {
            const downArrow = this.add.text(720, startY + (this.maxVisible - 1) * 24, 'v', {
                fontSize: '14px', fontFamily: 'monospace', color: '#666'
            });
            this.itemTexts.push(downArrow);
        }
    }

    updateDescription() {
        if (!this.descText || this.items.length === 0) return;

        const entry = this.items[this.selectedIndex];
        if (!entry) return;

        let desc = entry.item.description;
        if (entry.item.type === 'weapon') desc += ` | ATK: +${entry.item.attack}`;
        if (entry.item.type === 'armor') desc += ` | DEF: +${entry.item.defense}`;
        if (this.mode === 'shop') desc += ` | Cost: ${entry.item.price}g (You have: ${window.gameState.gold}g)`;

        this.descText.setText(desc);
    }

    update(time) {
        if (time - this.lastKeyTime < this.keyDelay) return;

        if (Phaser.Input.Keyboard.JustDown(this.escKey) || Phaser.Input.Keyboard.JustDown(this.iKey)) {
            this.closeInventory();
            this.lastKeyTime = time;
            return;
        }

        if (this.items.length === 0) return;

        if (this.cursors.up.isDown) {
            this.selectedIndex = Math.max(0, this.selectedIndex - 1);
            // scroll up if needed
            if (this.selectedIndex < this.scrollOffset) {
                this.scrollOffset = this.selectedIndex;
            }
            this.renderItemList();
            this.updateDescription();
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (this.cursors.down.isDown) {
            this.selectedIndex = Math.min(this.items.length - 1, this.selectedIndex + 1);
            // scroll down if needed
            if (this.selectedIndex >= this.scrollOffset + this.maxVisible) {
                this.scrollOffset = this.selectedIndex - this.maxVisible + 1;
            }
            this.renderItemList();
            this.updateDescription();
            this.lastKeyTime = time;
            audioManager.menuSelect();
        } else if (Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.selectItem();
            this.lastKeyTime = time;
        }
    }

    selectItem() {
        const entry = this.items[this.selectedIndex];
        if (!entry) return;

        if (this.mode === 'shop') {
            // buy item
            const result = InventoryManager.buyItem(entry.id);
            if (result.success) {
                audioManager.menuConfirm();
                // refresh the description
                this.updateDescription();
                // if it's equipment, also refresh inventory list in case they switch modes
            } else {
                audioManager.menuCancel();
            }
            this.descText.setText(result.message);
        } else {
            // use/equip item
            if (entry.item.type === 'consumable') {
                const result = InventoryManager.useItem(entry.id);
                if (result.success) {
                    audioManager.heal();
                    this.descText.setText(result.message);
                    // rebuild list since item was consumed
                    this.buildInventoryList();
                    this.selectedIndex = Math.min(this.selectedIndex, this.items.length - 1);
                    this.renderItemList();
                }
            } else if (entry.item.type === 'weapon') {
                InventoryManager.equipWeapon(entry.id);
                audioManager.menuConfirm();
                this.descText.setText(`Equipped ${entry.item.name}!`);
                this.renderItemList();
            } else if (entry.item.type === 'armor') {
                InventoryManager.equipArmor(entry.id);
                audioManager.menuConfirm();
                this.descText.setText(`Equipped ${entry.item.name}!`);
                this.renderItemList();
            } else {
                // key items can't be used directly
                audioManager.menuCancel();
                this.descText.setText("Key items are used automatically when needed.");
            }
        }
    }

    closeInventory() {
        audioManager.menuCancel();
        this.scene.stop();
        if (this.onClose) this.onClose();
    }
}
