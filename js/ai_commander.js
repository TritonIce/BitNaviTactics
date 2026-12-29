// =========================================================================
// 🧠 COMMANDER AI LAYER (HIERARCHICAL AI ARCHITECTURE)
// File: js/ai/ai_commander.js
// =========================================================================
/*
    📌 ROADMAP & WORK PROGRESS GUIDE:
    [✅] 1. BLACKBOARD SYSTEM - Dito nagre-report ang mga units ng nakita nila (Enemies, Relays).
    [✅] 2. PRIME COMMANDER (Utility AI) - Taga-evaluate ng Blackboard para mag-set ng Global Directive (EXPAND, ATTACK, DEFEND).
    [✅] 3. GOAP PLANNER - Taga-isip ng steps paano gagawin ang Directive.
    [✅] 4. TASK GIVER - Gumagawa ng "Tickets" (Action Orders) base sa GOAP Plan.
    [✅] 5. FIELD MARSHALL (AI Commander) - Nag-a-assign ng idle troops para i-execute ang Tickets.
    [✅] 6. PRODUCTION DEPT (Utility + FSM) - Nag-iisip kung anong unit/structure ang bibilhin base sa Directive.
    [🚧] 7. RESEARCH DEPT (Placeholder) - Taga-unlock ng tech/upgrades.
*/

// =========================================================================
// 🧠 COMMANDER AI LAYER (HIERARCHICAL AI ARCHITECTURE)
// =========================================================================

// 🚨 FIX: I-set ang Blackboard sa window para globally accessible siya
window.AI_BLACKBOARD = window.AI_BLACKBOARD || {
    'AI_1': { enemiesSpotted: [], relaysSpotted: [], hubs: [], bits: 0, dangerLevel: 0, tickets: [], neutralRelays: [], enemyRelays: [], myRelays: [], chokepoints: [], gamePhase: 'EARLY_GAME' },
    'AI_2': { enemiesSpotted: [], relaysSpotted: [], hubs: [], bits: 0, dangerLevel: 0, tickets: [], neutralRelays: [], enemyRelays: [], myRelays: [], chokepoints: [], gamePhase: 'EARLY_GAME' },
    'AI_3': { enemiesSpotted: [], relaysSpotted: [], hubs: [], bits: 0, dangerLevel: 0, tickets: [], neutralRelays: [], enemyRelays: [], myRelays: [], chokepoints: [], gamePhase: 'EARLY_GAME' }
};

// =========================================================================
// 👑 EMPIRE ANALYZER SYSTEM
// =========================================================================
function calculateEmpireStrength(aiId) {
    let score = 0;
    let relayCount = 0;
    let mainframeCount = 0;
    let frontlineCount = 0;
    let unitCount = 0;

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            if (tile.units) {
                tile.units.forEach(unit => {
                    if (unit.owner !== aiId) return;
                    unitCount++;
                    score += 2;
                    if (unit.cargoSlot > 0 || unit.isArk || unit.unitRole === 'MAINFRAME') {
                        mainframeCount++;
                        score += 100;
                    }
                });
            }

            if (tile.type && tile.type.name === 'RELAY' && tile.owner === aiId) {
                relayCount++;
                score += 50;
            }

            if (tile.influence && tile.influence.safe > 0 && (tile.influence.danger > 0 || tile.influence.objective > 0)) {
                frontlineCount++;
            }
        }
    }

    let bits = (gameState.aiBank && gameState.aiBank[aiId]) ? (gameState.aiBank[aiId].bits || 0) : 0;
    score += Math.floor(bits / 100);

    return { score, relayCount, mainframeCount, frontlineCount, unitCount, bits };
}

// =========================================================================
// 🎯 EMPIRE NEED ANALYZER
// =========================================================================
function calculateEmpireNeeds(aiId) {
    const board = AI_BLACKBOARD[aiId];
    const result = { needsFrontline: false, needsRelayCapture: false, needsMainframe: false, needsSupplyCarrier: false };
    if (!board) return result;

    if (board.frontlines && board.frontlines.length > 0) result.needsFrontline = true;
    if (board.visibleRelays && board.visibleRelays.length > board.relayCount) result.needsRelayCapture = true;
    if (board.mainframeCount < 1) result.needsMainframe = true;
    if (board.mainframeCount > 0 && board.unitCount > 10) result.needsSupplyCarrier = true;

    return result;
}

// =========================================================================
// 👑 STRATEGIC DOCTRINE
// =========================================================================
function determineEmpireDoctrine(aiId) {
    const needs = calculateEmpireNeeds(aiId);
    if (needs.needsFrontline) return "REINFORCE";
    if (needs.needsRelayCapture) return "EXPAND";
    if (needs.needsMainframe) return "SAVE_MAINFRAME";
    return "GROW";
}

// =========================================================================
// 🗄️ 1. THE BLACKBOARD SYSTEM (Intelligence Hub)
// =========================================================================
const updateBlackboard = (aiId) => {
    let board = window.AI_BLACKBOARD[aiId]; 
    if (!board) return;

    // Reset intel
    board.enemiesSpotted = [];
    board.relaysSpotted = [];
    board.hubs = [];
    board.dangerLevel = 0;
    board.empireScore = 0;
    board.doctrine = determineEmpireDoctrine(aiId);
    board.relayCount = 0;
    board.mainframeCount = 0;
    board.frontlines = [];
    board.unitCount = 0;

    // 🚨 BAGO: Global Maps
    board.neutralRelays = [];
    board.enemyRelays = [];
    board.myRelays = [];

    // SCANNIN SA PALIGID NG UNITS (Fog of War Aware)
    let aiUnits = getAllUnitsByOwner(aiId);
    let seenTiles = new Set(); 

    aiUnits.forEach(unit => {
        let pos = findUnitPosition(unit);
        if (!pos) return;

        let vision = unit.VisionRange || 3;
        
        for (let r = pos.r - vision; r <= pos.r + vision; r++) {
            for (let c = pos.c - vision; c <= pos.c + vision; c++) {
                if (r < 0 || r >= GRID_CFG.TOTAL_ROWS || c < 0 || c >= GRID_CFG.TOTAL_COLS) continue;
                
                let tile = mapData[r][c];
                let tileKey = `${c},${r}`;
                if (seenTiles.has(tileKey)) continue;
                seenTiles.add(tileKey);

                // REPORT ENEMIES (Units)
                if (tile.units && tile.units.some(u => u.owner !== aiId && u.owner !== 'NEUTRAL' && !u.replayVisualHidden)) {
                    board.enemiesSpotted.push({ c, r, units: tile.units });
                }

                // REPORT RELAYS (Spotted)
                if (tile.type && tile.type.name === 'RELAY' && tile.owner !== aiId) {
                    board.relaysSpotted.push({ c, r, owner: tile.owner });
                }

                // Report Hubs
                if (tile.structure && tile.structure.owner === aiId) {
                    board.hubs.push({ c, r, struct: tile.structure });
                    if (tile.influence && tile.influence.danger > 0) board.dangerLevel += tile.influence.danger;
                }
            }
        }
    });
    
    const empire = calculateEmpireStrength(aiId);
    board.empireScore = empire.score;
    board.relayCount = empire.relayCount;
    board.mainframeCount = empire.mainframeCount;
    board.unitCount = empire.unitCount;

    // 🚨 GLOBAL SCAN PARA SA PHASE AT RELAY DISTRIBUTION
    let totalUnitsGlobal = 0;

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // Relay Categories
            if (tile.type && tile.type.name === 'RELAY') {
                if (tile.owner === aiId) board.myRelays.push({c, r});
                else if (tile.owner === 'NEUTRAL') board.neutralRelays.push({c, r});
                else board.enemyRelays.push({c, r});
            }

            // Unit count check for phases
            if (tile.units) {
                totalUnitsGlobal += tile.units.filter(u => u.owner === aiId && !u.replayVisualHidden).length;
            }

            // Frontline Setup
            if (tile.influence && tile.influence.safe > 0 && (tile.influence.danger > 0 || tile.influence.objective > 0)) {
                board.frontlines.push({ c, r });
            }
        }
    }

    // 🚨 GAME PHASE LOGIC
    if (totalUnitsGlobal < 5 && board.myRelays.length < 2) {
        board.gamePhase = 'EARLY_GAME';
    } else if (totalUnitsGlobal >= 5 && totalUnitsGlobal < 12) {
        board.gamePhase = 'MID_GAME';
    } else {
        board.gamePhase = 'LATE_GAME';
    }

    // 🚨 INFLUENCE MAP / TRAFFIC HEAT INTEGRATION
    if (typeof MapAnalyzer !== 'undefined' && MapAnalyzer.beachheads) {
        board.chokepoints = MapAnalyzer.beachheads;
    } else {
        board.chokepoints = [];
    }

    console.log(`[EMPIRE] ${aiId} Doctrine=${board.doctrine} | Phase=${board.gamePhase} | Relays=${board.myRelays.length} | Neutral=${board.neutralRelays.length}`);
};

// =========================================================================
// 👑 2. PRIME COMMANDER (Utility AI - Macro Strategy)
// =========================================================================
const getPrimeDirective = (aiId) => {
    let board = AI_BLACKBOARD[aiId];

    let scores = {
        EXPAND: 10, 
        ATTACK: 0,
        DEFEND: (board.dangerLevel * 2), 
        EXPLORE: 10
    };

    // 1. DEFEND SCORING
    board.enemiesSpotted.forEach(e => {
        board.hubs.forEach(h => {
            let dist = Math.abs(e.c - h.c) + Math.abs(e.r - h.r);
            if (dist <= 5) scores.DEFEND += 50;
            if (dist <= 2) scores.DEFEND += 100;
        });
    });

    // 2. EXPAND / CAPTURE RELAY SCORING
    if (board.neutralRelays.length > 0) {
        if (board.gamePhase === 'EARLY_GAME') scores.EXPAND += 60;
        if (board.gamePhase === 'MID_GAME') scores.EXPAND += 40;
        scores.EXPAND += (board.neutralRelays.length * 10);
    }
    if (board.gamePhase === 'LATE_GAME' && board.enemyRelays.length > 0) {
        scores.EXPAND += 30; // Agawin sa late game
    }

    // 3. EXPLORE SCORING (Recon & Fog Clearing)
    if (board.gamePhase === 'EARLY_GAME' && board.enemiesSpotted.length === 0) {
        scores.EXPLORE += 55;
    }
    if (board.gamePhase === 'MID_GAME' && board.chokepoints && board.chokepoints.length > 0) {
        scores.EXPLORE += 45; // Scouting high traffic zones
    }

    // 4. ATTACK SCORING (Search & Destroy)
    if (board.enemiesSpotted.length > 0) {
        if (board.gamePhase === 'LATE_GAME') scores.ATTACK += 70;
        if (board.gamePhase === 'MID_GAME') scores.ATTACK += 30;
        scores.ATTACK += (board.enemiesSpotted.length * 8);
    }

    let directive = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    console.log(`[PRIME COMMANDER] 👑 ${aiId} Directive: ${directive} (Scores: EXP:${scores.EXPAND} ATK:${scores.ATTACK} DEF:${scores.DEFEND} EXPLORE:${scores.EXPLORE})`);
    
    return directive;
};

// =========================================================================
// 🧠 3. GOAP PLANNER (Goal-Oriented Action Planning)
// =========================================================================
const generateGOAPPlan = (aiId, directive) => {
    let plan = [];
    let board = AI_BLACKBOARD[aiId];

    switch(directive) {
        case 'EXPAND':
            if (board.hubs.length < 2) plan.push('SPAWN_BUILDER');
            plan.push('SECURE_RELAY');
            break;
        case 'ATTACK':
            plan.push('SPAWN_COMBAT');
            plan.push('ASSAULT_TARGET');
            break;
        case 'DEFEND':
            plan.push('SPAWN_DEFENDER');
            plan.push('GARRISON_BASE');
            break;
        case 'EXPLORE':
            plan.push('SPAWN_SCOUT');
            plan.push('SEND_RECON');
            break;
    }
    console.log(`[GOAP PLANNER] 📋 ${aiId} formulated plan: [${plan.join(', ')}]`);
    return plan;
};

// =========================================================================
// 🎫 4. TASK GIVER (Dispatcher - UPGRADED PARA SA PROXIMITY)
// =========================================================================
const dispatchTasks = (aiId, plan) => {
    let board = AI_BLACKBOARD[aiId];
    let aiUnits = getAllUnitsByOwner(aiId);
    board.tickets = []; 

    plan.forEach(task => {
        // 🚨 BAGO: Gamitin ang neutral o enemy relays kahit hindi pa spotted sa Fog of War
        if (task === 'SECURE_RELAY') {
            let targetRelays = board.neutralRelays.length > 0 ? board.neutralRelays : board.enemyRelays;
            
            if (targetRelays.length > 0) {
                // Sort relays based sa distansya mula sa mga units
                let sortedRelays = targetRelays.sort((a, b) => {
                    let distA = getNearestUnitDistance(a.c, a.r, aiUnits);
                    let distB = getNearestUnitDistance(b.c, b.r, aiUnits);
                    return distA - distB; 
                });

                sortedRelays.forEach(target => {
                    board.tickets.push({ 
                        id: `T_CAP_${target.c}_${target.r}`, 
                        type: 'CAPTURE', 
                        c: target.c, 
                        r: target.r, 
                        status: 'OPEN', 
                        assignedUnit: null 
                    });
                });
            }
        }
        else if (task === 'ASSAULT_TARGET' && board.enemiesSpotted.length > 0) {
            let target = board.enemiesSpotted[0];
            board.tickets.push({ id: `T_ATK_${Date.now()}`, type: 'ATTACK', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null });
        }
        else if (task === 'SEND_RECON' && board.chokepoints && board.chokepoints.length > 0) {
            let target = board.chokepoints[Math.floor(Math.random() * board.chokepoints.length)];
            board.tickets.push({ id: `T_RCN_${Date.now()}`, type: 'EXPLORE', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null });
        }
    });

    console.log(`[TASK GIVER] 🎫 Generated ${board.tickets.length} Action Tickets for ${aiId} (Sorted by Proximity).`);
};

// Helper para makuha ang distansya ng relay sa pinakamalapit na unit
function getNearestUnitDistance(targetC, targetR, units) {
    let minDist = 9999;
    units.forEach(u => {
        let pos = findUnitPosition(u);
        if (pos) {
            let d = getDistance(pos.c, pos.r, targetC, targetR);
            if (d < minDist) minDist = d;
        }
    });
    return minDist;
}

// =========================================================================
// 🪖 5. FIELD MARSHALL (AI Commander - Troop Assignment)
// =========================================================================
const assignTroopsToTickets = (aiId) => {
    let board = AI_BLACKBOARD[aiId];
    let aiUnits = getAllUnitsByOwner(aiId); 

    let idleUnits = aiUnits.filter(u => !u.assignedObjective && !u.restState && u.currentMovePoints > 0);

    board.tickets.forEach(ticket => {
        if (ticket.status === 'OPEN') {
            
            let validUnits = idleUnits;
            if (ticket.type === 'CAPTURE') {
                validUnits = idleUnits.filter(u => u.canCapture);
            }

            if (validUnits.length > 0) {
                validUnits.sort((a, b) => {
                    let posA = findUnitPosition(a);
                    let posB = findUnitPosition(b);
                    let distA = posA ? getDistance(posA.c, posA.r, ticket.c, ticket.r) : 99;
                    let distB = posB ? getDistance(posB.c, posB.r, ticket.c, ticket.r) : 99;
                    return distA - distB;
                });

                let chosenUnit = validUnits[0]; 
                
                idleUnits = idleUnits.filter(u => u !== chosenUnit);

                chosenUnit.assignedObjective = { type: ticket.type, c: ticket.c, r: ticket.r };
                ticket.status = 'ASSIGNED';
                ticket.assignedUnit = chosenUnit.name;

                console.log(`[FIELD MARSHALL] 🪖 Assigned ${chosenUnit.name} to [${ticket.type} at ${ticket.c},${ticket.r}]`);
            } else {
                console.log(`[FIELD MARSHALL] ⚠️ No available troops for ticket [${ticket.type}].`);
            }
        }
    });
};

// =========================================================================
// 🛠️ HELPER: GET ALL UNITS BY OWNER
// =========================================================================
function getAllUnitsByOwner(aiId) {
    let units = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                tile.units.forEach(u => { 
                    if (u.owner === aiId) units.push(u); 
                });
            }
        }
    }
    return units;
}

// =========================================================================
// 🏭 6. PRODUCTION DEPARTMENT (Utility + FSM)
// =========================================================================
const executeProductionFSM = (aiId, directive) => {
    let board = AI_BLACKBOARD[aiId];
    let currentHubs = board.hubs.length;
    let maxHubs = 1; 
    let needsCapture = board.tickets.some(t => t.type === 'CAPTURE' && t.status === 'OPEN');
    let focusTag = 'infantry'; 

    if (needsCapture) {
        console.log(`[PRODUCTION DEPT] 🏭 ${aiId} needs to capture! Prioritizing INFANTRY.`);
        focusTag = 'infantry';
    } 
    else if (directive === 'EXPAND') {
        if (currentHubs < maxHubs) focusTag = 'builder';
        else focusTag = 'combat'; 
    } 
    else {
        switch(directive) {
            case 'DEFEND': focusTag = 'line'; break;
            case 'ATTACK': focusTag = 'infantry'; break; 
            case 'EXPLORE': focusTag = 'scout'; break; 
        }
    }

    if (gameState.aiBank && gameState.aiBank[aiId]) {
        gameState.aiBank[aiId].currentFocus = focusTag;
    }
};

// =========================================================================
// 🔬 7. RESEARCH DEPARTMENT (Placeholder)
// =========================================================================
const executeResearchFSM = (aiId, directive) => {
    // Placeholder
};

// =========================================================================
// 🎖️ 8. APPOINT DEPARTMENT (Squad Magnet & Anchor Assignment)
// =========================================================================
const executeAppointDepartment = (aiId) => {
    let aiUnits = getAllUnitsByOwner(aiId);
    if (aiUnits.length === 0) return;

    let anchors = aiUnits.filter(u => u.unitFunction === 'combat' && (u.maxHP > 100 || (u.tags && u.tags.includes('heavy'))));
    if (anchors.length === 0) anchors = aiUnits.filter(u => u.unitFunction === 'combat');
    if (anchors.length === 0) return;

    let mainAnchor = anchors.reduce((prev, current) => (prev.currentHP > current.currentHP) ? prev : current);
    
    mainAnchor.forceRole = 'LEAD'; 
    
    console.log(`[APPOINT DEPT] ⚓ ${aiId} appointed [${mainAnchor.name}] as the Main Anchor (LEAD Role)!`);

    let idleUnits = aiUnits.filter(u => !u.assignedObjective && !u.forceRole && u !== mainAnchor);
    let mainAnchorPos = findUnitPosition(mainAnchor);
    
    if (mainAnchorPos) {
        idleUnits.forEach(unit => {
            if (unit.structurePayload || (unit.toolConnect && unit.toolConnect.structurePayload)) return;
            unit.forceRole = 'LNK';
            unit.tempEscortTarget = { c: mainAnchorPos.c, r: mainAnchorPos.r };
        });
    }

    let board = AI_BLACKBOARD[aiId];
    let attackTickets = board.tickets.filter(t => t.type === 'ATTACK' && t.status === 'OPEN');
    if (attackTickets.length > 0 && !mainAnchor.assignedObjective) {
        let t = attackTickets[0];
        mainAnchor.assignedObjective = { type: 'ATTACK', c: t.c, r: t.r };
        t.status = 'ASSIGNED';
        console.log(`   ➔ Anchor is leading assault to conflict zone [${t.c}, ${t.r}]!`);
    }
};

// =========================================================================
// 🚀 ORIGINAL PHASE 4/5: ARK LOGISTICS & DEPLOYMENT
// =========================================================================
const scanArkUnits = (aiId) => {
    let activeArks = [];
    console.log(`[COMMANDER AI] 🛰️ Scanning network for ${aiId} MainFrame Arks...`);
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units && tile.units.length > 0) {
                tile.units.forEach(unit => {
                    if (unit.owner === aiId && unit.isArk) {
                        activeArks.push({ arkUnit: unit, c: c, r: r });
                        console.log(`   ➔ [ARK DETECTED] ${unit.name} (${unit.arkRole}) at [C:${c}, R:${r}]`);
                    }
                });
            }
        }
    }
    if (activeArks.length === 0) console.log(`[COMMANDER AI] ⚠️ No MainFrame Arks detected for ${aiId}.`);
    return activeArks;
};

const assignArkCargo = (aiId, activeArks, aiUnitsArray) => {
    console.log(`[COMMANDER AI] 🧮 Evaluating Cargo Assignments para kay ${aiId}...`);
    let availableUnits = aiUnitsArray.filter(u => !u.assignedObjective && !u.restState && !u.isArk);
    availableUnits.sort((a, b) => {
        let scoreA = (a.unitFunction === 'combat' ? 100 : (a.unitFunction === 'weapon' ? 50 : 10)) + (a.maxHP || 0);
        let scoreB = (b.unitFunction === 'combat' ? 100 : (b.unitFunction === 'weapon' ? 50 : 10)) + (b.maxHP || 0);
        return scoreB - scoreA;
    });

    activeArks.forEach(arkData => {
        let ark = arkData.arkUnit;
        let currentCargoCount = ark.cargo ? ark.cargo.length : 0;
        let availableSlots = ark.cargoSlot - currentCargoCount;

        if (availableSlots > 0 && availableUnits.length > 0) {
            console.log(`   ➔ [ARK LOGISTICS] 🚢 ${ark.name} at [C:${arkData.c}, R:${arkData.r}] needs ${availableSlots} more units.`);
            let unitsToBoard = availableUnits.splice(0, availableSlots);
            unitsToBoard.forEach(unit => {
                unit.assignedObjective = { c: arkData.c, r: arkData.r, type: 'BOARD_ARK' };
                console.log(`      ➔ 🎟️ Assigned [${unit.name}] to board the Ark!`);
            });
        } else if (availableSlots <= 0) {
            console.log(`   ➔ [ARK LOGISTICS] 🛑 ${ark.name} is fully loaded! Ready for deployment.`);
        }
    });
};

const executeArkMovement = (arkUnit, aiProfile, gridMap) => {
    console.log(`[AI-MOVE] Scanning strategic zones for Ark: ${arkUnit.name} | Role: ${arkUnit.arkRole}`);
    if (aiProfile.type === "Greedy Sector") {
        const hasExpansionTeam = arkUnit.cargo.some(unit => unit.tags.includes("ENGINEER")) && 
                                 arkUnit.cargo.some(unit => unit.tags.includes("CARRIER_TRUCK"));
        if (!hasExpansionTeam) {
            console.log(`[AI-HOLD] ${arkUnit.name} is waiting for Engineer and Carrier Truck. Hindi muna gagalaw.`);
            return; 
        }
    }
};

const executeArkUnload = async (arkUnit, arkC, arkR, aiId) => {
    if (!arkUnit.cargo || arkUnit.cargo.length === 0) return;
    let currentTile = mapData[arkR]?.[arkC];
    if (!currentTile) return;

    let isFrontline = (currentTile.influence.safe > 0 && (currentTile.influence.danger > 0 || currentTile.influence.objective > 0));
    if (!isFrontline && arkUnit.arkRole === 'ASSAULT') return;

    console.log(`\n--- 🚨 [AI-DROP] ${arkUnit.name} opening hatches! ---`);

    for (let i = arkUnit.cargo.length - 1; i >= 0; i--) {
        let troop = arkUnit.cargo[i];

        let activeWpn = troop.weaponConnect ? (troop.weaponConnect.weapon || troop.weaponConnect.weaponPayload) : (troop.weapon || troop.defaultWeapon);
        let isFullAmmo = activeWpn ? ((activeWpn.currentAmmo ?? 0) >= (activeWpn.maxAmmo ?? 0)) : true;
        let turnReady = troop.turnLoaded === undefined || troop.turnLoaded < gameState.turnIndex;
        let hpReady = troop.currentHP >= troop.maxHP;
        let batReady = troop.currentBAT >= troop.maxBAT;
        let isReady = turnReady && hpReady && batReady && isFullAmmo;

        if (isReady && troop.currentAP > 0) {
            let targetDeploy = getValidAIDeployTile(arkC, arkR, troop.size || 'S');

            if (targetDeploy) {
                let deployedTroop = arkUnit.cargo.splice(i, 1)[0];
                deployedTroop.owner = aiId;
                deployedTroop.currentAP -= 1;
                deployedTroop.currentBAT -= 1; 
                
                if (!currentTile.units) currentTile.units = [];
                currentTile.units.push(deployedTroop);
                deployedTroop.isDeployed = true;

                console.log(`   ➔ 🪂 [DEPLOYED] ${deployedTroop.name} dropping to [C:${targetDeploy.c}, R:${targetDeploy.r}]!`);

                let path = [{c: arkC, r: arkR}, {c: targetDeploy.c, r: targetDeploy.r}];
                startUnitAnimation(path, [deployedTroop], arkC, arkR);

                try { let deploySfx = new Audio('assets/sound/install-up.ogg'); deploySfx.volume = 0.7; deploySfx.play(); } catch (e) {}
                await sleep(600); 
            } else {
                break; 
            }
        } else {
            console.log(`   ➔ 🚢 [WAITING] ${troop.name} is not ready.`);
        }
    }
};

function findBestLongRangeDeploy(startC, startR, aiId, unit) {
    let bestTile = null;
    let maxDist = 0;
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.type !== T_TYPE.VOID && tile.type !== T_TYPE.MOUNTAIN && 
                (!tile.units || tile.units.length === 0) &&
                (tile.owner === aiId || !tile.owner || tile.owner === 'NEUTRAL')) {
                
                let dist = getDistance(startC, startR, c, r);
                if (dist > maxDist && dist <= 3) { 
                    maxDist = dist;
                    bestTile = { c, r };
                }
            }
        }
    }
    return bestTile;
}

function checkSurvivalStatus(unit, aiId) {
    let hpPercent = unit.currentHP / unit.maxHP;
    let batPercent = unit.currentBAT / (unit.maxBAT || 1);
    
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let outOfAmmo = activeWpn && (activeWpn.currentAmmo || 0) <= 0;

    let needsRepair = (hpPercent < 0.40 || batPercent < 0.20 || outOfAmmo);

    if (needsRepair) {
        let safeHaven = findNearestSafeHaven(unit, aiId);
        return { needsRepair: true, target: safeHaven };
    }
    return { needsRepair: false, target: null };
}

function findNearestSafeHaven(unit, aiId) {
    let best = null;
    let minDist = 9999;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.owner === aiId) {
                if (tile.type.name === 'RELAY' || tile.structure || tile.units?.some(u => u.isArk)) {
                    let pos = findUnitPosition(unit);
                    if (!pos) continue;
                    let dist = getDistance(pos.c, pos.r, c, r);
                    if (dist < minDist) {
                        minDist = dist;
                        best = { c, r };
                    }
                }
            }
        }
    }
    return best;
}