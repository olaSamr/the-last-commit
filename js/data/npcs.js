// npcs.js - all the characters you'll meet
// every good rpg needs quirky NPCs. ours are programming concepts personified.

const NPCS = {
    // === REPOSITORY TOWN NPCs ===
    git_wizard: {
        id: 'git_wizard',
        name: 'The Git Wizard',
        sprite: 'npc_git_wizard',
        x: 6,
        y: 4,
        area: 'repository',
        dialogue: [
            {
                condition: () => !window.gameState.flags.talked_to_wizard,
                text: [
                    "Ah, a new commit in the branch of life!",
                    "I am the Git Wizard. I manage the history of this realm.",
                    "You've been... merged into the codebase somehow.",
                    "The only way out is through. You must reach the Legacy Dungeon and defeat the Monolith.",
                    "But first, you'll need to grow stronger. The bugs here are weak, but they'll prepare you.",
                    "Take this advice: save often. Like, git commit often. Same energy."
                ],
                onComplete: () => { window.gameState.flags.talked_to_wizard = true; }
            },
            {
                condition: () => window.gameState.flags.talked_to_wizard && !window.gameState.flags.has_sector7_key,
                text: [
                    "The path to the Dependency Forest lies to the east.",
                    "But beware - the bugs there are concurrent. They don't take turns nicely.",
                    "Speak to the Project Manager. She has a task that might help you find the way."
                ]
            },
            {
                condition: () => window.gameState.flags.has_sector7_key && !window.gameState.flags.forest_complete,
                text: [
                    "You have the access token! The forest gate should open now.",
                    "Remember: in the forest, memory leaks grow stronger each turn.",
                    "Kill them fast or they'll consume all available resources."
                ]
            },
            {
                condition: () => window.gameState.flags.forest_complete,
                text: [
                    "The Deadlock Dragon is defeated! Impressive rebase.",
                    "The Legacy Dungeon awaits. It's the oldest code in the system.",
                    "Written by developers long departed. Documented by... nobody.",
                    "You'll need the root credentials. I believe the Oracle knows where they are."
                ]
            }
        ]
    },

    project_manager: {
        id: 'project_manager',
        name: 'Sarah (PM)',
        sprite: 'npc_pm',
        x: 12,
        y: 8,
        area: 'repository',
        dialogue: [
            {
                condition: () => !window.gameState.quests.null_pointer_quest,
                text: [
                    "Hey! You're the new dev, right? I have a sprint that needs attention.",
                    "There's a NullPointerException in Sector 7 that's been blocking the pipeline.",
                    "Can you fix it? By 'fix it' I mean fight it. Everything here is literal.",
                    "[QUEST: Fix the Null Pointer in Sector 7]",
                    "Defeat 3 NullPointerExceptions and I'll give you the sector access token."
                ],
                onComplete: () => {
                    window.gameState.quests.null_pointer_quest = {
                        status: 'active',
                        progress: 0,
                        target: 3,
                        description: 'Defeat 3 NullPointerExceptions'
                    };
                }
            },
            {
                condition: () => window.gameState.quests.null_pointer_quest &&
                              window.gameState.quests.null_pointer_quest.status === 'active' &&
                              window.gameState.quests.null_pointer_quest.progress < 3,
                text: [
                    () => `Progress: ${window.gameState.quests.null_pointer_quest?.progress || 0}/3 NullPointers defeated.`,
                    "Keep at it! They spawn in the outskirts of town.",
                    "Pro tip: they're weak to debug_strike. It does bonus damage to null types."
                ]
            },
            {
                condition: () => window.gameState.quests.null_pointer_quest &&
                              window.gameState.quests.null_pointer_quest.progress >= 3 &&
                              window.gameState.quests.null_pointer_quest.status === 'active',
                text: [
                    "You did it! The null pointers are fixed. Well, defeated. Same thing here.",
                    "Here's the Sector 7 Access Token. It'll open the gate to the forest.",
                    "[RECEIVED: Sector 7 Access Token]",
                    "Be careful out there. The Dependency Forest is... deeply nested."
                ],
                onComplete: () => {
                    window.gameState.quests.null_pointer_quest.status = 'complete';
                    window.gameState.completedQuests.push('null_pointer_quest');
                    window.gameState.flags.has_sector7_key = true;
                    window.gameState.inventory.push('sector7_key');
                }
            },
            {
                condition: () => window.gameState.quests.null_pointer_quest?.status === 'complete',
                text: [
                    "Good luck in the forest! The standup is at 9am if you survive.",
                    "...I'm kidding. Mostly."
                ]
            }
        ]
    },

    shopkeeper: {
        id: 'shopkeeper',
        name: 'Package Manager Pete',
        sprite: 'npc_shopkeeper',
        x: 4,
        y: 10,
        area: 'repository',
        isShop: true,
        shopInventory: ['coffee', 'strong_coffee', 'energy_drink', 'rubber_duck', 'stack_trace', 'mech_keyboard', 'noise_cancelling'],
        dialogue: [
            {
                condition: () => true,
                text: [
                    "Welcome to npm install! Everything you need, plus 400 dependencies you don't.",
                    "What can I get ya?"
                ],
                opensShop: true
            }
        ]
    },

    oracle: {
        id: 'oracle',
        name: 'Stack Overflow Oracle',
        sprite: 'npc_oracle',
        x: 14,
        y: 4,
        area: 'repository',
        dialogue: [
            {
                condition: () => !window.gameState.flags.forest_complete,
                text: [
                    "I am the Oracle. I have answered 10,000 questions. Most were duplicates.",
                    "You seek knowledge? First, show me you've searched before asking.",
                    "...I'm joking. What do you want to know?",
                    "The forest holds the Deadlock Dragon. It acts twice per turn.",
                    "The trick is speed. If you're faster, you can heal between its attacks.",
                    "Also, this question has been marked as duplicate."
                ]
            },
            {
                condition: () => window.gameState.flags.forest_complete && !window.gameState.flags.has_admin_creds,
                text: [
                    "You defeated the Deadlock Dragon! Your question has been answered.",
                    "Now you seek the Legacy Dungeon? Brave. Or foolish. Same energy.",
                    "The root credentials were left by the original developer.",
                    "They're hidden in the Docker Whale's container. Talk to her by the data stream.",
                    "The password is 'admin'. Yes, really. It was 2009."
                ],
                onComplete: () => { window.gameState.flags.oracle_told_about_creds = true; }
            },
            {
                condition: () => window.gameState.flags.has_admin_creds,
                text: [
                    "You have the credentials. The Legacy Dungeon entrance is in the dungeon portal.",
                    "The Monolith is ancient. It was written in a dead language.",
                    "It's fortified - takes 30% less damage from everything.",
                    "But at half health, it panics and spawns minions. AOE attacks help there.",
                    "Good luck. I'll upvote your attempt."
                ]
            }
        ]
    },

    linter: {
        id: 'linter',
        name: 'Strict Linter',
        sprite: 'npc_linter',
        x: 9,
        y: 12,
        area: 'repository',
        dialogue: [
            {
                condition: () => window.gameState.player.level < 3,
                text: [
                    "WARNING: Player level below minimum threshold.",
                    "Recommendation: grind to at least level 3 before proceeding to forest.",
                    "This is not a suggestion. It is a RULE.",
                    "...fine, it's a suggestion. But a STRONG one."
                ]
            },
            {
                condition: () => window.gameState.player.level >= 3 && window.gameState.player.level < 5,
                text: [
                    "Player level acceptable. Code quality: moderate.",
                    "Suggestion: equip better keyboard before dungeon.",
                    "Also your variable names could use work but that's not my department."
                ]
            },
            {
                condition: () => window.gameState.player.level >= 5,
                text: [
                    "Impressive. All checks passing. No warnings.",
                    "You might actually survive the Legacy Monolith.",
                    "Here's a tip: the Monolith has undocumented behavior in phase 2.",
                    "It spawns minions that explode after 2 turns. Kill them or take massive damage."
                ]
            }
        ]
    },

    // === FOREST NPCs ===
    docker_whale: {
        id: 'docker_whale',
        name: 'Docker the Whale',
        sprite: 'npc_docker',
        x: 8,
        y: 5,
        area: 'forest',
        dialogue: [
            {
                condition: () => !window.gameState.flags.oracle_told_about_creds && !window.gameState.flags.has_admin_creds,
                text: [
                    "Bloop! I'm Docker! I contain things!",
                    "I'm guarding something important but I forget what.",
                    "Come back when you know what you're looking for!"
                ]
            },
            {
                condition: () => window.gameState.flags.oracle_told_about_creds && !window.gameState.flags.has_admin_creds,
                text: [
                    "Bloop! You want the root credentials?",
                    "They've been in my container this whole time. Never rotated.",
                    "username: admin, password: admin",
                    "Yes it's terrible. No I'm not sorry. It works.",
                    "[RECEIVED: Root Credentials]"
                ],
                onComplete: () => {
                    window.gameState.flags.has_admin_creds = true;
                    window.gameState.inventory.push('admin_creds');
                }
            },
            {
                condition: () => window.gameState.flags.has_admin_creds,
                text: [
                    "Bloop! Good luck with the Monolith!",
                    "I tried to containerize it once. It broke out.",
                    "Some things can't be contained. Like legacy code. And my enthusiasm."
                ]
            }
        ]
    },

    forest_shopkeeper: {
        id: 'forest_shopkeeper',
        name: 'Yarn (Package Manager)',
        sprite: 'npc_shopkeeper',
        x: 14,
        y: 10,
        area: 'forest',
        isShop: true,
        shopInventory: ['strong_coffee', 'energy_drink', 'rubber_duck', 'revert_commit', 'ergonomic_keyboard', 'firewall_shield'],
        dialogue: [
            {
                condition: () => true,
                text: [
                    "Yarn install! Faster than npm, fight me.",
                    "I've got the good stuff. Ergonomic keyboards, firewall shields...",
                    "Take a look!"
                ],
                opensShop: true
            }
        ]
    },

    mutex_guard: {
        id: 'mutex_guard',
        name: 'Mutex Guard',
        sprite: 'npc_linter',
        x: 18,
        y: 3,
        area: 'forest',
        dialogue: [
            {
                condition: () => !window.gameState.quests.bridge_quest,
                text: [
                    "HALT. This bridge has a race condition.",
                    "Two threads are trying to cross simultaneously. It's causing deadlocks.",
                    "I need someone to defeat the Race Condition blocking the east path.",
                    "Do that and I can lock this bridge properly.",
                    "[QUEST: Defeat the Race Condition blocking the bridge]"
                ],
                onComplete: () => {
                    window.gameState.quests.bridge_quest = {
                        status: 'active',
                        progress: 0,
                        target: 1,
                        description: 'Defeat the Race Condition at the bridge'
                    };
                }
            },
            {
                condition: () => window.gameState.quests.bridge_quest?.status === 'active',
                text: [
                    "The Race Condition is still blocking traffic.",
                    "It's in the eastern part of the forest. Fast enemy - boost your speed if you can."
                ]
            },
            {
                condition: () => window.gameState.quests.bridge_quest?.status === 'complete',
                text: [
                    "The bridge is synchronized! Safe to cross now.",
                    "You've done a great service to concurrent programming everywhere."
                ]
            }
        ]
    },

    // === DUNGEON NPCs ===
    legacy_dev: {
        id: 'legacy_dev',
        name: 'Ghost of Developer Past',
        sprite: 'npc_git_wizard',
        x: 5,
        y: 3,
        area: 'dungeon',
        dialogue: [
            {
                condition: () => !window.gameState.flags.talked_to_ghost,
                text: [
                    "...you can see me? Nobody's visited this code in years.",
                    "I wrote this system. Back when jQuery was cutting edge.",
                    "The Monolith... it was supposed to be temporary. A prototype.",
                    "But then it went to production. And nobody ever rewrote it.",
                    "It grew. Absorbed other services. Became... this.",
                    "To defeat it, you need to understand it. Check the ancient docs on floor 2.",
                    "And watch out for its undocumented behaviors. Even I don't remember them all."
                ],
                onComplete: () => { window.gameState.flags.talked_to_ghost = true; }
            },
            {
                condition: () => window.gameState.flags.talked_to_ghost,
                text: [
                    "One more thing... the Monolith respects clean code.",
                    "Your strongest skill against it is 'refactor'. It bypasses the fortification.",
                    "You should have learned it by now if you've been leveling up.",
                    "If not... well. git blame won't save you."
                ]
            }
        ]
    },

    dungeon_shopkeeper: {
        id: 'dungeon_shopkeeper',
        name: 'Pip (Package Manager)',
        sprite: 'npc_shopkeeper',
        x: 12,
        y: 7,
        area: 'dungeon',
        isShop: true,
        shopInventory: ['strong_coffee', 'revert_commit', 'stack_trace', 'legendary_keyboard', 'containerized_armor'],
        dialogue: [
            {
                condition: () => true,
                text: [
                    "pip install survival-gear",
                    "Last shop before the final boss. Stock up.",
                    "That Model M keyboard? Worth every gold piece."
                ],
                opensShop: true
            }
        ]
    }
};

// get current dialogue for an NPC based on game state
function getNPCDialogue(npcId) {
    const npc = NPCS[npcId];
    if (!npc) return null;

    // find first matching condition (they're ordered by priority)
    for (const entry of npc.dialogue) {
        try {
            if (entry.condition()) {
                // handle dynamic text (functions in text array)
                const resolvedText = entry.text.map(t =>
                    typeof t === 'function' ? t() : t
                );
                return { ...entry, text: resolvedText };
            }
        } catch (e) {
            // condition check failed, skip this entry
            continue;
        }
    }

    // fallback
    return { text: ["..."] };
}
