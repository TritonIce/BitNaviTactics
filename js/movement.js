// =========================================================================
// 🚶‍♂️ MOVEMENT, RANGE HIGHLIGHTING, & BATTERY SYSTEM
// File: js/movement.js
// =========================================================================

// =========================================================================
// 🌫️ FOG OF WAR (FoW) SYSTEM & DEV CHEATS
// File: js/movement.js
// =========================================================================

// 🚨 CHEAT CODE TOGGLE: 
// true = God Mode (Kita mo lahat ng kalaban sa map)
// false = True RTS FoW (Mata lang ng units mo ang nakikita mo)
window.DEV_GOD_MODE = false; 

function initFogOfWar() {
    console.log("🌫️ Initializing Dynamic Fog of War...");
    if (!gameState.visionMap) gameState.visionMap = {};
    
    // 🚨 DYNAMIC: Gamitin ang turnOrder para sa P1, P2, AI_1, AI_2...
    gameState.turnOrder.forEach(fId => {
        if (!gameState.visionMap[fId]) {
            gameState.visionMap[fId] = [];
            for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
                gameState.visionMap[fId][r] = new Array(GRID_CFG.TOTAL_COLS).fill(0);
            }
        }
    });
}

function updateFogOfWar(factionId) {
    if (!gameState.visionMap || !gameState.visionMap[factionId]) return;
    
    let vMap = gameState.visionMap[factionId];

    // 1. I-convert ang lahat ng VISIBLE (2) pabalik sa SHROUD (1)
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            if (vMap[r][c] === 2) vMap[r][c] = 1; 
        }
    }

    // 2. Mag-cast ng bagong vision base sa naglalakad na Units at Structures
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            let hasVisionSource = false;
            let sightRange = 0;

            if (tile.structure && tile.structure.owner === factionId) {
                hasVisionSource = true;
                sightRange = 3;
            } else if (tile.owner === factionId && tile.type && tile.type.name === 'RELAY') {
                hasVisionSource = true;
                sightRange = 2;
            }

            if (tile.units && tile.units.length > 0) {
                let stats = getStackStats(tile.units, factionId, c, r);
                if (stats) {
                    hasVisionSource = true;
                    if (stats.vision > sightRange) sightRange = stats.vision;
                }
            }

            if (hasVisionSource) {
                for (let vr = -sightRange; vr <= sightRange; vr++) {
                    for (let vc = -sightRange; vc <= sightRange; vc++) {
                        let tr = r + vr;
                        let tc = c + vc;
                        
                        if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                            let dist = (typeof getDistance === 'function') ? getDistance(c, r, tc, tr) : Math.max(Math.abs(tc - c), Math.abs(tr - r));
                            if (dist <= sightRange) {
                                vMap[tr][tc] = 2; // Set to VISIBLE
                            }
                        }
                    }
                }
            }
        }
    }

    // 3. 🌲 FOREST SHROUD PASS (BAGONG LOGIC)
    // Dito natin re-re-shroud ang mga forest tiles na hindi katabi ng units
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            // Check kung Forest tile at kasalukuyang Visible (2)
            if (tile && tile.type.name === 'FOREST' && vMap[r][c] === 2) {
                
                // Check kung may friendly unit sa mismong tile (Occupied)
                let isOccupied = (tile.units && tile.units.some(u => u.owner === factionId));
                
                // Check kung may friendly unit sa katabing tile (Adjacent)
                let isAdjacent = false;
                if (!isOccupied) {
                    let neighbors = getNeighbors(c, r);
                    isAdjacent = neighbors.some(n => {
                        let nTile = mapData[n.r]?.[n.c];
                        return nTile && nTile.units && nTile.units.some(u => u.owner === factionId);
                    });
                }

                // Kung hindi Occupied at hindi Adjacent, gawin nating Shrouded (1)
                if (!isOccupied && !isAdjacent) {
                    vMap[r][c] = 1;
                }
            }
        }
    }
}


/**
 * 🌲 FOREST SHROUD PASS
 * I-fo-force nito na maging Shrouded (1) ang Forest tiles kung 
 * hindi katabi ng friendly unit.
 */
function applyForestShroud(factionId) {
    let vMap = gameState.visionMap[factionId];
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            // Check kung Forest tile at visible (2)
            if (tile && tile.type.name === 'FOREST' && vMap[r][c] === 2) {
                
                // Check kung may unit tayo sa mismong tile (Standing inside = Visible)
                let hasUnitHere = tile.units && tile.units.some(u => u.owner === factionId);
                
                // Check kung may katabing unit (Adjacent = Visible)
                let hasAdjacentUnit = false;
                let neighbors = getNeighbors(c, r);
                
                if (!hasUnitHere) {
                    hasAdjacentUnit = neighbors.some(n => {
                        let nTile = mapData[n.r]?.[n.c];
                        return nTile && nTile.units && nTile.units.some(u => u.owner === factionId);
                    });
                }

                // Kung wala sa tile at wala sa tabi, gawin nating Shroud (1)
                if (!hasUnitHere && !hasAdjacentUnit) {
                    vMap[r][c] = 1;
                }
            }
        }
    }
}

// 🌐 MASTER CALL: I-u-update nito ang mapa ng lahat ng players nang sabay-sabay
function updateAllVision(forceUpdate = false) {
     // 🚨 FIX 1: Payagan mag-update ang vision kahit nag-a-animate kung naka-force (Para sa Replay!)
     if (gameState.mode === 'ANIMATING' && !forceUpdate) return;

     // =========================================================
     // 👻 GHOST INJECTION PROTOCOL (TRICKING THE FOG OF WAR)
     // =========================================================
     let injectedData = [];
     
     if (gameState.replayGhosts && gameState.replayGhosts.length > 0) {
          gameState.replayGhosts.forEach(ghost => {
               let tile = mapData[ghost.r]?.[ghost.c];
               if (tile) {
                    if (!tile.units) tile.units = [];
                    // Isisingit natin ang kaluluwa sa mapa pansamantala
                    tile.units.push(ghost);
                    injectedData.push({ tile: tile, ghost: ghost });
               }
          });
     }

     // =========================================================
     // 🌍 NORMAL VISION CALCULATION
     // =========================================================
     initFogOfWar();
     gameState.turnOrder.forEach(fId => {
          updateFogOfWar(fId);
          updateRadarPings(fId);
     });

     // =========================================================
     // 🧹 GHOST CLEANUP (BURAHIN AGAD PARA WALANG MASIRA)
     // =========================================================
     injectedData.forEach(item => {
          // Bubunutin natin ang kaluluwa gamit ang exact object reference
          item.tile.units = item.tile.units.filter(u => u !== item.ghost);
     });
}

// =========================================================================
// 📡 RADAR SYSTEM (SCN vs DTC)
// =========================================================================
function updateRadarPings(factionId) {
    // 🚨 FIX 1: Gawing Object ang radarPings para nakahiwalay bawat player!
    if (!gameState.radarPings) gameState.radarPings = {}; 
    gameState.radarPings[factionId] = []; // I-clear lang ang radar ng CURRENT player

    let vMap = gameState.visionMap[factionId];
    if (!vMap) return;

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (tile && tile.units && tile.units.length > 0) {
                let stats = getStackStats(tile.units, factionId, c, r);
                
                if (stats && stats.scn > 0) {
                    let range = stats.scanRange;

                    for (let vr = -range; vr <= range; vr++) {
                        for (let vc = -range; vc <= range; vc++) {
                            let tr = r + vr;
                            let tc = c + vc;

                            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                                let dist = typeof getDistance === 'function' ? getDistance(c, r, tc, tr) : Math.max(Math.abs(vc), Math.abs(vr));

                                if (dist <= range) {
                                    let targetTile = mapData[tr][tc];
                                    
                                    if (vMap[tr][tc] < 2 && targetTile && targetTile.units && targetTile.units.length > 0) {
                                        
                                        let isDetected = targetTile.units.some(u => 
                                            u.owner !== factionId && u.owner !== 'NEUTRAL' && (stats.scn >= (u.DTC || 1))
                                        );
                                        
                                        if (isDetected) {
                                            // 🚨 FIX 2: I-push sa faction-specific na array
                                            if (!gameState.radarPings[factionId].some(p => p.c === tc && p.r === tr)) {
                                                gameState.radarPings[factionId].push({ c: tc, r: tr });
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}


/**
 * 🎯 FUNCTION: getEffectiveMP
 * PARA SAAN: Kinakalkula ang totoong MP kasama ang penalty ng dala niyang baril/tool.
 */
const getEffectiveMP = (unit) => {
    let penalty = (unit.weapon && unit.weapon.movePenalty) ? unit.weapon.movePenalty : 0;
    let effectiveMP = unit.currentMovePoints + penalty;
    return effectiveMP > 0 ? effectiveMP : 0; // Hindi pwedeng maging negative ang MP
};

/**
 * 🎯 FUNCTION: getSquadMovementRange
 * PARA SAAN: Kinukuha ang pinakamababang (Base MP) at (Current BAT) sa grupo.
 * HARDCORE RULE: Ang range ay nakadepende sa bottleneck. Pag 0 BAT, 1 tile crawl na lang!
 */
const getSquadMovementRange = (targetData, singleUnit = null) => {
    // 🛠️ UPGRADE SAFE-CHECKER (Adopt to Core): 
    // Tinitignan kung ang pinasa ay `Array` (galing sa selectedUnits) o `Tile Object` (galing sa lumang system/AI).
    let unitsToCheck = [];
    
    if (singleUnit) {
        unitsToCheck = [singleUnit];
    } else if (Array.isArray(targetData)) {
        unitsToCheck = targetData; // Gumagana na ito para sa Solo Move selection sa UI!
    } else {
        unitsToCheck = targetData.units || []; // Fallback kung tile object pa rin ang pinasa
    }
    
    if (unitsToCheck.length === 0) return 0;

    // 1. Check muna kung may kahit isang unit sa napili na nakagalaw na (0 na ang currentMovePoints)
    const canMove = unitsToCheck.every(u => u.currentMovePoints > 0);
    if (!canMove) {
        console.log(`--- 🚶‍♂️ MOVE CANCELLED: May unit na 0 na ang Move Points sa selection! ---`);
        return 0;
    }

    // 2. Hanapin ang bottleneck
    let lowestRange = Infinity;

    unitsToCheck.forEach(unit => {
        // Kunin ang BASE movePoints at ibawas ang weapon penalty (kung heavy weapon)
        const penalty = (unit.weapon && unit.weapon.movePenalty) ? unit.weapon.movePenalty : 0;
        let baseMP = unit.movePoints + penalty;
        if (baseMP < 0) baseMP = 0;

        // Alamin alin ang mas mababa: ang Base MP o ang Battery (BAT)?
        const maxMovable = Math.min(baseMP, unit.currentBAT);
        
        if (maxMovable < lowestRange) {
            lowestRange = maxMovable;
        }
    });
    
    // 🚨 3. DESPERATION CRAWL RULE (Ito yung lowbat survival mechanism natin)
    if (lowestRange === 0) {
        console.log(`[🔋 LOWBAT!] 0 na ang Battery ng napiling unit/squad. Desperation 1-tile crawl activated!`);
        return 1; 
    }

    console.log(`--- 🚶‍♂️ HARDCORE SQUAD RANGE: ${lowestRange} tiles limit. ---`);
    return lowestRange;
};

/**
 * 🎯 FUNCTION: canUnitMoveToTile
 */
const canUnitMoveToTile = (unit, distance) => {
    let emp = getEffectiveMP(unit);
    if (emp >= distance) return true;
    else return false;
};

// =========================================================================
// 🎯 FUNCTION: getAttackableTiles (HEX GRID SUPPORTED)
// UPGRADED: True Override Weapon Detection + Donut Hole Logic
// =========================================================================
const getAttackableTiles = (startC, startR, attackerUnit) => {
    const squad = Array.isArray(attackerUnit) ? attackerUnit : [attackerUnit];
    
    // 🚨 INTERNAL HELPER: Ito ang mag-a-alam kung overridden ba o default ang baril!
    // Kukunin niya yung weapon sa loob ng weaponConnect kung meron, kung wala, default.
    const getWpn = (u) => u.weaponConnect ? u.weaponConnect.weapon : u.weapon;

    let attackable = [];
    let visited = new Set();
    let scannedNodes = []; 

    // 1. Hanapin ang pinakamalayong abot gamit ang TRUE ACTIVE WEAPON
    let absoluteMaxRange = 1;
    squad.forEach(unit => {
        let max = getWpn(unit)?.attackRange || 1;
        if (max > absoluteMaxRange) absoluteMaxRange = max;
    });

    let queue = [{ c: startC, r: startR, dist: 0 }];
    visited.add(`${startC},${startR}`);

    // 2. I-scan lahat ng tiles palibot hanggang absoluteMaxRange
    while (queue.length > 0) {
        let current = queue.shift();
        scannedNodes.push(current);

        if (current.dist < absoluteMaxRange) {
            let neighbors = getNeighbors(current.c, current.r);
            for (let n of neighbors) {
                let nKey = `${n.c},${n.r}`;
                if (!visited.has(nKey)) {
                    visited.add(nKey);
                    let targetTile = mapData[n.r]?.[n.c];
                    
                    if (targetTile && targetTile.type !== T_TYPE.VOID) {
                        queue.push({ c: n.c, r: n.r, dist: current.dist + 1 });
                    }
                }
            }
        }
    }

    // 3. I-filter: Idagdag lang ang tile kung pasok ito sa TRUE ACTIVE WEAPON range
    scannedNodes.forEach(node => {
        if (node.dist === 0) return; 
        
        let canBeHit = squad.some(unit => {
            let wpn = getWpn(unit);
            let minR = wpn?.minAttackRange || 1;
            let maxR = wpn?.attackRange || 1;
            return node.dist >= minR && node.dist <= maxR;
        });

        if (canBeHit) {
            attackable.push({ c: node.c, r: node.r });
        }
    });

    console.log(`--- 🎯 SCANNING TARGETS: Locked on ${attackable.length} valid nodes. (Max Squad Range: ${absoluteMaxRange}) ---`);
    return attackable;
};


/**
 * 📡 DETECTOR: Check kung ang tile ay sakop ng kahit anong enemy jammer
 */
function isUnderJamming(targetC, targetR, targetOwner) {
    // 🚨 SAFETY GUARD 1: Kung wala pang mapa, i-abort agad.
    if (!mapData) return false;

    // Scan ang buong mapa para sa mga Jammers
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        
        // 🚨 SAFETY GUARD 2: Ito ang nag-cause ng 'reading 0' crash! 
        // Kung undefined pa ang row na ito (naglo-load pa lang ang map), i-skip na.
        if (!mapData[r]) continue; 

        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (tile && tile.units) {
                for (let u of tile.units) {
                    // Kung enemy unit, jammer, at pasok sa range
                    if (u.owner !== targetOwner && u.owner !== 'NEUTRAL' && u.isJammer && u.jammerStats) {
                        let dist = getDistance(c, r, targetC, targetR);
                        if (dist <= u.jammerStats.jammingRange) {
                            return true; // May nakita tayong enemy jammer na umaabot dito
                        }
                    }
                }
            }
        }
    }
    return false;
}

/**
 * 🧮 STATS CALCULATOR (The Single Source of Truth)
 */
function getStackStats(units, owner, c, r) {
    let factionUnits = units.filter(u => u.owner === owner);
    if (factionUnits.length === 0) return null;

    let stats = {
        vision: Math.max(...factionUnits.map(u => u.VisionRange || 2)),
        scn: Math.max(...factionUnits.map(u => u.SCN || 0)),
        scanRange: Math.max(...factionUnits.map(u => u.ScanRange || 2)),
        dtc: Math.min(...factionUnits.map(u => u.DTC || 1))
    };

    // 🚨 JAMMING CHECK: Kung jammed, gawing 0 ang SCN at ScanRange
    if (isUnderJamming(c, r, owner)) {
        stats.scn = 0;
        stats.scanRange = 0;
    }

    return stats;
}