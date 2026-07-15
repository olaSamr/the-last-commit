// combat.js - turn-based battle system
// think final fantasy meets stack overflow
// damage formula: (attacker_atk * skill_multiplier) - (defender_def * 0.5) + random variance
// this gives a nice range where levels matter but you can't just auto-pilot

class CombatManager {
    constructor() {
        this.playerTurn = true;
        this.enemies = [];
        this.turnCount = 0;
        this.battleLog = [];
        this.tempBuffs = { attack: 0, defense: 0 };
        this.defending = false;
        this.weaknessRevealed = false;
    }

    // initialize a battle with enemy data
    initBattle(enemies) {
        this.enemies = enemies.map(e => ({
            ...e,
            currentHp: e.hp,
            buffs: { attack: 0, defense: 0 },
            turnsSinceSpawn: 0 // for tracking boss patterns
        }));
        this.playerTurn = true;
        this.turnCount = 0;
        this.battleLog = [];
        this.tempBuffs = { attack: 0, defense: 0 };
        this.defending = false;
        this.weaknessRevealed = false;
    }

    // calculate damage for an attack
    calculateDamage(attackerAtk, defenderDef, skillMultiplier = 1.0, options = {}) {
        // base damage formula
        let damage = (attackerAtk * skillMultiplier) - (defenderDef * 0.5);

        // armor penetration (force_push skill)
        if (options.armorPen) {
            damage = (attackerAtk * skillMultiplier) - (defenderDef * (0.5 - options.armorPen * 0.5));
        }

        // random variance +/- 15%
        const variance = 0.85 + Math.random() * 0.3;
        damage *= variance;

        // critical hit - 10% base chance, modified by skill
        let crit = false;
        const critChance = 0.1 + (options.critBonus || 0) / 100;
        if (Math.random() < critChance) {
            damage *= 1.5;
            crit = true;
        }

        // weakness bonus
        if (options.weakness) {
            damage *= 1.5;
        }

        // fortified passive (boss takes less damage)
        if (options.targetPassive === 'fortified' && !options.ignorePassive) {
            damage *= 0.7;
        }

        // tangled passive (spaghetti code damage reduction)
        if (options.targetPassive === 'tangled' && !options.ignorePassive) {
            damage *= 0.8;
        }

        // minimum 1 damage (you always chip away at least a little)
        damage = Math.max(1, Math.floor(damage));

        return { damage, crit };
    }

    // player uses a skill on target enemy
    playerAttack(skillId, targetIndex) {
        const player = window.gameState.player;
        const skill = SKILL_UNLOCKS[this.getSkillLevel(skillId)];
        if (!skill) return null;

        const target = this.enemies[targetIndex];
        if (!target || target.currentHp <= 0) return null;

        const totalAttack = InventoryManager.getTotalAttack() + this.tempBuffs.attack;

        const result = this.calculateDamage(
            totalAttack,
            target.defense + target.buffs.defense,
            skill.damage,
            {
                armorPen: skill.armorPen,
                critBonus: skill.critBonus,
                weakness: this.weaknessRevealed,
                targetPassive: target.passive,
                ignorePassive: skill.ignorePassive
            }
        );

        // apply damage
        target.currentHp = Math.max(0, target.currentHp - result.damage);

        // recoil damage (rm -rf)
        let recoilDamage = 0;
        if (skill.recoil) {
            recoilDamage = Math.floor(result.damage * skill.recoil);
            player.hp = Math.max(1, player.hp - recoilDamage);
        }

        // clear temp buffs after attack
        this.weaknessRevealed = false;

        const logEntry = {
            type: 'player_attack',
            skill: skill.name,
            target: target.name,
            damage: result.damage,
            crit: result.crit,
            recoil: recoilDamage,
            killed: target.currentHp <= 0
        };
        this.battleLog.push(logEntry);

        return logEntry;
    }

    // player defends (try/catch skill)
    playerDefend() {
        this.defending = true;
        this.battleLog.push({ type: 'defend', message: 'Assumed defensive stance! (Try/Catch)' });
        return { type: 'defend', message: 'Damage reduced by 50% this turn.' };
    }

    // player uses item in battle
    playerUseItem(itemId) {
        const item = ITEMS[itemId];
        if (!item) return null;

        const result = InventoryManager.useItem(itemId);
        if (!result.success) return result;

        // temp attack buff from energy drink
        if (item.effect.tempAttack) {
            this.tempBuffs.attack += item.effect.tempAttack;
        }

        // reveal weakness (stack trace)
        if (item.effect.revealWeakness) {
            this.weaknessRevealed = true;
            result.message += ' Enemy weakness exposed! Next attack deals +50% damage.';
        }

        this.battleLog.push({ type: 'item_use', item: item.name, message: result.message });
        return result;
    }

    // enemy turn - each living enemy acts
    enemyTurn() {
        const results = [];
        const player = window.gameState.player;

        for (const enemy of this.enemies) {
            if (enemy.currentHp <= 0) continue;

            enemy.turnsSinceSpawn++;

            // passive effects
            if (enemy.passive === 'grows') {
                // memory leak grows each turn
                const growth = 5;
                enemy.maxHp = Math.min(120, enemy.maxHp + growth);
                enemy.currentHp = Math.min(enemy.maxHp, enemy.currentHp + growth);
                results.push({ type: 'passive', enemy: enemy.name, message: `${enemy.name} consumed more memory! (+${growth} HP)` });
            }

            // determine attack
            let attackDamage;
            let attackName;
            let hitCount = 1;

            // boss pattern logic
            if (enemy.isBoss && enemy.pattern) {
                const phase = enemy.currentHp <= enemy.maxHp * 0.5 ? 'phase2' : 'phase1';
                const pattern = phase === 'phase2' ? enemy.phase2Pattern : enemy.pattern;
                const patternIndex = (enemy.turnsSinceSpawn - 1) % pattern.length;
                attackName = pattern[patternIndex];

                // boss-specific skill effects
                attackDamage = this.executeBossSkill(enemy, attackName, player);
                if (attackDamage === null) {
                    results.push({ type: 'boss_skill', enemy: enemy.name, skill: attackName, damage: 0, message: `${enemy.name} uses ${attackName}!` });
                    continue;
                }
            } else {
                // regular enemy attack
                const enemyAtk = enemy.attack + enemy.buffs.attack;
                const playerDef = InventoryManager.getTotalDefense();

                const calcResult = this.calculateDamage(enemyAtk, playerDef);
                attackDamage = calcResult.damage;
                attackName = enemy.skills[Math.floor(Math.random() * enemy.skills.length)];

                // infinite loop multi-hit check
                if (enemy.passive === 'multiHit' && Math.random() < 0.3) {
                    hitCount = 2;
                }

                // double action (boss race condition)
                if (enemy.passive === 'doubleAction') {
                    hitCount = 2;
                }
            }

            // apply defending reduction
            if (this.defending) {
                attackDamage = Math.floor(attackDamage * 0.5);
            }

            // apply damage
            const totalDamage = attackDamage * hitCount;
            player.hp = Math.max(0, player.hp - totalDamage);

            results.push({
                type: 'enemy_attack',
                enemy: enemy.name,
                skill: attackName,
                damage: totalDamage,
                hits: hitCount,
                playerHp: player.hp
            });
        }

        // reset defending flag after enemy turn
        this.defending = false;
        this.turnCount++;

        return results;
    }

    // execute boss-specific skills
    executeBossSkill(boss, skillName, player) {
        const baseAtk = boss.attack + boss.buffs.attack;
        const playerDef = InventoryManager.getTotalDefense();

        switch (skillName) {
            case 'accumulate':
                // buffs self
                boss.buffs.attack += 3;
                return null; // no damage, just buff

            case 'compound_interest':
                // scaling damage based on turn count
                return Math.floor(baseAtk * (1 + this.turnCount * 0.1)) - Math.floor(playerDef * 0.3);

            case 'sprint_pressure':
                // heavy hit
                return Math.floor(baseAtk * 1.8) - Math.floor(playerDef * 0.4);

            case 'deadline_crunch':
                // chip damage that ignores defense
                return Math.floor(baseAtk * 0.5);

            case 'thread_fork':
                // medium damage, fast
                return Math.floor(baseAtk * 1.2) - Math.floor(playerDef * 0.5);

            case 'mutex_crush':
                // heavy single hit
                return Math.floor(baseAtk * 1.6) - Math.floor(playerDef * 0.4);

            case 'priority_inversion':
                // reduces player speed temporarily (narrative only, doesn't affect turns)
                return Math.floor(baseAtk * 0.8) - Math.floor(playerDef * 0.5);

            case 'context_switch':
                // confusing hit
                return Math.floor(baseAtk * 1.0) - Math.floor(playerDef * 0.3);

            case 'vendor_lock':
                // locks player into defending being less effective
                this.defending = false;
                return Math.floor(baseAtk * 1.3) - Math.floor(playerDef * 0.4);

            case 'undocumented_behavior':
                // random damage - could be low or devastating
                const roll = Math.random();
                return Math.floor(baseAtk * (0.5 + roll * 2.0)) - Math.floor(playerDef * 0.3);

            case 'migration_fail':
                // moderate reliable damage
                return Math.floor(baseAtk * 1.4) - Math.floor(playerDef * 0.5);

            case 'production_incident':
                // massive damage - the big one
                return Math.floor(baseAtk * 2.2) - Math.floor(playerDef * 0.3);

            case 'spawn_minion':
                // spawns a zombie process as minion
                this.enemies.push({
                    ...ENEMIES.zombie_process,
                    currentHp: ENEMIES.zombie_process.hp,
                    buffs: { attack: 0, defense: 0 },
                    turnsSinceSpawn: 0,
                    isMinion: true
                });
                return null;

            default:
                return Math.floor(baseAtk) - Math.floor(playerDef * 0.5);
        }
    }

    // get skill level by id (reverse lookup)
    getSkillLevel(skillId) {
        for (const [level, data] of Object.entries(SKILL_UNLOCKS)) {
            if (data.skill === skillId) return parseInt(level);
        }
        return 1;
    }

    // check if all enemies are dead
    allEnemiesDead() {
        return this.enemies.every(e => e.currentHp <= 0);
    }

    // check if player is dead
    playerDead() {
        return window.gameState.player.hp <= 0;
    }

    // calculate xp and gold rewards
    getRewards() {
        let xp = 0;
        let gold = 0;
        const killedEnemies = [];

        for (const enemy of this.enemies) {
            if (enemy.currentHp <= 0) {
                xp += enemy.xpReward;
                gold += enemy.goldReward;
                killedEnemies.push(enemy.id);
            }
        }

        return { xp, gold, killedEnemies };
    }

    // apply XP and check for level up
    // xp to next level scales quadratically: level^2 * 50
    static applyXP(xp) {
        const player = window.gameState.player;
        player.xp += xp;

        const levelUps = [];
        let xpToNext = player.level * player.level * 50;

        while (player.xp >= xpToNext) {
            player.xp -= xpToNext;
            player.level++;

            // stat gains per level
            player.maxHp += 12;
            player.hp = player.maxHp; // full heal on level up
            player.attack += 3;
            player.defense += 2;
            player.speed += 1;

            // check skill unlock
            const newSkill = checkSkillUnlock(player.level);
            levelUps.push({
                level: player.level,
                skill: newSkill
            });

            xpToNext = player.level * player.level * 50;
        }

        return levelUps;
    }

    // get XP needed for next level
    static getXPToNext() {
        const player = window.gameState.player;
        return player.level * player.level * 50;
    }
}
