// =========================================================================
// ⏳ TURN CONTROL & PRODUCTION MANAGER
// =========================================================================

// =========================================================================
// 🏭 PRODUCTION & ECONOMY SYSTEM (Tumutakbo tuwing start ng turn)
// =========================================================================
const processTurnEconomyAndProduction = (player) => {
    console.log(`[TURN SYSTEM] Nagpo-process ng Economy at Production para kay ${player}...`);

    for(let r=0; r<GRID_CFG.TOTAL_ROWS; r++) {
        for(let c=0; c<GRID_CFG.TOTAL_COLS; c++) {
            const tile = mapData[r]?.[c]; // Gumamit ng const para mas stable, hindi na magbabago ang reference
            
            // I-skip agad kung walang tile object (Out of bounds)
            if (!tile) continue;

            // =========================================================================
            // 🏢 A. STRUCTURE LOGIC (Garrison, Production, Structure Income)
            // =========================================================================
            // I-check kung may structure at kung pag-aari ba ito ng current player
            if (tile.structure && tile.structure.owner === player) {
                const struct = tile.structure;

                // 1. 🔬 PROCESS RESEARCH JOB (DEDICATED SLOT)
                if (struct.researchJob) {
                    struct.researchJob.turnsLeft -= 1;

                    if (struct.researchJob.turnsLeft <= 0) {
                        const job = struct.researchJob;
                        console.log(`[TECH UNLOCKED] 🧬 ${struct.owner} successfully researched ${job.techId}!`);
                        
                        let p = gameState.playerSetup.find(x => x.id === struct.owner);
                        if (p) {
                            if (!p.unlockedTechs) p.unlockedTechs = [];
                            p.unlockedTechs.push(job.techId);
                            console.log(`[AI PROGRESS] 🧠 ${struct.owner} has now fully researched ${p.unlockedTechs.length} tech(s)!`);
                        }
                        
                        try {
                            if (typeof applyTechToExistingUnits === 'function') {
                                applyTechToExistingUnits(struct.owner, job.techId);
                            }
                        } catch (err) {
                            console.error("[TECH ERROR] Failed to apply tech stats:", err);
                        }

                        struct.researchJob = null; // Linisin ang slot
                    }
                }

                // 2. 🏭 PROCESS UNIT PRODUCTION QUEUE
                if (struct.productionQueue && struct.productionQueue.length > 0) {
                    for (let i = struct.productionQueue.length - 1; i >= 0; i--) {
                        const job = struct.productionQueue[i];
                        
                        if (job.turnsLeft > 0) job.turnsLeft -= 1; 

                        if (job.turnsLeft <= 0) {
                            // This queue is for units only now.
                            if (!struct.container) struct.container = [];
                            
                            // 🛡️ GIHREN'S AMBITION RULE: Max 5 slots lang sa Container!
                            if (struct.container.length < 5) {
                                struct.container.push(job.unit);
                                struct.productionQueue.splice(i, 1);
                                console.log(`[PRODUCTION] 🏗️ ${job.unit.name} finished at [${c},${r}]! Inilipat sa Garrison.`);
                            } else {
                                console.log(`[PRODUCTION] ⚠️ GARRISON FULL sa [${c},${r}]! Naka-pending si ${job.unit.name}. (0 Turns left)`);
                            }
                        }
                    }
                }

                // 2. 🏥 PROCESS GARRISON REGEN & RESET (HEAL, SUPPLY, REMOVE REST STATE)
                // GUIDE PARA SA UI: Kung magpapakita ng "Healed" o "+10 HP" text/image.png effect sa mga unit sa loob,
                // ilagay ang floating effect sa coordinates: x = (c * TILE_SIZE), y = (r * TILE_SIZE) - 20
                if (struct.container && struct.container.length > 0) {
                    struct.container.forEach(u => {
                        u.restState = false;
                        u.currentMovePoints = u.movePoints;
                        u.currentAP = u.maxAP || 1;

                        if (struct.canRepair && u.currentHP < u.maxHP) {
                            u.currentHP += 10;
                            if (u.currentHP > u.maxHP) u.currentHP = u.maxHP;
                        }

                        if (struct.canSupply) {
                            if (u.currentBAT < u.maxBAT) {
                                u.currentBAT += 10;
                                if (u.currentBAT > u.maxBAT) u.currentBAT = u.maxBAT;
                            }
                            const activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
                            if (activeWpn && activeWpn.maxAmmo !== undefined && activeWpn.currentAmmo < activeWpn.maxAmmo) {
                                activeWpn.currentAmmo += 5;
                                if (activeWpn.currentAmmo > activeWpn.maxAmmo) activeWpn.currentAmmo = activeWpn.maxAmmo;
                            }
                        }
                    });
                    console.log(`[GARRISON] 🏥 Mga unit sa loob ng ${struct.name} sa [${c},${r}] ay na-repair at handa na!`);
                }

                // 3. 💰 (ACTUAL) BIT & DATA INCOME HARVESTING
                if (struct.bitIncome || struct.dataIncome) {
                    // 🚨 FIX 3: LAHAT DADAAN SA AIBANK (Pati DATA isasama na natin)
                    if (!gameState.aiBank) gameState.aiBank = {};
                    // Default 1000 bits, 0 data
                    if (!gameState.aiBank[player]) gameState.aiBank[player] = { bits: 1000, data: 0 }; 
                    
                    gameState.aiBank[player].bits += (struct.bitIncome || 0);
                    
                    // 🚨 BAGO: I-store na rin natin ang Data sa Bank!
                    if (!gameState.aiBank[player].data) gameState.aiBank[player].data = 0;
                    gameState.aiBank[player].data += (struct.dataIncome || 0);
                    
                    // Kung ikaw ang may-ari ng turn, i-update din ang UI variable
                    if (player === gameState.myPlayerId) {
                        gameState.playerBits = gameState.aiBank[player].bits;
                        gameState.playerData = gameState.aiBank[player].data; 
                        console.log(`[ECONOMY] 💰 +${struct.bitIncome || 0} BITS at +${struct.dataIncome || 0} DATA galing sa ${struct.name}!`);
                    } else {
                        console.log(`[ECONOMY] 🤖/👤 ${player} collected +${struct.bitIncome || 0} BITS.`);
                    }
                }
            } // <--- END OF STRUCTURE LOGIC

            // =========================================================================
            // 🌐 B. MAP NODE INCOME LOGIC (RELAY CAPTURE INCOME)
            // =========================================================================
            // Kung ang tile ay captured (may owner property na hindi 'NEUTRAL')
            if (tile.owner === player && tile.type && tile.type.name === 'RELAY') {
                
                // Kunin ang base stats ng node galing sa NODE_LIB natin
                let nodeBits = 0;
                let nodeDataInc = 0;
                let nodeName = "DATA RELAY";

                // Safety fallback kung define ba yung NODE_LIB
                if (typeof NODE_LIB !== 'undefined' && NODE_LIB['RELAY']) {
                    nodeBits = NODE_LIB['RELAY'].bitIncome || 0;
                    nodeDataInc = NODE_LIB['RELAY'].dataIncome || 0;
                    nodeName = NODE_LIB['RELAY'].name || "DATA RELAY";
                }

                // 🚨 FIX: LAHAT DADAAN SA AIBANK
                if (!gameState.aiBank) gameState.aiBank = {};
                if (!gameState.aiBank[player]) gameState.aiBank[player] = { bits: 1000, data: 0 };
                if (gameState.aiBank[player].data === undefined) gameState.aiBank[player].data = 0;
                
                gameState.aiBank[player].bits += nodeBits;
                gameState.aiBank[player].data += nodeDataInc;

                // Update UI kung ikaw ang player
                if (player === gameState.myPlayerId) {
                    gameState.playerBits = gameState.aiBank[player].bits;
                    gameState.playerData = gameState.aiBank[player].data;
                    console.log(`[ECONOMY] 📡 ${nodeName} Network: +${nodeBits} BITS, +${nodeDataInc} DATA sa [${c},${r}]!`);
                } 
                else {
                    console.log(`[ECONOMY] 🤖 ${player} ${nodeName} Network: +${nodeBits} BITS, +${nodeDataInc} DATA.`);
                }
            }

            // =========================================================================
            // 🚢 C. WARSHIP & CARRIER LOGIC (Cargo Healing, Resupply, & SP Consumption)
            // =========================================================================
            if (tile.units && tile.units.length > 0) {
                tile.units.forEach(warship => {
                    // Check kung Warship ito (may cargoSlot) at pag-aari ng current player
                    if (warship.owner === player && warship.cargoSlot !== undefined && warship.cargo && warship.cargo.length > 0) {
                        console.log(`[WARSHIP] 🚢 Processing Cargo Operations for ${warship.name}...`);
                        
                        warship.cargo.forEach(u => {
                            // Alisin ang summon sickness para ready lumabas next turn
                            u.restState = false;
                            u.currentMovePoints = u.movePoints;
                            u.currentAP = u.maxAP || 1;

                            // 🛠️ 1. REPAIR BAY (25% HP Regen)
                            if (warship.repairBay && warship.supplyPoints > 0 && u.currentHP < u.maxHP) {
                                let healAmount = Math.floor(u.maxHP * 0.25); // 25% ng max HP
                                let missingHP = u.maxHP - u.currentHP;
                                // 🚨 Ginamit natin ang Math.min para hindi lumampas sa kailangan at hindi lumampas sa pondo ng SP!
                                let actualHeal = Math.min(healAmount, missingHP, warship.supplyPoints);
                                
                                u.currentHP += actualHeal;
                                warship.supplyPoints -= actualHeal; // 1 HP = -1 SP
                                console.log(`   ➔ [REPAIR] Healed ${u.name} for +${actualHeal} HP.`);
                            }

                            // 🔋 2. RESUPPLY BAY (35% BAT & 4 Ammo Regen)
                            if (warship.resupplyBay && warship.supplyPoints > 0) {
                                // A. Supply Battery (35% BAT)
                                if (u.currentBAT < u.maxBAT) {
                                    let batAmount = Math.floor(u.maxBAT * 0.35);
                                    let missingBAT = u.maxBAT - u.currentBAT;
                                    let actualBat = Math.min(batAmount, missingBAT, warship.supplyPoints);
                                    
                                    u.currentBAT += actualBat;
                                    warship.supplyPoints -= actualBat; // 1 BAT = -1 SP
                                    console.log(`   ➔ [BATTERY] Recharged ${u.name} for +${actualBat} BAT.`);
                                }
                                
                                // B. Supply Ammo (+4 Ammo)
                                const activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
                                if (activeWpn && activeWpn.maxAmmo !== undefined && activeWpn.currentAmmo < activeWpn.maxAmmo && warship.supplyPoints > 0) {
                                    let missingAmmo = activeWpn.maxAmmo - activeWpn.currentAmmo;
                                    let actualAmmo = Math.min(4, missingAmmo, warship.supplyPoints);
                                    
                                    activeWpn.currentAmmo += actualAmmo;
                                    warship.supplyPoints -= actualAmmo; // 1 Ammo = -1 SP
                                    console.log(`   ➔ [AMMO] Reloaded ${activeWpn.name} with +${actualAmmo} rounds.`);
                                }
                            }
                        });
                        console.log(`[WARSHIP] 🪫 ${warship.name} SP Remaining: ${warship.supplyPoints}/${warship.maxSupplyPoints}`);
                    }
                });
            } // <--- END OF WARSHIP LOGIC

        }
    }
};

// =========================================================================
// ☁️ CLOUD MARKET REFRESH (FIXED WEAPON VERSION)
// =========================================================================
const refreshMarket = () => {

    if (!gameState.globalCloudMarket) return;

    gameState.globalCloudMarket.forEach(item => {

        // ==========================================
        // Restock every 5 turns
        // ==========================================
        if (gameState.gameTurn % 5 === 0) {

            const refill = Math.floor(Math.random() * 3) + 1;

            item.stock = Math.min(
                5,
                item.stock + refill
            );

        }

        // ==========================================
        // Dynamic Price
        // ==========================================
        const wpn = item.unit.weapon || {};

        let accuracyValue = 0;

        if (wpn.accuracy && typeof wpn.accuracy === "object") {

            accuracyValue =
                Object.values(wpn.accuracy)
                    .reduce((a, b) => a + b, 0);

        } else {

            accuracyValue = Number(wpn.accuracy) || 0;

        }

        const avgAccuracy = accuracyValue / 7;

        const weaponScore =
            (wpn.damage || 0) *
            (wpn.hitCount || 1) *
            (avgAccuracy / 10);

        const scarcity =
            1 + ((5 - item.stock) * 0.25);

        item.currentPrice = Math.floor(

            ((item.unit.bitCost || 100) + (weaponScore * 10))

            * scarcity

        );

    });

};

// =========================================================================
// 🔄 CORE TURN END LOGIC (MP SAFE VERSION)
// =========================================================================
function endCurrentTurn() {

    if (typeof updateAllVision === 'function') {
        updateAllVision();
    }

    // =========================================================================
    // 1. ADVANCE TURN
    // =========================================================================
    gameState.turnIndex++;

    if (gameState.turnIndex >= gameState.turnOrder.length) {
        gameState.turnIndex = 0;

        if (gameState.gameTurn === undefined) {
            gameState.gameTurn = 1;
        }

        gameState.gameTurn++;
    }

    gameState.currentPlayer = gameState.turnOrder[gameState.turnIndex];

    console.log(`--- 🏁 SYSTEM: Turn passed to ${gameState.currentPlayer} ---`);
    console.log(`[TURN DEBUG] My ID: ${gameState.myPlayerId}`);
    console.log(`[TURN DEBUG] Current Player: ${gameState.currentPlayer}`);
    console.log(`[TURN DEBUG] Turn Index: ${gameState.turnIndex}`);

    // =========================================================================
    // 2. ECONOMY / PRODUCTION
    // =========================================================================
    processTurnEconomyAndProduction(gameState.currentPlayer);

    // =========================================================================
    // 💀 CORPSE DECAY SYSTEM
    // =========================================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {

            const tile = mapData[r]?.[c];

            if (!tile || !tile.units || tile.units.length === 0) continue;

            processCorpseDecay(tile);
        }
    }

    // =========================================================================
    // 3. REFRESH MP/AP FOR ACTIVE PLAYER
    // =========================================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {

            let tile = mapData[r]?.[c];

            if (!tile || !tile.units) continue;

            tile.units.forEach(u => {

                if (
                    u.owner !== gameState.currentPlayer ||
                    u.isDead ||
                    u.currentHP <= 0
                ) return;

                u.currentMovePoints = u.movePoints;
                u.currentAP = u.maxAP;

                // =============================================================
                // 🦠 MODULE TICK PROCESSING (Debuffs sa Start of Turn)
                // =============================================================
                if (u.modules && u.modules.length > 0) {
                    for (let i = u.modules.length - 1; i >= 0; i--) {
                        let mod = u.modules[i];
                        
                        // Kung may expiration turn ito (e.g. debuffs)
                        if (mod.duration !== undefined) {
                            
                            // Check 'turnTickStat' inside the module library template
                            let modTemplate = MODULE_LIB[mod.id];
                            if (modTemplate && modTemplate.turnTickStat) {
                                
                                // Tick Effects (Damage or MP/AP drains)
                                if (modTemplate.turnTickStat.currentMovePoints !== undefined) {
                                    if (modTemplate.turnTickStat.currentMovePoints === 'ZERO') u.currentMovePoints = 0;
                                    else u.currentMovePoints = Math.max(0, u.currentMovePoints + modTemplate.turnTickStat.currentMovePoints);
                                }
                                if (modTemplate.turnTickStat.currentAP !== undefined) {
                                    if (modTemplate.turnTickStat.currentAP === 'ZERO') u.currentAP = 0;
                                    else u.currentAP = Math.max(0, u.currentAP + modTemplate.turnTickStat.currentAP);
                                }
                                if (modTemplate.turnTickStat.currentHP !== undefined) {
                                    u.currentHP += modTemplate.turnTickStat.currentHP;
                                    console.log(`[DEBUFF TIK] ${u.name} took ${modTemplate.turnTickStat.currentHP} damage from ${modTemplate.name}.`);
                                    if (u.currentHP <= 0) {
                                        console.log(`[DEFATAL] ${u.name} died from debuff module ${modTemplate.name}!`);
                                        u.isDead = true; 
                                        // Aalisin ng corpse system sa next cycle.
                                    }
                                }
                            }
                            
                            // Bawas sa expiration
                            mod.duration--;
                            if (mod.duration <= 0) {
                                console.log(`[MODULE EXPIRED] ${mod.name} expired on ${u.name}.`);
                                u.modules.splice(i, 1);
                                // Optional re-calculation kung nag-adjust siya statically tulad ng Size = L o VisionRange, 
                                // maa-apply pabalik sa default next function call.
                            }
                        }
                    }
                    
                    // Re-calculate Tech kung may VisionRange/Size debuffs para mabalik yung original value
                    if (typeof applyTechModifiersToUnit === 'function') {
                        // ApplyTechModifiersToUnit reconstructs base stats per unit! We should trigger it.
                        // (Assuming we have a clean slate to rebuild from... for now we rely on the next system sweep or explicit stats reloads)
                    }
                }


                // =============================================================
                // RELAY TILE BONUS
                // =============================================================
                if (
                    tile.type &&
                    tile.type.name === 'RELAY' &&
                    tile.owner === u.owner
                ) {

                    let batHeal = Math.floor(u.maxBAT * 0.25);

                    u.currentBAT = Math.min(
                        u.maxBAT,
                        (u.currentBAT || 0) + batHeal
                    );

                    let wpn =
                        u.weaponConnect
                            ? (u.weaponConnect.weapon || u.weaponConnect)
                            : u.weapon;

                    if (wpn && wpn.currentAmmo !== undefined) {
                        wpn.currentAmmo = Math.min(
                            wpn.maxAmmo,
                            wpn.currentAmmo + 2
                        );
                    }

                    console.log(
                        `[BUFF] ${u.name} secured the Relay Tile! +${batHeal} BAT +2 Ammo`
                    );
                }
            });
        }
    }

    // =========================================================================
    // 4. PLAYER TYPE RESOLUTION
    // =========================================================================
    const currentSlotData = gameState.playerSetup[gameState.turnIndex];

    if (!currentSlotData) {
        console.error(
            "[TURN ERROR] Missing slot data at index:",
            gameState.turnIndex
        );
        return;
    }

    const safePlayerId = gameState.currentPlayer || 'P1';

    const isAI =
        currentSlotData.type !== 'HUMAN' &&
        currentSlotData.type !== 'OPEN';

    const isMyTurn =
        safePlayerId === gameState.myPlayerId;

    const isLocalGame =
        !gameState.currentLobbyId;

    console.log(
        `[TURN DEBUG] Slot Type=${currentSlotData.type} | AI=${isAI} | MyTurn=${isMyTurn} | Local=${isLocalGame}`
    );

    // =========================================================================
    // 5. AI TURN
    // =========================================================================
    if (isAI) {

        gameState.mode = 'ENEMY_TURN';
        gameState.aiProgress = 0;

        const diff = currentSlotData.type || 'NORMAL';

        console.log(
            `--- 🤖 SYSTEM: Pinging AI Logic for ${safePlayerId} (${diff}) ---`
        );

        if (typeof executeAITurn === 'function') {
            setTimeout(() => {
                executeAITurn(safePlayerId, diff);
            }, 500);
        }

        return;
    }

    // =========================================================================
    // 6. HUMAN TURN (LOCAL PLAYER)
    // =========================================================================
    if (isMyTurn || isLocalGame) {

        gameState.mode = 'IDLE';
        gameState.aiProgress = 0;

        console.log(
            `--- 🟢 SYSTEM: YOUR TURN! (${safePlayerId}) ---`
        );

        try {
            let sfx = new Audio('assets/sound/install-up.ogg');
            sfx.volume = 0.8;
            sfx.play();
        } catch (e) {}

        return;
    }

    // =========================================================================
    // 7. REMOTE PLAYER TURN
    // =========================================================================
    gameState.mode = 'MP_WAITING';

    console.log(
        `--- ⏳ SYSTEM: Waiting for remote player (${safePlayerId})... ---`
    );

    if (typeof syncTurnToCloud === 'function') {
        syncTurnToCloud();
    }
}

// =========================================================================
// 🧹 CORPSE DECAY CALCULATOR (Persistent Battlefield Corpses)
// =========================================================================
// • Tawagin ito once kada End Turn o End Round.
// • Ang mga bangkay ay nananatili sa tile at occupied pa rin ang slot.
// • Kapag nag-0 ang decayTurns saka lang sila tuluyang mawawala sa mapa.

// =========================================================================
// 💀 CORPSE MANAGER & MEMORY CLEANUP (2-Turn Decay)
// =========================================================================
const processCorpseDecay = (targetTile) => {

    if (!targetTile) return;

    const remainingUnits = [];
    const remainingCorpses = [];
    let purgedCount = 0;

    const cleanupCorpse = (unit) => {
        unit.weaponConnect = null;
        unit.toolConnect = null;
        unit.aiProfile = null;
        unit.aiMemory = null;
        unit.activeStatuses = null;
        unit.anchorUnitId = null;
    };

    const processDeadUnit = (unit) => {
        if (unit.decayTurns === undefined) {
            unit.decayTurns = 2;
        } else {
            unit.decayTurns--;
        }

        console.log(
            `⏳ [DECAY] ${unit.name} (${unit.decayTurns} turn(s) remaining)`
        );

        if (unit.decayTurns <= 0) {
            console.log(
                `💨 [CLEANUP] ${unit.name} has fully decayed. Hex slot is now free.`
            );
            cleanupCorpse(unit);
            purgedCount++;
            return null;
        }

        return unit;
    };

    if (Array.isArray(targetTile.units)) {
        for (const unit of targetTile.units) {
            if (unit.isDead || unit.currentHP <= 0 || unit.isCorpse) {
                const keptCorpse = processDeadUnit(unit);
                if (keptCorpse) remainingCorpses.push(keptCorpse);
                continue;
            }

            remainingUnits.push(unit);
        }
    }

    if (Array.isArray(targetTile.corpses)) {
        for (const unit of targetTile.corpses) {
            if (unit.isDead || unit.currentHP <= 0 || unit.isCorpse) {
                const keptCorpse = processDeadUnit(unit);
                if (keptCorpse) remainingCorpses.push(keptCorpse);
                continue;
            }

            remainingCorpses.push(unit);
        }
    }

    targetTile.units = remainingUnits;
    targetTile.corpses = remainingCorpses;

    if (purgedCount > 0) {
        console.log(
            `✅ [SYSTEM] Removed ${purgedCount} fully decayed corpse(s). Memory freed!`
        );
    }
};