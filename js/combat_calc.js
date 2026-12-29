// ⏱️ HELPER: Pang-pause ng logic (Cinematic timing)
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// =========================================================================
// ⚔️ COMBAT CALCULATION ENGINE (NETWORK/CYBER THEME)
// File: js/combat_calc.js
// =========================================================================

/**
 * 📏 HELPER: Kumukuha ng exact hex distance (Breadth-First Search)
 */
function getDistance(startC, startR, targetC, targetR) {
    if (startC === targetC && startR === targetR) return 0;
    
    let queue = [{c: startC, r: startR, dist: 0}];
    let visited = new Set();
    visited.add(`${startC},${startR}`);
    
    while(queue.length > 0) {
        let curr = queue.shift();
        if(curr.c === targetC && curr.r === targetR) return curr.dist;
        
        let neighbors = getNeighbors(curr.c, curr.r);
        for(let n of neighbors) {
            let key = `${n.c},${n.r}`;
            if(!visited.has(key)) {
                visited.add(key);
                queue.push({c: n.c, r: n.r, dist: curr.dist + 1});
            }
        }
    }
    return 999; 
}

// =========================================================================
// 🛠️ [BAGONG HELPER] WEAPON RESOLVER (Anti-Undefined Crashes)
// =========================================================================
// FUNCTION: Kinukuha ang exact object ng baril. Kung string lang ang nakalagay 
// (gaya ng defaultWeapon ng Tools), huhugutin niya ang buong stats sa WEAPON_LIB.
const getActiveWeapon = (unit) => {
    // 1. Hanapin kung saan nakatago ang baril
    let rawWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : (unit.weapon || unit.defaultWeapon);
    
    let finalWpn = rawWpn;

    // 2. TCG Rules: Kung pangalan lang ang card (String), kunin sa Database!
    if (typeof rawWpn === 'string' && typeof WEAPON_LIB !== 'undefined') {
        finalWpn = WEAPON_LIB[rawWpn];
    }

    // 3. Fallback System: Para hindi mag-crash kahit magka-error ang JSON o walang baril
    if (!finalWpn) {
        console.log(`[DEBUG] ⚠️ Walang baril si ${unit.name}. Gumagamit ng System Punch.`);
        return { 
            name: "System Punch", 
            damage: 1, 
            hitCount: 1, 
            minAttackRange: 1, 
            attackRange: 1, 
            currentAmmo: 99, 
            accuracy: {}, 
            targetCorp: {} 
        };
    }
    
    return finalWpn;
};

// =========================================================================
// 🏆 WINNING CONDITION CHECKER (MULTIPLAYER / AI SUPPORTED)
// =========================================================================
function checkWinCondition() {
    let myId = gameState.myPlayerId || 'P1'; // Kunin ang sarili mong ID (P1 o P2)
    let playerAlive = false;
    let enemiesAlive = false;

    // Scan buong mapa kung may natitira pang units o structures ang magkabilang panig
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // Check Units
            if (tile.units && tile.units.length > 0) {
                // Kung may unit ka, buhay ka pa
                if (tile.units.some(u => u.owner === myId)) playerAlive = true;
                // Kung may unit na hindi IKAW at hindi NEUTRAL, may kalaban pa
                if (tile.units.some(u => u.owner !== myId && u.owner !== 'NEUTRAL')) enemiesAlive = true;
            }

            // Check Structures (Bases / Hubs)
            if (tile.structure) {
                if (tile.structure.owner === myId) playerAlive = true;
                if (tile.structure.owner !== myId && tile.structure.owner !== 'NEUTRAL') enemiesAlive = true;
            }
        }
    }

    // Trigger Win or Lose
    if (!playerAlive) {
        console.log("%c[GAME OVER] WALANG NATIRA SA PLAYER. YOU LOSE!", "color: red; font-size: 20px; font-weight: bold;");
        gameState.mode = 'GAME_OVER_LOSE';
        alert("GAME OVER! Your network has been formatted by the enemy.");
    } else if (!enemiesAlive) {
        console.log("%c[VICTORY] LAHAT NG VIRUS AY NA-DELETE. YOU WIN!", "color: #00ff00; font-size: 20px; font-weight: bold;");
        gameState.mode = 'GAME_OVER_WIN';
        alert("VICTORY! The enemy network is destroyed.");
    }
}

// =========================================================================
// ⚔️ COMBAT PROTOCOL EXECUTION (FAST-PACED, NO PROJECTILE)
// =========================================================================
async function executeAttack(attackingSquad, targetTile, atkC, atkR, defC, defR) {
    let distance = getDistance(atkC, atkR, defC, defR);
    let defendingSquad = targetTile.units || [];

    // 🚨 1. BAGO: CEASEFIRE & FRIENDLY FIRE PROTECTION 🚨
    // I-check kung may kalaban pa ba talaga sa target tile bago mag-initiate ng battle.
    let attackerFaction = attackingSquad[0].owner;
    let hasEnemyUnit = defendingSquad.some(u => u.owner !== attackerFaction && u.owner !== 'NEUTRAL');
    let hasEnemyStruct = targetTile.structure && targetTile.structure.owner !== attackerFaction && targetTile.structure.owner !== 'NEUTRAL';
    
    // Kung walang kalaban unit at walang kalaban structure, I-ABORT ANG ATTACK!
    if (!hasEnemyUnit && !hasEnemyStruct) {
        console.log(`\n🛑 [CEASEFIRE] Target eliminated or occupied by allies. Attack aborted to prevent Friendly Fire!`);
        return; 
    }
    
    // 🚨 LOGIC: STRUCTURE ATTACK DETECTOR
    let isStructureTarget = false;
    let targetStructure = targetTile.structure;

    if (defendingSquad.length === 0 && targetStructure && targetStructure.owner !== attackingSquad[0].owner && targetStructure.owner !== 'NEUTRAL') {
        isStructureTarget = true;
        
        targetStructure.currentHP = targetStructure.currentHp || targetStructure.currentHP; 
        targetStructure.maxHP = targetStructure.maxHp || targetStructure.maxHP;
        targetStructure.name = targetStructure.name || "Program Hub";
        targetStructure.EVA = targetStructure.EVA || 0;
        targetStructure.corpType = targetStructure.corpType || "none";
        
        defendingSquad = [targetStructure]; 
        console.log(`\n🚨 [ALERT] TARGET ACQUIRED: ENEMY STRUCTURE (${targetStructure.name})`);
    }

    let allParticipants = [...attackingSquad, ...defendingSquad];

    console.log(`\n======================================================`);
    console.log(`📡 INITIATING BATTLE SEQUENCE (DIST: ${distance})`);
    
    let abilityQueue = [];
    allParticipants.forEach(unit => {
        if (unit.currentHP > 0 && unit.coreAbility) {
            let ability = ABILITY_LIB[unit.coreAbility];
            if (ability && unit.currentBAT >= ability.batCost) {
                abilityQueue.push({ unit: unit, ability: ability });
            }
        }
    });

    abilityQueue.sort((a, b) => b.ability.spd - a.ability.spd);

    console.log(`\n--- ⚙️ PHASE 1 & 2: PROGRAM PROTOCOL EXECUTION ---`);
    if (abilityQueue.length === 0) console.log(`   [NO PROTOCOLS ACTIVATED]`);
    
    for (let item of abilityQueue) {
        let u = item.unit;
        let ab = item.ability;
        
        u.currentBAT -= ab.batCost;
        console.log(`   [PROTOCOL] ${u.name} activated [${ab.name}] (SPD: ${ab.spd})! Cost: -${ab.batCost} BAT.`);
        
        if (!u.combatBuffs) u.combatBuffs = {};
        if (ab.effect.hitCount) u.combatBuffs.hitCount = (u.combatBuffs.hitCount || 0) + ab.effect.hitCount;
        if (ab.effect.eva) u.combatBuffs.eva = (u.combatBuffs.eva || 0) + ab.effect.eva;

        let unitC = attackingSquad.includes(u) ? atkC : defC;
        let unitR = attackingSquad.includes(u) ? atkR : defR;

        await playMapAnimation(unitC, unitR, 'PROTOCOL');
        await sleep(150); 
    }

    if (abilityQueue.length > 0) await sleep(200);

    console.log(`\n--- ⚔️ PHASE 3: COMBAT EXECUTION ---`);
    let attackersFired = 0;
    
    // 🚨 BAGO: I-reset ang Arrays bago bumalasa para malinis ang listahan ng sequence!
    gameState.tempHitSeq = [];
    gameState.tempCounterSeq = [];
    
    for (let attacker of attackingSquad) {
        let activeWpn = getActiveWeapon(attacker);
        let minRng = activeWpn.minAttackRange || 1;
        let maxRng = activeWpn.attackRange || 1;

        if (attacker.currentAP > 0 && attacker.currentHP > 0 && activeWpn.currentAmmo > 0) {
            
            let attackerFaction = attacker.owner;
            let isVisible = (gameState.visionMap[attackerFaction]?.[defR]?.[defC] === 2);
            
            // 🚨 FIX 1: Gumamit ng myPlayerId imbes na .some directly sa object!
            let myId = gameState.myPlayerId || 'HUMAN';
            let hasPing = (gameState.radarPings[myId] && gameState.radarPings[myId].some(p => p.c === defC && p.r === defR));
            
            let canTarget = isVisible || hasPing || window.DEV_GOD_MODE;

            if (distance >= minRng && distance <= maxRng) {
                if (!canTarget) {
                    console.log(`   🚫 [TARGET OBSCURED] ${attacker.name} cannot lock target at [C:${defC}, R:${defR}]. Target hidden!`);
                    continue; 
                }

                console.log(`\n   💻 [ATTACK] ${attacker.name} running ${activeWpn.name}!`);
                await playMapAnimation(atkC, atkR, 'SHOOT');
                await sleep(150);
                // 🚨 FIX: Ipasa ang `false` (Hindi ito counter-attack)
                await shootWeapon(attacker, defendingSquad, defC, defR, false); 
                activeWpn.currentAmmo -= 1;
                attackersFired++;
            }
        }
    }

    if (attackersFired === 0) console.log(`   ❌ Walang valid attackers.`);

    // =========================================================================
    // 💀 CHECK DEATHS & AGGRESSIVE CLEANUP
    // =========================================================================
    let defenderDied = false;
    
    if (isStructureTarget) {
        if (targetStructure.currentHP <= 0) {
            console.log(`\n   💥 [SYSTEM OVERLOAD] ${targetStructure.name} HAS BEEN DESTROYED!`);
            defenderDied = true;
            targetTile.structure = null;
            targetTile.owner = 'NEUTRAL'; 
        }
    } else {
        // Filter out dead units immediately
        let initialCount = targetTile.units.length;
        targetTile.units = targetTile.units.filter(unit => unit.currentHP > 0);
        if (targetTile.units.length < initialCount) {
            console.log(`\n   ☠️ [SYSTEM] ${initialCount - targetTile.units.length} unit(s) deleted.`);
            defenderDied = true;
        }
    }
    
    if (defenderDied) await playMapAnimation(defC, defR, 'DELETE');

    defendingSquad = isStructureTarget ? (targetStructure.currentHP > 0 ? [targetStructure] : []) : targetTile.units; 

    // B. COUNTER-ATTACK 
    if (defendingSquad.length > 0 && distance === 1 && !isStructureTarget) {
        console.log(`\n   🛡️ [FIREWALL BREACHED] Enemy initiating counter-protocols!`);
        
        for (let defender of defendingSquad) {
            let dWpn = getActiveWeapon(defender);
            if (defender.currentHP > 0 && dWpn.currentAmmo > 0) {
                if (distance >= (dWpn.minAttackRange || 1) && distance <= (dWpn.attackRange || 1)) {
                    console.log(`\n   💻 [COUNTER] ${defender.name} echoing malicious data!`);
                    await playMapAnimation(defC, defR, 'SHOOT');
                    await sleep(150);
                    // 🚨 FIX: Ipasa ang `true` (Ito ay counter-attack!)
                    await shootWeapon(defender, attackingSquad, atkC, atkR, true); 
                    dWpn.currentAmmo -= 1;
                }
            }
        }

        // Cleanup attackers after counter
        let attackerTile = mapData[atkR][atkC];
        attackerTile.units = attackerTile.units.filter(unit => unit.currentHP > 0);
        // Note: animation could be added here if attackers die during counter, but keeping it simple for now
    } else if (defendingSquad.length === 0) {
        console.log(`\n   ☠️ FATAL ERROR: Target completely formatted. Node secured.`);
    } else if (isStructureTarget) {
        console.log(`\n   🏢 [STRUCTURE ASSAULT] Base heavily damaged. Operations offline.`);
    } else {
        console.log(`\n   🚫 SAFE PING: Remote injection. No counter-attack possible.`);
    }

    console.log(`\n--- 🛑 PHASE 4: END PROTOCOLS ---`);
    allParticipants.forEach(unit => delete unit.combatBuffs);
    console.log(`======================================================\n`);
    checkWinCondition();
}

// -------------------------------------------------------------------------
// 🔫 SHOOT WEAPON (WITH PAYLOAD BLOCKER & PASS-THROUGH LOGIC)
// -------------------------------------------------------------------------
async function shootWeapon(attacker, defendingSquad, targetC, targetR, isCounter = false) {
    let baseWeapon = getActiveWeapon(attacker);
    
    let tempWeapon = {
        damage: baseWeapon.damage,
        hitCount: baseWeapon.hitCount,
        accuracy: baseWeapon.accuracy,
        targetCorp: baseWeapon.targetCorp,
        // 🚨 1. ISAMA ANG PAYLOAD DATA MULA SA WEAPON.JS
        payloadHit: baseWeapon.payloadHit,
        payloadHitBonus: baseWeapon.payloadHitBonus
    };

    if (attacker.combatBuffs && attacker.combatBuffs.hitCount) {
        tempWeapon.hitCount += attacker.combatBuffs.hitCount;
    }

    let packets = tempWeapon.hitCount;
    console.log(`      ➔ Transmitting: ${packets} packets, ${tempWeapon.damage} DMG/packet.`);

    let targetTileData = mapData[targetR]?.[targetC];
    let tileCoverBonus = targetTileData && targetTileData.type.cover ? targetTileData.type.cover : 0;
    if (tileCoverBonus > 0) {
        console.log(`      🌲 [FIELD ADVANTAGE] Defender is using terrain cover! Bonus EVA: +${tileCoverBonus}%`);
    }

    await playMapAnimation(targetC, targetR, 'EXPLOSION');

    for (let p = 1; p <= packets; p++) {
        let packetHit = false;

        // 🚨 2. SQUAD LOOP: Kapag miss ang Front (i=0), babasahin ang Mid (i=1), tapos Back (i=2)!
        for (let i = 0; i < defendingSquad.length; i++) {
            let defender = defendingSquad[i];
            if (defender.currentHP <= 0) continue; 

            let hitChance = calculateHitChance(attacker, defender, i, defendingSquad.length, tempWeapon, tileCoverBonus);
            let roll = Math.floor(Math.random() * 100) + 1;
            
            if (roll <= hitChance) {
                let rawDamage = tempWeapon.damage;
                let actualDamage = 0;
                let isBlocked = false;

                // 🚨 3. BLOCKER LOGIC CHECK
                // Tignan kung may payload ang baril, at kung kaya itong i-block ng unit
                if (tempWeapon.payloadHit && defender.isBlocker && Array.isArray(defender.block)) {
                    if (defender.block.includes(tempWeapon.payloadHit)) {
                        isBlocked = true;
                    }
                }

                if (isBlocked) {
                    console.log(`   🛑 [PAYLOAD BLOCKED] ${defender.name}'s barrier nullified the '${tempWeapon.payloadHit}' payload!`);
                    actualDamage = 0;
                    playMapAnimation(targetC, targetR, 'BLOCK');
                    
                    // 🚨 BAGO: I-save sa SEQUENCE ARRAY (Isang beses lang per unit gamit ang tempWeapon tag!)
                    if (!tempWeapon.hasLoggedAction) {
                        if (isCounter) gameState.tempCounterSeq.push('BLOCK');
                        else gameState.tempHitSeq.push('BLOCK');
                        tempWeapon.hasLoggedAction = true; 
                    }
                    
                } else {
                    // KUNG HINDI BLOCKED: I-apply ang Bonus Damage kung meron!
                    if (tempWeapon.payloadHitBonus && tempWeapon.payloadHitBonus.damage) {
                        rawDamage += tempWeapon.payloadHitBonus.damage;
                        console.log(`   🔥 [PAYLOAD TRIGGERED] '${tempWeapon.payloadHit}' bonus added! +${tempWeapon.payloadHitBonus.damage} DMG.`);
                    }

                    // 🚨 4. FORTIFICATION LOGIC (Gagana lang kung hindi blocked)
                    if (defender.currentFortification !== undefined && defender.currentFortification > 0) {
                        let absorbed = Math.min(defender.currentFortification, rawDamage);
                        defender.currentFortification -= absorbed;
                        actualDamage = Math.max(1, rawDamage - absorbed); // 1 damage minimum para may pressure
                        console.log(`   🧱 [FORTIFICATION] ${defender.name} absorbed ${absorbed} damage! Remaining Fort: ${defender.currentFortification}`);
                    } else {
                        actualDamage = rawDamage; // Normal damage computation
                    }

                    // 🚨 BAGO: I-save ang EXPLOSION sa SEQUENCE ARRAY (Para sa normal na tama)
                    if (!tempWeapon.hasLoggedAction) {
                        if (isCounter) gameState.tempCounterSeq.push('EXPLOSION');
                        else gameState.tempHitSeq.push('EXPLOSION');
                        tempWeapon.hasLoggedAction = true;
                    }
                }
                
                // I-apply ang final damage sa HP
                let oldHP = defender.currentHP;
                defender.currentHP = Math.max(0, defender.currentHP - actualDamage);
                
                console.log(`        ➔ Pkt ${p}: [INJECTED] to ${defender.name} (Roll: ${roll} vs ${hitChance}%). HP: ${oldHP} -> ${defender.currentHP}`);
                
                packetHit = true; 
                break; // 🚨 BREAK: Dahil tumama na sa unit na ito, HINDI NA tatagos sa mga nasa likod niya!
            } else {
                console.log(`        ➔ Pkt ${p}: [MISS] ${defender.name} evaded. (Passing through...)`);
                // 🚨 WALANG BREAK DITO! Kaya mag-lo-loop siya sa susunod na unit sa stack para subukang tamaan!
            }
        }
        if (!packetHit) console.log(`        ➔ Pkt ${p}: [FAILED] Total packet loss. (Missed all units in stack)`);
    }
}

// -------------------------------------------------------------------------
// 🧮 HIT CHANCE CALCULATION
// -------------------------------------------------------------------------
function calculateHitChance(attacker, defender, formationIndex, squadSize, activeWeapon, tileCoverBonus = 0) {
    let baseAcc = activeWeapon.accuracy[defender.targetType] || 0;
    let corpBonus = activeWeapon.targetCorp ? (activeWeapon.targetCorp[defender.corpType] || 0) : 0;
    let totalAcc = baseAcc + corpBonus;

    let baseEva = defender.EVA || 0; 
    if (defender.combatBuffs && defender.combatBuffs.eva) {
        baseEva += defender.combatBuffs.eva;
    }

    let formBonus = 0;
    if (squadSize === 3) {
        if (formationIndex === 1) formBonus = 5;       
        else if (formationIndex === 2) formBonus = 15; 
    } else if (squadSize === 2) {
        if (formationIndex === 1) formBonus = 15;      
    }
    
    let totalEva = baseEva + formBonus + tileCoverBonus;
    let chance = totalAcc - totalEva;
    
    console.log(`         [MATH DBG] Acc:${totalAcc} vs Eva:(Base:${baseEva} + Form:${formBonus} + Cover:${tileCoverBonus}) = HitChance: ${chance}%`);

    if (chance < 10) chance = 10; 
    if (chance > 100) chance = 100;
    
    return chance;
}