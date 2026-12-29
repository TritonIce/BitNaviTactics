// ⏱️ HELPER: Pang-pause ng logic (Cinematic timing)
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// =========================================================================
// ⚔️ COMBAT CALCULATION ENGINE (NETWORK/CYBER THEME)
// File: js/combat_calc.js
// =========================================================================

// =========================================================================
// 🔫 UNIVERSAL WEAPON RESOLVER (GLOBAL)
// =========================================================================
window.getActiveWeapon = function(unit) {
    let rawWpn = null;

    if (unit.weaponConnect) {
        // PRIORITY: 16-bit payload -> 16-bit string -> 8-bit base
        rawWpn = unit.weaponConnect.weaponPayload || unit.weaponConnect.weaponCombine || unit.weaponConnect.weapon;
    } else {
        rawWpn = unit.weapon || unit.defaultWeapon;
    }
    
    let finalWpn = rawWpn;

    if (typeof rawWpn === 'string' && typeof WEAPON_LIB !== 'undefined') {
        if (WEAPON_LIB[rawWpn]) {
            finalWpn = JSON.parse(JSON.stringify(WEAPON_LIB[rawWpn]));
            if (unit.weaponConnect && (rawWpn === unit.weaponConnect.weaponCombine)) {
                unit.weaponConnect.weaponPayload = finalWpn;
            } else if (!unit.weaponConnect && rawWpn === unit.weapon) {
                unit.weapon = finalWpn;
            }
        }
    }

    if (!finalWpn) {
        return { name: "System Punch", damage: 1, hitCount: 1, minAttackRange: 1, attackRange: 1, currentAmmo: 99 };
    }
    return finalWpn;
};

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
// 🛠️ [BAGONG HELPER] WEAPON RESOLVER (Anti-Undefined Crashes & 16-BIT READY)
// =========================================================================
// FUNCTION: Kinukuha ang exact object ng baril. Kung string lang ang nakalagay 
// (gaya ng defaultWeapon ng Tools), huhugutin niya ang buong stats sa WEAPON_LIB.
const getActiveWeapon = (unit) => {
    let rawWpn = null;

    // 1. Hanapin kung saan nakatago ang baril
    if (unit.weaponConnect) {
        // 🚨 FIX: PRIORITY ANG COMBINED WEAPON (16-bit) bago ang base weapon!
        rawWpn = unit.weaponConnect.weaponPayload || unit.weaponConnect.weaponCombine || unit.weaponConnect.weapon;
    } else {
        // Kapag walang naka-connect
        rawWpn = unit.weapon || unit.defaultWeapon;
    }
    
    let finalWpn = rawWpn;

    // 2. TCG Rules: Kung pangalan lang ang card (String), kunin sa Database at i-convert sa Object!
    if (typeof rawWpn === 'string' && typeof WEAPON_LIB !== 'undefined') {
        if (WEAPON_LIB[rawWpn]) {
            // 🚨 AUTO-UNPACKER: Gawa tayo ng deep copy para magka-sarili siyang Ammo!
            finalWpn = JSON.parse(JSON.stringify(WEAPON_LIB[rawWpn]));

            // I-SAVE pabalik sa unit para hindi mag-reset ang ammo sa susunod na turn!
            if (unit.weaponConnect && (rawWpn === unit.weaponConnect.weaponCombine)) {
                unit.weaponConnect.weaponPayload = finalWpn;
            } else if (!unit.weaponConnect && rawWpn === unit.weapon) {
                unit.weapon = finalWpn;
            }
        }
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
// Para saan: Taga-check kung may natira pang units o structures ang player.
// Nagdadagdag din ito ng +1 sa stats (Wins, Losses, Battles) kung online.
// Update: Nagpapadala na rin ng FINISHED state sa Firebase kapag may nanalo 
// para ma-kick at ma-tag as lose ang kalaban na naghihintay ng turn.
// =========================================================================
async function checkWinCondition() {
    let myId = gameState.myPlayerId || 'P1'; 
    let playerAlive = false;
    let enemiesAlive = false;

    // Scan buong mapa kung may natitira pang units o structures ang magkabilang panig
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // Check Units
            if (tile.units && tile.units.length > 0) {
                if (tile.units.some(u => u.owner === myId)) playerAlive = true;
                if (tile.units.some(u => u.owner !== myId && u.owner !== 'NEUTRAL')) enemiesAlive = true;
            }

            // Check Structures (Bases / Hubs)
            if (tile.structure) {
                if (tile.structure.owner === myId) playerAlive = true;
                if (tile.structure.owner !== myId && tile.structure.owner !== 'NEUTRAL') enemiesAlive = true;
            }
        }
    }

    // 🚨 MULTIPLAYER CHECKER
    const isMultiplayer = !!gameState.currentLobbyId;
    const userId = gameState.myUserId; 

    // Trigger Win or Lose
    if (!playerAlive) {
        console.log("%c[GAME OVER] WALANG NATIRA SA PLAYER. YOU LOSE!", "color: red; font-size: 20px; font-weight: bold;");
        gameState.mode = 'GAME_OVER_LOSE'; // Lock controls agad

        if (isMultiplayer && userId) {
            // 1. UPDATE STATS SA FIREBASE (+1 Lose, +1 Battle)
            if (gameState.userProfile) {
                gameState.userProfile.losses += 1;
                gameState.userProfile.battles += 1;
                
                try {
                    const userDocRef = window.doc(window.db, "users", userId);
                    await window.updateDoc(userDocRef, {
                        losses: gameState.userProfile.losses,
                        battles: gameState.userProfile.battles
                    });
                    console.log("[STATS] Nag-plus 1 sa LOSE at BATTLES.");
                } catch (e) {
                    console.error("[STATS ERROR] Hindi na-save ang lose stats:", e);
                }
            }

            // 2. I-TAG AS DEFEATED SA LOBBY PARA DI NA MAKABALIK
            try {
                const gameDocRef = window.doc(window.db, "games", gameState.currentLobbyId);
                // I-save ang sariling myId (e.g., 'P1', 'P2') sa defeated array ng lobby
                await window.updateDoc(gameDocRef, {
                    defeatedPlayers: window.arrayUnion(myId)
                });
                console.log("[LOBBY] Na-tag na bilang defeated sa game session.");
            } catch (e) {
                console.error("[LOBBY ERROR] Hindi ma-update ang game session:", e);
            }
        }

        alert("GAME OVER! Your network has been formatted by the enemy. Kic-kick ka na sa lobby.");
        
        // 3. I-EXIT SA MAIN MENU AT LINISIN ANG SESSION DATA
        gameState.mode = 'TITLE_SCREEN';
        gameState.currentLobbyId = null; // Putulin na ang koneksyon sa lobby

    } else if (!enemiesAlive) {
        console.log("%c[VICTORY] LAHAT NG VIRUS AY NA-DELETE. YOU WIN!", "color: #00ff00; font-size: 20px; font-weight: bold;");
        gameState.mode = 'GAME_OVER_WIN';

        if (isMultiplayer && userId) {
            // 1. UPDATE STATS SA FIREBASE (+1 Win, +1 Battle)
            if (gameState.userProfile) {
                gameState.userProfile.wins += 1;
                gameState.userProfile.battles += 1;
                
                try {
                    const userDocRef = window.doc(window.db, "users", userId);
                    await window.updateDoc(userDocRef, {
                        wins: gameState.userProfile.wins,
                        battles: gameState.userProfile.battles
                    });
                    console.log("[STATS] Nag-plus 1 sa WIN at BATTLES.");
                } catch (e) {
                    console.error("[STATS ERROR] Hindi na-save ang win stats:", e);
                }
            }

            // 2. 🚨 I-UPDATE ANG LOBBY NA FINISHED NA ANG LARO AT SINO ANG WINNER
            try {
                const gameDocRef = window.doc(window.db, "games", gameState.currentLobbyId);
                await window.updateDoc(gameDocRef, {
                    status: 'FINISHED',
                    winner: myId
                });
                console.log("[LOBBY] Game declared FINISHED sa server. Ikaw ang winner.");
            } catch (e) {
                console.error("[LOBBY ERROR] Hindi ma-update ang game session para sa winner:", e);
            }
        }

        alert("VICTORY! The enemy network is destroyed.");
        
        gameState.mode = 'TITLE_SCREEN';
        gameState.currentLobbyId = null; // Tapos na ang laban, exit session
    }
}


// =========================================================================
// 🎯 PHASE 4: LETHAL TARGET SELECTOR (FOCUS FIRE AI)
// =========================================================================
const getOptimalKillTarget = (attacker, validTargetTiles) => {
    let bestTarget = null;
    let bestScore = -99999;

    let atkWeapon = getActiveWeapon(attacker);
    // Computation ng Base Damage niya
    let expectedDamage = (atkWeapon.damage || 0) * (atkWeapon.hitCount || 1);
    
    // Idagdag natin ang Payload Bonus kung meron para mas accurate ang AI
    if (atkWeapon.payloadHitBonus && atkWeapon.payloadHitBonus.damage) {
        expectedDamage += (atkWeapon.payloadHitBonus.damage * (atkWeapon.hitCount || 1));
    }

    validTargetTiles.forEach(target => {
        if (!target.units || target.units.length === 0) return;
        
        let defender = target.units[0]; // Frontline ang laging tinatarget muna
        let score = 0;
        let hp = defender.currentHP;

        // 🧮 1. HIT CHANCE CALCULATION
        let tileCover = target.type && target.type.cover ? target.type.cover : 0;
        let hitChance = typeof calculateHitChance === 'function' ? calculateHitChance(attacker, defender, 0, target.units.length, atkWeapon, tileCover) : 50;

        // Bawal sayangin ang bala kung super baba ng hit chance (Unless Berserk!)
        if (hitChance <= 15 && (attacker.aiProfile && attacker.aiProfile.chr < 1.5)) return;

        score += hitChance * 2; // Mataas na hit chance = Magandang target

        // 💀 2. LETHAL SHOT EVALUATION (Kaya bang patayin?)
        if (expectedDamage >= hp && hitChance > 40) {
            score += 5000; // MUST KILL!
            console.log(`[FOCUS FIRE] 💀 ${attacker.name} mapped LETHAL trajectory on ${defender.name}!`);
        } else {
            // 🩸 3. WEAKEST LINK (Kung di kayang patayin, targetin ang pinaka-low HP para ma-kill ng iba)
            score += (1000 - hp); 
        }

        // 🛡️ 4. PAYLOAD vs BLOCKER AWARENESS
        let isBlocked = (atkWeapon.payloadHit && defender.isBlocker && defender.block && defender.block.includes(atkWeapon.payloadHit));
        if (isBlocked) {
            score -= 2000; // IWASAN! Sayang ang bala!
        }

        // 💎 5. HIGH VALUE TARGET AWARENESS
        if (defender.isArk || (defender.unitTag && defender.unitTag.includes('ark'))) score += 1500;
        if (defender.isJammer) score += 800; // Patayin agad ang bulag!

        if (score > bestScore) {
            bestScore = score;
            bestTarget = target;
        }
    });

    return bestTarget;
};

// =========================================================================
// ⚔️ COMBAT PROTOCOL EXECUTION (FAST-PACED, NO PROJECTILE)
// =========================================================================
async function executeAttack(attackingSquad, targetTile, atkC, atkR, defC, defR) {
    
    // 🚨 SAFETY GUARD: Bawal umatake kung walang laman ang squad!
    if (!attackingSquad || attackingSquad.length === 0) {
        console.error("🛑 [ERROR] Walang attacker sa squad!");
        return;
    }

    let distance = getDistance(atkC, atkR, defC, defR);
    let defendingSquad = targetTile.units || [];

    // 🚨 1. BAGO: CEASEFIRE & FRIENDLY FIRE PROTECTION 🚨
    let attackerFaction = attackingSquad[0].owner;
    
    // 🚨 BAGO: Hanapin kung may AOE Splash damage tong initial na tira. 
    // Kung meron, ipunin natin sa defendingSquad lahat ng units sa splash radius niya (inc. friendly for Friendly Fire!)
    // Important: We're rebuilding defendingSquad to hold cloned references, overriding the default behavior.
    if(targetTile.units) {
        defendingSquad = [];
    }

    let aoeTargetList = [];
    let initialWpnObj = attackingSquad[0].weaponConnect ? (attackingSquad[0].weaponConnect.weapon || attackingSquad[0].weaponConnect.weaponPayload) : attackingSquad[0].weapon;
    let initialWpnStats = typeof initialWpnObj === 'string' && typeof WEAPON_LIB !== 'undefined' ? WEAPON_LIB[initialWpnObj] : initialWpnObj;
    
    let isAoeWeapon = initialWpnStats && initialWpnStats.aoeRange > 0;
    
    if (isAoeWeapon) {
        // =====================================================================
        // 🧠 AI AOE OPTIMIZATION BLOCK (INTERCEPT & OVERRIDE)
        // Guide: Bago mag-kalkula ng splash, i-che-check muna ng AI kung 
        // kailangan niyang i-offset ang center ng AOE para iwas friendly fire.
        // Dito natin inilalagay nang mano-mano ang coordinates sa tile object
        // para hindi malito ang getHexNeighbors pagdating sa ai_logic.js.
        // =====================================================================
        if (attackerFaction !== 'HUMAN') {
            let currentAIUnit = attackingSquad[0];
            // Kunin ang main target sa tile
            let targetEnemy = (targetTile.units && targetTile.units.length > 0) ? targetTile.units[0] : null;

            if (targetEnemy) {
                
                // 🚨 FIX: I-inject ang defC at defR sa targetTile bago ipasa sa simulation
                // dahil walang native .c at .r data ang mapData objects ninyo.
                targetTile.c = defC;
                targetTile.r = defR;

                // I-run ang virtual targeting simulation
                let optimalHexToClick = findOptimalAoETarget(
                    currentAIUnit,
                    initialWpnStats,
                    targetEnemy,
                    {c:atkC, r:atkR},
                    targetTile
                );
                
                // 🚨 FIX: Siguraduhing valid object na may c at r ang ibinalik
                if (optimalHexToClick && optimalHexToClick.c !== undefined && optimalHexToClick.r !== undefined) {
                    // OVERRIDE: Ilipat ang sentro ng pagsabog sa nahanap na optimal hex
                    defC = optimalHexToClick.c;
                    defR = optimalHexToClick.r;
                    
                    targetTile = mapData?.[defR]?.[defC];
                    
                    if (!targetTile) {
                        console.warn('[AOE DEBUG] Invalid optimized target map tile:', {defC, defR});
                        return;
                    }
                    
                    // Inject ulit ang coordinates sa bagong targetTile na napili ng AI
                    targetTile.c = defC;
                    targetTile.r = defR;
                    
                    console.log(`[AI TACTICS] Adjusted AOE center to C:${defC}, R:${defR} to maximize damage & avoid friendly fire.`);
                } else {
                    // Kung null (e.g. walang safe na pwesto at bawal i-sacrifice ang ally)
                    console.log(`[AI TACTICS] 🛑 High friendly-fire penalty detected. Aborting AOE attack.`);
                    return; 
                }
            }
        }
        // =====================================================================

        let maxAoE = initialWpnStats.aoeRange;
        console.log(`[AOE ATTACK DETECTED] Splash Range ${maxAoE} using pattern ${initialWpnStats.aoeShape}`);
        
        // Maghanap sa grid surrounding defC, defR
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let distToTarget = getDistance(c, r, defC, defR);
                if (distToTarget <= maxAoE) {
                    let splashTile = mapData[r]?.[c];
                    if (splashTile && splashTile.units && splashTile.units.length > 0) {
                        splashTile.units.forEach(su => {
                            // 🚨 BAGO: Wala ng "su.owner !== attackerFaction" filter. Lahat sapul! (Friendly fire enabled sa AOE)
                            if (su.owner !== 'NEUTRAL') {
                                // Piliting pumasok sa def array pag di pa naii-lista
                                if (!defendingSquad.some(already => already.uid === su.uid)) {
                                    // PUSH CLONE WITH SPLASH POS! Para iwas mutation.
                                    let clonedSu = Object.assign({}, su);
                                    clonedSu._originalRef = su; // para mabalik ang health sa original object mamaya 
                                    clonedSu._splashPos = {c: c, r: r};
                                    defendingSquad.push(clonedSu);
                                }
                            }
                        });
                    }
                    // 🚨 BAGO: Isama ang mga structures sa AOE splash!
                    if (splashTile && splashTile.structure && splashTile.structure.owner !== attackerFaction && splashTile.structure.owner !== 'NEUTRAL') {
                        // Iwasan i-add kung nandun na
                        if (!defendingSquad.some(d => d.isStructure && d._splashPos.c === c && d._splashPos.r === r)) {
                            let clonedStruct = JSON.parse(JSON.stringify(splashTile.structure));
                            clonedStruct._originalRef = splashTile.structure;
                            clonedStruct._splashPos = {c: c, r: r};
                            clonedStruct.isStructure = true; // Flag para malaman na structure ito
                            clonedStruct.currentHP ??= clonedStruct.currentHp;
                            clonedStruct.maxHP ??= clonedStruct.maxHp;
                            clonedStruct.name = clonedStruct.name || "Structure";
                            clonedStruct.EVA = clonedStruct.EVA || 0;
                            clonedStruct.corpType = clonedStruct.corpType || "none";
                            defendingSquad.push(clonedStruct);
                        }
                    }
                }
            }
        }
        console.log(`[AOE] Affected count in splash: ${defendingSquad.length} unit(s) (FRIENDLY FIRE ENABLED)`);
    } else {
        // NON AOE fallback, push the units from target tile (Kalaban lang ang tinitira deliberately)
        if (targetTile && targetTile.units && targetTile.units.length > 0) {
           targetTile.units.forEach(su => {
                if (su.owner !== attackerFaction && su.owner !== 'NEUTRAL') {
                    let clonedSu = Object.assign({}, su);
                    clonedSu._originalRef = su;
                    defendingSquad.push(clonedSu);
                }
           });
        }
    }

    // 🚨 SAFETY GUARD: Ensure there is AT LEAST ONE legitimate enemy in the targeting array or structure
    let hasEnemyUnit = (defendingSquad || []).some(u => u.owner !== attackerFaction && u.owner !== 'NEUTRAL');
    let hasEnemyStruct = targetTile.structure && targetTile.structure.owner !== attackerFaction && targetTile.structure.owner !== 'NEUTRAL';
    
    // Kung walang kalaban unit at walang kalaban structure sa tinira mo (e.g. puro ka-ally lang o blank), I-ABORT ANG ATTACK!
    if (!hasEnemyUnit && !hasEnemyStruct) {
        console.log(`\n🛑 [CEASEFIRE] Target eliminated or occupied by allies. Attack aborted!`);
        return; 
    }
    
    // 🚨 LOGIC: STRUCTURE ATTACK DETECTOR
    let isStructureTarget = false;
    let targetStructure = targetTile.structure;

    if (defendingSquad.length === 0 && targetStructure && targetStructure.owner !== attackingSquad[0].owner && targetStructure.owner !== 'NEUTRAL') {
        isStructureTarget = true;
        
        targetStructure.currentHP ??= targetStructure.currentHp;
        targetStructure.maxHP ??= targetStructure.maxHp;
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
        if (!activeWpn) continue;

        let minRng = activeWpn.minAttackRange || 1;
        let maxRng = activeWpn.attackRange || 1;

        if (
            attacker.currentAP <= 0 ||
            attacker.currentHP <= 0 ||
            activeWpn.currentAmmo <= 0
        ) continue;

        if (distance < minRng || distance > maxRng) continue;

        // =====================================================
        // 👁️ TARGET VISIBILITY
        // =====================================================

        let attackerFaction = attacker.owner;
        let canTarget = isTileDetectableByFaction(defC, defR, attackerFaction);

        if (!canTarget) {
            console.log(
                `🚫 [TARGET OBSCURED] ${attacker.name} cannot acquire target.`
            );
            continue;
        }

        console.log(
            `\n💻 [ATTACK] ${attacker.name} running ${activeWpn.name}!`
        );

        await playMapAnimation(atkC, atkR, 'SHOOT');
        await sleep(150);

        await shootWeapon(
            attacker,
            defendingSquad,
            defC,
            defR,
            false
        );

        activeWpn.currentAmmo--;

        attackersFired++;
    }

    if (attackersFired === 0) console.log(`   ❌ Walang valid attackers.`);

    // =========================================================================
    // 💀 CHECK DEATHS & CORPSE CONVERSION (OBSTACLE SYSTEM)
    // =========================================================================
    let defenderDied = false;

    // AOE Fix: Iterate through all distinct tiles from previously calculated defending targets
    let affectedTiles = new Set();
    defendingSquad.forEach(u => affectedTiles.add(mapData[u._splashPos ? u._splashPos.r : defR][u._splashPos ? u._splashPos.c : defC]));
    
    // Also add the original targeted tile just to be sure.
    affectedTiles.add(targetTile);

    if (isStructureTarget) {
        if (targetStructure.currentHP <= 0) {
            console.log(`\n   💥 [SYSTEM OVERLOAD] ${targetStructure.name} HAS BEEN DESTROYED!`);
            defenderDied = true;
            targetTile.structure = null;
            targetTile.owner = 'NEUTRAL';
        }
    } else {
        affectedTiles.forEach(tTile => {
            if(!tTile || !tTile.units) return;
            for (let i = tTile.units.length - 1; i >= 0; i--) {

                let unit = tTile.units[i];

                if (unit.currentHP <= 0 && !unit.isDead) {

                    console.log(`\n   💀 [COMBAT] ${unit.name} has been eliminated. Converting to obstacle.`);

                    // =========================================================
                    // ☠️ CONVERT TO CORPSE
                    // =========================================================
                    unit.isDead = true;
                    // Tag original r/c for explosion! We iterate mapData to find his tile
                    let dC = defC, dR = defR;
                    for (let rr = 0; rr < GRID_CFG.TOTAL_ROWS; rr++) {
                        for (let cc = 0; cc < GRID_CFG.TOTAL_COLS; cc++) {
                            if (mapData[rr][cc] === tTile) { dC = cc; dR = rr; break; }
                        }
                    }
                    unit._deathPos = {c: dC, r: dR};
                    unit.owner = 'DEAD';          // 🚨 Hindi na pag-aari ng player
                    unit.currentHP = 0;

                    unit.currentAP = 0;
                    unit.currentBAT = 0;
                    unit.currentMovePoints = 0;

                    unit.canMove = false;
                    unit.canAttack = false;
                    unit.canCounter = false;
                    unit.canCapture = false;

                    unit.actionState = 'DEAD';

                    unit.decayTurns = 3;

                // =========================================================
                // 🚫 REMOVE GAMEPLAY FUNCTIONS
                // =========================================================
                unit.weaponConnect = null;
                unit.toolConnect = null;
                unit.cargo = [];
                unit.aiMemory = null;

                // Hindi na kasama sa stack mechanics
                unit.stackable = false;
                unit.selectable = false;
                unit.controllable = false;

                // Formation removal
                unit.formation = 'CORPSE';
                unit.stackPosition = -1;

                // =========================================================
                // 🎨 DEAD SPRITE
                // =========================================================
                if (unit.animations?.dead) {
                    unit.sx = 0;
                    unit.sy = unit.animations.dead.sy;
                }
                else if (unit.deadSprite) {
                    unit.sx = unit.deadSprite.sx;
                    unit.sy = unit.deadSprite.sy;
                }
                else {
                    unit.sx = 0;
                    unit.sy = 5;
                }

                // =========================================================
                // 📦 REMOVE FROM ACTIVE STACK
                // =========================================================
                tTile.units.splice(i, 1);

                if (!tTile.corpses)
                    tTile.corpses = [];

                tTile.corpses.push(unit);

                defenderDied = true;
            }
        }
        });
    }

    if (defenderDied) {
        // Find who needs deleting (if AoE deleted multiple)
        let deleteTiles = new Set();
        affectedTiles.forEach(tTile => {
            if(tTile && tTile.corpses && tTile.corpses.length > 0) {
                 // The hack below extracts c and r reliably if needed using indexOf on rows
                 let foundCorpse = tTile.corpses[tTile.corpses.length -1];
                 if(foundCorpse && foundCorpse._deathPos) {
                     deleteTiles.add(`${foundCorpse._deathPos.c},${foundCorpse._deathPos.r}`);
                 } 
            }
        });
        
        let pArray = [];
        deleteTiles.forEach(dt => {
            let [c, r] = dt.split(',').map(Number);
            pArray.push(playMapAnimation(c, r, 'DELETE'));
        });
        if(pArray.length === 0) pArray.push(playMapAnimation(defC, defR, 'DELETE'));
        await Promise.all(pArray);
    }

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
// 🔫 SHOOT WEAPON (WITH PAYLOAD BLOCKER, PASS-THROUGH & REVENGE)
// -------------------------------------------------------------------------
async function shootWeapon(attacker, defendingSquad, targetC, targetR, isCounter = false) {
    let baseWeapon = getActiveWeapon(attacker);
    
    let tempWeapon = {
        damage: baseWeapon.damage,
        hitCount: baseWeapon.hitCount,
        accuracy: baseWeapon.accuracy,
        targetCorp: baseWeapon.targetCorp,
        payloadHit: baseWeapon.payloadHit,
        payloadHitBonus: baseWeapon.payloadHitBonus,
        moduleInject: baseWeapon.moduleInject
    };

    if (attacker.combatBuffs && attacker.combatBuffs.hitCount) {
        tempWeapon.hitCount += attacker.combatBuffs.hitCount;
    }

    let packets = tempWeapon.hitCount;
    console.log(`      ➔ Transmitting: ${packets} packets, Base ${tempWeapon.damage} DMG/packet.`);

    let targetTileData = mapData[targetR]?.[targetC];
    let tileCoverBonus = targetTileData && targetTileData.type.cover ? targetTileData.type.cover : 0;
    if (tileCoverBonus > 0) {
        console.log(`      🌲 [FIELD ADVANTAGE] Defender is using terrain cover! Bonus EVA: +${tileCoverBonus}%`);
    }

    let animatedTiles = new Set();
    defendingSquad.forEach(def => {
        let pC = def._splashPos ? def._splashPos.c : targetC;
        let pR = def._splashPos ? def._splashPos.r : targetR;
        let tileKey = `${pC},${pR}`;
        if (!animatedTiles.has(tileKey)) {
            animatedTiles.add(tileKey);
            playMapAnimation(pC, pR, 'EXPLOSION');
        }
    });

    await new Promise(r => setTimeout(r, 200));

    // =========================================================================
    // 🎲 SEED ENGINE INITIALIZATION
    // PARA SAAN: Tinitiyak na ang resulta ng laban ay nakatali sa world generator.
    // Kapag maglo-load ka ng kalaban, pareho pa rin ang resulta ng tira nila.
    // =========================================================================
    let rngEngine = typeof seededRandom === 'function' ? seededRandom : Math.random;

    for (let p = 1; p <= packets; p++) {
        let packetHit = false;

        for (let i = 0; i < defendingSquad.length; i++) {
            let defender = defendingSquad[i];
            if (defender.currentHP <= 0) continue; 
            
            let pDefC = defender._splashPos ? defender._splashPos.c : targetC;
            let pDefR = defender._splashPos ? defender._splashPos.r : targetR;

            let hitChance = calculateHitChance(attacker, defender, i, defendingSquad.length, tempWeapon, tileCoverBonus);
            
            // 🚨 BAGO: Gamit ang seed engine natin para sa hit chance roll
            let roll = Math.floor(rngEngine() * 100) + 1;
            
            if (roll <= hitChance) {
                let packetDamage = tempWeapon.damage;
                let isBlocked = false;

                if (tempWeapon.payloadHit && defender.isBlocker && Array.isArray(defender.block)) {
                    if (defender.block.includes(tempWeapon.payloadHit)) {
                        isBlocked = true;
                    }
                }

                let actualDamage = 0;

                if (isBlocked) {
                    console.log(`  🛑 [PAYLOAD BLOCKED] ${defender.name}'s barrier nullified the '${tempWeapon.payloadHit}' payload!`);
                    actualDamage = 0;
                    playMapAnimation(pDefC, pDefR, 'BLOCK');
                    
                    if (!tempWeapon.hasLoggedAction) {
                        if (isCounter) gameState.tempCounterSeq.push('BLOCK');
                        else gameState.tempHitSeq.push('BLOCK');
                        tempWeapon.hasLoggedAction = true; 
                    }
                    
                } else {
                    if (tempWeapon.payloadHitBonus && tempWeapon.payloadHitBonus.damage) {
                        packetDamage += tempWeapon.payloadHitBonus.damage;
                    }

                    if (defender.currentFortification !== undefined && defender.currentFortification > 0) {
                        let absorbed = Math.min(defender.currentFortification, packetDamage);
                        defender.currentFortification -= absorbed;
                        actualDamage = Math.max(1, packetDamage - absorbed); 
                        console.log(`  🧱 [FORTIFICATION] ${defender.name} absorbed ${absorbed} damage! Remaining Fort: ${defender.currentFortification}`);
                    } else {
                        actualDamage = packetDamage; 
                    }

                    if (!tempWeapon.hasLoggedAction) {
                        if (isCounter) gameState.tempCounterSeq.push('EXPLOSION');
                        else gameState.tempHitSeq.push('EXPLOSION');
                        tempWeapon.hasLoggedAction = true;
                    }
                }
                
                let oldHP = defender.currentHP;
                defender.currentHP = Math.max(0, defender.currentHP - actualDamage);
                if(defender._originalRef) { 
                    defender._originalRef.currentHP = defender.currentHP;
                    defender._originalRef.currentFortification = defender.currentFortification;
                }
                
                console.log(`        ➔ Pkt ${p}: [INJECTED] to ${defender.name} (Roll: ${roll} vs ${hitChance}%). DMG: ${actualDamage} | HP: ${oldHP} -> ${defender.currentHP}`);
                
                // =========================================================================
                // 🦠 MODULE INJECTION (DEBUFF SYSTEM) OVER WEAPON ATTACK
                // PARA SAAN: Binabasa ang applyChance ng debuff module. Kumukuha ng RNG value
                // mula sa core seed engine natin bago magpasya kung didikit ba o ma-re-resist.
                // =========================================================================
                if (actualDamage > 0 && tempWeapon.moduleInject) {
                    if (!defender.modules) defender.modules = [];
                    
                    let debuffModData = null;
                    if (typeof MODULE_LIB !== 'undefined') {
                        debuffModData = MODULE_LIB[tempWeapon.moduleInject];
                    }
                    
                    if (debuffModData) {
                        // 1. Setup probability
                        let chance = debuffModData.applyChance !== undefined ? debuffModData.applyChance : 1.0;
                        let debuffRoll = rngEngine(); // Float value (0.0 to 0.99) gamit ang seeded generator
                        
                        // 2. Roll evaluation
                        if (debuffRoll <= chance) {
                            let existingMod = defender.modules.find(m => m.id === debuffModData.id);
                            if (existingMod) {
                                existingMod.duration = debuffModData.duration;
                                console.log(`[MODULE REFRESH] 💉 ${defender.name} refreshed debuff module: ${debuffModData.name}.`);
                            } else {
                                let incomingDebuff = JSON.parse(JSON.stringify(debuffModData)); 
                                defender.modules.push(incomingDebuff);
                                
                                console.log(`[MODULE INJECTED] ⚡ ${attacker.name} installed [${incomingDebuff.name}] to ${defender.name}! (Roll: ${debuffRoll.toFixed(2)} <= ${chance})`);
                                
                                if (incomingDebuff.turnTickStat) {
                                    if (incomingDebuff.turnTickStat.currentMovePoints !== undefined) {
                                        if (incomingDebuff.turnTickStat.currentMovePoints === 'ZERO') {
                                            defender.currentMovePoints = 0;
                                        } else {
                                            defender.currentMovePoints = Math.max(0, defender.currentMovePoints + incomingDebuff.turnTickStat.currentMovePoints);
                                        }
                                    }
                                    if (incomingDebuff.turnTickStat.currentAP !== undefined) {
                                        if (incomingDebuff.turnTickStat.currentAP === 'ZERO') {
                                            defender.currentAP = 0;
                                        } else {
                                            defender.currentAP = Math.max(0, defender.currentAP + incomingDebuff.turnTickStat.currentAP);
                                        }
                                    }
                                }
                                
                                if (incomingDebuff.stats && incomingDebuff.stats.size) {
                                    if ((defender.units && defender.units.length > 1) || (targetTileData && targetTileData.units && targetTileData.units.length > 1)) {
                                        console.log(`[MODULE IGNORED] Cannot resize ${defender.name}, it is not alone in the stack.`);
                                    } else {
                                        defender.size = incomingDebuff.stats.size;
                                        console.log(`[MODULE EFFECT] ${defender.name} shrunk to size ${incomingDebuff.stats.size}!`);
                                    }
                                }
                            }
                        } else {
                            console.log(`[DEBUFF MISSED] 💨 ${defender.name} resisted ${debuffModData.name}. (Roll: ${debuffRoll.toFixed(2)} > Chance: ${chance})`);
                        }
                    }
                }

                // =========================================================================
                // 🚨 AI MEMORY: REVENGE PROTOCOL
                // =========================================================================
                if (defender.owner !== 'HUMAN' && defender.aiMemory && actualDamage > 0) {
                    defender.aiMemory.revengeTargetId = attacker.id || attacker.name; 
                    defender.aiMemory.revengeTargetPos = { c: attacker.c, r: attacker.r };
                    console.log(`[AI-MEMORY] 😡 ${defender.name} was hurt by ${attacker.name}! Revenge protocol activated.`);
                }

                packetHit = true; 
                break; 
            } else {
                console.log(`        ➔ Pkt ${p}: [MISS] ${defender.name} evaded. (Passing through...)`);
            }
        }
        if (!packetHit) console.log(`        ➔ Pkt ${p}: [FAILED] Total packet loss. (Missed all units in stack)`);
    }
}

// -------------------------------------------------------------------------
// 🧮 HIT CHANCE CALCULATION (WITH UNIVERSAL MORALE SYSTEM)
// -------------------------------------------------------------------------
function calculateHitChance(attacker, defender, formationIndex, squadSize, activeWeapon, tileCoverBonus = 0) {
    let baseAcc = activeWeapon.accuracy[defender.targetType] || 0;
    let corpBonus = activeWeapon.targetCorp ? (activeWeapon.targetCorp[defender.corpType] || 0) : 0;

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
    
    // =========================================================
    // 🎭 MORALE COMBAT MODIFIERS (Accuracy & Evasion Penalty)
    // =========================================================
    let atkMorale = attacker.morale !== undefined ? attacker.morale : 10;
    let defMorale = defender.morale !== undefined ? defender.morale : 10;

    let moraleAccuracyMod = 0;
    let moraleEvasionMod = 0;

    // 🎯 1. ATTACKER PENALTY/BUFF (Accuracy)
    if (atkMorale <= 3) {
        moraleAccuracyMod = -15; // Nanginginig ang kamay, -15% Accuracy!
    } else if (atkMorale >= 8) {
        moraleAccuracyMod = 5;   // Confident, +5% Accuracy!
    }

    // 🛡️ 2. DEFENDER PENALTY/BUFF (Evasion)
    if (defMorale <= 3) {
        moraleEvasionMod = -10; // Nataranta, hindi makailag! -10% Evasion!
    } else if (defMorale >= 8) {
        moraleEvasionMod = 5;   // Alertado, +5% Evasion!
    }

    // =========================================================
    // 🧮 FINAL COMPUTATION
    // =========================================================
    let totalAcc = baseAcc + corpBonus + moraleAccuracyMod;
    
    // Hayaan nating mag-negative ang totalEva kung super duwag ang defender, 
    // pero para safe sa math, i-floor natin sa 0 kung gusto mo (optional).
    let totalEva = Math.max(0, baseEva + formBonus + tileCoverBonus + moraleEvasionMod); 
    
    let chance = totalAcc - totalEva;
    
    // 📝 Ipinakita natin sa logs kung saan galing ang bawat numero para madaling i-debug
    console.log(`        [MATH DBG] Acc:(Base:${baseAcc + corpBonus} + Morale:${moraleAccuracyMod}) vs Eva:(Base:${baseEva} + Form:${formBonus} + Cover:${tileCoverBonus} + Morale:${moraleEvasionMod}) = HitChance: ${chance}%`);

    // 🚨 Nilagay ko sa 5 ang minimum chance (pang-himala hit), at 100 ang maximum.
    if (chance < 5) chance = 5; 
    if (chance > 100) chance = 100;
    
    return chance;
}

// =========================================================================
// 🎭 UNIVERSAL MORALE BROADCASTER (Apektado Pati Player!)
// =========================================================================
const broadcastMoraleEvent = (deadC, deadR, deadOwner) => {
    let radius = 5; // Hanggang 5 hexes away lang ang apektado ng chismis
    
    // Kunin lahat ng units sa mapa (AI man o Player)
    let allUnitsOnMap = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                allUnitsOnMap.push(...tile.units);
            }
        }
    }

    allUnitsOnMap.forEach(u => {
        if (u.currentHP <= 0) return;
        
        // Siguraduhing may default morale ang lahat (Pati Player units!)
        if (u.morale === undefined) u.morale = 10;
        if (u.maxMorale === undefined) u.maxMorale = 10;

        let dist = getDistance(deadC, deadR, u.c, u.r);
        
        if (dist <= radius) {
            if (u.owner === deadOwner) {
                // 📉 KAKAMPI ANG NAMATAY -> PANIC! (Player man o AI)
                u.morale = Math.max(0, u.morale - 2); 
                console.log(`[MORALE] 📉 ${u.name} (${u.owner}) saw an ally fall! Morale: ${u.morale}/10`);
            } else if (u.owner !== 'NEUTRAL') {
                // 📈 KALABAN ANG NAMATAY -> HYPE! (Player man o AI)
                u.morale = Math.min(u.maxMorale, u.morale + 1); 
                console.log(`[MORALE] 📈 ${u.name} (${u.owner}) witnessed an enemy destroyed! Morale: ${u.morale}/10`);
            }
        }
    });
};

// =========================================================================
// 💉 DEBUFF INJECTOR ENGINE (Probability Check)
// PARA SAAN: Ginagamit itong gatekeeper bago ikabit ang debuff module sa unit.
// Tinitingnan nito kung papasa sa 'applyChance' na nakaset sa MODULE_LIB.
// =========================================================================
function tryInjectDebuffModule(targetUnit, moduleId) {
    let moduleData = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[moduleId] : null;
    
    // 1. Safety check: I-cancel kung wala sa DB o hindi debuff
    if (!moduleData || !moduleData.isDebuff) return false;

    // 2. Kunin ang chance (Fallback ay 1.0 o 100% kung nakalimutan lagyan sa DB)
    let chance = moduleData.applyChance !== undefined ? moduleData.applyChance : 1.0;

    // 3. RNG Roll (Ang Math.random ay naglalabas ng float mula 0.0 hanggang 0.99)
    let roll = Math.random();

    // 4. Evaluation
    if (roll <= chance) {
        // Pumasok sa percentage! I-inject sa unit
        if (!targetUnit.modules) targetUnit.modules = [];
        
        // Iwas duplicate: Wag na idagdag kung meron na siyang kaparehong debuff
        if (!targetUnit.modules.some(m => m.id === moduleId)) {
            // I-clone bilang object para pwedeng bumaba ang duration over time nang hiwalay sa DB
            targetUnit.modules.push(JSON.parse(JSON.stringify(moduleData)));
            
            console.log(`[DEBUFF INFLICTED] 💀 ${targetUnit.name} received ${moduleData.name}! (Roll: ${roll.toFixed(2)} <= Chance: ${chance})`);
            return true;
        } else {
            console.log(`[DEBUFF REJECTED] 🛡️ ${targetUnit.name} already has ${moduleData.name}.`);
            return false;
        }
    } else {
        // Sablay ang debuff, swerte ang target
        console.log(`[DEBUFF MISSED] 💨 ${targetUnit.name} resisted ${moduleData.name}. (Roll: ${roll.toFixed(2)} > Chance: ${chance})`);
        return false;
    }
}