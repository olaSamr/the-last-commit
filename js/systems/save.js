// save.js - localStorage save/load system
// saving to localStorage because this is a browser game and we're not animals
// auto-saves on area transitions and manual save from menu

const SAVE_KEY = 'the_last_commit_save';
const SAVE_VERSION = 1; // bump this if save format changes

class SaveManager {
    // save current game state
    static save() {
        try {
            const state = window.gameState;
            // update play time before saving
            state.totalPlayTime += Date.now() - state.sessionStart;
            state.sessionStart = Date.now();

            const saveData = {
                version: SAVE_VERSION,
                timestamp: Date.now(),
                player: { ...state.player },
                inventory: [...state.inventory],
                equippedWeapon: state.equippedWeapon,
                equippedArmor: state.equippedArmor,
                gold: state.gold,
                quests: JSON.parse(JSON.stringify(state.quests)),
                completedQuests: [...state.completedQuests],
                flags: { ...state.flags },
                currentArea: state.currentArea,
                defeatedBosses: [...state.defeatedBosses],
                totalPlayTime: state.totalPlayTime
            };

            localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
            audioManager.saveSound();
            return true;
        } catch (e) {
            console.error('Save failed:', e);
            return false;
        }
    }

    // load saved game state
    static load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;

            const saveData = JSON.parse(raw);

            // version check - if format changed, don't corrupt state
            if (saveData.version !== SAVE_VERSION) {
                console.warn('Save version mismatch. Starting fresh.');
                return null;
            }

            return saveData;
        } catch (e) {
            console.error('Load failed:', e);
            return null;
        }
    }

    // apply loaded data to gameState
    static applyLoad(saveData) {
        if (!saveData) return false;

        const state = window.gameState;
        state.player = saveData.player;
        state.inventory = saveData.inventory;
        state.equippedWeapon = saveData.equippedWeapon;
        state.equippedArmor = saveData.equippedArmor;
        state.gold = saveData.gold;
        state.quests = saveData.quests;
        state.completedQuests = saveData.completedQuests;
        state.flags = saveData.flags;
        state.currentArea = saveData.currentArea;
        state.defeatedBosses = saveData.defeatedBosses;
        state.totalPlayTime = saveData.totalPlayTime || 0;
        state.sessionStart = Date.now();

        return true;
    }

    // check if a save exists
    static hasSave() {
        return localStorage.getItem(SAVE_KEY) !== null;
    }

    // delete save data
    static deleteSave() {
        localStorage.removeItem(SAVE_KEY);
    }

    // get save info without loading full state (for menu display)
    static getSaveInfo() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;

            const data = JSON.parse(raw);
            return {
                playerName: data.player.name,
                level: data.player.level,
                area: data.currentArea,
                playTime: data.totalPlayTime,
                timestamp: data.timestamp
            };
        } catch (e) {
            return null;
        }
    }

    // format play time nicely
    static formatPlayTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) {
            return `${hours}h ${minutes % 60}m`;
        }
        return `${minutes}m ${seconds % 60}s`;
    }
}
