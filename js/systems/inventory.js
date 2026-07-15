// inventory.js - item management
// basically a bag of holding but it's your laptop bag

class InventoryManager {
    // add item to inventory
    static addItem(itemId) {
        window.gameState.inventory.push(itemId);
    }

    // remove item from inventory (first occurrence)
    static removeItem(itemId) {
        const idx = window.gameState.inventory.indexOf(itemId);
        if (idx !== -1) {
            window.gameState.inventory.splice(idx, 1);
            return true;
        }
        return false;
    }

    // count how many of an item the player has
    static countItem(itemId) {
        return window.gameState.inventory.filter(id => id === itemId).length;
    }

    // check if player has a specific item
    static hasItem(itemId) {
        return window.gameState.inventory.includes(itemId);
    }

    // use a consumable item
    static useItem(itemId) {
        const item = ITEMS[itemId];
        if (!item || item.type !== 'consumable') return { success: false, message: "Can't use that." };

        if (!InventoryManager.removeItem(itemId)) {
            return { success: false, message: "You don't have that item." };
        }

        const player = window.gameState.player;
        let message = `Used ${item.name}!`;

        if (item.effect.hp) {
            const oldHp = player.hp;
            player.hp = Math.min(player.maxHp, player.hp + item.effect.hp);
            const healed = player.hp - oldHp;
            message += ` Restored ${healed} HP.`;
        }

        if (item.effect.cureStatus) {
            message += ' Status effects cleared.';
        }

        return { success: true, message, effect: item.effect };
    }

    // equip a weapon
    static equipWeapon(itemId) {
        const item = ITEMS[itemId];
        if (!item || item.type !== 'weapon') return false;

        // unequip current weapon (put back in inventory)
        if (window.gameState.equippedWeapon) {
            // current weapon stays "equipped" conceptually - no need to put in inventory
        }

        window.gameState.equippedWeapon = itemId;
        return true;
    }

    // equip armor
    static equipArmor(itemId) {
        const item = ITEMS[itemId];
        if (!item || item.type !== 'armor') return false;

        window.gameState.equippedArmor = itemId;
        return true;
    }

    // get total attack (base + weapon)
    static getTotalAttack() {
        let atk = window.gameState.player.attack;
        if (window.gameState.equippedWeapon) {
            const weapon = ITEMS[window.gameState.equippedWeapon];
            if (weapon) atk += weapon.attack;
        }
        return atk;
    }

    // get total defense (base + armor)
    static getTotalDefense() {
        let def = window.gameState.player.defense;
        if (window.gameState.equippedArmor) {
            const armor = ITEMS[window.gameState.equippedArmor];
            if (armor) def += armor.defense;
        }
        return def;
    }

    // buy item from shop
    static buyItem(itemId) {
        const item = ITEMS[itemId];
        if (!item) return { success: false, message: 'Item not found.' };

        if (window.gameState.gold < item.price) {
            return { success: false, message: `Not enough gold. Need ${item.price}, have ${window.gameState.gold}.` };
        }

        window.gameState.gold -= item.price;
        InventoryManager.addItem(itemId);

        return { success: true, message: `Bought ${item.name} for ${item.price} gold.` };
    }

    // get grouped inventory for display (item id -> count)
    static getGroupedInventory() {
        const grouped = {};
        for (const itemId of window.gameState.inventory) {
            if (!grouped[itemId]) {
                grouped[itemId] = { item: ITEMS[itemId], count: 0 };
            }
            grouped[itemId].count++;
        }
        return grouped;
    }
}
