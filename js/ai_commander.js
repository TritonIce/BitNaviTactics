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
// 🧠 PHASE 7.1
// ROLE BEHAVIOR LIBRARY
// =========================================================================
const ROLE_BEHAVIOR_LIBRARY={

    infantry:{
        preferredFormation:"WEDGE",
        preferredMission:[
            "ATTACK",
            "HOLD_LINE",
            "CAPTURE"
        ],
        engageRange:"MID",
        followDistance:2,
        canLead:false,
        canRoam:false
    },

    shield:{
        preferredFormation:"BARRICADE",
        preferredMission:[
            "HOLD_LINE",
            "ATTACK",
            "DEFEND_ARK"
        ],
        engageRange:"FRONT",
        followDistance:1,
        canLead:false,
        canRoam:false
    },

    artillery:{
        preferredFormation:"WEDGE",
        preferredMission:[
            "ATTACK",
            "FORWARD_BASE"
        ],
        engageRange:"LONG",
        followDistance:3,
        canLead:false,
        canRoam:false
    },

    sniper:{
        preferredFormation:"WEDGE",
        preferredMission:[
            "SEARCH_AND_DESTROY",
            "PATROL",
            "ATTACK"
        ],
        engageRange:"EXTREME",
        followDistance:4,
        canLead:false,
        canRoam:true
    },

    scout:{
        preferredFormation:"PATROL",
        preferredMission:[
            "EXPLORE",
            "CAPTURE",
            "SEARCH_AND_DESTROY"
        ],
        engageRange:"SAFE",
        followDistance:5,
        canLead:false,
        canRoam:true
    },

    jammer:{
        preferredFormation:"BARRICADE",
        preferredMission:[
            "BREAK_JAMMER",
            "DEFEND_ARK",
            "ATTACK"
        ],
        engageRange:"MID",
        followDistance:2,
        canLead:false,
        canRoam:false
    },

    builder:{
        preferredFormation:"CONVOY",
        preferredMission:[
            "FORWARD_BASE",
            "BUILD"
        ],
        engageRange:"NONE",
        followDistance:1,
        canLead:false,
        canRoam:false
    },

    ark:{
        preferredFormation:"CONVOY",
        preferredMission:[
            "FORWARD_BASE",
            "SUPPLY_LINE",
            "ATTACK"
        ],
        engageRange:"CENTER",
        followDistance:0,
        canLead:true,
        canRoam:false
    }

};

// =========================================================================
// Return Role Behavior
// =========================================================================
function getRoleBehavior(unit){

    if(!unit)
        return null;

    let role="infantry";

    if(unit.isArk)
        role="ark";

    else if(unit.forceRole==="BLD")
        role="builder";

    else if(unit.unitTag?.includes("builder"))
        role="builder";

    else if(unit.unitTag?.includes("shield"))
        role="shield";

    else if(unit.unitTag?.includes("artillery"))
        role="artillery";

    else if(unit.unitTag?.includes("sniper"))
        role="sniper";

    else if(unit.unitTag?.includes("jammer"))
        role="jammer";

    else if(unit.unitTag?.includes("scout"))
        role="scout";

    return ROLE_BEHAVIOR_LIBRARY[role]||
           ROLE_BEHAVIOR_LIBRARY.infantry;

}

// =========================================================================
// 🧠 PHASE 8.1 : AI PLAN MEMORY (Persistent Strategic Brain)
// =========================================================================
window.AI_PLAN_MEMORY = window.AI_PLAN_MEMORY || {};

function initAIPlanMemory(aiId){

    if(!AI_PLAN_MEMORY[aiId]){

        AI_PLAN_MEMORY[aiId]={

            // =====================================================
            // ACTIVE GOALS
            // =====================================================
            productionGoal:{
                type:null,
                target:null,
                tag:null,
                name:null,
                priority:0,
                cost:0,
                turns:0
            },

            researchGoal:{
                type:null,
                target:null,
                name:null,
                priority:0,
                cost:0,
                turns:0
            },

            // =====================================================
            // RESERVED RESOURCES
            // =====================================================
            reserveBits:0,
            reserveData:0,

            // =====================================================
            // CURRENT CAMPAIGN
            // =====================================================
            campaign:null,
            nextOperation:null,

            // =====================================================
            // FUTURE TARGETS
            // =====================================================
            plannedFront:null,
            plannedEnemy:null,
            targetRelay:null,
            targetHub:null,

            // =====================================================
            // ECONOMY FORECAST
            // =====================================================
            estimatedIncome:{
                bits:0,
                data:0
            },

            estimatedTurn:{
                production:0,
                research:0
            },

            // =====================================================
            // MEMORY
            // =====================================================
            lastDirective:null,
            lastPlanTurn:-1,

            // =====================================================
            // PERFORMANCE
            // =====================================================
            failedGoals:[],
            completedGoals:[],

            // =====================================================
            // RESERVED FOR FUTURE
            // =====================================================
            expansionPlan:null,
            defensePlan:null,
            assaultPlan:null

        };

    }

    return AI_PLAN_MEMORY[aiId];

}

// =========================================================================
// 🧠 PHASE 8.2A : ECONOMY ESTIMATOR
// =========================================================================
function estimateBitsIncome(aiId){

    const board=AI_BLACKBOARD[aiId];
    if(!board)return 100;

    let hubs=board.hubs?.length||1;
    let relays=board.relays?.length||0;

    return (hubs*100)+(relays*25);
}

function estimateDataIncome(aiId){

    const board=AI_BLACKBOARD[aiId];
    if(!board)return 25;

    let labs=board.dataStructures?.length||0;

    return 25+(labs*15);
}

// =========================================================================
// 🧠 PHASE 8.2 : STRATEGIC PLANNER
// 🧠 PHASE 8.3 : FUTURE OPERATION PLANNING
// 🧠 PHASE 8.4 : ECONOMY RESERVATION
// 🧠 PHASE 8.5 : RESEARCH PLANNING
// =========================================================================
function updateStrategicPlanner(aiId,directive){

    const board=AI_BLACKBOARD[aiId];
    const memory=initAIPlanMemory(aiId);
    // ============================================================
    // Upgrade old saves
    // ============================================================

    if(
        memory.productionGoal &&
        (
            !memory.productionGoal.type ||
            !memory.productionGoal.name
        )
    ){
        memory.productionGoal=null;
        memory.reserveBits=0;
    }

    if(
        memory.researchGoal &&
        (
            !memory.researchGoal.type ||
            !memory.researchGoal.target
        )
    ){
        memory.researchGoal=null;
        memory.reserveData=0;
    }
    const bank=gameState.aiBank?.[aiId]||{
        bits:0,
        data:0,
        profile:null
    };

    console.log(`[STRATEGIC] 🤖 ${aiId} evaluating future plans...`);

    memory.lastPlanTurn=gameState.gameTurn||0;

    memory.estimatedIncome.bits=
    (typeof estimateBitsIncome==="function")
        ? estimateBitsIncome(aiId)
        : 100;

    memory.estimatedIncome.data=
        (typeof estimateDataIncome==="function")
            ? estimateDataIncome(aiId)
            : 25;

    // ============================================================
    // PHASE 8.8
    // VALIDATE CURRENT GOALS
    // ============================================================

    if(memory.productionGoal){

        if(board.dangerLevel>100&&memory.productionGoal.tag==="ark"){

            console.log("[STRATEGIC] Emergency detected. Cancel Ark Project.");

            memory.productionGoal=null;
            memory.reserveBits=0;
        }
        else{

            memory.estimatedTurn.production=Math.max(
                0,
                Math.ceil(
                    Math.max(
                        memory.productionGoal.cost-bank.bits,
                        0
                    )/
                    Math.max(memory.estimatedIncome.bits,1)
                )
            );

            console.log(
                `[PLAN] ${memory.productionGoal.name} ETA ${memory.estimatedTurn.production} turns`
            );
        }
    }

    // ============================================================
    // CREATE NEW PRODUCTION GOAL
    // ============================================================

    if(!memory.productionGoal){

        let goal=null;

        if(
            directive==="ECONOMY"||
            board.needsBlindExploration||
            board.needsAirliftToKnown
        ){

            const desiredArkRole =
                (board?.armyNeed?.supplyArk||0) > 0 ? "SUPPLY" :
                (board?.armyNeed?.assaultArk||0) > 0 ? "ASSAULT" :
                "RECON";

            if(getAIArkCount(aiId)<2){

                goal={
                    type:"UNIT",
                    target:null,
                    tag:"ark",
                    arkRole:desiredArkRole,
                    name: desiredArkRole==="ASSAULT"
                        ? "Assault Ark"
                        : desiredArkRole==="SUPPLY"
                            ? "Supply Ark"
                            : "Recon Ark",
                    cost:700,
                    turns:0,
                    priority:100
                };

            }

        }
        else if(directive==="EXPAND"){

            goal={
                type: "UNIT",
                target: null,
                tag:"builder",
                name:"Expansion Team",
                cost:250,
                turn: 0,
                priority:90
            };

        }
        else if(directive==="DEFEND"){

            goal={
                type: "UNIT",
                target: null,
                tag:"line",
                name:"Frontline Defender",
                cost:220,
                turn: 0,
                priority:85
            };

        }
        else if(directive==="ATTACK"){

            goal={
                type: "UNIT",
                target: null,
                tag:"attack",
                name:"Assault Force",
                cost:350,
                turn: 0,
                priority:80
            };

        }

        if(goal){

            memory.productionGoal=goal;
            memory.reserveBits=goal.cost;

            console.log(
                `[PLAN] Production Goal -> ${goal.name}`
            );

        }

    }

    // ============================================================
    // CREATE RESEARCH GOAL
    // ============================================================

    if(!memory.researchGoal){

        if(typeof getBestTechToResearch==="function"){

            let tech=getBestTechToResearch(
                aiId,
                bank.data,
                bank.profile,
                getAvailableTechs(aiId)
            );
            console.log(
                "[RESEARCH PICK]",
                tech
            );

            if(tech){

                memory.researchGoal={
                    type:"TECH",
                    target:tech.id,
                    name:tech.name,
                    cost:tech.costData,
                    turns:tech.costTurn,
                    priority:80
                };

                memory.reserveData=tech.costData;

                console.log(
                    `[PLAN] Research Goal -> ${tech.name}`
                );

            }

        }

    }

    // ============================================================
    // FUTURE CAMPAIGN MEMORY
    // ============================================================

    memory.nextOperation=directive;

    memory.plannedFront=
        board.highestThreatFront||
        board.bestAttackFront||
        null;

    memory.targetRelay=
        board.bestRelayTarget||
        null;

    memory.targetHub=
        board.bestHubTarget||
        null;

}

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
// 🏭 HELPER: AI ARK COUNTER (Mapa + Garrison Visibility)
// =========================================================================
const getAIArkCount = (aiId) => {
    let arkCount = 0;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // 1. Bilangin yung mga nasa MAPA
            if (tile.units) {
                arkCount += tile.units.filter(u => u.owner === aiId && (u.isArk || (u.unitTag && u.unitTag.includes('ark')))).length;
            }

            // 2. 🚨 BAGO: Bilangin yung mga naka-tago sa loob ng GARRISON!
            if (tile.structure && tile.structure.owner === aiId && tile.structure.container) {
                arkCount += tile.structure.container.filter(u => u.isArk || (u.unitTag && u.unitTag.includes('ark'))).length;
            }
        }
    }
    return arkCount;
};

// =========================================================================
// 🎯 EMPIRE NEED ANALYZER
// =========================================================================
function calculateEmpireNeeds(aiId) {
    const board = AI_BLACKBOARD[aiId];
    const result = { needsFrontline: false, needsRelayCapture: false, needsMainframe: false, needsSupplyCarrier: false };
    if (!board) return result;

    if (board.frontlines && board.frontlines.length > 0) result.needsFrontline = true;
    if (board.visibleRelays && board.visibleRelays.length > board.relayCount) result.needsRelayCapture = true;
    
    // 🚨 MAINFRAME ECONOMY LOGIC
    let totalArks = getAIArkCount(aiId); 
    let estimatedIncome = (board.relayCount * 50) + 150; 
    let maxArksTarget = 0;

    // 🚨 BAGO: Target 2 Arks na lang kapag mayaman (Binabaan mula 3 para di mapuno ang base)
    if (estimatedIncome >= 300 || board.unitCount >= 15) {
        maxArksTarget = 2; 
    } else if (estimatedIncome >= 200 || board.unitCount >= 8) {
        maxArksTarget = 1; 
    }

    // Check kung kailangan bumili (kung mas konti sa target ang Arks niya)
    if (totalArks < maxArksTarget) {
        result.needsMainframe = true;
    }

    // Base Supply Carrier need check
    if (totalArks > 0 && board.unitCount > 10) result.needsSupplyCarrier = true;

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

function initMapperDepartment(aiId) {
    const board = window.AI_BLACKBOARD?.[aiId];
    if (!board) return null;

    board.mapper = board.mapper || {
        exploredTiles: [],
        frontierTiles: [],
        blockedTiles: [],
        knownTiles: [],
        recentTargets: [],
        currentIntent: "EXPLORE",
        frontierTarget: null,
        expandTarget: null,
        attackTarget: null,
        lastUpdatedTurn: 0
    };

    return board.mapper;
}

function getMapperTilePassability(tile) {
    if (!tile) return false;

    const tileName = String(tile.type?.name || "").toUpperCase();
    if (["VOID", "MOUNTAIN", "SEA", "WATER", "IMPASSABLE"].includes(tileName)) {
        return false;
    }

    if ((tile.influence?.barrier || 0) >= 4) {
        return false;
    }

    return true;
}

function scoreMapperTile(tile, tileC, tileR, aiId, board, historyKeys = new Set(), mapperContext = null) {
    if (!tile) return -9999;

    const key = `${tileC},${tileR}`;
    const inf = tile.influence || {};
    const exploredSet = mapperContext?.exploredSet || new Set();
    const knownSet = mapperContext?.knownSet || new Set();
    const blockedSet = mapperContext?.blockedSet || new Set();
    const homeBase = mapperContext?.homeBase || null;
    let score = 0;

    if (historyKeys.has(key)) score -= 20;

    score += (inf.objective || 0) * 32;
    score += (inf.safe || 0) * 14;
    score -= (inf.danger || 0) * 12;
    score -= (inf.barrier || 0) * 12;

    if (tile.type?.name === "RELAY") score += 70;
    if (tile.structure && tile.structure.owner === aiId) score += 28;
    if (tile.units && tile.units.some(u => u.owner !== aiId && !u.isDead && (u.currentHP > 0 || u.hp > 0))) score += 18;

    const relayTargets = [...(board?.neutralRelays || []), ...(board?.myRelays || []), ...(board?.enemyRelays || [])];
    if (relayTargets.length) {
        let bestDist = 999;
        for (const relay of relayTargets) {
            const dist = Math.abs(tileC - relay.c) + Math.abs(tileR - relay.r);
            if (dist < bestDist) bestDist = dist;
        }
        if (bestDist <= 3) score += 40;
        else if (bestDist <= 6) score += 16;
        else if (bestDist <= 10) score -= 8;
    }

    if (homeBase) {
        const homeDist = Math.abs(tileC - homeBase.c) + Math.abs(tileR - homeBase.r);
        if (homeDist <= 4) score += 8;
        else if (homeDist <= 8) score += 2;
        else if (homeDist > 12) score -= 4;
    }

    if ((inf.safe || 0) > 0 && (inf.danger || 0) <= 1) score += 10;

    const neighborOffsets = [{ c: 1, r: 0 }, { c: -1, r: 0 }, { c: 0, r: 1 }, { c: 0, r: -1 }, { c: 1, r: -1 }, { c: -1, r: 1 }];
    let passableNeighbors = 0;
    let connectedNeighbors = 0;
    for (const offset of neighborOffsets) {
        const nc = tileC + offset.c;
        const nr = tileR + offset.r;
        if (nc < 0 || nr < 0 || nc >= GRID_CFG.TOTAL_COLS || nr >= GRID_CFG.TOTAL_ROWS) continue;
        const neighborTile = mapData?.[nr]?.[nc];
        if (!neighborTile) continue;
        const tileName = String(neighborTile.type?.name || "").toUpperCase();
        if (["VOID", "MOUNTAIN", "SEA", "WATER", "IMPASSABLE"].includes(tileName)) continue;
        if ((neighborTile.influence?.barrier || 0) >= 4) continue;
        passableNeighbors++;

        const neighborKey = `${nc},${nr}`;
        if (exploredSet.has(neighborKey) || knownSet.has(neighborKey)) {
            connectedNeighbors++;
        }
        if (blockedSet.has(neighborKey)) {
            score -= 2;
        }
    }

    if (passableNeighbors === 0) score -= 40;
    else if (passableNeighbors === 1) score -= 14;

    score += connectedNeighbors * 6;
    if (connectedNeighbors >= 2) score += 8;

    const activeThreats = (board?.enemiesSpotted || []).filter(enemy => enemy && !enemy.isDead && (enemy.currentHP > 0 || enemy.hp > 0));
    for (const threat of activeThreats) {
        const dist = Math.abs(tileC - threat.c) + Math.abs(tileR - threat.r);
        if (dist <= 2) score -= 45;
        else if (dist <= 4) score -= 18;
        else if (dist <= 6) score -= 6;
    }

    return score;
}

function updateMapperDepartment(aiId, seenTiles = new Set()) {
    const board = window.AI_BLACKBOARD?.[aiId];
    if (!board) return null;

    const mapper = initMapperDepartment(aiId);
    if (!mapper) return null;

    const knownSet = new Set((mapper.knownTiles || []).map(tile => `${tile.c},${tile.r}`));
    const historyKeys = new Set((mapper.recentTargets || []).slice(-6));
    const exploredSet = new Set((mapper.exploredTiles || []).map(tile => `${tile.c},${tile.r}`));
    const blockedSet = new Set((mapper.blockedTiles || []).map(tile => `${tile.c},${tile.r}`));
    const frontierSet = new Set();

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            const tile = mapData?.[r]?.[c];
            if (!tile) continue;

            const key = `${c},${r}`;
            const isSeen = seenTiles.has(key) || knownSet.has(key);
            if (isSeen) {
                knownSet.add(key);
                if (getMapperTilePassability(tile)) {
                    exploredSet.add(key);
                } else {
                    blockedSet.add(key);
                }
            }
        }
    }

    for (const key of exploredSet) {
        const [cx, ry] = key.split(",").map(Number);
        const baseTile = mapData?.[ry]?.[cx];
        if (!baseTile) continue;

        for (const offset of [{ c: 1, r: 0 }, { c: -1, r: 0 }, { c: 0, r: 1 }, { c: 0, r: -1 }, { c: 1, r: -1 }, { c: -1, r: 1 }]) {
            const nc = cx + offset.c;
            const nr = ry + offset.r;
            if (nc < 0 || nr < 0 || nc >= GRID_CFG.TOTAL_COLS || nr >= GRID_CFG.TOTAL_ROWS) continue;

            const neighborKey = `${nc},${nr}`;
            const neighborTile = mapData?.[nr]?.[nc];
            if (!neighborTile) continue;
            if (exploredSet.has(neighborKey) || blockedSet.has(neighborKey)) continue;
            if (!getMapperTilePassability(neighborTile)) {
                blockedSet.add(neighborKey);
                continue;
            }

            frontierSet.add(neighborKey);
        }
    }

    const parseTile = (key) => {
        const [cx, ry] = key.split(",").map(Number);
        return { c: cx, r: ry };
    };

    mapper.knownTiles = Array.from(knownSet).map(parseTile);
    mapper.exploredTiles = Array.from(exploredSet).map(parseTile);
    mapper.blockedTiles = Array.from(blockedSet).map(parseTile);
    mapper.frontierTiles = Array.from(frontierSet).map(parseTile);

    const activeThreats = (board.enemiesSpotted || []).filter(enemy => enemy && !enemy.isDead && (enemy.currentHP > 0 || enemy.hp > 0));
    const homeBase = (board.hubs || [])[0] || null;
    const mapperContext = {
        exploredSet,
        knownSet,
        blockedSet,
        homeBase
    };

    const frontierCandidates = (mapper.frontierTiles || [])
        .map(tile => {
            const targetTile = mapData?.[tile.r]?.[tile.c];
            return {
                ...tile,
                score: scoreMapperTile(targetTile, tile.c, tile.r, aiId, board, historyKeys, mapperContext)
            };
        })
        .filter(entry => entry.score > -500)
        .sort((a, b) => b.score - a.score);

    const expandCandidates = frontierCandidates.filter(entry => (entry.score || 0) >= 0);
    const attackCandidates = (board.enemiesSpotted || [])
        .filter(enemy => enemy && !enemy.isDead && (enemy.currentHP > 0 || enemy.hp > 0))
        .map(enemy => ({ c: enemy.c, r: enemy.r, score: 100 }))
        .sort((a, b) => b.score - a.score);

    mapper.frontierTarget = (expandCandidates[0] || frontierCandidates[0] || null);
    mapper.expandTarget = expandCandidates[0] || null;
    mapper.attackTarget = attackCandidates[0] || null;

    const nextKey = mapper.frontierTarget ? `${mapper.frontierTarget.c},${mapper.frontierTarget.r}` : null;
    if (nextKey) {
        const trimmed = (mapper.recentTargets || []).filter(target => target && target !== nextKey);
        trimmed.push(nextKey);
        mapper.recentTargets = trimmed.slice(-6);
    }

    if (activeThreats.length > 0) {
        mapper.currentIntent = "ATTACK";
    } else if (mapper.expandTarget) {
        mapper.currentIntent = "EXPAND";
    } else {
        mapper.currentIntent = "EXPLORE";
    }

    mapper.lastUpdatedTurn = gameState?.gameTurn || 0;
    return mapper;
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

                // ============================================================
                // 🔍 REPORT ENEMIES (Active Threats Only)
                // Ginagamit para i-scan ang mga valid at buhay na kalaban sa grid.
                // GUIDE FOR IMAGES: Pwede kang mag-trigger ng "enemy_detected_icon.png" sa UI 
                // kung length > 0.
                // ============================================================
                if (tile.units) {
                    // Sinasala ang array para maiwan lang ang mga buhay.
                    const activeEnemyUnits = tile.units.filter(u => 
                        u.owner !== aiId && 
                        u.owner !== 'NEUTRAL' && 
                        !u.replayVisualHidden &&
                        !u.isDead && // STRICT CHECK: Hindi dapat patay
                        (u.currentHP > 0 || u.hp > 0) // STRICT CHECK: May natitira pang HP
                    );

                    // Kung may natirang buhay matapos salain, tsaka lang natin isasama sa Blackboard
                    if (activeEnemyUnits.length > 0) {
                        board.enemiesSpotted.push({ c, r, units: activeEnemyUnits });
                        // Console log para mabilis natin ma-track sa VS/Acode kung nagana ang filter
                        console.log(`[SCANNER] AI ${aiId} found ${activeEnemyUnits.length} active threats at Col:${c}, Row:${r}`);
                    }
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
    
    const mapper = typeof updateMapperDepartment === 'function'
        ? updateMapperDepartment(aiId, seenTiles)
        : null;

    if (mapper) {
        board.mapper = mapper;
    }

    const empire = calculateEmpireStrength(aiId);
    board.empireScore = empire.score;
    board.relayCount = empire.relayCount;
    board.mainframeCount = empire.mainframeCount;
    board.unitCount = empire.unitCount;

    // ============================================================
    // 💰 Economy Snapshot
    // ============================================================

    board.bits=gameState.aiBank?.[aiId]?.bits||0;
    board.data=gameState.aiBank?.[aiId]?.data||0;

    board.economy={
    bits:board.bits,
    data:board.data,
    incomeBits:board.relayCount*50,
    incomeData:board.mainframeCount*25,
    rich:board.bits>=1000,
    poor:board.bits<250,
    };

    // ============================================================
    // 🧠 Permanent AI Profile
    // isang beses lang kukunin
    // ============================================================

    if(!board.profile){
    board.profile=gameState.aiBank?.[aiId]?.profile||null;
    }

    // ============================================================
    // ⚔ Army Composition
    // ginagamit ng Production / GOAP / Research
    // ============================================================

    board.armyTags={};
    board.armyRoles={};
    board.totalCombatUnits=0;

    const myUnits=getAllUnitsByOwner(aiId);

    for(const unit of myUnits){

    if(unit.unitFunction){
    board.armyRoles[unit.unitFunction]=(board.armyRoles[unit.unitFunction]||0)+1;
    }

    if(Array.isArray(unit.unitTag)){
    for(const tag of unit.unitTag){
    board.armyTags[tag]=(board.armyTags[tag]||0)+1;
    }
    }

    if(unit.unitFunction==="combat"){
    board.totalCombatUnits++;
    }

    }

    // ============================================================
    // 🎯 Army Deficit Analyzer
    // alin ang kulang base sa personality
    // ============================================================

    board.missingTags=[];

    if(board.profile?.unitWeights){

    for(const tag in board.profile.unitWeights){

    const wanted=board.profile.unitWeights[tag];
    const owned=board.armyTags[tag]||0;

    if(owned<wanted){

    board.missingTags.push({
    tag,
    owned,
    wanted,
    deficit:wanted-owned
    });

    }

    }

    board.missingTags.sort((a,b)=>b.deficit-a.deficit);

    }

    // ============================================================
    // 🧪 Research Status
    // ============================================================

    const player=gameState.playerSetup.find(p=>p.id===aiId);

    board.research={
    unlocked:player?.unlockedTechs||[],
    available:typeof getAvailableTechs==="function"
    ?getAvailableTechs(aiId)
    :[],
    current:null,
    needsDamage:false,
    needsDefense:false,
    needsMobility:false,
    needsEconomy:false
    };

    // =========================================================================
    // 🔍 FUNCTION GUIDE: Global Map Scan (Anti-Cheat Version)
    // PARA SAAN: Inaayos ang AI perception. Titingnan lang ng AI ang mga 
    // Neutral at Enemy Relays kung na-explore o nakikita nila ito sa hex grid.
    // Mapipigilan nito ang AI na ma-stuck sa EXPAND dahil lang alam niya 
    // na may relays sa kabilang dulo ng mapa (Kagaya sa Tarkov, kailangan 
    // muna mag-recon bago malaman ang extraction/loot zones).
    // =========================================================================
    
    let totalUnitsGlobal = 0;

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // =================================================================
            // 🌫️ FOG OF WAR CHECKER
            // PARA SAAN: Inaalam kung ang hex tile na ito ay kilala na ng AI.
            // =================================================================
            let isKnownToAI = false;
            
            // Check via Vision Map (Kung may global vision state)
            if (typeof gameState !== 'undefined' && gameState.visionMap && gameState.visionMap[aiId] && gameState.visionMap[aiId][r]) {
                isKnownToAI = (gameState.visionMap[aiId][r][c] > 0); 
            } 
            // Fallback: Check via AI Mapper Department memory
            else if (board.mapper && board.mapper.knownTiles) {
                isKnownToAI = board.mapper.knownTiles.some(kt => kt.c === c && kt.r === r);
            }

            // =================================================================
            // 📡 RELAY CATEGORIZATION (Vision-Restricted)
            // PARA SAAN: Iniipon ang mga relays para sa strategic logic.
            // =================================================================
            if (tile.type && tile.type.name === 'RELAY') {
                if (tile.owner === aiId) {
                    // Laging alam ng AI kung nasaan ang mga sarili niyang base
                    board.myRelays.push({c, r}); 
                } else if (isKnownToAI) {
                    // Idadagdag lang sa isip niya ang Neutral/Enemy kapag na-explore na
                    if (tile.owner === 'NEUTRAL') {
                        board.neutralRelays.push({c, r});
                    } else {
                        board.enemyRelays.push({c, r});
                    }
                }
            }

            // =================================================================
            // 🪖 UNIT COUNT & PHASE CHECKER
            // PARA SAAN: Binibilang ang total army size ng AI (Conflict of Nations stack logic)
            // =================================================================
            if (tile.units) {
                totalUnitsGlobal += tile.units.filter(u => u.owner === aiId && !u.replayVisualHidden).length;
            }

            // =================================================================
            // 🛡️ FRONTLINE SETUP
            // PARA SAAN: Naghahanap ng chokepoints base sa influence heat map
            // =================================================================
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

    // ============================================================
    // ⚔ Combat Status
    // ============================================================

    board.combat={
    armyValue:board.empireScore,
    unitCount:board.unitCount,
    enemyCount:board.enemiesSpotted.length,
    winning:false,
    losing:false
    };

    board.combat.winning=
    board.empireScore>(board.enemiesSpotted.length*100);

    board.combat.losing=
    board.dangerLevel>60;

    // ============================================================
    // 🎯 Strategic Targets
    // ============================================================

    board.targets={
    relay:null,
    enemy:null,
    frontline:null
    };

    if(board.neutralRelays.length){
    board.targets.relay=board.neutralRelays[0];
    }

    if(board.enemiesSpotted.length){
    board.targets.enemy=board.enemiesSpotted[0];
    }

    if(board.frontlines.length){
    board.targets.frontline=board.frontlines[0];
    }

    // ============================================================
    // 🛡 Formation Status
    // ============================================================

    board.formation={
    healthy:true,
    needsEmitter:false,
    needsDetector:false,
    needsShield:false,
    needsScout:false
    };

    if(board.profile?.formation){

    const core=board.profile.formation.core||[];

    board.formation.needsShield=
    core.includes("shield")&&!(board.armyTags.shield>0);

    board.formation.needsEmitter=
    core.includes("aura_emitter")&&!(board.armyTags.aura_emitter>0);

    board.formation.needsDetector=
    (board.armyTags.emit_detector||0)<2;

    board.formation.needsScout=
    (board.armyTags.scout||0)<1;

    board.formation.healthy=
    !(
    board.formation.needsShield||
    board.formation.needsEmitter||
    board.formation.needsDetector
    );

    }

    // ============================================================
    // 🧠 Research Needs
    // Dynamic mula sa personality
    // ============================================================

    if(board.profile?.strategicGoals){

    const goal=board.profile.strategicGoals;

    board.research.needsEconomy=
    goal.economy>0.8&&board.economy.poor;

    board.research.needsDamage=
    goal.assault>0.8&&!board.combat.winning;

    board.research.needsDefense=
    goal.defense>0.8&&board.combat.losing;

    board.research.needsMobility=
    goal.expansion>0.8&&board.myRelays.length<3;

    }

    // ============================================================
    // 🚨 PHASE 7.1 & 7.2: EMERGENCY RESPONSE SYSTEM
    // ============================================================
    board.baseAlerts = [];
    board.emergencyTickets = [];

    // I-check ang bawat Hub kung may malapit na kalaban
    if (board.hubs && board.hubs.length > 0 && board.enemiesSpotted.length > 0) {
        board.hubs.forEach(hub => {
            board.enemiesSpotted.forEach(enemyGroup => {
                // Compute Manhattan Distance
                let dist = Math.abs(hub.c - enemyGroup.c) + Math.abs(hub.r - enemyGroup.r);
                
                // Defense Radius: Kung nasa loob ng 8 hexes ang kalaban!
                if (dist <= 8) {
                    let threatScore = 100 - (dist * 10); // Mas malapit, mas mataas ang threat (100 = katabi na!)
                    
                    // Kapag natitibag na ang Hub, +50 Threat Panic!
                    if (hub.struct && hub.struct.currentHP < (hub.struct.maxHP * 0.5)) {
                        threatScore += 50; 
                    }

                    board.baseAlerts.push({
                        type: "DEFEND_HUB",
                        hub: hub,
                        enemy: enemyGroup,
                        c: hub.c,
                        r: hub.r,
                        distance: dist,
                        threat: threatScore
                    });
                }
            });
        });
    }

    // Pag-sort ng mga Alerts (Uunahin ang may pinakamataas na Threat Score)
    board.baseAlerts.sort((a, b) => b.threat - a.threat);

    // Gagawa ng Emergency Tickets na may Priority 9999!
    board.baseAlerts.forEach((alert, index) => {
        board.emergencyTickets.push({
            id: `E_DEF_${alert.c}_${alert.r}_${Date.now()}_${index}`,
            type: 'HOLD_LINE', // Gagamit tayo ng HOLD_LINE para mag-trigger yung BARRICADE formation!
            c: alert.c,
            r: alert.r,
            priority: 9999 + alert.threat, 
            status: 'OPEN',
            assignedUnit: null
        });
    });

    console.log(`[EMPIRE] ${aiId} Doctrine=${board.doctrine} | Phase=${board.gamePhase} | Relays=${board.myRelays.length} | Neutral=${board.neutralRelays.length}`);
};

// =========================================================================
// 👑 PRIME COMMANDER V2.2 (Natural Expansion & Airlift Logic)
// =========================================================================
const getPrimeDirective = (aiId) => {
    const board = AI_BLACKBOARD[aiId];
    if (!board) return "EXPAND";

    const profile = board.profile || {};
    const goals = profile.strategicGoals || {};
    const personality = profile.personality || {};
    const doctrine = profile.relayDoctrine || {};

    const scores = {
        EXPAND: 10,
        ATTACK: 10,
        DEFEND: 10,
        EXPLORE: 10,
        ECONOMY: 10 // Pinalitan natin ang BUILD_ARK ng ECONOMY para sa general upgrading
    };

    const activeThreats = (board.enemiesSpotted || []).filter(
        enemy => enemy && !enemy.isDead && (enemy.currentHP > 0 || enemy.hp > 0)
    );

    // ============================================================
    // 🚁 UPGRADE: VISION-BASED AIRLIFT & BLIND EXPLORATION
    // ============================================================
    let minRelayDist = 999;
    board.needsAirliftToKnown = false;
    board.needsBlindExploration = false;

    // Tanging mga relays lang na pumasok sa visionRange ang babasahin! Walang cheating.
    const visibleNeutralRelays = board.knownNeutralRelays || []; 

    if (visibleNeutralRelays.length > 0 && board.hubs && board.hubs.length > 0) {
        let hub = board.hubs[0]; // Base ng AI
        visibleNeutralRelays.forEach(r => {
            let dist = Math.abs(r.c - hub.c) + Math.abs(r.r - hub.r);
            if (dist < minRelayDist) minRelayDist = dist;
        });

        // May nakita sa visionRange pero malayo (Lagpas 8 hexes)
        if (minRelayDist > 8) {
            board.needsAirliftToKnown = true;
            console.log(`[VISION CHECK] 👀 AI ${aiId} sees a distant relay (${minRelayDist} hexes). Needs Airlift.`);
        }
    } 
    // KUNG WALANG NAKIKITA SA VISION RANGE, pero mataas ang EXPAND score:
    else if (scores.EXPAND > 20 || board.gamePhase === "EARLY_GAME") {
        board.needsBlindExploration = true;
        scores.EXPLORE += 50; // Pilitin siyang magpadala ng Recon Ark sa Blue Zones (Unexplored)
        console.log(`[VISION CHECK] 🌫️ AI ${aiId} sees nothing. Initiating Blind Roaming Protocol.`);
    }

    if (board.neutralRelays && board.neutralRelays.length > 0 && board.hubs && board.hubs.length > 0) {
        let hub = board.hubs[0]; // Base ng AI
        board.neutralRelays.forEach(r => {
            let dist = Math.abs(r.c - hub.c) + Math.abs(r.r - hub.r);
            if (dist < minRelayDist) minRelayDist = dist;
        });

        // 🚨 KUNG HIGIT 8 HEXES ANG LAYO NG RELAY, GUSTO NIYANG GUMAMIT NG ARK!
        if (minRelayDist > 8) {
            board.needsAirlift = true;
            console.log(`[PRIME COMMANDER] 🚁 AI ${aiId} sees distant relays (${minRelayDist} hexes away). Airlift Protocol recommended.`);
        }
    }

    if (board.mapper?.frontierTarget) {
        scores.EXPLORE += 18;
        scores.EXPAND += 12;
    }

    if (board.mapper?.currentIntent === "ATTACK" && activeThreats.length > 0) {
        scores.ATTACK += 20;
    }

    if (board.mapper?.currentIntent === "EXPAND") {
        scores.EXPAND += 20;
    }

    // ============================================================
    // DEFENSE LOGIC
    // ============================================================
    scores.DEFEND += (board.dangerLevel || 0) * 3;

    if (activeThreats.length > 0) {
        for (const enemy of activeThreats) {
            for (const hub of board.hubs || []) {
                const dist = Math.abs(enemy.c - hub.c) + Math.abs(enemy.r - hub.r);
                if (dist <= 5) scores.DEFEND += 50;
                if (dist <= 2) scores.DEFEND += 120; 
            }
        }
    } else {
        scores.DEFEND *= 0.40; 
        scores.EXPLORE += 40;  
    }

    // ============================================================
    // EXPANSION & EXPLORATION (Boosted kapag malayo!)
    // ============================================================
    const neutralCount = board.neutralRelays ? board.neutralRelays.length : 0;
    scores.EXPAND += neutralCount * 15;

    // 🚨 Kung malayo at kailangan ng Ark, mas gaganahan siyang mag-explore!
    if (board.needsAirlift) {
        scores.EXPAND += 30;
        scores.EXPLORE += 30;
    }

    if (board.gamePhase === "EARLY_GAME") scores.EXPAND += 50;
    if (board.gamePhase === "MID_GAME") scores.EXPAND += 25;

    const chokeCount = board.chokepoints ? board.chokepoints.length : 0;
    scores.EXPLORE += chokeCount * 4;

    // ============================================================
    // ATTACK LOGIC
    // ============================================================
    if (activeThreats.length > 0) {
        scores.ATTACK += activeThreats.length * 15;
        if (board.gamePhase === "MID_GAME") scores.ATTACK += 35;
        if (board.gamePhase === "LATE_GAME") scores.ATTACK += 60;
    }

    // ============================================================
    // ECONOMY & UPGRADES (Dating BUILD_ARK)
    // ============================================================
    if (board.doctrine === "SAVE_MAINFRAME") scores.ECONOMY += 50; // Binabaan para hindi ma-stuck

    // ============================================================
    // STRATEGIC GOALS (Multipliers)
    // ============================================================
    scores.EXPAND *= goals.expansion ?? 1;
    scores.ATTACK *= goals.assault ?? 1;
    scores.DEFEND *= goals.defense ?? 1;
    scores.EXPLORE *= goals.exploration ?? 1;
    scores.ECONOMY *= goals.economy ?? 1;

    // (Yung mga sumusunod na modifiers mo para sa Formation, Army Deficit, 
    // Combat Status, at Personality ay walang binago, eksakto pa rin dito...)
    if (board.formation) {
        if (!board.formation.healthy) {
            scores.ATTACK *= 0.50;
            scores.DEFEND *= (activeThreats.length > 0) ? 1.20 : 1.05; 
            scores.EXPAND *= 0.90;
        }
        if (board.formation.needsEmitter) { scores.DEFEND += 25; scores.EXPAND += 15; }
        if (board.formation.needsShield) scores.DEFEND += 35;
        if (board.formation.needsScout) scores.EXPLORE += 30;
    }

    if (board.missingTags && board.missingTags.length > 0) {
        const topNeed = board.missingTags[0];
        if (topNeed.deficit >= 4) { scores.ATTACK *= 0.40; scores.DEFEND *= 1.25; } 
        else if (topNeed.deficit >= 2) { scores.ATTACK *= 0.70; }
    }

    if (board.combat) {
        if (board.combat.winning) { scores.ATTACK *= 1.30; scores.EXPAND *= 1.10; }
        if (board.combat.losing && activeThreats.length > 0) { scores.DEFEND *= 1.40; scores.ATTACK *= 0.60; }
    }

    if (board.economy) {
        if (board.economy.rich) { scores.ATTACK += 25; scores.EXPAND += 20; }
        if (board.economy.poor) { scores.DEFEND += 20; scores.ECONOMY += 25; }
    }

    if (board.research) {
        if (board.research.needsEconomy) { scores.ECONOMY += 35; scores.EXPAND += 20; }
        if (board.research.needsDamage) { scores.ATTACK += 30; }
        if (board.research.needsDefense) { scores.DEFEND += 30; }
        if (board.research.needsMobility) { scores.EXPLORE += 25; scores.EXPAND += 15; }
    }

    if (doctrine.capturePriority) scores.EXPAND *= doctrine.capturePriority;
    const myRelaysCount = board.myRelays ? board.myRelays.length : 0;
    if (doctrine.protectRelay && myRelaysCount > 0) scores.DEFEND += 25;
    if (doctrine.extendRelay) scores.EXPAND += 30;
    if (doctrine.fightInsideAura && board.formation && !board.formation.healthy) scores.ATTACK *= 0.40;

    for (const key in scores) { scores[key] += Math.random() * 4; }
    const directive = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);

    console.log(
        `[PRIME COMMANDER] AI=${aiId} | PROFILE=${profile.id || "UNKNOWN"}
        Scores -> EXP: ${scores.EXPAND.toFixed(1)} | ATK: ${scores.ATTACK.toFixed(1)} | DEF: ${scores.DEFEND.toFixed(1)} | XPL: ${scores.EXPLORE.toFixed(1)} | ECO: ${scores.ECONOMY.toFixed(1)}
        🎯 DIRECTIVE: ${directive}`
    );

    return directive;
};

// =========================================================================
// 🧠 GOAP PLANNER V2
// Personality Driven Action Planner
// =========================================================================
const generateGOAPPlan = (aiId, directive) => {

    const board = AI_BLACKBOARD[aiId];

    if (!board) return [];

    const profile = board.profile || {};
    const doctrine = profile.relayDoctrine || {};
    const formation = profile.formation || {};
    const plan = [];

    // ============================================================
    // PREPARATION
    // ============================================================

    if (board.research?.needsEconomy)
        plan.push("RESEARCH_ECONOMY");

    if (board.research?.needsDamage)
        plan.push("RESEARCH_DAMAGE");

    if (board.research?.needsDefense)
        plan.push("RESEARCH_DEFENSE");

    // ============================================================
    // FORMATION REPAIR
    // ============================================================

    if (board.formation) {

        if (board.formation.needsShield)
            plan.push("SPAWN_SHIELD");

        if (board.formation.needsEmitter)
            plan.push("SPAWN_EMITTER");

        if (board.formation.needsDetector)
            plan.push("SPAWN_DETECTOR");

        if (board.formation.needsScout)
            plan.push("SPAWN_SCOUT");

    }

    // ============================================================
    // MISSING TAGS
    // ============================================================

    if (board.missingTags) {

        for (const need of board.missingTags.slice(0, 3)) {

            plan.push(`BUILD_${need.tag.toUpperCase()}`);

        }

    }

    // ============================================================
    // DIRECTIVE EXECUTION (GOAP)
    // ============================================================
    switch (directive) {

        case "EXPAND":
        case "EXPLORE":

            if (board.needsAirliftToKnown || board.needsBlindExploration) {

                const arkCount = typeof getAIArkCount === 'function'
                    ? getAIArkCount(aiId)
                    : 0;

                if (arkCount < 1) {

                    plan.push("BUILD_ARK");
                    console.log(`[GOAP] 🧠 AI ${aiId}: No Ark available. Building Recon Ark.`);

                } else {

                    // May Ark na. Wag nang gumawa ulit.
                    if (profile.id === "GREEDY_SECTOR") {
                        // Wala tayong ginalaw dito, tuloy pa rin ang pag-aantay nila ng partner
                        plan.push("SPAWN_UNIT_ENGINEER");
                        plan.push("SPAWN_UNIT_CARRIER_TRUCK");

                    } else {

                        plan.push("SPAWN_SCOUT");

                    }

                    plan.push("BOARD_ARK");

                    if (board.dangerLevel > 5) {
                        plan.push("LINK_ESCORT_ARK");
                    }

                    if (board.needsAirliftToKnown) {
                        plan.push("AIRLIFT_TO_TARGET");
                    } else {
                        plan.push("ROAM_BLUE_ZONES");
                    }
                }

            } else {

                // =========================================================================
                // 🚨 FUNCTION GUIDE: STRICT BUILDER CHECK
                // PARA SAAN: Pinipigilan ang AI na mag-spam ng Builder kapag mayroon na 
                // siyang existing builder/tool na nakatambay sa loob ng hub o nasa grid na.
                // Inaalam din nito ang limit ng Hubs base sa Tech level niya.
                // =========================================================================
                let maxHubsAllowed = typeof getAIMaxHubCount === 'function' ? getAIMaxHubCount(aiId) : 1;
                
                // I-check kung may nag-e-exist nang builder (nasa mapa man o nasa loob ng hub)
                let hasBuilder = board.armyTags && (board.armyTags.builder > 0 || board.armyTags.founder > 0);
                let hasTool = board.armyRoles && board.armyRoles.tool > 0;

                // Push lang ang SPAWN_BUILDER kung under limit ang hubs at ZERO pa ang builder
                if (board.hubs.length < maxHubsAllowed && !hasBuilder && !hasTool) {
                    plan.push("SPAWN_BUILDER");
                }

                if (board.mapper?.frontierTarget) {
                    plan.push("MAPPER_FRONTIER_SCAN");
                }

                plan.push("SPAWN_SCOUT");

                if (doctrine.extendRelay)
                    plan.push("BUILD_RELAY_NETWORK");

                plan.push("SECURE_RELAY");
            }

            break;

        case "ATTACK":
            if (doctrine.fightInsideAura) plan.push("GROUP_INSIDE_AURA");

            // Pwede ring gumawa ng Assault Ark kung malayo ang base ng kalaban!
            const assaultArkCount = typeof getAIArkCount === 'function'
                ? getAIArkCount(aiId)
                : 0;

            if (board.needsAirlift && assaultArkCount < 1) {
                plan.push("BUILD_ARK");
            }

            if (board.mapper?.attackTarget) {
                plan.push("MAPPER_THREAT_SCAN");
            }

            plan.push("SPAWN_COMBAT");
            plan.push("ASSAULT_TARGET");
            plan.push("SEARCH_AND_DESTROY");
            break;

        case "ECONOMY": // (Dating BUILD_ARK)
            plan.push("SAVE_BITS");
            plan.push("BUILD_MAINFRAME");
            break;

        case "DEFEND":
            plan.push("SPAWN_DEFENDER");
            if (doctrine.protectRelay) plan.push("DEFEND_RELAYS");
            plan.push("DEFEND_FRONTLINE");
            plan.push("GARRISON_BASE");
            break;
    }

    // ============================================================
    // PERSONALITY ACTIONS
    // ============================================================

    if (profile.id?.startsWith("SCRIPT")) {
        plan.push("MAINTAIN_AURA_NETWORK");
    }

    if (profile.id?.startsWith("VIRUS")) {
        plan.push("MAINTAIN_SWARM");
    }

    if (profile.id?.startsWith("DATA")) {
        plan.push("ESTABLISH_FIREBASE");
    }

    // ============================================================
    // REMOVE DUPLICATES
    // ============================================================

    const finalPlan = [...new Set(plan)];

    console.log(
        `[GOAP]
${aiId}
${profile.id}

${finalPlan.join(" -> ")}`
    );

    return finalPlan;

};

// =========================================================================
// 🎫 4. TASK GIVER (Dispatcher - UPGRADED PARA SA ZOC, FORWARD BASE, & EMERGENCY)
// =========================================================================
const dispatchTasks = (aiId, plan) => {
    let board = AI_BLACKBOARD[aiId];
    let aiUnits = getAllUnitsByOwner(aiId);
    board.tickets = []; 

    // 🚨 PHASE 7.2 BAGO: EMERGENCY TICKETS FIRST! (SHIELD TRIGGER!)
    // Tinitignan kung may na-generate na Priority 9999 tickets ang Base Alert Scanner.
    if (board.emergencyTickets && board.emergencyTickets.length > 0) {
        board.tickets.push(...board.emergencyTickets);
        console.log(`[EMERGENCY] 🚨 AI ${aiId} nilabas ang ${board.emergencyTickets.length} BASE DEFENSE TICKETS! Priority 9999!`);
    }

    plan.forEach(task => {
        if (task === 'MAPPER_FRONTIER_SCAN') {
            const target = board.mapper?.frontierTarget || board.targets?.relay || board.targets?.frontline || board.chokepoints?.[0];
            if (target) {
                board.tickets.push({
                    id: `T_MAP_${Date.now()}`,
                    type: 'EXPLORE',
                    c: target.c,
                    r: target.r,
                    status: 'OPEN',
                    assignedUnit: null,
                    priority: 260
                });
            }
        }
        else if (task === 'MAPPER_THREAT_SCAN') {
            const target = board.mapper?.attackTarget || board.targets?.enemy || board.enemiesSpotted?.[0];
            if (target) {
                board.tickets.push({
                    id: `T_THREAT_${Date.now()}`,
                    type: 'ATTACK',
                    c: target.c,
                    r: target.r,
                    status: 'OPEN',
                    assignedUnit: null,
                    priority: 420
                });
            }
        }
        else if (task === 'SECURE_RELAY') {
            let targetRelays = board.neutralRelays.length > 0 ? board.neutralRelays : board.enemyRelays;
            if (targetRelays.length > 0) {
                let sortedRelays = targetRelays.sort((a, b) => getNearestUnitDistance(a.c, a.r, aiUnits) - getNearestUnitDistance(b.c, b.r, aiUnits));
                sortedRelays.forEach(target => {
                    // 📌 Dinagdagan ng priority: 300 (Normal Expansion)
                    board.tickets.push({ id: `T_CAP_${target.c}_${target.r}`, type: 'CAPTURE', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null, priority: 300 });
                });
            }
        }
        // 🐺 SEARCH AND DESTROY TICKET (HUNTING SQUAD)
        else if (task === 'SEARCH_AND_DESTROY') {
            let target = null;
            
            // Priority 1: Lusubin ang mga Relays ng kalaban para sirain ang economy nila
            if (board.enemyRelays && board.enemyRelays.length > 0) {
                target = board.enemyRelays[Math.floor(Math.random() * board.enemyRelays.length)];
            } 
            // Priority 2: Kung walang relays, pumunta sa random Chokepoint / Frontline
            else if (board.chokepoints && board.chokepoints.length > 0) {
                target = board.chokepoints[Math.floor(Math.random() * board.chokepoints.length)];
            }

            if (target) {
                // 📌 Priority: 350 (Mataas, pero mas uunahin pa rin ang base defense)
                board.tickets.push({ 
                    id: `T_HUNT_${Date.now()}`, 
                    type: 'SEARCH_AND_DESTROY', 
                    c: target.c, 
                    r: target.r, 
                    status: 'OPEN', 
                    assignedUnit: null, 
                    priority: 350 
                });
            }
        }
        else if (task === 'ASSAULT_TARGET' && board.enemiesSpotted.length > 0) {
            let target = board.enemiesSpotted[0];
            // 📌 Dinagdagan ng priority: 400 (High-Value Attack)
            board.tickets.push({ id: `T_ATK_${Date.now()}`, type: 'ATTACK', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null, priority: 400 });
        }
        else if (task === 'SEND_RECON' && board.chokepoints && board.chokepoints.length > 0) {
            let target = board.chokepoints[Math.floor(Math.random() * board.chokepoints.length)];
            // 📌 Dinagdagan ng priority: 100 (Low Priority Recon)
            board.tickets.push({ id: `T_RCN_${Date.now()}`, type: 'EXPLORE', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null, priority: 100 });
        }
        // 🛡️ ZOC / CHOKEPOINT DEFENSE TICKET
        else if (task === 'DEFEND_FRONTLINE') {
            let defensePoints = board.chokepoints.length > 0 ? board.chokepoints : board.frontlines;
            defensePoints.slice(0, 3).forEach((pt, index) => {
                // 📌 Dinagdagan ng priority: 500 (Crucial Defense, maliban kung may Emergency)
                board.tickets.push({ id: `T_HLD_${index}`, type: 'HOLD_LINE', c: pt.c, r: pt.r, status: 'OPEN', assignedUnit: null, priority: 500 });
            });
        }
        // 🚀 FORWARD BASE PROJECTION (ARK TICKET)
        else if (task === 'DEPLOY_FORWARD_BASE' && board.frontlines.length > 0) {
            let target = board.frontlines[Math.floor(board.frontlines.length / 2)]; 
            // 📌 Dinagdagan ng priority: 200 (Strategic Setup)
            board.tickets.push({ id: `T_ARK_${Date.now()}`, type: 'FORWARD_BASE', c: target.c, r: target.r, status: 'OPEN', assignedUnit: null, priority: 200 });
        }
    });

    // 🚨 BAGO: PRIORITY SORTING ALGORITHM
    // Inaayos ang lahat ng generated tickets mula Highest Priority (9999) pababa.
    // Kapag kukuha na ng ticket ang Commanders natin, uunahin nila ang Index [0] na laging Emergency kapag may umaatake!
    board.tickets.sort((a, b) => (b.priority || 0) - (a.priority || 0));

    console.log(`[TASK GIVER] 🎫 Generated ${board.tickets.length} Action Tickets for ${aiId} (ZOC & Emergency Aware).`);
    // Ginamitan natin ng console.log para ma-monitor natin agad kung pumapasok sa queue yung 9999 tickets!
};

// =========================================================================
// 🧠 5. COMMANDER UNIT ASSIGNER (Ticket to Unit Matching)
// =========================================================================
// FUNCTION: Kinukuha ng Commander ang mga Tickets at naghahanap ng unit na may tamang TAGS para gawin ang misyon.
// =========================================================================
// 🧠 PHASE 7.0
// COMMANDER MISSION ASSIGNMENT SYSTEM
// (Replaces old assignTicketsToUnits)
// =========================================================================
// =========================================================================
// 🎖️ COMMANDER MISSION ASSIGNER v2.0 (Cached + Reservation + Fast Score)
// =========================================================================
const assignTicketsToCommanders = (aiId, board) => {

    console.time("COMMANDER_ASSIGN");

    if (!board?.tickets?.length) {
        console.timeEnd("COMMANDER_ASSIGN");
        return;
    }

    const aiUnits = getAllUnitsByOwner(aiId);

    if (!aiUnits?.length) {
        console.timeEnd("COMMANDER_ASSIGN");
        return;
    }

    // ---------------------------------------------------
    // RESET OLD ORDERS
    // ---------------------------------------------------

    for (const u of aiUnits) {
        u.currentMission = null;
        u.commandTicket = null;
        u.assignedObjective = null;
    }

    // ---------------------------------------------------
    // BUILD COMMANDER CACHE (ONCE)
    // ---------------------------------------------------

    const commanderCache = [];

    for (const cmd of aiUnits) {

        if(getAnchor(cmd,aiUnits))
            continue;

        if (!(cmd.isArk || (cmd.linkChildrenIds?.length || 0)))
            continue;

        const pos = findUnitPosition(cmd);

        if (!pos) continue;

        commanderCache.push({

            commander: cmd,

            c: pos.c,
            r: pos.r,

            followers: cmd.linkChildrenIds?.length || 0,

            priority:
                getFormationPriority(cmd) +
                (cmd.currentHP || 0) +
                ((cmd.linkChildrenIds?.length || 0) * 40),

            assigned: 0
        });
    }

    if (!commanderCache.length) {
        console.timeEnd("COMMANDER_ASSIGN");
        return;
    }

    commanderCache.sort((a,b)=>b.priority-a.priority);

    // ---------------------------------------------------
    // TICKETS ALREADY SORTED BY PRIORITY
    // ---------------------------------------------------

    for (const ticket of board.tickets) {

        if (ticket.status !== "OPEN")
            continue;

        let best=null;
        let bestScore=-999999;

        for(const entry of commanderCache){

            const commander=entry.commander;

            let score=entry.priority;

            // distance
            score-=getDistance(
                entry.c,
                entry.r,
                ticket.c,
                ticket.r
            )*18;

            // ticket priority
            score+=(ticket.priority||0);

            // followers
            score+=entry.followers*30;

            // already busy
            score-=entry.assigned*120;

            // builders
            if(ticket.type==="FORWARD_BASE"){

                if(commander.unitTag?.includes("builder"))
                    score+=350;

                if(commander.unitTag?.includes("ark"))
                    score+=250;

            }

            // recon
            if(ticket.type==="EXPLORE"){

                if(commander.unitTag?.includes("scout"))
                    score+=300;

            }

            // defense
            if(ticket.type==="HOLD_LINE"){

                if(commander.unitTag?.includes("shield"))
                    score+=260;

            }

            // attack
            if(ticket.type==="ATTACK"){

                if(commander.unitTag?.includes("artillery"))
                    score+=120;

                if(commander.unitTag?.includes("infantry"))
                    score+=200;

                if(commander.unitTag?.includes("sniper"))
                    score+=180;

            }

            if(score>bestScore){

                bestScore=score;
                best=entry;

            }

        }

        if(!best)
            continue;

        const commander=best.commander;

        commander.commandTicket=ticket;
        commander.currentMission=ticket.type;

        commander.assignedObjective={

            type:ticket.type,
            c:ticket.c,
            r:ticket.r,
            priority:ticket.priority||0,
            ticketId:ticket.id,
            inherited:false

        };

        ticket.status="ASSIGNED";
        ticket.assignedCommander=commander.id;

        best.assigned++;

        if(commander.linkChildrenIds?.length){

            for(const child of getLinkChildren(commander,aiUnits)){

                child.commandTicket=ticket;

                child.currentMission=ticket.type;

                child.assignedObjective={

                    ...commander.assignedObjective,

                    inherited:true,

                    leaderId:commander.id

                };

            }

        }

    }

    console.timeEnd("COMMANDER_ASSIGN");

};

// =========================================================================
// 🚀 6. UNIT ACTION EXECUTION (Resolution Phase)
// =========================================================================
// FUNCTION: Binabasa ang mga ASSIGNED tickets at pinagagalaw ang units papunta sa Hex/Grid.
const executeUnitActions = (aiId, board, coreEngine) => {
    console.log("call executeUnitActions!!!")

    const aiUnits=getAllUnitsByOwner(aiId);
    
    // Iikot tayo sa lahat ng tickets na may status na 'ASSIGNED'
    board.tickets.filter(t => t.status === 'ASSIGNED').forEach(ticket => {
        
        // 🎯 1. COMBAT TICKETS (Attack, Hold Line)
        // 🚨 BAGO: Isinama ang SEARCH_AND_DESTROY sa Combat Execution
        if (ticket.type === 'ATTACK' || ticket.type === 'HOLD_LINE' || ticket.type === 'SEARCH_AND_DESTROY') {
            const unit = getUnitById(ticket.assignedUnit,aiUnits);
            if (!unit) return; // Fail-safe kung sakaling namatay yung unit bigla

            // Gamit ang core pathfinding engine mo (a-star or katumbas)
            const pathToTarget = coreEngine.findPath(unit.c, unit.r, ticket.c, ticket.r);
            
            if (coreEngine.isInAttackRange(unit, ticket.c, ticket.r)) {
                // Kung abot na, wag nang gumalaw, umatake na!
                coreEngine.executeAttack(unit, ticket.c, ticket.r);
                ticket.status = 'COMPLETED'; // Tapos na ang misyon!
                console.log(`[EXECUTION] ⚔️ Unit ${unit.id} umatake sa Hex [${ticket.c}, ${ticket.r}]`);
            } else {
                // Kung malayo pa, gumalaw papunta sa target
                coreEngine.moveUnitAlongPath(unit, pathToTarget);
                console.log(`[EXECUTION] 🏃‍♂️ Unit ${unit.id} gumagalaw papunta sa Hex [${ticket.c}, ${ticket.r}]`);
            }

            // 🎨 UI/IMAGE GUIDE: Combat Animations
            // Kapag umaatake, gamitin natin yung 256x64 horizontal sprite sheet layout.
            // I-set ang frame rendering: sourceX = frameIndex * 64, sourceY = 0.
            // Kapag may attack impact effect.png, i-offset ang draw image ng (x + 32, y + 16) para sumakto sa gitna ng grid cell.
        }
        
        // 🚀 2. FORWARD BASE / EXPANSION (Planetfall Sector Style)
        else if (ticket.type === 'FORWARD_BASE') {
            // Tandaan, sa Phase 7.3 natin, ginawa nating array ito para sa Engineer + Carrier Truck
            const engineer = getUnitById(ticket.assignedTeam[0],aiUnits);
            const carrier = getUnitById(ticket.assignedTeam[1],aiUnits);

            if (engineer && carrier) {
                const engPath = coreEngine.findPath(engineer.c, engineer.r, ticket.c, ticket.r);
                const carPath = coreEngine.findPath(carrier.c, carrier.r, ticket.c, ticket.r);

                // Check kung pareho na silang nasa target hex o katabi nito
                if (coreEngine.isAdjacentOrOn(engineer, ticket.c, ticket.r) && 
                    coreEngine.isAdjacentOrOn(carrier, ticket.c, ticket.r)) {
                    
                    // Consume the Carrier Truck to build the Imperial Defense / Forward Base
                    coreEngine.buildStructure('IMPERIAL_DEFENSE_BASE', ticket.c, ticket.r);
                    coreEngine.removeUnit(carrier.id); // Carrier truck is consumed (Gihren's Ambition style deployment)
                    
                    ticket.status = 'COMPLETED';
                    console.log(`[EXECUTION] 🏗️ Expansion successful! Imperial Defense Base itinayo sa Hex [${ticket.c}, ${ticket.r}]`);
                } else {
                    // Move them together as a convoy
                    coreEngine.moveUnitAlongPath(engineer, engPath);
                    coreEngine.moveUnitAlongPath(carrier, carPath);
                    console.log(`[EXECUTION] 🚚 Convoy gumagalaw papunta sa Hex [${ticket.c}, ${ticket.r}]`);
                }
            }
        }

        // 🔍 3. EXPLORE / CAPTURE (Endless Legend Minor Faction Style)
        else if (ticket.type === 'EXPLORE' || ticket.type === 'CAPTURE') {
            const scout = getUnitById(ticket.assignedUnit,aiUnits);
            if (!scout) return;

            const path = coreEngine.findPath(scout.c, scout.r, ticket.c, ticket.r);
            
            if (coreEngine.isAdjacentOrOn(scout, ticket.c, ticket.r)) {
                // Kapag nandun na sa neutral village / minor faction
                const targetHex = board.getHex(ticket.c, ticket.r);
                
                if (targetHex.hasMinorFaction) {
                    coreEngine.initiatePacification(scout.id, targetHex.factionId);
                    console.log(`[EXECUTION] 🤝 Scout ${scout.id} nag-initiate ng pacification sa Minor Faction.`);
                } else {
                    coreEngine.revealFogOfWar(ticket.c, ticket.r, scout.visionRange);
                    console.log(`[EXECUTION] 📡 Scout ${scout.id} nag-reveal ng area.`);
                }
                ticket.status = 'COMPLETED';
            } else {
                coreEngine.moveUnitAlongPath(scout, path);
            }

            // 🎨 UI/IMAGE GUIDE: Minor Faction Interaction
            // Kapag nag-pacify, mag-pop up ng "handshake_icon.png" sa ibabaw ng scout.
            // Para makuha yung high-contrast, heavy-shadow art aesthetic, lagyan natin ng solid black outline ang icon sa canvas.
        }
    });
};

// =========================================================================
// 🔄 7. TURN CLEANUP & STATE RESET (End Phase)
// =========================================================================
// FUNCTION: Nililinis ang blackboard mula sa mga tapos nang tickets at nire-refresh ang units para sa next turn.
// GUIDE PAANO I-EDIT: Kung may idadagdag kang custom status (e.g., 'RETREATING'), isama mo lang sa filter condition sa baba.

const cleanupTurnAndReset = (aiId, board, coreEngine) => {
    console.log(`[CLEANUP] 🧹 Sinisimulan ang Turn Cleanup para sa Faction: ${aiId}`);

    try {
        // 🏷️ 1. TICKET MANAGEMENT (Linisin ang mga tapos na misyon)
        // Kukunin lang natin ang mga tickets na PENDING o ASSIGNED pa rin
        const remainingTickets = board.tickets.filter(ticket => 
            ticket.status !== 'COMPLETED' && ticket.status !== 'FAILED'
        );
        
        const removedCount = board.tickets.length - remainingTickets.length;
        board.tickets = remainingTickets; // I-update ang blackboard natin para malinis bukas
        console.log(`[CLEANUP] Tinanggal na tickets: ${removedCount}. Natitirang active tickets: ${board.tickets.length}`);

        // 🤖 2. UNIT STATE RESET (Unsuspend Phase)
        const aiUnits = coreEngine.getUnitsByFaction(aiId);
        
        aiUnits.forEach(unit => {
            // I-reset ang action point at movement para ready sa next turn
            unit.hasMoved = false;
            unit.hasAttacked = false;
            unit.isAvailable = true; 
            
            // 🎨 UI/IMAGE GUIDE: Reset to Idle Animation
            // Gamit ang 256x64 horizontal sprite sheet layout natin:
            // I-set ang frame rendering pabalik sa sourceX = 0, sourceY = 0 (Idle Frame).
            unit.currentFrame = 0; 

            // 🌑 UI POSITIONING:
            // Kung may "exhausted_icon.png" na nagpapakita sa ibabaw ng unit kapag tapos na ang turn niya,
            // i-hide (opacity = 0) na natin ito dito.
            // Para makuha yung high-contrast, heavy-shadow aesthetic, kapag na-reset ang unit, 
            // ibalik ang solid black outline at intense shadows sa rendering para lutang ulit siya sa grid.
        });

        console.log(`[CLEANUP] ✅ Na-reset na ang status ng ${aiUnits.length} units.`);
        
    } catch (error) {
        // Laging may console.log catch para hindi mabasag ang core code natin at madali hanapin!
        console.error(`[ERROR] May sumablay sa Phase 7.5 Turn Cleanup:`, error);
    }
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
// 🛠️ HELPER: GET ALL UNITS BY OWNER (Fog & Garrison Aware)
// PARA SAAN: Kinukuha lahat ng units ng AI para sa accurate army count, 
// kasama na ang mga nagpapahinga o naka-standby sa loob ng Hub.
// =========================================================================
function getAllUnitsByOwner(aiId) {
    let units = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // 1. Units na nakalabas sa mapa
            if (tile.units) {
                tile.units.forEach(u => { 
                    if (u.owner === aiId) units.push(u); 
                });
            }
            
            // 2. Units na nasa loob ng Hub / Garrison (Dito nagtatago ang mga tool units!)
            if (tile.structure && tile.structure.owner === aiId && tile.structure.container) {
                tile.structure.container.forEach(u => {
                    if (u.owner === aiId) units.push(u);
                });
            }
        }
    }
    return units;
}

// =========================================================================
// 🏭 6. PRODUCTION DEPARTMENT (Utility + FSM)
// 🚀 UPGRADED: Plan B (Army Quota) & Anti-Deadlock
// =========================================================================
const executeProductionFSM = (aiId, directive) => {
    let board = AI_BLACKBOARD[aiId];
    let planMemory = initAIPlanMemory(aiId);
    let plannedGoal = planMemory.productionGoal;
    const armyReport=analyzeArmyComposition(aiId);
    const armyNeeds=calculateArmyNeeds(aiId,armyReport);
    const allowedDeck=getAvailableProductionList(aiId);

    const deck=[

    ...(allowedDeck.units||[]),

    ...(allowedDeck.tools||[])

    ];

    chooseBestProductionCandidate(
        deck,
        armyNeeds,
        gameState.aiBank[aiId].profile
    );

    let currentHubs = board.hubs ? board.hubs.length : 1;
    let maxHubs = 1;
    let needsCapture = board.tickets ? board.tickets.some(t => t.type === 'CAPTURE' && t.status === 'OPEN') : false;
    
    let focusTag = 'combat';

    // =========================================================
    // 🔍 MAP SCANNER: Bilangin ang kasalukuyang tropa ng AI
    // =========================================================
    let totalCombatUnits = 0;
    let totalArks = 0;

    if (typeof mapData !== 'undefined') {
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r][c];
                if (tile && tile.units) {
                    tile.units.forEach(u => {
                        if (u.owner === aiId && !u.isDead) {
                            if (u.isArk || (u.unitTag && u.unitTag.includes('ark'))) {
                                totalArks++;
                            } else {
                                totalCombatUnits++; // Bilang ng infantry, scout, sniper, etc.
                            }
                        }
                    });
                }
            }
        }
    }

    // 🚨 BAGO: Ang AI ay dapat may at least 3 units per Hub para sa early game!
    let safeArmyQuota = Math.max(3, currentHubs * 2); 
    let isArmyTooSmall = totalCombatUnits < safeArmyQuota;

    // =========================================================
    // 🚨 DEADLOCK PREVENTER: FEED THE ARK
    // =========================================================
    let arksNeedingCargo = false;
    if (board.hubs) {
        board.hubs.forEach(hub => {
            if (hub.struct && hub.struct.container) {
                let arksInside = hub.struct.container.filter(u => u.isArk || u.cargoSlot > 0);
                arksInside.forEach(ark => {
                    let currentCargo = ark.cargo ? ark.cargo.length : 0;
                    let capacity = ark.cargoSlot || ark.maxCapacity || 4;
                    if (currentCargo < capacity) arksNeedingCargo = true;
                });
            }
        });
    }

    // =========================================================
    // 🚀 PROPER IF-ELSE PRIORITY CHAIN
    // =========================================================
    
    // PRIORITY #0 : FEED THE ARK (Punuin ang laman bago maka-alis)
    if (arksNeedingCargo) {
        console.log(`[PRODUCTION DEPT] 🏭 ${aiId} has an empty Ark waiting! Halting other plans.`);
        focusTag = 'combat'; 
        if (plannedGoal) planMemory.reserveBits = 0; // Release budget para pam-puno ng Ark
    }
    // 🛡️ PRIORITY #0.5 : PLAN B (BASIC SURVIVAL QUOTA)
    else if (plannedGoal && isArmyTooSmall) {
        console.log(`[PRODUCTION DEPT] 🛡️ PLAN B ACTIVE! ${aiId} only has ${totalCombatUnits}/${safeArmyQuota} units. Pausing ${plannedGoal.tag} savings to build basic defenses!`);
        
        focusTag = 'combat'; // Gagawa muna siya ng Infantry o Scout
        planMemory.reserveBits = 0; // I-release ang naipong pera muna para makabili agad!
    }
    // 🎯 PRIORITY #1 : STRATEGIC GOAL (Resume Saving / Tech Check)
    else if (plannedGoal) {
        // Optional: Kung may checkTechUnlocked function ka, i-check kung pwede na gawin ang Ark
        let isGoalUnlocked = typeof checkTechUnlocked === 'function' ? checkTechUnlocked(aiId, plannedGoal.tag) : true;
        
        if (isGoalUnlocked) {
            console.log(`[PRODUCTION PLAN] 🟢 Secure! Resuming savings for -> ${plannedGoal.tag}`);
            focusTag = plannedGoal.tag;
            
            // I-lock ulit ang budget para mag-ipon dahil safe na ang base (naabot na ang quota)
            planMemory.reserveBits = plannedGoal.cost || 700; 
        } else {
            console.log(`[PRODUCTION DEPT] 🔴 Tech for ${plannedGoal.tag} is LOCKED. Fallback to basic units!`);
            planMemory.reserveBits = 0; 
            focusTag = 'combat'; 
        }
    }
    // 🚩 PRIORITY #2 : CAPTURE OBJECTIVES
    else if (needsCapture) {
        focusTag = 'capture';
    }
    // 🏗️ PRIORITY #3 : EXPANSION
    else if (directive === 'EXPAND' && currentHubs < maxHubs) {
        focusTag = 'builder';
    }
    // 🎯 PRIORITY #4 : NORMAL STRATEGIC DIRECTIVES
    else {
        switch (directive) {
            case 'DEFEND': focusTag = 'line'; break;
            case 'ATTACK': focusTag = 'attack'; break;
            case 'EXPLORE': focusTag = 'scout'; break;
            default: focusTag = 'combat'; break;
        }
    }

    // =========================================================
    // 💾 SAVE CURRENT AI FOCUS
    // =========================================================
    if (gameState.aiBank && gameState.aiBank[aiId]) {
        gameState.aiBank[aiId].currentFocus = focusTag;
    }

    console.log(`[AI-FOCUS] 🎯 ${aiId} Directive=${directive} | Focus=${focusTag}`);
    console.log("[FSM REPORT]",armyReport);
    console.log("[FSM NEED]",armyNeeds);
};

// =========================================================================
// 🔬 7. RESEARCH DEPARTMENT (Placeholder)
// =========================================================================
const executeResearchFSM = (aiId, directive) => {
    // Placeholder
};

// =====================================================
// PHASE 6.3
// Appoint Department (SAVE SAFE VERSION)
// =====================================================
const executeAppointDepartment=(aiId)=>{

    const aiUnits=getAllUnitsByOwner(aiId);

    if(!aiUnits?.length){
        console.warn("[APPOINT DEPT] No units:",aiId);
        return;
    }

    // =====================================================
    // RESET TEMP ESCORT DATA
    // =====================================================

    aiUnits.forEach(unit=>{

        unit.escortTargetId=null;

    });

    // =====================================================
    // BUILDER OVERRIDE
    // =====================================================

    aiUnits.forEach(unit=>{

        if(
            unit.toolConnect &&
            unit.toolConnect.structurePayload
        ){

            unit.forceRole="BLD";
            unit.role="BLD";
            unit.assignedObjective=null;

            console.log(
                "[APPOINT DEPT] 🏗️ Builder:",
                unit.name
            );

        }

    });

    // =====================================================
    // FIND ALL ARKS
    // =====================================================

    const arks=aiUnits.filter(u=>

        u.isArk &&
        !u.isDead &&
        u.currentHP>0

    );

    // =====================================================
    // REMOVE INVALID ESCORTS
    // =====================================================

    aiUnits.forEach(unit=>{

        if(unit.forceRole!=="ESCORT")
            return;

        if(!unit.escortTargetId){

            unit.forceRole=null;
            return;

        }

        const targetArk=arks.find(a=>a.id===unit.escortTargetId);

        if(

            !targetArk ||

            targetArk.isDead ||

            targetArk.currentHP<=0

        ){

            console.log(
                "[ESCORT RESET]",
                unit.name
            );

            unit.forceRole=null;
            unit.escortTargetId=null;

        }

    });

    // =====================================================
    // AVAILABLE COMBAT UNITS
    // =====================================================

    let idleUnits=aiUnits.filter(unit=>

        unit.unitFunction==="combat"

        &&

        !unit.forceRole

        &&

        !unit.assignedObjective

    );

    // =====================================================
    // ASSIGN ESCORTS
    // =====================================================

    arks.forEach(ark=>{

        const pos=findUnitPosition(ark);

        if(!pos) return;

        const tile=mapData[pos.r]?.[pos.c];

        const inCombat=

            tile?.influence?.danger>0;

        const escortLimit=

            inCombat ? 4 : 2;

        const escorts=idleUnits

            .filter(unit=>{

                const uPos=findUnitPosition(unit);

                if(!uPos)
                    return false;

                return(

                    getDistance(

                        pos.c,
                        pos.r,
                        uPos.c,
                        uPos.r

                    )<=8

                );

            })

            .sort((a,b)=>{

                return getAnchorPriority(b)-getAnchorPriority(a);

            })

            .slice(0,escortLimit);

        escorts.forEach(unit=>{

            unit.forceRole="ESCORT";

            // =====================================================
            // SAVE SAFE
            // =====================================================

            setEscortTarget(unit,ark);

            console.log(

                "[ESCORT]",

                unit.name,

                "->",

                ark.name

            );

        });

        idleUnits=

            idleUnits.filter(

                u=>!escorts.includes(u)

            );

    });

    // =====================================================
    // COMMAND STATE INIT
    // =====================================================

    aiUnits.forEach(unit=>{

        if(!unit.commandState){

            initCommandState(unit);

        }

    });

    console.log(

        "[APPOINT DEPT] COMPLETE",

        {

            builders:aiUnits.filter(u=>u.forceRole==="BLD").length,

            escorts:aiUnits.filter(u=>u.forceRole==="ESCORT").length,

            arks:arks.length

        }

    );

};

// =========================================================================
// 🧠 COMMAND STATE INITIALIZER (PHASE 6.6)
// =========================================================================
function initCommandState(unit) {
    // Tanging mga leaders lang ang may command state
    unit.commandState = {
        ready: false,
        waiting: false,
        attack: false,
        regroup: false,
        defend: false,
        retreat: false,
        capture: false,
        escort: false,
        build: false,
        recon: false,
        objective: null,
        target: null,
        phase: 0 // 0 = Think, 1 = Move, 2 = Attack, 3 = End
    };
}

// =========================================================================
// 🌳 BUG FAMILY: FIND FOREST DROP ZONE (UPDATED WITH ANTI-CHEAT)
// =========================================================================
const findBugArkDropZone = (arkUnit, aiId) => {
    let bestDropZone = null;
    let bestScore = -99999;
    
    let enemyBase = getPrimaryTarget(aiId); 
    if (!enemyBase) return null;

    let targetEnemyC = enemyBase.c;
    let targetEnemyR = enemyBase.r;
    let searchRadius = 15; 

    for (let r = Math.max(0, targetEnemyR - searchRadius); r <= Math.min(GRID_CFG.TOTAL_ROWS - 1, targetEnemyR + searchRadius); r++) {
        for (let c = Math.max(0, targetEnemyC - searchRadius); c <= Math.min(GRID_CFG.TOTAL_COLS - 1, targetEnemyC + searchRadius); c++) {
            
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // 🚨 [ANTI-CHEAT CHECK]: Siguraduhing na-explore o nakikita ng AI ang tile!
            // I-edit: Kung ang laro natin ay strictly "Currently Visible" lang, gamitin ang isVisible.
            // Kung pwede na yung na-explore na nila dati, gamitin ang isExplored.
            const hasVision = tile.isVisible?.[aiId] || tile.isExplored?.[aiId];
            
            if (!hasVision) {
                // console.log(`[AI-SCAN] Tile [${c}, ${r}] hidden by Fog of War. AI cannot drop here.`);
                continue; // I-skip ang tile na ito kung bulag ang AI dito.
            }

            // 🚨 CHECK KUNG GUBAT
            if (tile.type !== T_TYPE.FOREST) continue;
            
            // 🚨 CHECK KUNG MAY STRUCTURE
            if (tile.structure) continue;

            let distanceToEnemy = getDistance(c, r, targetEnemyC, targetEnemyR);
            let distanceToArk = getDistance(arkUnit.c || 0, arkUnit.r || 0, c, r);

            if (distanceToEnemy < 3) continue; 

            // SCORE COMPUTATION
            let score = (50 - (distanceToEnemy * 5)) - (distanceToArk * 2);

            if (score > bestScore) {
                bestScore = score;
                bestDropZone = { c: c, r: r };
            }
        }
    }
    return bestDropZone; 
};

// =========================================================================
// 🎯 SMART ARK DESTINATION PLANNER
// =========================================================================
function getArkStrategicDropZone(arkUnit, aiId) {
    let board = AI_BLACKBOARD[aiId];
    if (!board) return null;

    let targetZone = null;

    // 1. RECON ARK: Hanapin ang pinakamalayong Neutral Relay (Para sa deep map control)
    if (arkUnit.arkRole === 'RECON' || arkUnit.arkRole === 'SCOUT') {
        if (board.neutralRelays && board.neutralRelays.length > 0) {
            // Kunin ang Neutral Relay (Pwedeng yung pinakamalayo sa base natin para ma-explore)
            let target = board.neutralRelays[Math.floor(Math.random() * board.neutralRelays.length)];
            targetZone = { c: target.c, r: target.r, reason: 'RECON_DROP' };
        }
    }
    // 2. ASSAULT ARK: Deep push sa kalaban (Direkta sa base o kalaban)
    else if (arkUnit.arkRole === 'ASSAULT') {
        if (board.enemiesSpotted && board.enemiesSpotted.length > 0) {
            // Targetin ang pinakamalaking kumpol ng kalaban
            let target = board.enemiesSpotted[0];
            targetZone = { c: target.c, r: target.r, reason: 'ASSAULT_DROP' };
        } else if (board.enemyRelays && board.enemyRelays.length > 0) {
            let target = board.enemyRelays[0];
            targetZone = { c: target.c, r: target.r, reason: 'ASSAULT_DROP' };
        }
    }
    // 3. SUPPLY / TRANSPORT ARK: Frontline reinforcement
    else if (arkUnit.arkRole === 'SUPPLY' || arkUnit.arkRole === 'TRANSPORT') {
        if (board.chokepoints && board.chokepoints.length > 0) {
            let target = board.chokepoints[0];
            targetZone = { c: target.c, r: target.r, reason: 'REINFORCE_DROP' };
        } else if (board.frontlines && board.frontlines.length > 0) {
            let target = board.frontlines[0];
            targetZone = { c: target.c, r: target.r, reason: 'REINFORCE_DROP' };
        }
    }

    // FALLBACK: Kung walang mahanap, pumunta sa kahit anong frontline
    if (!targetZone && board.frontlines && board.frontlines.length > 0) {
        targetZone = { c: board.frontlines[0].c, r: board.frontlines[0].r, reason: 'FALLBACK_DROP' };
    }

    return targetZone;
}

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

const executeArkMovement = (arkUnit, aiProfile, gridMap, aiId) => {
    // Check kung anong family ang gumagamit
    let playerObj = gameState.playerSetup.find(p => p.id === aiId);
    let isBugFamily = playerObj && playerObj.family && playerObj.family.id === 'BUG';
    
    let isFull = arkUnit.cargo && arkUnit.cargo.length >= (arkUnit.cargoSlot || arkUnit.maxCapacity || 4);
    let hasCargo = arkUnit.cargo && arkUnit.cargo.length > 0;

    // =========================================================
    // 🐛 BUG FAMILY OVERLORD LOGIC (AIRLIFT TO FOREST)
    // =========================================================
    if (isBugFamily && arkUnit.unitTag && arkUnit.unitTag.includes('drone_transport')) {
        if (hasCargo) {
            let dropZone = findBugArkDropZone(arkUnit, aiId);
            if (dropZone) {
                console.log(`[BUG SWARM] 🛸 ${arkUnit.name} is moving to Forest Drop Zone at [${dropZone.c}, ${dropZone.r}]!`);
                arkUnit.assignedObjective = { type: 'MOVE', c: dropZone.c, r: dropZone.r };
                
                if (getDistance(arkUnit.c, arkUnit.r, dropZone.c, dropZone.r) <= 1) {
                    arkUnit.readyToDrop = true; 
                }
                return;
            }
        } else {
            console.log(`[BUG SWARM] 🛸 ${arkUnit.name} is waiting for Swarm Infantry to board.`);
            return; 
        }
    }

    // =========================================================
    // ⚙️ NORMAL / SMART ARK MOVEMENT (Recon, Assault, Supply)
    // =========================================================
    if (!isBugFamily && hasCargo) {
        let targetZone = getArkStrategicDropZone(arkUnit, aiId);
        
        if (targetZone) {
            arkUnit.assignedObjective = { type: 'MOVE', c: targetZone.c, r: targetZone.r };
            console.log(`[ARK NAV] 🚢 ${arkUnit.name} (${arkUnit.arkRole}) navigating to ${targetZone.reason} at [${targetZone.c}, ${targetZone.r}]`);

            let dist = getDistance(arkUnit.c, arkUnit.r, targetZone.c, targetZone.r);
            
            // 🚨 KUNG MALAPIT NA SA TARGET (Within 2 hexes), SIGNAL READY TO DROP!
            if (dist <= 2) {
                arkUnit.readyToDrop = true;
            } else {
                arkUnit.readyToDrop = false; // Naka-lock ang pinto habang bumabyahe!
            }
            return;
        }
    }

    // GREEDY SECTOR FALLBACK
    if (aiProfile.type === "Greedy Sector") {
        const hasExpansionTeam = arkUnit.cargo && 
                                 arkUnit.cargo.some(unit => unit.unitTag && unit.unitTag.includes("ENGINEER")) && 
                                 arkUnit.cargo.some(unit => unit.unitTag && unit.unitTag.includes("CARRIER_TRUCK"));
        if (!hasExpansionTeam) {
            return; 
        }
    }
};

// =========================================================================
// 🚀 ARK LOGISTICS: UNLOAD & DEPLOYMENT SYSTEM (CORE ADAPTED)
// =========================================================================
// Guide para sa Images/Sprites: 
// Kung may custom na "drop_pod.png" o special animation ang minor factions/BUGs,
// dun mo i-eedit sa bandang ibaba [Block 7] kung saan naka-call ang startUnitAnimation().
// =========================================================================

const executeArkUnload=async(arkUnit,arkC,arkR,aiId)=>{

    if(!arkUnit.cargo||arkUnit.cargo.length===0) return;

    const currentTile=mapData[arkR]?.[arkC];

    if(!currentTile){
        console.log(`[ERROR] executeArkUnload: Invalid tile [${arkC},${arkR}]`);
        return;
    }

    // =====================================================
    // 👀 ENEMY SCAN
    // =====================================================

    let maxSight=arkUnit.VisionRange||3;

    const arkWpn=
    arkUnit.weaponConnect
    ?(arkUnit.weaponConnect.weapon||arkUnit.weaponConnect.weaponPayload)
    :arkUnit.weapon;

    if(arkWpn?.attackRange>maxSight){
        maxSight=arkWpn.attackRange;
    }

    const enemiesInSight=
    scanForEnemies(arkC,arkR,maxSight,aiId);

    const emergencyDrop=enemiesInSight.length>0;

    const tacticalDrop=
    arkUnit.readyToDrop===true;

    if(!emergencyDrop&&!tacticalDrop){
        return;
    }

    const playerObj=
    gameState.playerSetup.find(p=>p.id===aiId);

    const isBugFamily=
    playerObj?.family?.id==="BUG";

    if(emergencyDrop){

        console.log(`\n--- 🚨 [EMERGENCY DROP] ${arkUnit.name} detected enemies! ---`);

        arkUnit.readyToDrop=false;

    }else{

        if(isBugFamily){

            console.log(`\n--- 🐛 [SWARM DROP] ${arkUnit.name} released Bug forces! ---`);

        }else{

            console.log(`\n--- 🪂 [TACTICAL DROP] ${arkUnit.name} reached target sector! ---`);

        }

        arkUnit.readyToDrop=false;

    }

    // =====================================================
    // 🚢 DEPLOYMENT LOOP
    // =====================================================

    for(let i=arkUnit.cargo.length-1;i>=0;i--){

        const troop=arkUnit.cargo[i];

        const activeWpn=
        troop.weaponConnect
        ?(troop.weaponConnect.weapon||troop.weaponConnect.weaponPayload)
        :(troop.weapon||troop.defaultWeapon);

        const isFullAmmo=
        activeWpn
        ?((activeWpn.currentAmmo??0)>=(activeWpn.maxAmmo??0))
        :true;

        const hpReady=
        troop.currentHP>=troop.maxHP;

        const batReady=
        troop.currentBAT>=troop.maxBAT;

        // =====================================================
        // 🚨 NEW : FRESH BOARDING PROTECTION
        // =====================================================

        const turnsInside=
        gameState.turnIndex-(troop.turnLoaded??-999);

        const cargoProtected=
        turnsInside<=0;

        const turnReady=!cargoProtected;

        const canEmergencyDrop=
        emergencyDrop&&!cargoProtected;

        const canTacticalDrop=
        tacticalDrop&&!cargoProtected;

        const isReady=
        turnReady&&
        (
            hpReady||
            canEmergencyDrop||
            canTacticalDrop
        )&&
        (
            batReady||
            canEmergencyDrop||
            canTacticalDrop
        )&&
        (
            isFullAmmo||
            canEmergencyDrop||
            canTacticalDrop
        );

        if(!isReady||troop.currentAP<=0){

            if(cargoProtected){

                console.log(`   ➔ 🛡️ [FRESH CARGO] ${troop.name} boarded this turn. Deployment locked.`);

            }else{

                console.log(`   ➔ 🚢 [WAITING] ${troop.name} still recovering inside Ark.`);

            }

            continue;

        }

        const targetDeploy=
        getValidAIDeployTile(
            arkC,
            arkR,
            troop.size||"S",
            aiId
        );

        if(!targetDeploy){

            console.log(`   ➔ ⚠️ [OBSTRUCTED] No deploy tile for ${troop.name}.`);

            break;

        }

        const deployedTroop=
        arkUnit.cargo.splice(i,1)[0];

        deployedTroop.owner=aiId;

        deployedTroop.currentAP--;

        deployedTroop.currentBAT--;

        deployedTroop.turnLoaded=undefined;

        if(!isBugFamily){

            deployedTroop.forceRole="LNK";
            setEscortTarget(deployedTroop,arkUnit);

        }else{

            deployedTroop.forceRole="ATK";

        }

        if(!currentTile.units){
            currentTile.units=[];
        }

        currentTile.units.push(deployedTroop);

        deployedTroop.isDeployed=true;

        console.log(`   ➔ 🪂 [DEPLOYED] ${deployedTroop.name} -> [${targetDeploy.c},${targetDeploy.r}]`);

        const path=[
            {c:arkC,r:arkR},
            {c:targetDeploy.c,r:targetDeploy.r}
        ];

        startUnitAnimation(
            path,
            [deployedTroop],
            arkC,
            arkR
        );

        try{

            const deploySfx=
            new Audio("assets/sound/install-up.ogg");

            deploySfx.volume=0.7;

            deploySfx.play();

        }catch(e){

            console.log("[WARN]",e.message);

        }

        await sleep(600);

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

// =========================================================================
// 🎖️ PHASE 8.0 - ARMY COMMANDER
// =========================================================================
function updateArmyCommander(aiId){

    const board=window.AI_BLACKBOARD?.[aiId];
    if(!board)return;

    const commanders=getAllUnitsByOwner(aiId).filter(u=>
        !hasAnchor(u) &&
        (u.linkChildrenIds?.length>0||u.isArk)
    );

    if(commanders.length===0)return;

    if(!board.armyState){

        board.armyState={

            stance:"BALANCED",
            priority:"NONE",
            target:null,
            dangerLevel:0

        };

    }

    const army=board.armyState;

    const enemyCount=board.enemiesSpotted?.length||0;
    const relayCount=board.enemyRelays?.length||0;
    const neutralRelay=board.neutralRelays?.length||0;
    const emergency=board.emergencyTickets?.length||0;

    // =====================================================
    // GLOBAL STRATEGY
    // =====================================================

    if(emergency>0){

        army.stance="DEFEND";
        army.priority="BASE";
        army.target=board.emergencyTickets[0];

    }
    else if(relayCount>0){

        army.stance="ATTACK";
        army.priority="RELAY";
        army.target=board.enemyRelays[0];

    }
    else if(neutralRelay>0){

        army.stance="EXPAND";
        army.priority="CAPTURE";
        army.target=board.neutralRelays[0];

    }
    else if(enemyCount>0){

        army.stance="ATTACK";
        army.priority="DESTROY";
        army.target=board.enemiesSpotted[0];

    }
    else{

        army.stance="EXPLORE";
        army.priority="SCOUT";
        army.target=null;

    }

    army.dangerLevel=enemyCount;

    // =====================================================
    // BROADCAST TO COMMANDERS
    // =====================================================

    commanders.forEach(commander=>{

        commander.armyState={

            stance:army.stance,
            priority:army.priority,
            target:army.target,
            dangerLevel:army.dangerLevel

        };

    });

    console.log(
        `[ARMY] ${aiId} | ${army.stance} | ${army.priority} | CMD:${commanders.length}`
    );

}

// =====================================================
// PHASE 8.4
// Tactical Focus Fire
// =====================================================
function updateArmyFocus(aiId){

    const board=
        window.AI_BLACKBOARD?.[aiId];

    if(!board)return;

    if(!board.tactical){

        board.tactical={};

    }

    const tactical=
        board.tactical;

    const enemies=
        board.enemiesSpotted||[];

    tactical.focusTarget=null;

    if(enemies.length===0)return;

    let bestEnemy=null;
    let bestScore=-99999;

    for(const enemy of enemies){

        let score=0;

        if(enemy.isArk)score+=500;

        if(enemy.linkChildrenIds?.length>0)score+=250;

        if(enemy.currentHP)
            score+=(enemy.maxHP-enemy.currentHP);

        if(enemy.canCapture)
            score+=100;

        if(enemy.weapon)
            score+=50;

        if(score>bestScore){

            bestScore=score;
            bestEnemy=enemy;

        }

    }

    tactical.focusTarget=bestEnemy;

    if(bestEnemy){

        console.log(

            `[FOCUS FIRE] ${aiId} -> ${bestEnemy.name}`

        );

    }

}

// =====================================================
// PHASE 8.1
// Army Reinforcement Dispatcher
// =====================================================
function updateArmyReinforcement(aiId){

    const board=window.AI_BLACKBOARD?.[aiId];
    if(!board)return;

    const allUnits=getAllUnitsByOwner(aiId);

    const commanders=allUnits.filter(u=>
        !hasAnchor(u) &&
        (u.linkChildrenIds?.length>0||u.isArk)
    );

    if(commanders.length===0)return;

    const idleUnits=allUnits.filter(u=>

        !u.isArk &&
        !hasAnchor(u) &&
        (!u.linkChildrenIds||u.linkChildrenIds.length===0) &&
        !u.assignedObjective &&
        u.currentHP>0 &&
        u.currentMovePoints>0

    );

    commanders.forEach(commander=>{

        const desiredEscort=
            commander.desiredEscortCount||
            commander.maxFollowers||
            2;

        const followers=getLinkChildren(commander,allUnits);

        let missing=
            desiredEscort-followers.length;

        if(missing<=0)return;

        while(missing>0){

            let best=null;
            let bestDist=9999;

            idleUnits.forEach(unit=>{

                if(hasAnchor(unit))return;

                const pos=findUnitPosition(unit);
                const cPos=findUnitPosition(commander);

                if(!pos||!cPos)return;

                const dist=getDistance(
                    pos.c,
                    pos.r,
                    cPos.c,
                    cPos.r
                );

                if(dist<bestDist){

                    best=unit;
                    bestDist=dist;

                }

            });

            if(!best)break;

            best.assignedObjective={

                type:"REINFORCE",

                commanderId:commander.id,

                targetId:commander.id

            };

            setAnchor(best,commander);

            best.anchorDepth=
                (commander.anchorDepth||0)+1;

            const idx=idleUnits.indexOf(best);

            if(idx>=0)
                idleUnits.splice(idx,1);

            console.log(
                `[REINFORCE] ${best.name} → ${commander.name}`
            );

            missing--;

        }

    });

}

// =====================================================
// PHASE 8.2
// Dynamic Battlefield Reserve
// =====================================================
function updateBattlefieldReserve(aiId){

    const board=window.AI_BLACKBOARD?.[aiId];
    if(!board)return;

    const units=getAllUnitsByOwner(aiId)
        .filter(u=>
            u.currentHP>0 &&
            !u.isArk
        );

    if(units.length===0)return;

    if(!board.reserveState){

        board.reserveState={

            reserveUnits:[],
            frontlineUnits:[],
            defenderUnits:[],
            scoutUnits:[]

        };

    }

    const reserve=board.reserveState;

    reserve.reserveUnits.length=0;
    reserve.frontlineUnits.length=0;
    reserve.defenderUnits.length=0;
    reserve.scoutUnits.length=0;

    const enemyPressure=
        board.enemiesSpotted?.length||0;

    const reserveLimit=Math.max(
        2,
        Math.floor(units.length*0.20)
    );

    units.forEach(unit=>{

        if(hasAnchor(unit)){

            reserve.frontlineUnits.push(unit);
            return;

        }

        if(
            unit.forceRole==="RCN"||
            unit.aiCombatRole?.currentRole==="RCN"
        ){

            reserve.scoutUnits.push(unit);
            return;

        }

        if(
            enemyPressure>8 &&
            reserve.defenderUnits.length<2
        ){

            reserve.defenderUnits.push(unit);
            return;

        }

        if(
            reserve.reserveUnits.length<
            reserveLimit
        ){

            reserve.reserveUnits.push(unit);

            unit.reserveState=true;

            return;

        }

        reserve.frontlineUnits.push(unit);

        unit.reserveState=false;

    });

    console.log(

        `[RESERVE] ${aiId} | `+
        `Reserve:${reserve.reserveUnits.length} `+
        `Front:${reserve.frontlineUnits.length} `+
        `Def:${reserve.defenderUnits.length} `+
        `Scout:${reserve.scoutUnits.length}`

    );

}

// =====================================================
// PHASE 8.3
// Tactical Intelligence Layer
// =====================================================
function updateTacticalIntelligence(aiId){

    const board=window.AI_BLACKBOARD?.[aiId];
    if(!board)return;

    if(!board.tactical){

        board.tactical={

            frontlinePressure:0,
            flankThreat:0,
            baseThreat:0,
            attackOpportunity:0,
            reserveNeeded:false,
            assaultMode:false

        };

    }

    const intel=board.tactical;

    intel.frontlinePressure=0;
    intel.flankThreat=0;
    intel.baseThreat=0;
    intel.attackOpportunity=0;
    intel.reserveNeeded=false;
    intel.assaultMode=false;

    const enemies=
        board.enemiesSpotted||[];

    const relays=
        board.enemyRelays||[];

    const emergency=
        board.emergencyTickets||[];

    intel.frontlinePressure=enemies.length;
    intel.attackOpportunity=relays.length;
    intel.baseThreat=emergency.length;

    enemies.forEach(enemy=>{

        if(enemy.flank){

            intel.flankThreat++;

        }

    });

    if(

        intel.frontlinePressure>=8 ||

        intel.flankThreat>=2 ||

        intel.baseThreat>0

    ){

        intel.reserveNeeded=true;

    }

    if(

        intel.attackOpportunity>=2 &&

        intel.frontlinePressure<=4

    ){

        intel.assaultMode=true;

    }

    console.log(

        `[TACTICAL] ${aiId}`+
        ` FP:${intel.frontlinePressure}`+
        ` FLANK:${intel.flankThreat}`+
        ` BASE:${intel.baseThreat}`+
        ` RESERVE:${intel.reserveNeeded}`+
        ` ASSAULT:${intel.assaultMode}`

    );

}

// =====================================================
// PHASE 8.5
// Strategic Target Priority
// =====================================================
function updateTargetPriority(aiId){

    const board=window.AI_BLACKBOARD?.[aiId];
    if(!board)return;

    const enemies=board.enemiesSpotted||[];

    board.priorityTarget=null;

    if(enemies.length===0)return;

    let best=null;
    let bestScore=-99999;

    enemies.forEach(enemy=>{

        let score=0;

        if(enemy.linkChildrenIds?.length>0)
            score+=500;

        if(enemy.isArk)
            score+=450;

        if(enemy.toolConnect)
            score+=300;

        if(enemy.canCapture)
            score+=150;

        if(enemy.currentHP<=enemy.maxHP*0.35)
            score+=120;

        if(enemy.weapon?.attackRange>=4)
            score+=100;

        if(enemy.currentAP>0)
            score+=40;

        score-=enemy.currentHP;

        if(score>bestScore){

            bestScore=score;
            best=enemy;

        }

    });

    board.priorityTarget=best;

    if(best){

        console.log(
            `[TARGET] ${aiId} -> ${best.name} (${bestScore})`
        );

    }

}

// =====================================================
// PHASE 8.6
// Commander Coordination
// =====================================================
function updateCommanderCoordination(aiId){

    const board=
        window.AI_BLACKBOARD?.[aiId];

    if(!board) return;

    const commanders=[];

    for(let r=0;r<mapData.length;r++){

        for(let c=0;c<mapData[r].length;c++){

            const tile=mapData[r][c];

            if(!tile?.units) continue;

            tile.units.forEach(unit=>{

                if(

                    unit.owner===aiId &&

                    (
                        !hasAnchor(unit)
                    )

                ){

                    commanders.push(unit);

                }

            });

        }

    }

    if(commanders.length<=1) return;

    commanders.sort(

        (a,b)=>

        (b.currentHP||0)-

        (a.currentHP||0)

    );

    commanders.forEach(

        (cmd,index)=>{

            if(

                !cmd.armyState

            ){

                cmd.armyState={};

            }

            switch(index){

                case 0:

                    cmd.armyState.stance="ATTACK";

                break;

                case 1:

                    cmd.armyState.stance="EXPAND";

                break;

                case 2:

                    cmd.armyState.stance="DEFEND";

                break;

                default:

                    cmd.armyState.stance="EXPLORE";

                break;

            }

        }

    );

    board.commanderCount=
        commanders.length;

}

// =====================================================
// PHASE 8.7
// Shared Army Intelligence
// =====================================================
function updateSharedArmyIntel(aiId){

    const board=
        window.AI_BLACKBOARD?.[aiId];

    if(!board) return;

    const memory=
        window.AI_WORLD_MEMORY?.[aiId];

    if(!memory) return;

    if(!board.sharedIntel){

        board.sharedIntel={

            enemies:{},
            structures:{},
            lastUpdate:0

        };

    }

    const intel=
        board.sharedIntel;

    intel.lastUpdate=
        gameState.gameTurn||0;

    Object.assign(

        intel.enemies,

        memory.lastSeenEnemy||{}

    );

    Object.assign(

        intel.structures,

        memory.structures||{}

    );

}

// =====================================================
// PHASE 8.8
// Attack Reservation
// =====================================================
function updateAttackReservation(aiId){

    const board=
        window.AI_BLACKBOARD?.[aiId];

    if(!board) return;

    if(!board.attackReservation){

        board.attackReservation={};

    }

    const reserve=
        board.attackReservation;

    for(

        const key in reserve

    ){

        if(

            reserve[key].turn<
            gameState.gameTurn

        ){

            delete reserve[key];

        }

    }

}
