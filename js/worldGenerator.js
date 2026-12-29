/**
 * WORLD GENERATOR - VORONOI SEEDING STYLE (WITH RANDOM PLAYER ANCHORS)
 * Logic: Random Spawns -> Random Centroids -> Nearest Seed Assignment -> Base Clearing -> Seaside Smoothing -> Traffic Heat
 */

// =========================================================================
// 🌍 SEEDED RANDOM NUMBER GENERATOR (PRNG)
// Ito ang papalit sa Math.random() para maging consistent ang world generation.
// =========================================================================
function mulberry32(a) {
    return function() {
      var t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}
let seededRandom; // Dito natin ilalagay ang ating custom random function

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
    // 🚨 0. FIX THE IDENTITY CRISIS (PROTECTOR PHASE & AI PERSONA SETUP)
    // =====================================================================
    gameState.turnOrder = [];
    
    // 1. FILTER: Alisin lahat ng OPEN slots agad
    gameState.playerSetup = gameState.playerSetup.filter(p => p.type !== 'OPEN' && p.type !== 'OPEN_SLOT');

    // 2. Loop sa active players at i-setup ang Identity nila
    gameState.playerSetup.forEach((p, index) => {
        
        const isAI = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'HELL'].includes(p.type);
        
        if (isAI) {
            // A. SETUP AI ID & DIFFICULTY
            if (!p.id || !p.id.startsWith('AI_')) {
                p.id = 'AI_' + (index + 1);
            }
            p.difficulty = p.type; 

            // ===========================================================
            // 🧠 B. AI PERSONA & PACKAGE GENERATOR
            // ===========================================================
            const availableFamiliesKeys = Object.keys(FAMILY_LIB).filter(key => FAMILY_LIB[key].packages && FAMILY_LIB[key].packages.length > 0);
            
            if (availableFamiliesKeys.length > 0) {
                let randomFamKey = availableFamiliesKeys[Math.floor(seededRandom() * availableFamiliesKeys.length)];
                p.family = FAMILY_LIB[randomFamKey];
                
                let availablePackages = p.family.packages;
                p.package = availablePackages[Math.floor(seededRandom() * availablePackages.length)];
            } else {
                p.family = FAMILY_LIB.DATA;
                p.package = { spawnList: ['AAA'] }; 
            }

            // ===========================================================
            // 2. Bigyan ng Utak (Persona) Base sa Napiling Family!
            // ===========================================================
            let familyKey = (p.family.id || '').toUpperCase(); 
            
            if (AI_PROFILE_LIB[familyKey]) {
                const personaKeys = Object.keys(AI_PROFILE_LIB[familyKey]); 
                if (personaKeys.length > 0) {
                    let randomPersonaKey = personaKeys[Math.floor(seededRandom() * personaKeys.length)];
                    p.persona = AI_PROFILE_LIB[familyKey][randomPersonaKey];
                }
            }

            if (!p.persona) {
                p.persona = { 
                    id: `${familyKey}_DEFAULT`, 
                    name: 'Generic AI', 
                    preferredTechs: ['MAX_HUB_UP', 'UNLOCK_TIER_1'], 
                    buildBias: { combat: 0.6, weapon: 0.3, tool: 0.1 } 
                };
            }

            console.log(`[AI_READY] 🤖 ${p.id} generated as [${p.persona.name}] using [${p.family.name}]. Setup: ${p.package.name}`);
            
        } else {
            // ===========================================================
            // 🧍 C. HUMAN PLAYER SETUP
            // ===========================================================
            p.type = 'HUMAN';
            p.difficulty = 'HUMAN';
            
            if (!p.id || (!p.id.startsWith('P'))) {
                p.id = 'P' + (index + 1);
            }

            if (!p.family || !p.family.id) {
                p.family = FAMILY_LIB.DATA;
                p.package = FAMILY_LIB.DATA.packages[0]; 
            }
        }

        if (!p.unlockedTechs) {
            p.unlockedTechs = []; 
        }
        
        gameState.turnOrder.push(p.id);
        console.log(`[WORLD GEN] Registering Player: ${p.id} (Type: ${p.type})`);
    });

    if (typeof generateTintedSprites === 'function') {
        generateTintedSprites(); 
    }

    mapData = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        mapData[r] = new Array(GRID_CFG.TOTAL_COLS);
    }
    const seeds = [];
    
    // =====================================================================
    // 🌍 1. PHASE 1: ORGANIC PLAYER SPAWNS (ENDLESS LEGEND STYLE)
    // =====================================================================
    let factions = [...gameState.turnOrder]; 
    factions.sort(() => seededRandom() - 0.5); 
    
    globalSpawnData = [];

    let minC = GRID_CFG.BUFFER + 3;
    let maxC = GRID_CFG.TOTAL_COLS - GRID_CFG.BUFFER - 4;
    let minR = GRID_CFG.BUFFER + 3;
    let maxR = GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER - 4;

    const getEuclideanDist = (c1, r1, c2, r2) => Math.sqrt(Math.pow(c1 - c2, 2) + Math.pow(r1 - r2, 2));

    let candidates = [];
    for (let i = 0; i < 100; i++) {
        candidates.push({
            c: Math.floor(seededRandom() * (maxC - minC + 1)) + minC,
            r: Math.floor(seededRandom() * (maxR - minR + 1)) + minR
        });
    }

    for (let i = 0; i < factions.length; i++) {
        let chosenSpot = null;

        if (i === 0) {
            let randomIndex = Math.floor(seededRandom() * candidates.length);
            chosenSpot = candidates[randomIndex];
            candidates.splice(randomIndex, 1);
        } else {
            let bestCandidateIndex = -1;
            let highestMinDist = -1; 

            for (let candIndex = 0; candIndex < candidates.length; candIndex++) {
                let cand = candidates[candIndex];
                let minDistToAnyPlayer = 99999;
                
                for (let spawn of globalSpawnData) {
                    let dist = getEuclideanDist(cand.c, cand.r, spawn.c, spawn.r);
                    if (dist < minDistToAnyPlayer) {
                        minDistToAnyPlayer = dist;
                    }
                }

                if (minDistToAnyPlayer > highestMinDist) {
                    highestMinDist = minDistToAnyPlayer;
                    bestCandidateIndex = candIndex;
                }
            }

            chosenSpot = candidates[bestCandidateIndex];
            candidates.splice(bestCandidateIndex, 1);
        }

        globalSpawnData.push({ id: factions[i], c: chosenSpot.c, r: chosenSpot.r, type: T_TYPE.GRASS });
        console.log(`[WORLD GEN] 🚩 ${factions[i]} Organically Spawned at [${chosenSpot.c}, ${chosenSpot.r}]`);
    }

    seeds.push(...globalSpawnData);

    // =====================================================================
    // 🌱 SEED GENERATION BASE SA MAP SHAPE
    // =====================================================================
    const NUM_SEEDS = Math.floor(GRID_CFG.CORE_COLS * GRID_CFG.CORE_ROWS / 4); 
    
    for (let i = 0; i < NUM_SEEDS - globalSpawnData.length; i++) {
        let rand = seededRandom();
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
            c: Math.floor(seededRandom() * (GRID_CFG.CORE_COLS)) + GRID_CFG.BUFFER,
            r: Math.floor(seededRandom() * (GRID_CFG.CORE_ROWS)) + GRID_CFG.BUFFER,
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
        
        let midC = Math.floor(GRID_CFG.TOTAL_COLS / 2); 
        let oceanWidth = Math.floor(GRID_CFG.CORE_COLS / 10); 
        
        for (let r = GRID_CFG.BUFFER; r < GRID_CFG.TOTAL_ROWS - GRID_CFG.BUFFER; r++) {
            let curve = Math.floor(Math.sin(r * 0.4) * 2); // This can stay as Math.sin for predictable waves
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
    // 🚨 2.5 BASE CLEARING & 🐛 BUG FAMILY TERRAFORMING
    // =====================================================================
    for (let spawn of globalSpawnData) {
        
        // Alamin kung anong family ang may-ari ng spawn na ito
        let playerObj = gameState.playerSetup.find(p => p.id === spawn.id);
        let isBugFamily = playerObj && playerObj.family && playerObj.family.id === 'BUG';

        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                let clearR = spawn.r + dr;
                let clearC = spawn.c + dc;
                
                if (clearR >= 0 && clearR < GRID_CFG.TOTAL_ROWS && clearC >= 0 && clearC < GRID_CFG.TOTAL_COLS) {
                    let tile = mapData[clearR][clearC];
                    
                    if (tile && tile.type !== T_TYPE.VOID) {
                        // Kung Bug Family, lahat ng paligid gagawing FOREST!
                        if (isBugFamily) {
                            tile.type = T_TYPE.FOREST;
                        } 
                        // Normal Factions (Data, Script, etc): Gagawing GRASS para malinis.
                        else {
                            tile.type = T_TYPE.GRASS;
                        }
                    }
                }
            }
        }
        
        if (isBugFamily) {
            console.log(`[WORLD GEN] 🐛 Terraformed Spawn Sector of ${spawn.id} into Forest (Bug Hive)`);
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

                    if (hasSeaNeighbor && seededRandom() < 0.4) { 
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
        
        let randC = Math.floor(seededRandom() * GRID_CFG.CORE_COLS) + GRID_CFG.BUFFER;
        let randR = Math.floor(seededRandom() * GRID_CFG.CORE_ROWS) + GRID_CFG.BUFFER;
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
        let spawnCount = Math.floor(seededRandom() * 2) + 1; 
        let spawned = 0;
        let relayAttempts = 0;

        while (spawned < spawnCount && relayAttempts < 50) {
            relayAttempts++;
            let candC = center.c + (Math.floor(seededRandom() * 7) - 3);
            let candR = center.r + (Math.floor(seededRandom() * 7) - 3);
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
// 🚦 TRAFFIC HEATMAP GENERATOR
// HOT = Main Highway
// WARM = Active Route
// COLD = Secondary Route
// DEAD = Rarely Used Area
// =========================================================================
function calculateTrafficHeatMap() {

    console.log("--- 🚦 GENERATING TRAFFIC HEATMAP (Land & Naval) ---");

    const rows = GRID_CFG.TOTAL_ROWS;
    const cols = GRID_CFG.TOTAL_COLS;

    // =====================================================
    // RESET
    // =====================================================
    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            let tile = mapData[r]?.[c];

            if (!tile) continue;

            tile.traffic = 0;
            tile.lowTraffic = 0;
            tile.trafficClass = 'DEAD';

        }

    }

    let pointsOfInterest = [
        ...globalSpawnData,
        ...globalSectorNodes
    ];

    // =====================================================
    // BUILD TRAFFIC NETWORK
    // =====================================================
    for (let i = 0; i < pointsOfInterest.length; i++) {

        for (let j = i + 1; j < pointsOfInterest.length; j++) {

            let dist = Math.max(
                Math.abs(pointsOfInterest[i].c - pointsOfInterest[j].c),
                Math.abs(pointsOfInterest[i].r - pointsOfInterest[j].r)
            );

            // Ignore very distant pairs
            if (dist > 15)
                continue;

            let path = simulateDesirePath(
                pointsOfInterest[i].c,
                pointsOfInterest[i].r,
                pointsOfInterest[j].c,
                pointsOfInterest[j].r
            );

            for (let p of path) {

                let tile = mapData[p.r]?.[p.c];

                if (!tile)
                    continue;

                // Base traffic
                tile.traffic += 1;

                // Strategic structures become major routes
                if (tile.structure)
                    tile.traffic += 2;

                // Owned territory naturally attracts traffic
                if (
                    tile.owner &&
                    tile.owner !== 'NEUTRAL'
                ) {
                    tile.traffic += 1;
                }

                // Supply lanes become hotter
                if (
                    tile.influence &&
                    tile.influence.supply > 0
                ) {
                    tile.traffic += 1;
                }

            }

        }

    }

    // =====================================================
    // FIND PEAK TRAFFIC
    // =====================================================
    let maxTraffic = 1;

    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            let tile = mapData[r]?.[c];

            if (!tile)
                continue;

            if (tile.traffic > maxTraffic)
                maxTraffic = tile.traffic;

        }

    }

    // =====================================================
    // BUILD LOW TRAFFIC + CLASSIFY LANES
    // =====================================================
    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            let tile = mapData[r]?.[c];

            if (!tile)
                continue;

            tile.lowTraffic =
                Math.max(
                    0,
                    maxTraffic - tile.traffic
                );

            const ratio =
                maxTraffic > 0
                    ? tile.traffic / maxTraffic
                    : 0;

            // =================================================
            // TRAFFIC CLASS
            // =================================================
            if (ratio >= 0.75) {

                tile.trafficClass = 'HOT';

            }
            else if (ratio >= 0.40) {

                tile.trafficClass = 'WARM';

            }
            else if (ratio >= 0.15) {

                tile.trafficClass = 'COLD';

            }
            else {

                tile.trafficClass = 'DEAD';

            }

        }

    }

    // =====================================================
    // DEBUG SUMMARY
    // =====================================================
    let hotCount = 0;
    let warmCount = 0;
    let coldCount = 0;
    let deadCount = 0;

    for (let r = 0; r < rows; r++) {

        for (let c = 0; c < cols; c++) {

            let tile = mapData[r]?.[c];

            if (!tile)
                continue;

            switch (tile.trafficClass) {

                case 'HOT':
                    hotCount++;
                    break;

                case 'WARM':
                    warmCount++;
                    break;

                case 'COLD':
                    coldCount++;
                    break;

                case 'DEAD':
                    deadCount++;
                    break;

            }

        }

    }

    console.log(
        `[TRAFFIC] Peak=${maxTraffic} | HOT=${hotCount} | WARM=${warmCount} | COLD=${coldCount} | DEAD=${deadCount}`
    );

}

// =========================================================================
// 🚦 FAST TRAFFIC PATH SIMULATION (AI HEATMAP USE ONLY)
// =========================================================================
function simulateDesirePath(startC, startR, targetC, targetR) {

    const path = [];

    let c = startC;
    let r = startR;

    let safety = 0;
    const maxSteps = 25;

    while (
        (c !== targetC || r !== targetR) &&
        safety < maxSteps
    ) {

        safety++;

        let bestNeighbor = null;
        let bestScore = Infinity;

        const neighbors = getNeighbors(c, r);

        for (let i = 0; i < neighbors.length; i++) {

            const n = neighbors[i];

            const tile = mapData[n.r]?.[n.c];

            if (!tile)
                continue;

            if (tile.type === T_TYPE.VOID)
                continue;

            // =====================================================
            // TERRAIN COST
            // =====================================================
            let terrainCost = 1;

            if (tile.type === T_TYPE.FOREST)
                terrainCost = 2;

            else if (tile.type === T_TYPE.MOUNTAIN)
                terrainCost = 5;

            else if (tile.type === T_TYPE.SEA)
                terrainCost = 3;

            // =====================================================
            // DISTANCE TO GOAL
            // =====================================================
            const dist =
                Math.max(
                    Math.abs(n.c - targetC),
                    Math.abs(n.r - targetR)
                );

            // =====================================================
            // STRATEGIC BIAS
            // =====================================================
            let strategicBias = 0;

            if (tile.structure)
                strategicBias -= 1;

            if (
                tile.owner &&
                tile.owner !== 'NEUTRAL'
            ) {
                strategicBias -= 1;
            }

            const score =
                terrainCost +
                dist +
                strategicBias;

            if (score < bestScore) {

                bestScore = score;
                bestNeighbor = n;

            }

        }

        if (!bestNeighbor)
            break;

        path.push({
            c: bestNeighbor.c,
            r: bestNeighbor.r
        });

        c = bestNeighbor.c;
        r = bestNeighbor.r;
    }

    return path;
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

    // 🚨 BAGO: I-initialize ang seeded random number generator
    if (!gameState.worldSeed) {
        gameState.worldSeed = Date.now(); // Fallback kung sakaling walang seed
        console.warn(`%c[WORLD GEN] Walang seed na natanggap! Gumagamit ng fallback: ${gameState.worldSeed}`, "color: #ff8800; font-weight: bold;");
    } else {
        // 🎨 GINAWANG MAS KITA SA CONSOLE LOGS
        console.log(
            `%c[WORLD GEN] 🌍 Gagamitin ang SEED ID: ${gameState.worldSeed}`,
            "color: #00ff00; font-size: 14px; font-weight: bold;"
        );
    }
    seededRandom = mulberry32(gameState.worldSeed);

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

                        // =========================================================
                        // 🚨 FIX 3: SORT STARTING MODULES BY PRIOLINE
                        // PARA SAAN: Tinitiyak na ang mga starting units sa mapa ay
                        // dadaan din sa array sorting logic natin bago pa man mag-render
                        // ang unang frame ng laban.
                        // =========================================================
                        if (spawnedUnit && spawnedUnit.modules && spawnedUnit.modules.length > 0) {
                            spawnedUnit.modules.sort((a, b) => {
                                let prioA = (typeof STATUS_ICON_MAP !== 'undefined' && STATUS_ICON_MAP[a.id]) ? (STATUS_ICON_MAP[a.id].prioLine || 99) : 99;
                                let prioB = (typeof STATUS_ICON_MAP !== 'undefined' && STATUS_ICON_MAP[b.id]) ? (STATUS_ICON_MAP[b.id].prioLine || 99) : 99;
                                return prioA - prioB;
                            });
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