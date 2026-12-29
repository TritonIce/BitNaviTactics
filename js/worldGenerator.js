/**
 * WORLD GENERATOR - VORONOI SEEDING STYLE (WITH RANDOM PLAYER ANCHORS)
 * Logic: Random Spawns -> Random Centroids -> Nearest Seed Assignment -> Base Clearing -> Seaside Smoothing -> Traffic Heat
 */

const AI_MARKERS = {
    'AI_1':  { sx: 5, sy: 1 },
    'AI_2':  { sx: 6, sy: 1 },
    'AI_3':  { sx: 7, sy: 1 },
    'HUMAN': { sx: 8, sy: 1 }
};

let globalSpawnData = []; 
let globalSectorNodes = [];

// 🚨 DEBUG TOGGLE: Pwede mong i-true o false ito sa browser console (window.DEBUG_HEAT = true)
window.DEBUG_HEAT = false; 

function generateWorld() {
    // 🚨 KUNIN ANG NAPILING MAP SHAPE SA LOBBY
    let shapeId = 'STANDARD';

    if (
        typeof MAP_SHAPE_LIB !== 'undefined' &&
        typeof gameState !== 'undefined' &&
        Array.isArray(MAP_SHAPE_LIB)
    ) {
        let idx = gameState.mapShapeIndex ?? 0;

        if (MAP_SHAPE_LIB[idx]) {
            shapeId = MAP_SHAPE_LIB[idx].id;
        } else {
            console.warn(
                "[WORLD] Invalid mapShapeIndex:",
                gameState.mapShapeIndex,
                "-> defaulting to STANDARD"
            );
        }
    }
    
    console.log(`--- 🌍 GENERATING WORLD: ${shapeId} Shape ---`);

    // =====================================================================
    // 🚨 0. FIX THE IDENTITY CRISIS (PROTECTOR PHASE)
    // =====================================================================
    gameState.turnOrder = [];
    
    // 1. FILTER: Alisin lahat ng OPEN slots agad
    gameState.playerSetup = gameState.playerSetup.filter(p => p.type !== 'OPEN' && p.type !== 'OPEN_SLOT');

    // 2. Loop sa active players at HUWAG i-overwrite kung may P1/P2 na
    gameState.playerSetup.forEach((p, index) => {
        if (!p.family || !p.family.id) p.family = FAMILY_LIB.DATA;
        if (!p.package) p.package = FAMILY_LIB.DATA.packages[0];

        // 🚨 PROTECTOR: Kung AI, difficulty check lang. 
        // Kung Human (P1/P2), 'wag nang galawin ang ID!
        const isAI = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'HELL'].includes(p.type);
        
        if (isAI) {
            // Kung wala pang proper ID (e.g. AI_1), saka lang lagyan
            if (!p.id || !p.id.startsWith('AI_')) {
                p.id = 'AI_' + (index + 1);
            }
            p.difficulty = p.type; 
        } else {
            // Force HUMAN para sa turn_control.js
            p.type = 'HUMAN';
            p.difficulty = 'HUMAN';
            // 🚨 IF ALREADY P1 OR P2, KEEP IT!
            if (!p.id || (!p.id.startsWith('P'))) {
                p.id = 'P' + (index + 1);
            }
        }
        
        gameState.turnOrder.push(p.id);
        console.log(`[WORLD GEN] Registering Player: ${p.id} (Type: ${p.type})`);
    });

    // 🚨 TAWAGIN ANG PAINTER DITO!
    // Dahil sa point na ito, kumpleto na ang playerSetup natin galing Lobby
    if (typeof generateTintedSprites === 'function') {
        generateTintedSprites(); 
    }

    // 🚨 mapData = [] is safe to do here!
    mapData = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        mapData[r] = new Array(GRID_CFG.TOTAL_COLS);
    }
    const seeds = [];
    
    // =====================================================================
    // 🚨 1. PHASE 1: QUADRANT-BASED RANDOM PLAYER ANCHORS
    // =====================================================================
    // Kukunin natin kung sino lang ang nasa turnOrder
    let factions = [...gameState.turnOrder]; 
    factions.sort(() => Math.random() - 0.5); // Shuffle spawns
    
    globalSpawnData = [];

    let midC = Math.floor(GRID_CFG.TOTAL_COLS / 2);
    let midR = Math.floor(GRID_CFG.TOTAL_ROWS / 2);
    
    let safeZoneC = Math.max(2, Math.floor(GRID_CFG.CORE_COLS / 6)); 
    let safeZoneR = Math.max(2, Math.floor(GRID_CFG.CORE_ROWS / 6)); 
    
    let quadrants = [
        { cMin: GRID_CFG.BUFFER + 2, cMax: midC - safeZoneC, rMin: GRID_CFG.BUFFER + 2, rMax: midR - safeZoneR }, 
        { cMin: midC + safeZoneC, cMax: GRID_CFG.TOTAL_COLS - GRID_CFG.BUFFER - 3, rMin: GRID_CFG.BUFFER + 2, rMax: midR - safeZoneR }, 
        { cMin: GRID_CFG.BUFFER + 2, cMax: midC - safeZoneC, rMin: midR + safeZoneR, rMax: GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER - 3 }, 
        { cMin: midC + safeZoneC, cMax: GRID_CFG.TOTAL_COLS - GRID_CFG.BUFFER - 3, rMin: midR + safeZoneR, rMax: GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER - 3 } 
    ];

    for (let i = 0; i < factions.length; i++) {
        // 🚨 FIX: "% quadrants.length" para hindi mag-undefined kung > 4 ang factions
        let q = quadrants[i % quadrants.length]; 
        let spawnC = Math.floor(Math.random() * (q.cMax - q.cMin + 1)) + q.cMin;
        let spawnR = Math.floor(Math.random() * (q.rMax - q.rMin + 1)) + q.rMin;

        globalSpawnData.push({ id: factions[i], c: spawnC, r: spawnR, type: T_TYPE.GRASS });
        console.log(`[WORLD GEN] 🚩 ${factions[i]} Spawned at Quadrant ${i+1} [${spawnC}, ${spawnR}]`);
    }

    seeds.push(...globalSpawnData);

    // 🚨 SEED GENERATION BASE SA MAP SHAPE
    const NUM_SEEDS = Math.floor(GRID_CFG.CORE_COLS * GRID_CFG.CORE_ROWS / 4); // Dynamic seed count
    
    for (let i = 0; i < NUM_SEEDS - globalSpawnData.length; i++) {
        let rand = Math.random();
        let seedType = T_TYPE.GRASS; 
        
        if (shapeId === 'ALL_LAND') {
            if (rand > 0.4) { seedType = T_TYPE.GRASS; } 
            else if (rand > 0.15) { seedType = T_TYPE.FOREST; } 
            else { seedType = T_TYPE.MOUNTAIN; }
        } else {
            seedType = T_TYPE.SEA; 
            if (rand > 0.5) { seedType = T_TYPE.GRASS; } 
            else if (rand > 0.3) { seedType = T_TYPE.FOREST; } 
            else if (rand > 0.2) { seedType = T_TYPE.MOUNTAIN; }
        }

        seeds.push({
            c: Math.floor(Math.random() * (GRID_CFG.CORE_COLS)) + GRID_CFG.BUFFER,
            r: Math.floor(Math.random() * (GRID_CFG.CORE_ROWS)) + GRID_CFG.BUFFER,
            type: seedType
        });
    }

    // =====================================================================
    // 2. PHASE 2: ASSIGN TILES (Voronoi)
    // =====================================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            
            if (r < GRID_CFG.BUFFER || r >= GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER ||
                c < GRID_CFG.BUFFER || c >= GRID_CFG.TOTAL_COLS - GRID_CFG.BUFFER) {
                mapData[r][c] = { type: T_TYPE.VOID, units: [], marker: null };
                continue;
            }

            let closestSeed = seeds[0];
            let minDist = Infinity;

            for (const seed of seeds) {
                let dist = Math.pow(seed.c - c, 2) + Math.pow(seed.r - r, 2);
                if (dist < minDist) {
                    minDist = dist;
                    closestSeed = seed;
                }
            }

            let isExactSpawn = globalSpawnData.find(sp => sp.c === c && sp.r === r);

            mapData[r][c] = {
                type: closestSeed.type,
                units: [],
                marker: isExactSpawn ? AI_MARKERS[isExactSpawn.id] : null
            };
        }
    }

    // =====================================================================
    // 🚨 2.1 HALF_EARTH CARVING PHASE
    // =====================================================================
    if (shapeId === 'HALF_EARTH') {
        console.log("[WORLD GEN] 🌊 Carving the Grand Ocean for Half Earth shape...");
        let oceanWidth = Math.floor(GRID_CFG.CORE_COLS / 10); 
        
        for (let r = GRID_CFG.BUFFER; r < GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER; r++) {
            let curve = Math.floor(Math.sin(r * 0.4) * 2); 
            let targetC = midC + curve;

            for (let w = -oceanWidth; w <= oceanWidth; w++) {
                let curC = targetC + w;
                if (curC >= GRID_CFG.BUFFER && curC < GRID_CFG.TOTAL_COLS - GRID_CFG.BUFFER) {
                    let isSpawn = globalSpawnData.some(sp => sp.c === curC && sp.r === r);
                    if (!isSpawn) {
                        mapData[r][curC].type = T_TYPE.SEA;
                    }
                }
            }
        }
    }

    // =====================================================================
    // 🚨 2.5 BASE CLEARING
    // =====================================================================
    for (let spawn of globalSpawnData) {
        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                let clearR = spawn.r + dr;
                let clearC = spawn.c + dc;
                if (clearR >= 0 && clearR < GRID_CFG.TOTAL_ROWS && clearC >= 0 && clearC < GRID_CFG.TOTAL_COLS) {
                    let tile = mapData[clearR][clearC];
                    if (tile && tile.type !== T_TYPE.VOID) {
                        tile.type = T_TYPE.GRASS;
                    }
                }
            }
        }
    }

    // =====================================================================
    // 3. PHASE 3: SEASIDE SMOOTHING (Skip kung ALL_LAND)
    // =====================================================================
    if (shapeId !== 'ALL_LAND') {
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let currentTile = mapData[r][c];

                if (currentTile.type === T_TYPE.GRASS && !currentTile.marker) {
                    let neighbors = getNeighbors(c, r); 
                    let hasSeaNeighbor = neighbors.some(n => {
                        let nTile = mapData[n.r]?.[n.c];
                        return nTile && nTile.type === T_TYPE.SEA;
                    });

                    if (hasSeaNeighbor && Math.random() < 0.4) { 
                        currentTile.type = T_TYPE.SEASIDE;
                    }
                }
            }
        }
    }
    
    // =====================================================================
    // 4. FIX: HIDDEN CENTER NODES (RALLY POINTS)
    // =====================================================================
    globalSectorNodes = [];
    const MAX_NODES = Math.floor((GRID_CFG.CORE_COLS * GRID_CFG.CORE_ROWS) / 40);
    let attempts = 0;

    while (globalSectorNodes.length < MAX_NODES && attempts < 1000) {
        attempts++;
        
        let randC = Math.floor(Math.random() * GRID_CFG.CORE_COLS) + GRID_CFG.BUFFER;
        let randR = Math.floor(Math.random() * GRID_CFG.CORE_ROWS) + GRID_CFG.BUFFER;
        let tile = mapData[randR][randC];
        
        if (tile && tile.type !== T_TYPE.VOID && tile.type !== T_TYPE.SEA && tile.type !== T_TYPE.MOUNTAIN && !tile.marker) {
            let isTooClose = false;
            for (let existingNode of globalSectorNodes) {
                let dist = Math.max(Math.abs(existingNode.c - randC), Math.abs(existingNode.r - randR));
                if (dist <= 3) { 
                    isTooClose = true;
                    break;
                }
            }
            if (!isTooClose) globalSectorNodes.push({ c: randC, r: randR });
        }
    }

    // =====================================================================
    // 5. SPAWN CAPTURABLE RELAY NODES
    // =====================================================================
    let relayNodesTracker = []; 

    globalSectorNodes.forEach(center => {
        let spawnCount = Math.floor(Math.random() * 2) + 1; 
        let spawned = 0;
        let relayAttempts = 0;

        while (spawned < spawnCount && relayAttempts < 50) {
            relayAttempts++;
            let candC = center.c + (Math.floor(Math.random() * 7) - 3);
            let candR = center.r + (Math.floor(Math.random() * 7) - 3);
            let tile = mapData[candR]?.[candC];
            
            if (tile && tile.type !== T_TYPE.VOID && tile.type !== T_TYPE.SEA && tile.type !== T_TYPE.MOUNTAIN && !tile.marker && !tile.structure) {
                let tooClose = relayNodesTracker.some(relay => {
                    let dist = Math.max(Math.abs(relay.c - candC), Math.abs(relay.r - candR));
                    return dist < 3; 
                });

                if (!tooClose) {
                    tile.type = T_TYPE.RELAY;
                    tile.owner = 'NEUTRAL'; 
                    tile.nodeData = NODE_LIB.RELAY; 
                    relayNodesTracker.push({c: candC, r: candR});
                    spawned++;
                }
            }
        }
    });

    // 🚨 FIX: Dynamic centering based on current player's identity
    const mySpawn = globalSpawnData.find(s => s.id === gameState.myPlayerId);

    if (mySpawn) {
        gameState.cursorC = mySpawn.c;
        gameState.cursorR = mySpawn.r;
        console.log(`[SYSTEM] Cursor centered to ${gameState.myPlayerId} at ${mySpawn.c}, ${mySpawn.r}`);
    } else {
        // Fallback: Kung hindi mahanap (halimbawa, spectating o error), mag-default sa P1
        console.warn(`[SYSTEM] Spawn not found for ${gameState.myPlayerId}, defaulting to P1.`);
        const p1Spawn = globalSpawnData.find(s => s.id === 'P1');
        if (p1Spawn) {
            gameState.cursorC = p1Spawn.c;
            gameState.cursorR = p1Spawn.r;
        }
    }

    console.log(`--- 🗺️ SYSTEM: Node Allocation Done! Planted ${relayNodesTracker.length} Data Relays! ---`);
    calculateTrafficHeatMap();
}

// =========================================================================
// 🚦 TRAFFIC HEATMAP GENERATOR (CHOKEPOINT FINDER)
// =========================================================================
function calculateTrafficHeatMap() {
    console.log("--- 🚦 GENERATING TRAFFIC HEATMAP (Land & Naval) ---");
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            if (mapData[r][c]) mapData[r][c].traffic = 0; 
        }
    }

    let pointsOfInterest = [...globalSpawnData, ...globalSectorNodes];

    for (let i = 0; i < pointsOfInterest.length; i++) {
        for (let j = i + 1; j < pointsOfInterest.length; j++) {
            let dist = Math.max(Math.abs(pointsOfInterest[i].c - pointsOfInterest[j].c), Math.abs(pointsOfInterest[i].r - pointsOfInterest[j].r));
            
            if (dist <= 15) {
                let path = simulateDesirePath(pointsOfInterest[i].c, pointsOfInterest[i].r, pointsOfInterest[j].c, pointsOfInterest[j].r);
                for (let p of path) {
                    if (mapData[p.r] && mapData[p.r][p.c]) {
                        mapData[p.r][p.c].traffic += 1; 
                    }
                }
            }
        }
    }
}

function simulateDesirePath(startC, startR, targetC, targetR) {
    let queue = [{ c: startC, r: startR, cost: 0, path: [] }];
    let visited = new Set();
    visited.add(`${startC},${startR}`);
    
    while (queue.length > 0) {
        queue.sort((a, b) => {
            let distA = Math.max(Math.abs(a.c - targetC), Math.abs(a.r - targetR));
            let distB = Math.max(Math.abs(b.c - targetC), Math.abs(b.r - targetR));
            return (a.cost + distA) - (b.cost + distB);
        });
        
        let curr = queue.shift();
        if (curr.c === targetC && curr.r === targetR) return curr.path;
        if (curr.path.length > 25) continue; 
        
        let neighbors = getNeighbors(curr.c, curr.r); 
        for (let n of neighbors) {
            let nKey = `${n.c},${n.r}`;
            let nTile = mapData[n.r]?.[n.c];
            
            if (nTile && nTile.type !== T_TYPE.VOID && !visited.has(nKey)) {
                visited.add(nKey);
                
                let stepCost = 1; 
                if (nTile.type === T_TYPE.MOUNTAIN) stepCost = 6; 
                if (nTile.type === T_TYPE.FOREST) stepCost = 3;
                if (nTile.type === T_TYPE.SEA) stepCost = 4; 
                
                queue.push({ 
                    c: n.c, r: n.r, 
                    cost: curr.cost + stepCost, 
                    path: [...curr.path, {c: n.c, r: n.r}] 
                });
            }
        }
    }
    return [];
}

// =========================================================================
// 🗺️ STEP 1: INFLUENCE MAP GENERATOR
// =========================================================================
function generateInfluenceMap(aiId) {
    console.log(`[AI MAP] Generating Influence Heat Map para kay ${aiId}...`);

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            if (mapData[r][c]) {
                mapData[r][c].influence = { danger: 0, supply: 0, safe: 0, objective: 0 };
            }
        }
    }

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            if (tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId) {
                applyHeat(c, r, 'danger', 25, 2); 
            }

            if (tile.structure && tile.structure.owner === aiId) {
                applyHeat(c, r, 'supply', 40, 3);
            }

            if (tile.units && tile.units.length > 0 && tile.units[0].owner === aiId) {
                applyHeat(c, r, 'safe', 20, 1);
            }

            if (tile.type.name === 'RELAY' && tile.owner !== aiId) {
                applyHeat(c, r, 'objective', 50, 3);
            }
        }
    }
}

function applyHeat(cx, cy, type, amount, radius) {
    for (let r = -radius; r <= radius; r++) {
        for (let c = -radius; c <= radius; c++) {
            let tr = cy + r;
            let tc = cx + c;
            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                let dist = Math.max(Math.abs(c), Math.abs(r)); 
                let finalHeat = amount - (dist * 10); 
                if (finalHeat > 0 && mapData[tr][tc]) {
                    mapData[tr][tc].influence[type] += finalHeat;
                }
            }
        }
    }
}

async function initializeNewGame() {
    console.log("--- 🏁 INITIALIZING NEW GAME DATA (CLEAN) ---");

    // 🚨 ULTIMATE BLOCKER: Bawal mag-init kung Multiplayer at may OPEN slot pa!
    if (gameState.currentLobbyId) {
        let hasOpen = gameState.playerSetup.some(p => p && p.type === 'OPEN');
        if (hasOpen) {
            console.error("❌ [INIT BLOCKED] Hindi mag-i-start! May OPEN slot pa.");
            return; // Harang! Wag mag-generate ng mapa.
        }
    }

    let chosenSize = MAP_SIZE_LIB[gameState.mapSizeIndex] || MAP_SIZE_LIB[0];

    GRID_CFG.CORE_COLS = chosenSize.cols;
    GRID_CFG.CORE_ROWS = chosenSize.rows;
    GRID_CFG.TOTAL_COLS = GRID_CFG.CORE_COLS + (GRID_CFG.BUFFER * 2);
    GRID_CFG.TOTAL_ROWS = GRID_CFG.CORE_ROWS + (GRID_CFG.BUFFER * 2);

    console.log("[INIT] Allowed Players:", chosenSize.players);

    // =====================================================
    // RESET TURN DATA
    // =====================================================

    gameState.turnOrder = [];

    if (!Array.isArray(gameState.playerSetup)) {
        gameState.playerSetup = [];
    }

    // Multiplayer safety
    gameState.playerSetup = gameState.playerSetup
        .filter(p => p && p.type !== 'OPEN' && p.type !== 'OPEN_SLOT')
        .slice(0, chosenSize.players);

    // =====================================================
    // PLAYER VALIDATION
    // =====================================================

    for (let i = 0; i < chosenSize.players; i++) {

        // Fill missing slots with AI
        if (!gameState.playerSetup[i]) {
            gameState.playerSetup[i] = {
                id: `AI_${i + 1}`,
                type: 'EASY',
                difficulty: 'EASY',
                color: 'RANDOM',
                family: FAMILY_LIB.DATA,
                package: FAMILY_LIB.DATA.packages[0]
            };
        }

        let p = gameState.playerSetup[i];

        // 🚨 FIX 2: Para sa Host/P1, basahin ang gameState selections bago mag-fallback!
        if (p.id === 'P1' || p.id === gameState.myPlayerId) {
            p.family = gameState.selectedFamily || p.family || FAMILY_LIB.DATA;
            p.package = gameState.selectedPackage || p.package || FAMILY_LIB.DATA.packages[0];
        } else {
            // Para sa AI o ibang open slots, bigyan sila ng default kung wala pa
            if (!p.family) p.family = FAMILY_LIB.DATA;
            if (!p.package) p.package = FAMILY_LIB.DATA.packages[0];
        }

        // Convert OPEN slots to EASY AI
        if (p.type === 'OPEN' || p.type === 'OPEN_SLOT' || !p.type) {
            // Kung WALANG currentLobbyId (ibig sabihin Offline Skirmish ito), gawing AI
            if (!gameState.currentLobbyId) {
                p.type = 'EASY';
            }
        }

        const isHuman = p.type === 'HUMAN';

        if (isHuman) {

            // KEEP EXISTING HUMAN IDENTITY
            if (!p.id || !p.id.startsWith('P')) {
                p.id = `P${i + 1}`;
            }

            p.type = 'HUMAN';
            p.difficulty = 'HUMAN';

        } else {

            // AI PLAYER
            if (!p.id || !p.id.startsWith('AI_')) {
                p.id = `AI_${i + 1}`;
            }

            p.difficulty = p.type || 'EASY';
        }

        gameState.turnOrder.push(p.id);

        console.log(
            `[INIT] Registered ${p.id} | Type=${p.type} | Difficulty=${p.difficulty}`
        );
    }

    // =====================================================
    // TURN INIT
    // =====================================================

    const freshGame =
        !gameState.currentPlayer;

    if (freshGame) {
        gameState.turnIndex = 0;
        gameState.currentPlayer = gameState.turnOrder[0];
    }

    console.log("[INIT] Final Turn Order:", gameState.turnOrder);
    console.log("[INIT] Current Player:", gameState.currentPlayer);

    // =====================================================
    // FOG OF WAR
    // =====================================================

    if (typeof initFogOfWar === 'function') {
        initFogOfWar();
    }

    // =====================================================
    // WORLD GENERATION
    // =====================================================

    if (typeof generateWorld === "function") {
        generateWorld();
    }

    // =====================================================
    // UNIT SPAWNING
    // =====================================================

    setTimeout(() => {

        if (typeof globalSpawnData !== 'undefined') {

            globalSpawnData.forEach(spawn => {

                if (!gameState.turnOrder.includes(spawn.id)) {
                    return;
                }

                let currentFamily = FAMILY_LIB.DATA;
                let currentPack = currentFamily.packages[0];

                const pData = gameState.playerSetup.find(
                    p => p.id === spawn.id
                );

                if (pData) {
                    currentFamily = pData.family || FAMILY_LIB.DATA;
                    currentPack =
                        pData.package ||
                        currentFamily.packages?.[0];
                }

                let tilesToSpawn = [
                    { c: spawn.c, r: spawn.r },
                    ...getNeighbors(spawn.c, spawn.r)
                ];

                let validTiles = tilesToSpawn.filter(n => {
                    let t = mapData[n.r]?.[n.c];

                    return (
                        t &&
                        t.type !== T_TYPE.VOID &&
                        t.type !== T_TYPE.SEA &&
                        t.type !== T_TYPE.MOUNTAIN
                    );
                });

                if (
                    currentPack &&
                    currentPack.spawnList &&
                    validTiles.length
                ) {
                    currentPack.spawnList.forEach((unitId, idx) => {

                        if (!validTiles[idx]) return;

                        let spawnC = validTiles[idx].c;
                        let spawnR = validTiles[idx].r;

                        // 🚨 FIX 1: Saluhin ang mismong unit na ni-return ng spawner!
                        let spawnedUnit = spawnUnitToTile(
                            spawnC,
                            spawnR,
                            unitId,
                            spawn.id
                        );

                        // 🚨 FIX 2: I-EQUIP ANG CORE SEEDER OBJECT
                        if (idx === 0 && currentFamily.coreTool && spawnedUnit) {
                            
                            // Check kung buhay ang TOOL_LIB at kung nandun ang tool
                            if (typeof TOOL_LIB !== 'undefined' && TOOL_LIB[currentFamily.coreTool]) {
                                
                                // CLONE THE OBJECT (Eksakto sa old code mo)
                                let coreSeederObj = JSON.parse(JSON.stringify(TOOL_LIB[currentFamily.coreTool]));
                                
                                // Siguraduhing may slot
                                if (typeof spawnedUnit.connectSlot === 'undefined') {
                                    spawnedUnit.connectSlot = 1;
                                }

                                // IPASOK ANG OBJECT SA UNIT
                                spawnedUnit.toolConnect = coreSeederObj;
                                spawnedUnit.connectSlot -= 1; 

                                console.log(`[SPAWN] 🔧 SUCCESS: Equipped tool object '${coreSeederObj.name}' to ${spawnedUnit.name} (${spawn.id})`);
                            } else {
                                console.warn(`[SPAWN-WARN] ⚠️ Hindi mahanap ang '${currentFamily.coreTool}' sa TOOL_LIB!`);
                            }
                        }
                    });
                }
            });
        }

        // =====================================================
        // CAMERA SNAP
        // =====================================================

        let playerSpawn = globalSpawnData?.find(
            s => s.id === gameState.myPlayerId
        );

        if (
            playerSpawn &&
            typeof updateCamera === 'function'
        ) {
            gameState.cursorC = playerSpawn.c;
            gameState.cursorR = playerSpawn.r;
            updateCamera();
        }

        if (typeof updateAllVision === 'function') {
            updateAllVision();
        }

        console.log("[INIT] Game Ready!");

    }, 100);
}

// =====================================================================
// 🚨 1. PHASE 1: DISTANCE-BASED RANDOM PLAYER ANCHORS (Sanitized)
// =====================================================================
function generatePlayerSpawns(playerList) {
    globalSpawnData = [];
    const minDistance = 10; 
    const maxAttempts = 1000;

    // 🚨 BAGO: FILTERIN NATIN ANG MGA \"OPEN\" SLOTS!
    // Kung \"OPEN\" ang type, ibig sabihin walang naglalaro, kaya 'wag i-spawn.
    const activePlayers = playerList.filter(p => p.type !== 'OPEN');

    activePlayers.forEach(player => {
        let placed = false;
        let attempts = 0;

        while (!placed && attempts < maxAttempts) {
            attempts++;
            
            // Random point sa buong grid
            let spawnC = Math.floor(Math.random() * GRID_CFG.CORE_COLS) + GRID_CFG.BUFFER;
            let spawnR = Math.floor(Math.random() * GRID_CFG.CORE_ROWS) + GRID_CFG.BUFFER;
            
            // Check kung VOID o labas sa grid
            let tile = mapData[spawnR] ? mapData[spawnR][spawnC] : null;
            if (!tile || tile.type === T_TYPE.VOID) continue;

            // Check distance sa lahat ng naunang spawns
            let tooClose = globalSpawnData.some(existing => {
                let dist = Math.max(Math.abs(existing.c - spawnC), Math.abs(existing.r - spawnR));
                return dist < minDistance;
            });

            if (!tooClose) {
                // 🚨 BAGO: Gamitin ang player.id para alam natin kung sino ang spawn na 'to
                globalSpawnData.push({ 
                    id: player.id, // P1, P2, o AI_1
                    c: spawnC, 
                    r: spawnR, 
                    type: T_TYPE.GRASS 
                });
                placed = true;
            }
        }
    });
    
    console.log("[WORLD GEN] Spawns generated for players:", globalSpawnData.map(s => s.id));
}