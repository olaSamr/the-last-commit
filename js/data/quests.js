// quests.js - quest tracking and rewards
// quests are like jira tickets but you actually want to complete them

const QUEST_DEFINITIONS = {
    null_pointer_quest: {
        id: 'null_pointer_quest',
        name: 'Fix the Null Pointer in Sector 7',
        description: 'Defeat 3 NullPointerExceptions to stabilize the build pipeline.',
        area: 'repository',
        target: 3,
        trackEnemy: 'null_pointer',
        rewards: {
            xp: 50,
            gold: 30,
            items: ['sector7_key']
        }
    },
    bridge_quest: {
        id: 'bridge_quest',
        name: 'Defeat the Race Condition',
        description: 'A Race Condition is blocking the bridge. Defeat it to restore thread safety.',
        area: 'forest',
        target: 1,
        trackEnemy: 'race_condition',
        rewards: {
            xp: 80,
            gold: 50,
            items: ['bridge_mutex']
        }
    },
    memory_cleanup: {
        id: 'memory_cleanup',
        name: 'Memory Cleanup',
        description: 'Memory leaks are consuming resources. Defeat 3 to free up space.',
        area: 'forest',
        target: 3,
        trackEnemy: 'memory_leak',
        rewards: {
            xp: 100,
            gold: 60,
            items: []
        }
    },
    zombie_hunt: {
        id: 'zombie_hunt',
        name: 'Kill -9 the Zombies',
        description: 'Zombie processes haunt the dungeon. Put 4 of them to rest permanently.',
        area: 'dungeon',
        target: 4,
        trackEnemy: 'zombie_process',
        rewards: {
            xp: 150,
            gold: 80,
            items: []
        }
    }
};

// check if killing an enemy progresses any active quest
function checkQuestProgress(enemyId) {
    const quests = window.gameState.quests;
    let questCompleted = null;

    for (const [questId, quest] of Object.entries(quests)) {
        if (quest.status !== 'active') continue;

        const def = QUEST_DEFINITIONS[questId];
        if (!def) continue;

        if (def.trackEnemy === enemyId) {
            quest.progress = (quest.progress || 0) + 1;
            if (quest.progress >= quest.target) {
                // quest is ready to turn in (NPC will complete it)
                // but for bridge_quest we auto-complete since there's no turn-in
                if (questId === 'bridge_quest') {
                    quest.status = 'complete';
                    window.gameState.completedQuests.push(questId);
                    questCompleted = def;
                }
            }
        }
    }

    return questCompleted;
}

// player skill unlocks by level
// new skills every 2 levels because grinding is already part of the experience
const SKILL_UNLOCKS = {
    1: { skill: 'debug_strike', name: 'Debug Strike', description: 'Basic attack. Bonus damage vs null-type enemies.', damage: 1.0, type: 'physical' },
    2: { skill: 'console_log', name: 'Console.log()', description: 'Debug output damages enemy. Medium damage, never fails.', damage: 1.2, type: 'debug' },
    3: { skill: 'try_catch', name: 'Try/Catch', description: 'Defensive stance. Reduces next incoming damage by 50%.', damage: 0, type: 'defense' },
    4: { skill: 'unit_test', name: 'Unit Test', description: 'Tests the enemy for weaknesses. High crit chance.', damage: 1.5, type: 'debug', critBonus: 30 },
    5: { skill: 'git_bisect', name: 'Git Bisect', description: 'Binary search for the bug. Guaranteed hit, good damage.', damage: 1.8, type: 'debug' },
    6: { skill: 'force_push', name: 'Force Push', description: 'Devastating attack that pushes through defenses. Ignores 50% defense.', damage: 2.0, type: 'physical', armorPen: 0.5 },
    7: { skill: 'refactor', name: 'Refactor', description: 'Restructure the enemy. Bypasses fortification. Best vs bosses.', damage: 2.2, type: 'true', ignorePassive: true },
    8: { skill: 'rm_rf', name: 'rm -rf /', description: 'Nuclear option. Massive damage but hurts you too. 3x damage, take 20% recoil.', damage: 3.0, type: 'nuclear', recoil: 0.2 }
};

// check if player should learn new skill on level up
function checkSkillUnlock(level) {
    const unlock = SKILL_UNLOCKS[level];
    if (unlock && !window.gameState.player.skills.includes(unlock.skill)) {
        window.gameState.player.skills.push(unlock.skill);
        return unlock;
    }
    return null;
}
