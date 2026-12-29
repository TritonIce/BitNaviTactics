// =========================================================================
// 🧭 MOVEMENT COSTS & PATHFINDING RULES
// =========================================================================

// =========================================================================
// 🧭 MOVEMENT COSTS & PATHFINDING RULES
// =========================================================================

// Siguraduhin na ang key sa TERRAIN_COSTS ay tugma sa tile.type.name
const TERRAIN_COSTS = {
    'GRASS': 1, 'SEASIDE': 1, 'FOREST': 2, 'MOUNTAIN': 99, 
    'SEA': 99, 'RELAY': 1, 'VOID': 99
};

function getTileMovementCost(tile) {
    // Direct lookup, mas mabilis at cleaner
    return TERRAIN_COSTS[tile?.type?.name] ?? 99;
}

// =========================================================================
// 🧭 MOVEMENT COSTS & PATHFINDING RULES
// File: AStarPath.js
// =========================================================================

function calculateValidMoveZone(startC, startR, maxBudget, movingUnitsArray) {
    const WIDTH = GRID_CFG.TOTAL_COLS;
    
    // 1. Gumamit ng simple object/array para sa visited (Mas mabilis kesa new Map + String Keys)
    let visited = {}; 
    let cameFrom = {};
    let queue = [{ c: startC, r: startR, cost: 0 }];
    
    // Key generator (Integer)
    const toKey = (c, r) => (r * WIDTH) + c;

    visited[toKey(startC, startR)] = 0;

    let owner = movingUnitsArray[0].owner;
    // Pre-calculate size para hindi paulit-ulit sa loob ng loop
    let totalMovingSize = movingUnitsArray.reduce((acc, u) => acc + (SIZE_VAL[u.size] || 1), 0);

    while (queue.length > 0) {
        // Optimization: Sort lang kung kailangan, or gamit ng binary heap (pero pwede na 'to for small grids)
        queue.sort((a, b) => a.cost - b.cost);
        let current = queue.shift();

        let neighbors = getNeighbors(current.c, current.r);
        
        for (let i = 0; i < neighbors.length; i++) {
            let n = neighbors[i];
            let nextTile = mapData[n.r]?.[n.c];
            
            if (!nextTile || nextTile.type.name === 'VOID' || nextTile.type.name === 'SEA') continue;

            // Occupancy Check (Early Exit)
            let hasEnemy = nextTile.units.length > 0 && nextTile.units[0].owner !== owner;
            if (hasEnemy) continue; 

            // Logic check: Structure/Carrier
            let isStructure = nextTile.structure;
            let isCarrier = nextTile.units.find(u => u.cargoSlot !== undefined && u.owner === owner);
            
            let canBoard = false;
            
            if (isStructure) {
                if (isStructure.owner !== owner || movingUnitsArray.length > 1 || !isStructure.isGarrison) continue;
                if ((isStructure.container?.length || 0) < (isStructure.garrisonSlots || 5)) canBoard = true;
            } else if (isCarrier) {
                let isPassengerWarship = movingUnitsArray.some(u => u.cargoSlot !== undefined);
                if (movingUnitsArray.length > 1 || isPassengerWarship) continue;
                if ((isCarrier.cargo?.length || 0) < isCarrier.cargoSlot) canBoard = true;
            } else {
                // Normal tile check
                if ((getTileOccupancy(nextTile, movingUnitsArray) + totalMovingSize) > MAX_TILE_SLOTS) continue;
            }

            let stepCost = canBoard ? 0 : getTileMovementCost(nextTile); // boarding is free movement
            let totalCost = current.cost + stepCost;

            if (totalCost <= maxBudget) {
                let nKey = toKey(n.c, n.r);
                if (visited[nKey] === undefined || totalCost < visited[nKey]) {
                    visited[nKey] = totalCost;
                    cameFrom[nKey] = { c: current.c, r: current.r };
                    queue.push({ c: n.c, r: n.r, cost: totalCost });
                }
            }
        }
    }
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