// =========================================================================
// 🧭 DYNAMIC MOVEMENT COSTS & PATHFINDING RULES
// =========================================================================

// Default fallback kung sakaling walang legProfile ang unit
const DEFAULT_TERRAIN_COSTS = {
    'GRASS': 1, 'SEASIDE': 1, 'FOREST': 2, 'MOUNTAIN': 99, 
    'SEA': 99, 'RELAY': 1, 'VOID': 99
};

// 🚨 BAGO: Pinapasa na natin ang 'unit' parameter dito
function getTileMovementCost(tile, unit) {
    let terrain = tile?.type?.name;
    let baseCost = 99;
    
    if (!terrain) return 99; // Bawal pasukan kapag error o walang tile

    // 1. Kung may sariling legProfile ang unit, 'yun ang uunahin nating basahin!
    if (unit && unit.legProfile && unit.legProfile[terrain] !== undefined) {
        baseCost = unit.legProfile[terrain];
    } else {
        // 2. Kung walang legProfile ang unit, gagamitin ang DEFAULT_TERRAIN_COSTS
        baseCost = DEFAULT_TERRAIN_COSTS[terrain] ?? 99;
    }

    if (baseCost >= 99) return baseCost; // Shortcut out if impassable already

    // 🚨 MODULE EFFECT: WALLER EXE
    // Hahanapin sa tile kung may enemy unit na may tag na WALLER_COST_AURA
    let hasWallerDebuff = false;
    
    // Safety 1: Wag basahin pag nasa FOREST o hidden by default logic
    if (terrain !== 'FOREST') { 
        // Iterate units around this tile (Adjacent logic needed, or if the tile itself has the emitter)
        // Since aura radiates, we'll scan adjacent spaces for the firewall source.
        
        let foundWaller = false;
        
        const adjOffsets = [
            [0, -1], [1, 0], [0, 1], [-1, 0], 
            [ (tile.r % 2 === 0 ? -1 : 1), -1 ], 
            [ (tile.r % 2 === 0 ? -1 : 1), 1 ]
        ];

        // Isama na yung mismong tile just in case.
        adjOffsets.push([0,0]);

        for (let off of adjOffsets) {
            let nc = tile.c + off[0];
            let nr = tile.r + off[1];
            let adjRow = mapData[nr];
            if (!adjRow) continue;
            let nTile = adjRow[nc];
            if (!nTile) continue;

            if (nTile.units && nTile.units.length > 0) {
                // Check if anyone standing there emits Waller EXE
                for (let u of nTile.units) {
                    if (u.owner !== unit.owner && u.owner !== 'NEUTRAL') {
                        if (u.modules) {
                            let hasWall = u.modules.find(m => m.id === 'mod_waller_exe');
                            if (hasWall) {
                                foundWaller = true;
                                break;
                            }
                        }
                    }
                }
            }
            if (foundWaller) break;
        }

        if (foundWaller) {
            baseCost += 2; // Arbitrary hindrance factor: +2 Move Points required to step in Waller Space. Adjust as needed.
        }
    }

    return baseCost;
}

// =========================================================================
// 🧭 MOVEMENT COSTS & PATHFINDING RULES
// File: AStarPath.js
// =========================================================================

// =========================================================================
// 🗺️ FUNCTION: calculateValidMoveZone (Upgraded)
// Description: Naghahanap ng lahat ng valid hexes na kayang puntahan ng unit.
// Core intact, pero mas pinabilis ang queue sorting at nilagyan ng UI triggers.
// =========================================================================

// =========================================================================
// 🗺️ FUNCTION: calculateValidMoveZone (LEG-PROFILE UPGRADED)
// =========================================================================
function calculateValidMoveZone(startC, startR, maxBudget, movingUnitsArray) {
    const WIDTH = GRID_CFG.TOTAL_COLS;
    
    let visited = {}; 
    let cameFrom = {};
    let queue = [{ c: startC, r: startR, cost: 0 }];
    
    const toKey = (c, r) => (r * WIDTH) + c;
    visited[toKey(startC, startR)] = 0;

    // 🚨 Kinuha agad natin yung main unit para reference sa legProfile at tags
    let currentUnit = movingUnitsArray[0]; 
    let owner = currentUnit.owner;
    let totalMovingSize = movingUnitsArray.reduce((acc, u) => acc + (SIZE_VAL[u.size] || 1), 0);

    // Helper: Mabilis na pagpasok sa queue para iwas lag sa buong .sort()
    const insertSorted = (node) => {
        let low = 0, high = queue.length;
        while (low < high) {
            let mid = (low + high) >>> 1;
            if (queue[mid].cost < node.cost) low = mid + 1;
            else high = mid;
        }
        queue.splice(low, 0, node);
    };

    // console.log(`--- 📍 SYSTEM: Calculating Move Zone for Unit at [${startC}, ${startR}] | Budget: ${maxBudget} ---`);

    while (queue.length > 0) {
        let current = queue.shift(); // Kukunin lagi ang pinakamababang cost
        let neighbors = getNeighbors(current.c, current.r);
        
        for (let i = 0; i < neighbors.length; i++) {
            let n = neighbors[i];
            let nextTile = mapData[n.r]?.[n.c];
            
            // 🚨 FIX 1: Tinanggal ang hardcoded 'SEA' restriction. 
            // VOID na lang ang absolute limit. Ang SEA ay didiktahan ng legProfile!
            if (!nextTile || nextTile.type.name === 'VOID') continue;

            // ⛔ OCCUPANCY CHECK
            let hasEnemy = nextTile.units.length > 0 && nextTile.units[0].owner !== owner && nextTile.units[0].owner !== 'DEAD';
            let isCorpse = nextTile.corpses && nextTile.corpses.length > 0;
            
            // You can step over corpses just fine, so long as no alive enemy blocks it!
            if (hasEnemy) {
                continue; 
            }

            // 🛸 BOARDING LOGIC (Garrison & Carrier Check)
            let isStructure = nextTile.structure;
            
            // 🚨 FIX 2: Ibinalik natin ang `cargoSlot > 0` check para ma-detect kahit Ark o Transport pa yan!
            let isCarrier = nextTile.units.find(u => u.cargoSlot > 0 && u.owner === owner);
            
            let canBoard = false;
            let actionType = 'MOVE'; 
            
            if (isStructure) {
                if (isStructure.owner !== owner || movingUnitsArray.length > 1 || !isStructure.isGarrison) continue;
                
                if ((isStructure.container?.length || 0) < (isStructure.garrisonSlots || 5)) {
                    canBoard = true;
                    actionType = 'BOARD_STRUCT';
                } else {
                    continue; // 🚨 Puno na ang structure, bawal na pumasok!
                }
            } else if (isCarrier) {
                // 🚨 Bawal magsakay ng kapwa carrier o barko
                // 🚨 Pinalitan natin ang 'transport' ng 'ark' sa restriction check!
                let isPassengerWarship = movingUnitsArray.some(u => u.cargoSlot > 0 || (u.unitTag && u.unitTag.includes('ark')));
                if (movingUnitsArray.length > 1 || isPassengerWarship) continue;
                
                let currentCargo = isCarrier.cargo ? isCarrier.cargo.length : 0;
                if (currentCargo < isCarrier.cargoSlot) {
                    canBoard = true;
                    actionType = 'BOARD_CARRIER';
                } else {
                    continue; // 🚨 Puno na ang Carrier! Blocked na ang daan para hindi mag-overlap.
                }
            } else {
                // Normal Occupancy (Pag wala sa structure at wala sa carrier)
                if ((getTileOccupancy(nextTile, movingUnitsArray) + totalMovingSize) > MAX_TILE_SLOTS) continue;
            }

            // 🏃 COST CALCULATION
            // 🚨 FIX 3: Ipasa ang currentUnit para mabasa ang legProfile sa AStarPath!
            let stepCost = canBoard ? 0 : getTileMovementCost(nextTile, currentUnit);
            
            // 🚨 FIX 4: Kung impassable yung terrain para sa unit na 'to (Cost >= 99), i-skip agad!
            if (stepCost >= 99) continue;

            let totalCost = current.cost + stepCost;

            // ✅ VALID TILE LOGIC
            if (totalCost <= maxBudget) {
                let nKey = toKey(n.c, n.r);
                if (visited[nKey] === undefined || totalCost < visited[nKey]) {
                    visited[nKey] = totalCost;
                    cameFrom[nKey] = { c: current.c, r: current.r, action: actionType };
                    insertSorted({ c: n.c, r: n.r, cost: totalCost });
                }
            }
        }
    }
    
    // console.log(`--- ✅ SYSTEM: Move calculation complete. Found ${Object.keys(visited).length} reachable tiles. ---`);
    return { visited, cameFrom };
}

/**
 * Reconstruct ang path gamit ang trace ng cameFrom dictionary
 */
/**
 * Reconstruct ang path gamit ang trace ng cameFrom object (Integer-based keys)
 */
function reconstructPath(cameFrom, targetC, targetR, startC, startR) {
    const WIDTH = GRID_CFG.TOTAL_COLS;
    const startKey = (startR * WIDTH) + startC;
    let currKey = (targetR * WIDTH) + targetC;
    
    let path = [];
    
    // Safety check: Loop hanggang mahanap ang start
    // limitahan para hindi mag-infinite loop kung may error
    let maxSafety = 100; 
    while (currKey !== startKey && maxSafety > 0) {
        path.push(currKey);
        let parent = cameFrom[currKey]; // Access object
        if (!parent) return []; // Out of bounds o hindi marating
        
        currKey = (parent.r * WIDTH) + parent.c;
        maxSafety--;
    }
    
    path.reverse(); 
    
    // Convert keys back to coordinates
    return path.map(k => {
        let r = Math.floor(k / WIDTH);
        let c = k % WIDTH;
        return { c: c, r: r };
    });
}