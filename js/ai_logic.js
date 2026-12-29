// =========================================================================
// 🧠 AI TACTICAL CORE (ai_logic.js)
// PHASE 1.7: Search & Destroy Protocol (Global Radar + Cover Tactics)
// =========================================================================

const AI_MEMORY={};

function getAIMemory(aiId){

    if(!AI_MEMORY[aiId]){

        AI_MEMORY[aiId]={

            enemyUnits:{},

            enemyActivity:{},

            counterProfile:{},

            fleetMemory:{},

            commander:{}}

    }

    return AI_MEMORY[aiId];

}

// =========================================================
// 🗺️ AI EMPIRE WORLD MEMORY
// =========================================================

window.AI_WORLD_MEMORY = window.AI_WORLD_MEMORY || {};

function getAIWorldMemory(aiId){

    if(!AI_WORLD_MEMORY[aiId]){

        AI_WORLD_MEMORY[aiId]={

            discovered:{},

            terrain:{},

            structures:{},

            danger:{},

            lastSeenEnemy:{},

            lastSeenTurn:{},

            unexplored:{}

        };

    }

    return AI_WORLD_MEMORY[aiId];

}


// ============================================================================
// 🧠 AI PROFILE LIBRARY v2.0 (THE MASTER TACTICIAN UPDATE)
// PURPOSE: Permanent personality, doctrine, at weights ng bawat AI.
// STRUCTURE: AI_PROFILE_LIB.[FAMILY].[PERSONA]
// ============================================================================

const AI_PROFILE_LIB = {

    // ########################################################################
    // 🟢 SCRIPT FAMILY (THE AURA & RELAY MASTERS)
    // ########################################################################
    SCRIPT: {
        
        // --------------------------------------------------------------------
        AGGRESSIVE: {
            id: "SCRIPT_AGGRESSIVE",
            name: "Script Executioner",
            description: "Aggressive aura commander that builds disciplined combat formations around relay networks.",

            strategicGoals: { expansion: 0.85, economy: 0.45, research: 0.80, assault: 1.00, defense: 0.55, exploration: 0.60 },
            
            unitWeights: { link_ark: 5, link_shield: 10, link_infantry: 10, ark: 5, shield: 10, heavy: 9, line: 9, emit_detector: 10, aura_emitter: 10, support: 8, infantry: 8, artillery: 6, sniper: 5, weapon: 5, jammer: 4, scout: 3, builder: 2 },
            
            formation: { core: ["shield", "line"], support: ["emit_detector", "support", "aura_emitter"], rear: ["artillery", "sniper"], spacing: 2 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "heavy", "blocker", "tank", "warship"],
                middle: ["line", "support", "emit_detector", "aura_emitter", "assault"],
                rear: ["artillery", "sniper", "weapon", "jammer", "supply"],
                keepTogether: [["shield", "emit_detector"], ["shield", "aura_emitter"], ["shield", "support"], ["line", "artillery"]],
                avoidMix: [["builder", "artillery"], ["builder", "sniper"], ["builder", "jammer"]],
                duplicatePenalty: 0.20, formationBonus: 1.30, protectSupport: true, allowTripleCombat: true, allowTripleSniper: false, preferAuraCoverage: true
            },
            
            formationDoctrine: { spreadRadius: 2, frontlineDensity: 0.90, reserveDistance: 2, escortBuilders: true, escortArtillery: true, maintainSupplyLine: true, rotateDamagedUnits: true, keepArmyTogether: true },
            
            relayDoctrine: { enabled: true, capturePriority: 1.00, protectRelay: true, extendRelay: true, fightInsideAura: true, fallbackToRelay: true, connectRelayChain: true },
            
            squadDoctrine: { minimumAttackGroup: 3, minimumDefenseGroup: 2, reinforceThreshold: 0.45, regroupThreshold: 0.30, maxChaseDistance: 7, stayInsideRelay: true, waitForSupport: true, splitLargeArmy: true },
            
            combatDoctrine: { focusWeakest: true, focusFire: true, ignoreTank: false, protectArtillery: true, protectEmitter: true, protectSupport: true, targetSupportFirst: true, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: true },
            
            research: { strategy: "SCRIPT_RUSH", stages: { EARLY: ["MODULE_UPGRADE", "MAX_HUB_UP", "UNLOCK_TIER_1"], MID: ["DMG_UP", "MOVE_UP", "UNLOCK_TIER_2"], LATE: ["UNIT_CLOUD_SHIELD_ADD", "RANGE_UP", "UNLOCK_TIER_3"] } },
            
            researchDoctrine: { emergency: ["HP_UP", "BAT_UP"], economy: ["MODULE_UPGRADE", "MAX_HUB_UP"], expansion: ["MOVE_UP", "UNLOCK_TIER_1"], assault: ["DMG_UP", "RANGE_UP"], support: ["VISION_UP", "EVA_UP"], endGame: ["UNLOCK_TIER_3", "GLOBAL_PROTOCOL"] },
            
            economy: { saveBits: 200, spendAggression: 1.00, relayPriority: 1.00, expansionThreshold: 2, minimumReserve: 150, panicReserve: 50 },
            
            market: { enabled: true, rushPriority: 1.00, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: true, buySupportWhenLosing: true, buyTankFirst: false },
            
            personality: { bravery: 0.95, risk: 0.90, patience: 0.20, curiosity: 0.60, stubbornness: 0.70, greed: 0.30, aggressionGrowth: 0.90, revenge: 0.40, retreatThreshold: 0.15 },
            
            combat: { maintainFormation: true, focusFire: true, overextend: true, auraRadiusPreference: 1, protectCommander: true, preferRelayCombat: true, rotateFrontliner: true }
        },

        // --------------------------------------------------------------------
        TANK: {
            id: "SCRIPT_TANK",
            name: "Script Defender",
            description: "Impenetrable wall of defensive scripts. Prioritizes survival and holding the line.",

            strategicGoals: { expansion: 0.60, economy: 0.50, research: 0.85, assault: 0.40, defense: 1.00, exploration: 0.30 },
            
            unitWeights: { link_ark: 5, link_shield: 10, link_infantry: 10, ark: 5, shield: 10, aura_emitter: 10, line: 9, emit_detector: 8, infantry: 5, artillery: 5, sniper: 4, jammer: 5, scout: 2, builder: 4 },
            
            formation: { core: ["shield", "tank"], support: ["line", "aura_emitter", "support"], rear: ["artillery"], spacing: 1 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "tank", "blocker", "heavy", "warship"],
                middle: ["line", "aura_emitter", "support", "supply"],
                rear: ["artillery", "weapon"],
                keepTogether: [["shield", "aura_emitter"], ["tank", "support"], ["blocker", "artillery"]],
                avoidMix: [["scout", "artillery"], ["builder", "assault"]],
                duplicatePenalty: 0.50, formationBonus: 1.50, protectSupport: true, allowTripleCombat: false, allowTripleSniper: false, preferAuraCoverage: true
            },
            
            formationDoctrine: { spreadRadius: 1, frontlineDensity: 1.00, reserveDistance: 1, escortBuilders: true, escortArtillery: true, maintainSupplyLine: true, rotateDamagedUnits: true, keepArmyTogether: true },
            
            relayDoctrine: { enabled: true, capturePriority: 0.80, protectRelay: true, extendRelay: true, fightInsideAura: true, fallbackToRelay: true, connectRelayChain: true },
            
            squadDoctrine: { minimumAttackGroup: 4, minimumDefenseGroup: 3, reinforceThreshold: 0.60, regroupThreshold: 0.50, maxChaseDistance: 3, stayInsideRelay: true, waitForSupport: true, splitLargeArmy: false },
            
            combatDoctrine: { focusWeakest: false, focusFire: true, ignoreTank: false, protectArtillery: true, protectEmitter: true, protectSupport: true, targetSupportFirst: false, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: false },
            
            research: { strategy: "SCRIPT_TURTLE", stages: { EARLY: ["HP_UP", "BAT_UP", "MAX_HUB_UP"], MID: ["DEFENSE_NODE_UP", "UNLOCK_TIER_2"], LATE: ["UNIT_CLOUD_SHIELD_ADD", "GLOBAL_SHIELD"] } },
            
            researchDoctrine: { emergency: ["HP_UP", "SHIELD_BOOST_EVA"], economy: ["MAX_HUB_UP"], expansion: ["UNLOCK_TIER_1"], assault: ["DMG_UP"], support: ["VISION_UP"], endGame: ["UNLOCK_TIER_3", "GLOBAL_PROTOCOL"] },
            
            economy: { saveBits: 300, spendAggression: 0.50, relayPriority: 1.00, expansionThreshold: 1, minimumReserve: 250, panicReserve: 100 },
            
            market: { enabled: true, rushPriority: 0.70, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: true, buySupportWhenLosing: true, buyTankFirst: true },
            
            personality: { bravery: 0.80, risk: 0.20, patience: 1.00, curiosity: 0.20, stubbornness: 1.00, greed: 0.20, aggressionGrowth: 0.10, revenge: 0.20, retreatThreshold: 0.40 },
            
            combat: { maintainFormation: true, focusFire: true, overextend: false, auraRadiusPreference: 1, protectCommander: true, preferRelayCombat: true, rotateFrontliner: true }
        },

        // --------------------------------------------------------------------
        GREED: {
            id: "SCRIPT_GREED",
            name: "Script Collector",
            description: "Focuses heavily on map control, resource hoarding, and massive late-game spikes.",

            strategicGoals: { expansion: 1.00, economy: 1.00, research: 1.00, assault: 0.30, defense: 0.60, exploration: 0.90 },
            
            unitWeights: { link_ark: 5, link_shield: 10, link_infantry: 10, ark: 5, builder: 10, scout: 9, emit_detector: 8, aura_emitter: 7, support: 6, line: 5, artillery: 5, shield: 4, jammer: 4, sniper: 3, infantry: 3 },
            
            formation: { core: ["emit_detector", "line"], support: ["scout", "support", "aura_emitter"], rear: ["artillery", "jammer"], spacing: 3 },
            
            stackDoctrine: {
                preferredSize: 2,
                front: ["line", "emit_detector", "scout", "warship"],
                middle: ["support", "aura_emitter", "builder", "supply"],
                rear: ["artillery", "jammer"],
                keepTogether: [["builder", "line"], ["scout", "emit_detector"]],
                avoidMix: [["artillery", "scout"]],
                duplicatePenalty: 0.30, formationBonus: 1.10, protectSupport: true, allowTripleCombat: false, allowTripleSniper: false, preferAuraCoverage: false
            },
            
            formationDoctrine: { spreadRadius: 4, frontlineDensity: 0.50, reserveDistance: 3, escortBuilders: true, escortArtillery: false, maintainSupplyLine: true, rotateDamagedUnits: false, keepArmyTogether: false },
            
            relayDoctrine: { enabled: true, capturePriority: 1.00, protectRelay: true, extendRelay: true, fightInsideAura: true, fallbackToRelay: true, connectRelayChain: true },
            
            squadDoctrine: { minimumAttackGroup: 2, minimumDefenseGroup: 2, reinforceThreshold: 0.30, regroupThreshold: 0.20, maxChaseDistance: 2, stayInsideRelay: false, waitForSupport: false, splitLargeArmy: true },
            
            combatDoctrine: { focusWeakest: true, focusFire: true, ignoreTank: true, protectArtillery: false, protectEmitter: false, protectSupport: false, targetSupportFirst: true, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: false },
            
            research: { strategy: "SCRIPT_ECO", stages: { EARLY: ["BUILD_SPEED_UP", "MAX_HUB_UP", "UNLOCK_TIER_1"], MID: ["RESOURCE_GATHER_UP", "UNLOCK_TIER_2"], LATE: ["UNLOCK_TIER_3", "RANGE_UP"] } },
            
            researchDoctrine: { emergency: ["MOVE_UP"], economy: ["BUILD_SPEED_UP", "MAX_HUB_UP"], expansion: ["VISION_UP"], assault: ["RANGE_UP"], support: ["EVA_UP"], endGame: ["UNLOCK_TIER_3"] },
            
            economy: { saveBits: 400, spendAggression: 0.30, relayPriority: 1.00, expansionThreshold: 3, minimumReserve: 300, panicReserve: 150 },
            
            market: { enabled: true, rushPriority: 0.50, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: false, buySupportWhenLosing: false, buyTankFirst: false },
            
            personality: { bravery: 0.40, risk: 0.50, patience: 0.90, curiosity: 1.00, stubbornness: 0.30, greed: 1.00, aggressionGrowth: 0.50, revenge: 0.10, retreatThreshold: 0.60 },
            
            combat: { maintainFormation: false, focusFire: true, overextend: false, auraRadiusPreference: 2, protectCommander: false, preferRelayCombat: false, rotateFrontliner: false }
        }
    },

    // ########################################################################
    // 🟣 VIRUS FAMILY (THE SWARM)
    // ########################################################################
    VIRUS: {
        
        // --------------------------------------------------------------------
        AGGRESSIVE: {
            id: "VIRUS_SWARM",
            name: "Mutating Hive",
            description: "Endless tide of cheap, fast, and highly aggressive virus units that overwhelm defenders.",

            strategicGoals: { expansion: 0.90, economy: 0.20, research: 0.40, assault: 1.00, defense: 0.10, exploration: 0.80 },
            
            unitWeights: { ark: 5, infantry: 8, line: 4, scout: 5, artillery: 1, builder: 1, shield: 8, ark: 6, sniper: 5, jammer: 4 },
            
            formation: { core: ["shield", ], support: ["infantry"], rear: [], spacing: 0 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "warship"],
                middle: ["infantry", "supply"],
                rear: ["artillery", "jammer"],
                keepTogether: [], // Swarm doesn't care about tactics
                avoidMix: [],
                duplicatePenalty: 0.00, // 🚨 SWARM SPECIFIC: Gusto nila pare-parehas na unit sa isang tile!
                formationBonus: 1.00, protectSupport: false, allowTripleCombat: true, allowTripleSniper: true, preferAuraCoverage: false
            },
            
            formationDoctrine: { spreadRadius: 3, frontlineDensity: 1.00, reserveDistance: 0, escortBuilders: false, escortArtillery: false, maintainSupplyLine: false, rotateDamagedUnits: false, keepArmyTogether: false },
            
            relayDoctrine: { enabled: false, capturePriority: 0.00, protectRelay: false, extendRelay: false, fightInsideAura: false, fallbackToRelay: false, connectRelayChain: false },
            
            squadDoctrine: { minimumAttackGroup: 5, minimumDefenseGroup: 1, reinforceThreshold: 0.10, regroupThreshold: 0.00, maxChaseDistance: 99, stayInsideRelay: false, waitForSupport: false, splitLargeArmy: false },
            
            combatDoctrine: { focusWeakest: true, focusFire: false, ignoreTank: true, protectArtillery: false, protectEmitter: false, protectSupport: false, targetSupportFirst: false, finishLowHP: true, avoidBadTrade: false, retreatWhenOutnumbered: false, overkillProtection: false, counterAttack: true },
            
            research: { strategy: "VIRUS_SPREAD", stages: { EARLY: ["SPAWN_RATE_UP", "MOVE_UP", "UNLOCK_TIER_1"], MID: ["INFECTION_RATE_UP", "DMG_UP", "UNLOCK_TIER_2"], LATE: ["MUTATION_OVERRIDE", "UNLOCK_TIER_3"] } },
            
            researchDoctrine: { emergency: ["MOVE_UP"], economy: ["SPAWN_RATE_UP"], expansion: ["MOVE_UP"], assault: ["DMG_UP"], support: ["INFECTION_RATE_UP"], endGame: ["MUTATION_OVERRIDE"] },
            
            economy: { saveBits: 0, spendAggression: 1.00, relayPriority: 0.00, expansionThreshold: 5, minimumReserve: 0, panicReserve: 0 },
            
            market: { enabled: false, rushPriority: 0.00, emergencyPurchase: false, searchMissingTags: false, preferMissingArmyRole: false, buySupportWhenLosing: false, buyTankFirst: false },
            
            personality: { bravery: 1.00, risk: 1.00, patience: 0.00, curiosity: 1.00, stubbornness: 1.00, greed: 0.00, aggressionGrowth: 1.00, revenge: 1.00, retreatThreshold: 0.00 },
            
            combat: { maintainFormation: false, focusFire: false, overextend: true, auraRadiusPreference: 0, protectCommander: false, preferRelayCombat: false, rotateFrontliner: false }
        }
    },

    // ########################################################################
    // 🔵 DATA FAMILY (THE HEAVY ARTILLERY & NETWORK ADMINS)
    // ########################################################################
    DATA: {
        
        // --------------------------------------------------------------------
        ARTILLERY: {
            id: "DATA_ARTILLERY",
            name: "Siege Architect",
            description: "Slow, methodical advance using impenetrable shields and devastating long-range firepower.",

            strategicGoals: { expansion: 0.40, economy: 0.60, research: 0.80, assault: 0.80, defense: 0.90, exploration: 0.30 },
            
            unitWeights: { artillery: 10, sniper: 10, shield: 8,  line: 4, scout: 2, builder: 5, infantry: 9, jammer: 5, ark: 8 },
            
            formation: { core: ["shield"], support: ["line", "infantry"], rear: ["artillery", "sniper", ], spacing: 3 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "heavy", "blocker"],
                middle: ["line", "infantry"],
                rear: ["artillery", "sniper"],
                keepTogether: [["shield", "artillery"], ["heavy", "sniper"]],
                avoidMix: [["artillery", "scout"], ["sniper", "scout"]],
                duplicatePenalty: 0.30, formationBonus: 1.40, protectSupport: true, allowTripleCombat: false, allowTripleSniper: true, preferAuraCoverage: false
            },
            
            formationDoctrine: { spreadRadius: 2, frontlineDensity: 0.80, reserveDistance: 4, escortBuilders: true, escortArtillery: true, maintainSupplyLine: true, rotateDamagedUnits: true, keepArmyTogether: true },
            
            relayDoctrine: { enabled: false, capturePriority: 0.00, protectRelay: false, extendRelay: false, fightInsideAura: false, fallbackToRelay: false, connectRelayChain: false },
            
            squadDoctrine: { minimumAttackGroup: 4, minimumDefenseGroup: 3, reinforceThreshold: 0.50, regroupThreshold: 0.40, maxChaseDistance: 2, stayInsideRelay: false, waitForSupport: true, splitLargeArmy: false },
            
            combatDoctrine: { focusWeakest: false, focusFire: true, ignoreTank: false, protectArtillery: true, protectEmitter: false, protectSupport: true, targetSupportFirst: true, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: true },
            
            research: { strategy: "DATA_ARTILLERY", stages: { EARLY: ["RANGE_UP", "MAX_HUB_UP", "UNLOCK_TIER_1"], MID: ["DMG_UP", "HP_UP", "UNLOCK_TIER_2"], LATE: ["UNLOCK_TIER_3", "GLOBAL_STRIKE"] } },
            
            researchDoctrine: { emergency: ["HP_UP", "SHIELD_BOOST_MP"], economy: ["MAX_HUB_UP"], expansion: ["MOVE_UP"], assault: ["RANGE_UP", "DMG_UP"], support: ["VISION_UP"], endGame: ["GLOBAL_STRIKE"] },
            
            economy: { saveBits: 300, spendAggression: 0.60, relayPriority: 0.00, expansionThreshold: 1, minimumReserve: 200, panicReserve: 100 },
            
            market: { enabled: true, rushPriority: 0.80, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: true, buySupportWhenLosing: true, buyTankFirst: true },
            
            personality: { bravery: 0.60, risk: 0.30, patience: 1.00, curiosity: 0.20, stubbornness: 0.90, greed: 0.40, aggressionGrowth: 0.30, revenge: 0.70, retreatThreshold: 0.30 },
            
            combat: { maintainFormation: true, focusFire: true, overextend: false, auraRadiusPreference: 0, protectCommander: true, preferRelayCombat: false, rotateFrontliner: true }
        },

        // --------------------------------------------------------------------
        NETWORK: {
            id: "DATA_GREEDY",
            name: "Greedy Administrator",
            description: "Information dominance. Focuses on rapid structural expansion, radar coverage, and tech advantages.",

            strategicGoals: { expansion: 0.90, economy: 1.00, research: 1.00, assault: 0.20, defense: 0.80, exploration: 0.80 },
            
            unitWeights: { builder: 10, support: 10, jammer: 9, scout: 9, shield: 6, line: 5, artillery: 3, sniper: 2, infantry: 9, ark: 6 },
            
            formation: { core: ["shield", "line"], support: ["support","infantry"], rear: ["artillery", "jammer"], spacing: 3 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "line", "blocker"],
                middle: ["support", "infantry"],
                rear: ["artillery", "scout", "jammer"],
                keepTogether: [["shield", "builder"], ["line", "support"], ["jammer", "scout"]],
                avoidMix: [["builder", "artillery"], ["recon", "assault"]],
                duplicatePenalty: 0.40, formationBonus: 1.20, protectSupport: true, allowTripleCombat: false, allowTripleSniper: false, preferAuraCoverage: false
            },
            
            formationDoctrine: { spreadRadius: 3, frontlineDensity: 0.60, reserveDistance: 3, escortBuilders: true, escortArtillery: false, maintainSupplyLine: true, rotateDamagedUnits: true, keepArmyTogether: false },
            
            relayDoctrine: { enabled: true, capturePriority: 0.80, protectRelay: true, extendRelay: true, fightInsideAura: true, fallbackToRelay: true, connectRelayChain: true }, // Data occasionally uses relays as radar
            
            squadDoctrine: { minimumAttackGroup: 3, minimumDefenseGroup: 2, reinforceThreshold: 0.40, regroupThreshold: 0.30, maxChaseDistance: 4, stayInsideRelay: false, waitForSupport: true, splitLargeArmy: true },
            
            combatDoctrine: { focusWeakest: true, focusFire: true, ignoreTank: true, protectArtillery: false, protectEmitter: false, protectSupport: true, targetSupportFirst: true, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: false },
            
            research: { strategy: "DATA_BOOM", stages: { EARLY: ["BUILD_SPEED_UP", "MAX_HUB_UP", "VISION_UP"], MID: ["DEFENSE_NODE_UP", "EVA_UP", "UNLOCK_TIER_2"], LATE: ["UNLOCK_TIER_3", "GLOBAL_SHIELD"] } },
            
            researchDoctrine: { emergency: ["EVA_UP", "DEFENSE_NODE_UP"], economy: ["BUILD_SPEED_UP", "MAX_HUB_UP"], expansion: ["VISION_UP"], assault: ["DMG_UP"], support: ["EVA_UP", "VISION_UP"], endGame: ["GLOBAL_SHIELD"] },
            
            economy: { saveBits: 400, spendAggression: 0.40, relayPriority: 0.50, expansionThreshold: 1, minimumReserve: 300, panicReserve: 150 },
            
            market: { enabled: true, rushPriority: 0.60, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: true, buySupportWhenLosing: false, buyTankFirst: false },
            
            personality: { bravery: 0.30, risk: 0.20, patience: 0.90, curiosity: 0.90, stubbornness: 0.40, greed: 0.90, aggressionGrowth: 0.40, revenge: 0.20, retreatThreshold: 0.50 },
            
            combat: { maintainFormation: true, focusFire: true, overextend: false, auraRadiusPreference: 1, protectCommander: true, preferRelayCombat: false, rotateFrontliner: true }
        }
    },

    BUG: {
        
        // --------------------------------------------------------------------
        AGGRESSIVE: {
            id: "BUGAGGRESSIVE",
            name: "Bug Executioner",
            description: "Aggressive aura commander that builds disciplined combat formations around relay networks.",

            strategicGoals: { expansion: 0.85, economy: 0.45, research: 0.80, assault: 1.00, defense: 0.55, exploration: 0.60 },
            
            unitWeights: { drone_transport: 10, ark: 10, infantry: 8, sniper: 5, builder: 2 },
            
            formation: { core: ["shield", "line"], support: [ "support"], rear: ["artillery", "sniper"], spacing: 2 },
            
            stackDoctrine: {
                preferredSize: 3,
                front: ["shield", "heavy", "blocker", "tank", "warship"],
                middle: ["line", "support", "assault"],
                rear: ["artillery", "sniper", "weapon", "jammer", "supply"],
                keepTogether: [["shield"], ["shield"], ["shield", "support"], ["line", "artillery"]],
                avoidMix: [["builder", "artillery"], ["builder", "sniper"], ["builder", "jammer"]],
                duplicatePenalty: 0.20, formationBonus: 1.30, protectSupport: true, allowTripleCombat: true, allowTripleSniper: false, preferAuraCoverage: true
            },
            
            formationDoctrine: { spreadRadius: 2, frontlineDensity: 0.90, reserveDistance: 2, escortBuilders: true, escortArtillery: true, maintainSupplyLine: true, rotateDamagedUnits: true, keepArmyTogether: true },
            
            relayDoctrine: { enabled: true, capturePriority: 1.00, protectRelay: true, extendRelay: true, fightInsideAura: true, fallbackToRelay: true, connectRelayChain: true },
            
            squadDoctrine: { minimumAttackGroup: 5, minimumDefenseGroup: 3, reinforceThreshold: 0.45, regroupThreshold: 0.30, maxChaseDistance: 3, stayInsideRelay: true, waitForSupport: true, splitLargeArmy: true },
            
            combatDoctrine: { focusWeakest: true, focusFire: true, ignoreTank: false, protectArtillery: true, protectEmitter: true, protectSupport: true, targetSupportFirst: true, finishLowHP: true, avoidBadTrade: true, retreatWhenOutnumbered: true, overkillProtection: true, counterAttack: true },
            
            research: { strategy: "SCRIPT_RUSH", stages: { EARLY: ["MODULE_UPGRADE", "MAX_HUB_UP", "UNLOCK_TIER_1"], MID: ["DMG_UP", "MOVE_UP", "UNLOCK_TIER_2"], LATE: ["UNIT_CLOUD_SHIELD_ADD", "RANGE_UP", "UNLOCK_TIER_3"] } },
            
            researchDoctrine: { emergency: ["HP_UP", "BAT_UP"], economy: ["MODULE_UPGRADE", "MAX_HUB_UP"], expansion: ["MOVE_UP", "UNLOCK_TIER_1"], assault: ["DMG_UP", "RANGE_UP"], support: ["VISION_UP", "EVA_UP"], endGame: ["UNLOCK_TIER_3", "GLOBAL_PROTOCOL"] },
            
            economy: { saveBits: 400, spendAggression: 1.00, relayPriority: 1.00, expansionThreshold: 2, minimumReserve: 150, panicReserve: 50 },
            
            market: { enabled: true, rushPriority: 1.00, emergencyPurchase: true, searchMissingTags: true, preferMissingArmyRole: true, buySupportWhenLosing: true, buyTankFirst: false },
            
            personality: { bravery: 0.95, risk: 0.90, patience: 0.20, curiosity: 0.60, stubbornness: 0.70, greed: 0.30, aggressionGrowth: 0.90, revenge: 0.40, retreatThreshold: 0.15 },
            
            combat: { maintainFormation: true, focusFire: true, overextend: true, auraRadiusPreference: 1, protectCommander: true, preferRelayCombat: true, rotateFrontliner: true }
        },
    }
};

// ============================================================================
// 🛠️ DEBUG CHECKER
// ============================================================================
if (typeof AI_PROFILE_LIB !== 'undefined') {
    console.log("✅ AI_PROFILE_LIB v2 Loaded Successfully! Detailed Doctrines Applied.");
    buildAITechKnowledge();
}

// I-export para magamit ng ibang JS files nang hindi ginugulo ang global scope
// export default AI_PROFILE_LIB; // (I-uncomment kung naka ES6 modules tayo)

// =========================================================================
// 🤖 AI SETTINGS & CONFIGURATION
// Para mabilis i-on/off ang mga modules natin tuwing nagte-test!
// =========================================================================
const AI_CFG = {
    ENABLE_BUILDER_HFSM: true, // 🚨 Naka-OFF muna para hindi higupin ng Program Hub ang mga Nodes!
    ENABLE_AUTO_EQUIP: true     // 🔗 Naka-ON para mapulot ng AI yung mga pre-spawned Weapon Nodes
};

// =========================================================================
// 🔗 AI EQUIP LOGIC: WEAPONS AND TOOLS
// 🚀 UPDATED: Uses connectEquipment() for full sync with Human system
// =========================================================================
async function executeAIEquip(aiId){

    // Phase 1
    // Equipment preparation now handled by executeAIGarrison()

    console.log("[AI-EQUIP] ⚙️ Skipped. Preparation handled inside Garrison.");

    return;

}

function evaluateToolDemand(tool,unit,aiId){

    switch(tool.toolPurpose){

        case "BUILD":
            return getAIHubCount(aiId)<getAIMaxHubCount(aiId)?800:-9999;

        case "RADAR":
            return 0;

        case "BRIDGE":
            return 0;

        case "TURRET":
            return 0;

    }

    return 0;

}

function normalizeArkRole(role){
    if(!role) return null;

    const value=String(role).trim().toUpperCase();

    if(value==="SCOUT") return "RECON";
    if(["ASSAULT","RECON","SUPPLY","TRANSPORT","RESERVE"].includes(value))
        return value;

    return null;
}

function getPreferredArkRole(goal,needs){
    const explicit=normalizeArkRole(goal?.arkRole);
    if(explicit) return explicit;

    if((needs?.assaultArk||0)>0) return "ASSAULT";
    if((needs?.supplyArk||0)>0) return "SUPPLY";
    if((needs?.reconArk||0)>0 || (needs?.transportArk||0)>0) return "RECON";

    return null;
}

function isArkCandidate(unit){
    if(!unit) return false;

    const tags=Array.isArray(unit.unitTag)?unit.unitTag:[];

    return !!(
        unit.isArk ||
        tags.includes("ark") ||
        tags.includes("warship") ||
        tags.includes("carrier")
    );
}

function getFallbackMoveTargetForUnit(unit, moveData, startC, startR) {
    if(!unit || !moveData?.visited || !moveData.cameFrom) return null;

    const currentKey=`${startC},${startR}`;
    const candidates=[];

    for(const key of Object.keys(moveData.visited)){
        if(key===currentKey) continue;

        const parts=key.split(",");
        const targetC=Number(parts[0]);
        const targetR=Number(parts[1]);

        if(Number.isNaN(targetC) || Number.isNaN(targetR)) continue;

        const tile=mapData?.[targetR]?.[targetC];
        if(!tile || tile.type===T_TYPE.VOID || tile.type===T_TYPE.SEA) continue;

        let path=[];
        if(typeof reconstructPath==="function"){
            path=reconstructPath(moveData.cameFrom,targetC,targetR,startC,startR);
        }else{
            path=[{c:startC,r:startR},{c:targetC,r:targetR}];
        }

        if(path.length<=1) continue;

        candidates.push({
            c:targetC,
            r:targetR,
            pathLength:path.length-1,
            path
        });
    }

    if(candidates.length===0) return null;

    candidates.sort((a,b)=>a.pathLength-b.pathLength || a.r-b.r || a.c-b.c);
    return candidates[0];
}

// =========================================================================
// 🧠 PHASE 8.5.1: GOAL PRODUCTION SELECTOR
// =========================================================================
function findProductionGoal(aiId,goal,allowedDeck){

    if(!goal||!allowedDeck){
        console.warn("[GOAL PRODUCER] Missing goal.",goal);
        return null;
    }

    const deck=[
        ...(allowedDeck.units||[]),
        ...(allowedDeck.tools||[])
    ];

    if(deck.length===0){
        console.warn("[GOAL PRODUCER] Empty production deck.");
        return null;
    }

    console.log("[GOAL PRODUCER]",aiId,"Goal",goal);

    // =====================================================
    // EXACT TARGET
    // =====================================================

    if(goal.target){

        const exact=deck.find(u=>u.id===goal.target);

        if(exact){

            console.log("[GOAL PRODUCER] Exact Target:",exact.name);

            return{
                id:exact.id,
                unit:exact
            };

        }

    }

    // =====================================================
    // CURRENT AI STATUS
    // =====================================================

    const report=analyzeArmyComposition(aiId);
    const needs=calculateArmyNeeds(aiId,report);
    const desiredArkRole=getPreferredArkRole(goal,needs);

    console.log("[GOAL PRODUCER] BEFORE",structuredClone(needs));

    // =====================================================
    // ONLY FORCE IF STILL NEEDED
    // =====================================================

    switch(goal.tag){

        case "builder":

            if(report.builders+
               report.queuedBuilders+
               report.deployingBuilders===0){

                needs.builder=1;

                console.log("[GOAL PRODUCER] Force Builder Goal");

            }else{

                console.log("[GOAL PRODUCER] Builder already exists/queued.");

                return null;

            }

        break;

        case "combat":

            if(needs.combat>0)
                needs.combat=1;
            else
                return null;

        break;

        case "scout":

            if(needs.scout>0)
                needs.scout=1;
            else
                return null;

        break;

        case "ark":

            if(desiredArkRole==="ASSAULT"){
                if(needs.assaultArk>0){
                    needs.assaultArk=1;
                    needs.reconArk=0;
                    needs.transportArk=0;
                    needs.supplyArk=0;
                }else{
                    return null;
                }
            }else if(desiredArkRole==="SUPPLY"){
                if(needs.supplyArk>0){
                    needs.supplyArk=1;
                    needs.assaultArk=0;
                    needs.reconArk=0;
                    needs.transportArk=0;
                }else{
                    return null;
                }
            }else if(desiredArkRole==="RECON"){
                if(needs.reconArk>0 || needs.transportArk>0){
                    needs.reconArk=1;
                    needs.transportArk=1;
                    needs.assaultArk=0;
                    needs.supplyArk=0;
                }else{
                    return null;
                }
            }else if(needs.assaultArk>0){
                needs.assaultArk=1;
            }else{
                return null;
            }

        break;

        case "recon":

            if(needs.reconArk>0)
                needs.reconArk=1;
            else
                return null;

        break;

        case "supply":

            if(needs.supplyArk>0)
                needs.supplyArk=1;
            else
                return null;

        break;

    }

    console.log("[GOAL PRODUCER] AFTER",structuredClone(needs));

    const profile=
        gameState.aiBank?.[aiId]?.profile||{};

    const chosen=chooseBestProductionCandidate(
        deck,
        needs,
        profile,
        report
    );

    if(chosen){

        console.log("[GOAL PRODUCER] Selected:",chosen.name);

        return{
            id:chosen.id,
            unit:chosen
        };

    }

    console.warn("[GOAL PRODUCER] No production candidate.");

    return null;

}

function hasBuilderCapability(unit){

    let result=false;

    if(unit.structurePayload)
        result=true;

    if(unit.toolConnect?.structurePayload)
        result=true;

    if(unit.aiCombatRole?.currentRole==="builder")
        result=true;

    if(unit.toolRole==="BLD")
        result=true;

    if(unit.forceRole==="BLD")
        result=true;

    if(result){

        console.log(
            "[BUILDER CHECK]",
            unit.name,
            {
                currentRole:unit.aiCombatRole?.currentRole,
                toolConnect:!!unit.toolConnect,
                structurePayload:!!unit.structurePayload,
                forceRole:unit.forceRole
            }
        );

    }

    return result;

}


// =========================================================================
// 🧠 PHASE 1 : ARMY COMPOSITION ANALYZER
// =========================================================================
function analyzeArmyComposition(aiId){

    const report={

        // =====================================================
        // BASIC
        // =====================================================

        totalUnits:0,
        nonArkUnits:0,
        armySize:0,

        unitFunctions:{},
        tagCount:{},

        // =====================================================
        // CORE ARMY
        // =====================================================

        infantry:0,
        shield:0,
        scout:0,
        sniper:0,
        jammer:0,
        artillery:0,

        combat:0,
        weapon:0,
        tool:0,

        builders:0,

        // =====================================================
        // ARK
        // =====================================================

        ark:0,

        assaultArk:0,
        reconArk:0,
        transportArk:0,
        supplyArk:0,

        arkRoles:{},
        queuedArkRoles:{},

        cargoDemand:{},
        cargoCapacity:{},

        queued:{},

        // =====================================================
        // EXPANSION
        // =====================================================

        hubs:0,
        maxHubs:0,

        activeBuilders:0,
        queuedBuilders:0,
        deployingBuilders:0,

        builderNeed:0

    };

    const countedUnits=new Set();

    const countUnit=(unit)=>{

        if(!unit||unit.owner!==aiId)return;
        if(countedUnits.has(unit)) return;

        countedUnits.add(unit);

        report.totalUnits++;

        // =====================================================
        // UNIT FUNCTION
        // =====================================================

        if(unit.unitFunction){

            report.unitFunctions[unit.unitFunction]=
                (report.unitFunctions[unit.unitFunction]||0)+1;

        }

        // =====================================================
        // TAGS
        // =====================================================

        const tags=Array.isArray(unit.unitTag)
            ?unit.unitTag
            :[];

        for(const tag of tags){

            report.tagCount[tag]=
                (report.tagCount[tag]||0)+1;

        }

        // =====================================================
        // MAIN TAG COUNTERS
        //
        // 👉 ADD NEW TAGS HERE
        // Example:
        // if(tags.includes("medic"))report.medic++;
        // if(tags.includes("engineer"))report.engineer++;
        // =====================================================

        if(tags.includes("infantry"))report.infantry++;
        if(tags.includes("shield"))report.shield++;
        if(tags.includes("scout"))report.scout++;
        if(tags.includes("sniper"))report.sniper++;
        if(tags.includes("jammer"))report.jammer++;
        if(tags.includes("artillery"))report.artillery++;

        if(tags.includes("builder"))report.builders++;

        if(isArkCandidate(unit))report.ark++;

        // =====================================================
        // BUILDER
        // =====================================================

        if(hasBuilderCapability(unit)){

            report.builders++;

        }

        // =====================================================
        // ARK ROLE
        // =====================================================

        if(unit.isArk){

            const role=(unit.arkRole||"TRANSPORT").toUpperCase();

            report.arkRoles[role]=
                (report.arkRoles[role]||0)+1;

            report.cargoCapacity[role]=
                (report.cargoCapacity[role]||0)+(unit.cargoSlot||0);

            switch(role){

                case "ASSAULT":
                    report.assaultArk++;
                break;

                case "RECON":
                    report.reconArk++;
                break;

                case "TRANSPORT":
                    report.transportArk++;
                break;

                case "SUPPLY":
                    report.supplyArk++;
                break;

            }

        }

        // =====================================================
        // CARGO DEMAND
        // =====================================================

        if(Array.isArray(unit.boardTransportRoles)){

            for(const role of unit.boardTransportRoles){

                const key=String(role).toUpperCase();

                report.cargoDemand[key]=
                    (report.cargoDemand[key]||0)+1;

            }

        }

        if(Array.isArray(unit.cargo)){
            unit.cargo.forEach(passenger=>countUnit(passenger));
        }

    };

    // =====================================================
    // MAP SCAN
    // =====================================================

    for(let r=0;r<GRID_CFG.TOTAL_ROWS;r++){

        for(let c=0;c<GRID_CFG.TOTAL_COLS;c++){

            const tile=mapData[r]?.[c];

            if(!tile)continue;

            if(Array.isArray(tile.units)){

                tile.units.forEach(countUnit);

            }

            if(tile.structure){

                const hub=tile.structure;

                if(hub.owner!==aiId)continue;

                if(Array.isArray(hub.container)){

                    hub.container.forEach(countUnit);

                }

                if(Array.isArray(hub.productionQueue)){

                    hub.productionQueue.forEach(job=>{

                        if(!job.unit)return;

                        report.queued[job.unit.id]=
                            (report.queued[job.unit.id]||0)+1;

                        if(job.unit.isArk){

                            const role=(job.unit.arkRole||"TRANSPORT").toUpperCase();

                            report.queuedArkRoles[role]=
                                (report.queuedArkRoles[role]||0)+1;

                        }

                    });

                }

            }

        }

    }

    // =====================================================
    // EXPANSION
    // =====================================================

    const expansion=getAIExpansionStatus(aiId);

    report.hubs=expansion.currentHubs;
    report.maxHubs=expansion.maxHubs;

    report.activeBuilders=expansion.activeBuilders;
    report.queuedBuilders=expansion.queuedBuilders;
    report.deployingBuilders=expansion.deployingBuilders;

    report.builderNeed=
        expansion.needsExpansion
        ?Math.max(
            0,
            expansion.remainingHubSlots-expansion.totalBuilders
        )
        :0;

    // =====================================================
    // UNIT FUNCTION SHORTCUTS
    // =====================================================

    report.combat=report.unitFunctions.combat||0;
    report.weapon=report.unitFunctions.weapon||0;
    report.tool=report.unitFunctions.tool||0;
    report.nonArkUnits=Math.max(0, report.totalUnits-report.ark);

    // =====================================================
    // INCLUDE QUEUED ARKS
    // =====================================================

    report.assaultArk+=report.queuedArkRoles.ASSAULT||0;
    report.reconArk+=report.queuedArkRoles.RECON||0;
    report.transportArk+=report.queuedArkRoles.TRANSPORT||0;
    report.supplyArk+=report.queuedArkRoles.SUPPLY||0;

    // =====================================================
    // WEIGHTED ARMY SIZE
    // Ito ang gagamitin ng AI para malaman kung
    // kailangan na ba ng Ark.
    // =====================================================

    report.armySize=

        // 🚨 FIX: This was double counting. Let's use a more direct sum of core roles.
        // We will use nonArkUnits for the Ark ratio calculation instead.
        (report.tagCount.infantry || 0) +
        (report.tagCount.shield || 0) +
        (report.tagCount.scout || 0) +
        (report.tagCount.sniper || 0) +
        (report.tagCount.jammer || 0) +
        (report.tagCount.artillery || 0);

        /* report.combat+

        report.weapon+

        report.tool+

        report.infantry+

        report.shield+

        report.scout+

        report.sniper+

        report.jammer+

        report.artillery; */

    // 🎨 IMPROVED DEBUG LOG
    console.groupCollapsed(`[ARMY ANALYZER] 📊 Report for ${aiId}`);
    console.log(`TOTAL UNITS: ${report.totalUnits} | NON-ARK: ${report.nonArkUnits}`);
    console.log(`ARK COUNT: ${report.ark} (Assault: ${report.assaultArk}, Recon: ${report.reconArk}, Supply: ${report.supplyArk})`);
    console.log(`BUILDERS: ${report.builders} (Active: ${report.activeBuilders}, Queued: ${report.queuedBuilders}, Deploying: ${report.deployingBuilders})`);
    console.log(`HUBS: ${report.hubs}/${report.maxHubs}`);
    console.log("--- TAGS ---");
    console.table(report.tagCount);
    console.log("--- FULL REPORT (Click to expand) ---");
    console.log(report);
    console.groupEnd();

    return report;

}

function getAIExpansionStatus(aiId){

    let currentHubs=0;
    let activeBuilders=0;
    let queuedBuilders=0;
    let deployingBuilders=0;

    for(let r=0;r<GRID_CFG.TOTAL_ROWS;r++){
        for(let c=0;c<GRID_CFG.TOTAL_COLS;c++){

            const tile=mapData[r]?.[c];
            if(!tile) continue;

            if(tile.structure && tile.structure.owner===aiId && tile.structure.isGarrison){

                currentHubs++;

                const s=tile.structure;

                if(Array.isArray(s.container)){
                    for(const u of s.container){
                        if(u.structurePayload){
                            activeBuilders++;
                        }
                    }
                }

                if(Array.isArray(s.productionQueue)){
                    for(const job of s.productionQueue){

                        if(job.isTech) continue;

                        if(job.unit?.structurePayload){
                            queuedBuilders++;
                        }

                    }
                }
            }

            if(Array.isArray(tile.units)){
                for(const u of tile.units){

                    if(u.owner!==aiId) continue;

                    if(u.structurePayload){
                        activeBuilders++;
                    }

                    if(
                        u.toolConnect &&
                        u.toolConnect.structurePayload
                    ){
                        deployingBuilders++;
                    }

                }
            }

        }
    }

    const maxHubs=getAIMaxHubCount(aiId);

    const totalBuilders=
        activeBuilders+
        queuedBuilders+
        deployingBuilders;

    return{
        currentHubs,
        maxHubs,
        activeBuilders,
        queuedBuilders,
        deployingBuilders,
        totalBuilders,
        remainingHubSlots:Math.max(0,maxHubs-currentHubs),
        needsExpansion:currentHubs<maxHubs
    };

}

// =========================================================================
// 🧠 PHASE 2 : ARMY REQUIREMENT SOLVER
// =========================================================================
function calculateArmyNeeds(aiId,report){

    report=report||{};

    const combat=report.combat||0;
    const scouts=report.scout||0;
    const builders=report.builders||0;
    const nonArkUnits=Math.max(0,(report.nonArkUnits||0));

    const assaultArk=report.assaultArk||0;
    const reconArk=report.reconArk||0;
    const transportArk=report.transportArk||0;
    const supplyArk=report.supplyArk||0;

    const needs={

        combat:0,
        scout:0,
        builder:0,

        assaultArk:0,
        reconArk:0,
        supplyArk:0,
        transportArk:0,

        priority:null

    };

    // =====================================================
    // BASIC FORCE
    // =====================================================

    needs.combat=Math.max(0,6-combat);
    needs.scout=Math.max(0,2-scouts);
    needs.builder=Math.max(0,1-builders);

    // =====================================================
    // ASSAULT ARK
    // 1 bawat 5 combat units (10->2, 15->3)
    // =====================================================
    // 🚨 REFACTOR: AI will now build 1 Assault Ark for every 5 non-Ark units.
    // This ensures a steady supply of commanders as the army grows.
    const requiredAssaultArk = (nonArkUnits >= 5) ? Math.floor(nonArkUnits / 5) : 0;
    needs.assaultArk = Math.max(0, requiredAssaultArk - assaultArk);


    // =====================================================
    // RECON / TRANSPORT ARK
    // 1 bawat 2 scouts
    // =====================================================

    const requiredReconArk=Math.ceil(scouts/2);

    const currentReconArk=
        reconArk+
        transportArk;

    needs.reconArk=Math.max(
        0,
        requiredReconArk-currentReconArk
    );

    needs.transportArk=needs.reconArk;

    // =====================================================
    // SUPPLY ARK
    // 1 bawat 2 combat arks
    // =====================================================

    const combatArks=
        assaultArk+
        currentReconArk;

    const requiredSupplyArk=
        Math.floor(combatArks/2);

    needs.supplyArk=Math.max(
        0,
        requiredSupplyArk-supplyArk
    );

    // =====================================================
    // PRIORITY
    // =====================================================

    if(needs.builder>0){

        needs.priority="builder";

    }else if(needs.combat>0){

        needs.priority="combat";

    }else if(needs.scout>0){

        needs.priority="scout";

    }else if(needs.assaultArk>0){

        needs.priority="assaultArk";

    }else if(needs.reconArk>0){

        needs.priority="reconArk";

    }else if(needs.supplyArk>0){

        needs.priority="supplyArk";

    }else{

        needs.priority="free";

    }

    // 🎨 IMPROVED DEBUG LOG
    console.groupCollapsed(`[ARMY NEED SOLVER] 🧠 Needs for ${aiId}`);
    console.log(`PRIORITY: ${needs.priority}`);
    console.table({
        "Combat": { Need: needs.combat, Have: combat },
        "Scout": { Need: needs.scout, Have: scouts },
        "Builder": { Need: needs.builder, Have: builders },
        "Assault Ark": { Need: needs.assaultArk, Have: assaultArk, Required: requiredAssaultArk },
        "Recon Ark": { Need: needs.reconArk, Have: currentReconArk, Required: requiredReconArk },
        "Supply Ark": { Need: needs.supplyArk, Have: supplyArk, Required: requiredSupplyArk },
    });
    console.log("--- RAW DATA (Click to expand) ---");
    console.log({ nonArkUnits, needs });
    console.groupEnd();

    return needs;

}

// =========================================================================
// 🧠 PHASE 3 : PRODUCTION SCORE ENGINE
// =========================================================================
function scoreProductionCandidate(unit,needs,profile,report){

    let score=0;

    const debug=[];

    const weights=profile?.unitWeights||{};

    report=report||{};

    const tagCount=report.tagCount||{};
    const arkRoles=report.arkRoles||{};
    const queuedArkRoles=report.queuedArkRoles||{};

    const tags=Array.isArray(unit.unitTag)
        ?unit.unitTag
        :[];

    // =====================================================
    // PROFILE TARGET COMPOSITION
    // =====================================================

    for(const tag of tags){

        const desired=weights[tag];

        if(desired===undefined) continue;

        const owned=tagCount[tag]||0;

        const diff=desired-owned;

        if(diff>0){

            const add=diff*25;

            score+=add;

            debug.push(`PROFILE ${tag} (${owned}/${desired}) +${add}`);

        }else if(diff<0){

            const sub=Math.abs(diff)*8;

            score-=sub;

            debug.push(`PROFILE ${tag} (${owned}/${desired}) -${sub}`);

        }

    }

    // =====================================================
    // UNIT FUNCTION
    // =====================================================

    switch(unit.unitFunction){

        case "combat":{
            const add=(needs.combat||0)*25;
            score+=add;
            if(add) debug.push(`COMBAT +${add}`);
        }break;

        case "tool":{
            const add=(needs.builder||0)*30;
            score+=add;
            if(add) debug.push(`TOOL +${add}`);
        }break;

        case "weapon":
            score+=5;
            debug.push("WEAPON +5");
        break;

    }

    // =====================================================
    // SPECIAL TAGS
    // =====================================================

    if(tags.includes("builder")){

        const add=(needs.builder||0)*100;

        score+=add;

        if(add) debug.push(`BUILDER +${add}`);

    }

    if(tags.includes("scout")){

        const add=(needs.scout||0)*80;

        score+=add;

        if(add) debug.push(`SCOUT +${add}`);

    }

    if(tags.includes("infantry")){

        const add=(needs.combat||0)*60;

        score+=add;

        if(add) debug.push(`INFANTRY +${add}`);

    }

    // =====================================================
    // FIRST ARK BONUS
    // (Queued counts as existing)
    // =====================================================

    if(unit.isArk){

        const totalArk=

            (arkRoles.ASSAULT||0)+
            (arkRoles.RECON||0)+
            (arkRoles.TRANSPORT||0)+
            (arkRoles.SUPPLY||0)+

            (queuedArkRoles.ASSAULT||0)+
            (queuedArkRoles.RECON||0)+
            (queuedArkRoles.TRANSPORT||0)+
            (queuedArkRoles.SUPPLY||0);

        if(totalArk===0){

            score+=150;

            debug.push("FIRST ARK +150");

        }

    }

    // =====================================================
    // ARK ROLE
    // =====================================================

    if(unit.isArk){

        switch((unit.arkRole||"TRANSPORT").toUpperCase()){

            case "ASSAULT":{
                const add=(needs.assaultArk||0)*120;
                score+=add;
                if(add) debug.push(`ASSAULT +${add}`);
            }break;

            case "RECON":{
                const add=(needs.reconArk||0)*120;
                score+=add;
                if(add) debug.push(`RECON +${add}`);
            }break;

            case "SUPPLY":{
                const add=(needs.supplyArk||0)*120;
                score+=add;
                if(add) debug.push(`SUPPLY +${add}`);
            }break;

            case "TRANSPORT":{
                const add=(needs.transportArk||0)*120;
                score+=add;
                if(add) debug.push(`TRANSPORT +${add}`);
            }break;

        }

    }

    console.log(
        `[PRODUCTION SCORE DEBUG] ${unit.name}`,
        {
            total:score,
            tags,
            arkRole:unit.arkRole,
            needs,
            tagCount,
            arkRoles,
            queuedArkRoles,
            breakdown:debug
        }
    );

    return score;

}

// =========================================================================
// SELECT BEST UNIT USING SCORE
// =========================================================================
function chooseBestProductionCandidate(deck,needs,profile,report){

    let best=null;
    let bestScore=Number.NEGATIVE_INFINITY;

    const ranking=[];

    for(const unit of deck){

        const score=scoreProductionCandidate(
            unit,
            needs,
            profile,
            report
        );

        ranking.push({
            unit:unit.name,
            score,
            arkRole:unit.arkRole||null,
            tags:[...(unit.unitTag||[])]
        });

        if(score>bestScore){

            bestScore=score;
            best=unit;

        }

    }

    ranking.sort((a,b)=>b.score-a.score);

    console.table(ranking);

    console.log(
        "[PRODUCTION PICK]",
        {
            unit:best?.name,
            score:bestScore,
            arkRole:best?.arkRole||null,
            tags:best?.unitTag||[]
        }
    );

    return best;

}

// =========================================================================
// 🏥 PHASE 0.8: AI GARRISON DEPLOYMENT (WITH INTERNAL EQUIP LOGIC)
// =========================================================================
async function executeAIGarrison(aiId) {
    if(typeof window.connectEquipment!=="function"){
        console.error("[AI-GARRISON] connectEquipment() unavailable.");
        return;
    }
    console.log(`[AI-GARRISON] 🏥 Scanning Program Hubs for ${aiId}...`);

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (!tile || !tile.structure || tile.structure.owner !== aiId) continue;
            let struct = tile.structure;

            if (struct.isGarrison && struct.container && struct.container.length > 0) {
                
                // =========================================================
                // 🚢 ADVANCED INTERNAL BOARDING PLANNER
                // =========================================================
                let carriersInside = struct.container.filter(u => u.isArk || u.cargoSlot > 0);

                for (const carrier of carriersInside) {

                    if (!carrier.cargo) carrier.cargo = [];

                    let freeSlots = carrier.cargoSlot - carrier.cargo.length;

                    if (freeSlots <= 0) continue;

                    // =====================================================
                    // BUILD WISHLIST BASED SA ROLE NG ARK
                    // =====================================================
                    let wish = [];

                    switch (carrier.arkRole) {
                        case "ASSAULT":
                            wish = [
                                u => u.unitFunction === "combat" && !u.toolConnect,
                                u => u.aiCombatRole === "ARTILLERY",
                                u => u.aiCombatRole === "HEAVY",
                                u => u.aiCombatRole === "SCOUT"
                            ];
                            break;

                        case "SUPPLY":
                            wish = [
                                u => u.role === "BLD" || u.forceRole === "BLD",
                                u => u.aiCombatRole === "ENGINEER",
                                u => u.aiCombatRole === "SUPPORT",
                                u => u.unitFunction === "combat"
                            ];
                            break;

                        default:
                            wish = [
                                u => u.unitFunction === "combat"
                            ];
                            break;
                    }

                    for (const rule of wish) {
                        if (freeSlots <= 0) break;

                        for (let i = struct.container.length - 1; i >= 0; i--) {

                            let unit = struct.container[i];

                            if (!unit) continue;
                            if (unit === carrier) continue;
                            
                            // 🚨 THE BIG FIX: BAWAL ISAKAY ANG KAPWA ARK O TRANSPORT!
                            if (unit.isArk || unit.cargoSlot > 0) continue; 

                            if (carrier.cargo.includes(unit)) continue;

                            // Kung pumasa sa wishlist rule, isakay!
                            if (rule(unit)) {
                                carrier.cargo.push(unit);
                                
                                // 🚨 TANGGALIN SA HUB CONTAINER:
                                // Dito na-so-solve yung capacity limit! Dahil pumasok siya sa "Belly" ng Ark,
                                // nabakante na yung slot niya sa loob ng Base, kaya makakagawa ulit ang AI next turn!
                                struct.container.splice(i, 1);

                                freeSlots--;

                                console.log(`[AI-CARGO] 📦 ${unit.name} loaded into ${carrier.name} (${carrier.cargo.length}/${carrier.cargoSlot})`);

                                break;
                            }
                        }
                    }
                }

                // =========================================================
                // 🧠 INTERNAL PREPARATION PHASE (Weapon / Tool Connect)
                // =========================================================
                for(let j=struct.container.length-1;j>=0;j--){

                    const unit=struct.container[j];

                    if(!unit)continue;
                    if(unit.unitFunction!=="combat")continue;
                    if(unit.connectSlot<=0)continue;

                    let bestIndex=-1;
                    let bestScore=-9999;
                    let bestType=null;

                    for(let k=struct.container.length-1;k>=0;k--){

                        if(k===j)continue;

                        const node=struct.container[k];
                        if(!node)continue;

                        // bawal kung may weapon/tool na
                        if(unit.weaponConnect||unit.toolConnect)break;

                        // =====================================================
                        // WEAPON NODE
                        // =====================================================
                        if(node.unitFunction==="weapon"){

                            let score=10;

                            if(unit.seekTag&&node.weaponTag){
                                if(unit.seekTag.some(tag=>node.weaponTag.includes(tag))){
                                    score+=500;
                                }
                            }

                            if(node.aiRolePreference&&unit.aiCombatRole){
                                if(node.aiRolePreference.includes(unit.aiCombatRole)){
                                    score+=300;
                                }
                            }

                            if(score>bestScore){
                                bestScore=score;
                                bestIndex=k;
                                bestType="weapon";
                            }

                        }

                        // =====================================================
                        // TOOL NODE
                        // =====================================================
                        else if(node.unitFunction==="tool"){

                            let score=evaluateToolDemand(node,unit,aiId);

                            if(node.aiRolePreference&&unit.aiCombatRole){
                                if(node.aiRolePreference.includes(unit.aiCombatRole)){
                                    score+=300;
                                }
                            }

                            if(score>bestScore){
                                bestScore=score;
                                bestIndex=k;
                                bestType="tool";
                            }

                        }

                    }

                    if(bestIndex===-1)continue;

                    const node=JSON.parse(JSON.stringify(struct.container[bestIndex]));

                    const success=connectEquipment(unit,node,bestType);

                    if(!success)continue;

                    // alisin sa hub
                    struct.container.splice(bestIndex,1);

                    if(bestIndex<j)j--;

                    // =====================================================
                    // BUILDER MODE
                    // =====================================================
                    if(bestType==="tool"&&node.structurePayload){

                        unit.role="BLD";
                        unit.forceRole="BLD";
                        unit.assignedObjective=null;

                    }

                    console.log(`[AI-PREP] ${unit.name} prepared with ${node.name}`);
                }

                // =========================================================
                // 🚀 DEPLOYMENT PHASE (Sa loob ng executeAIGarrison)
                // PARA SAAN: Kinokontrol kung kailan ilalabas ang unit. Naglalaman ng Rush logic para sa mga Ark na naghihintay ng cargo o repair.
                // =========================================================
                let deployCount = 0;
                let maxDeployPerTurn = 3; 

                // 🚨 BAGO: RUSH STATE CHECKER - Inaalam kung may emergency[cite: 9]
                let board = AI_BLACKBOARD[aiId];
                let isRush = board && ((board.dangerLevel && board.dangerLevel > 50) || (board.emergencyTickets && board.emergencyTickets.length > 0));

                for (let i = struct.container.length - 1; i >= 0; i--) {
                    let unit = struct.container[i];
                    if (!unit) continue;

                    if (unit.restState) {
                        console.log(`   ➔ [AI-HOLD] 🛑 ${unit.name} is resting (kakagawa/kakapasok lang). Next turn pa ilalabas.`);
                        continue;
                    }

                    if (deployCount >= maxDeployPerTurn) {
                        console.log(`   ➔ [AI-HOLD] 🛑 Reached max deployment of 3 units this turn.`);
                        break; 
                    }

                    if (unit.unitFunction === 'tool') {
                        console.log(`   ➔ [AI-HOLD] 🔧 ${unit.name} is a tool node. Waiting inside the Hub.`);
                        continue; 
                    }

                    // STATS CHECK
                    let hpPercent = (unit.currentHP / unit.maxHP) * 100;
                    let batPercent = (unit.currentBAT / (unit.maxBAT || 1)) * 100;
                    let isFullHeal = (hpPercent >= 95 && batPercent >= 95);
                    
                    let activeWpn = typeof window.getActiveWeapon === 'function' ? window.getActiveWeapon(unit) : (unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon);
                    let ammoReady = true; 
                    if (activeWpn && activeWpn.maxAmmo) {
                        let ammoPercent = (activeWpn.currentAmmo / activeWpn.maxAmmo) * 100;
                        if (ammoPercent < 100) ammoReady = false; 
                    }

                    // 🚨 CARRIER DEPLOYMENT CHECKER WITH RUSH LOGIC
                    let isArk = unit.isArk || (unit.unitTag && unit.unitTag.includes('ark'));
                    let cargoReady = true;

                    if (unit.cargoSlot !== undefined) {
                        if (!unit.cargo || unit.cargo.length < unit.cargoSlot) {
                            cargoReady = false; // Kulang ang cargo[cite: 9]
                        }
                    }

                    if (isArk) {
                        if (isFullHeal) {
                            if (isRush) {
                                // RUSH MODE: Kapag full heal, ilabas agad kahit walang cargo
                                console.log(`   ➔ [AI-RUSH] 🚨 Emergency! ${unit.name} deploying immediately without full cargo!`);
                                cargoReady = true; // Bypass cargo check
                            } else if (!cargoReady) {
                                // NORMAL MODE: Full heal pero kulang sa cargo, tambay muna
                                console.log(`   ➔ [AI-HOLD] ⚓ ${unit.name} is fully repaired but waiting for cargo.`);
                                continue; 
                            }
                        } else {
                            // HINDI FULL HEAL: Stay sa loob para mag-repair, kahit pa Rush
                            console.log(`   ➔ [AI-REPAIR] 🛠️ ${unit.name} repairing. Cannot deploy yet.`);
                            continue;
                        }
                    } else {
                        // NORMAL UNITS: Pigilan kung hindi ready ang cargo slot (kung sakaling may capacity sila)
                        if (!cargoReady) {
                            console.log(`   ➔ [AI-HOLD] ⚓ ${unit.name} waiting for full cargo. Hindi pa ide-deploy.`);
                            continue; 
                        }
                    }

                    // 🚨 FINAL DEPLOYMENT CONDITION (Apply full heal, battery, ammo, and cargo validation)
                    if (isFullHeal && ammoReady && cargoReady) {
                        const unitToDeploy = struct.container[i];
                        const deployCoords = getValidAIDeployTile(c, r, unitToDeploy.size || 'S', aiId);

                        if (deployCoords) {
                            struct.container.splice(i, 1);

                            // =========================================================
                            // PHASE 6.3
                            // Dynamic Anchor Runtime Initialization
                            // =========================================================

                            if(unitToDeploy.anchorUnitId===undefined){

                                unitToDeploy.anchorUnitId=null;

                            }

                            if(!Array.isArray(unitToDeploy.linkChildrenIds)){

                                unitToDeploy.linkChildrenIds=[];

                            }

                            if(unitToDeploy.maxLinkChildren==null){

                                let cap=0;

                                if(unitToDeploy.isArk){

                                    cap=8;

                                }else if(

                                    unitToDeploy.unitTag&&

                                    (

                                        unitToDeploy.unitTag.includes("heavy")||

                                        unitToDeploy.unitTag.includes("leader")

                                    )

                                ){

                                    cap=3;

                                }else{

                                    cap=1;

                                }

                                unitToDeploy.maxLinkChildren=cap;

                            }

                            unitToDeploy.anchorDepth=0;
                            unitToDeploy.rootAnchorId=unitToDeploy.id;
                            unitToDeploy.anchorRole=null;
                            unitToDeploy.anchorWeight=0;

                            if(unitToDeploy.aiProfile){

                                unitToDeploy.anchorWeight=

                                    unitToDeploy.aiProfile.link||0;

                            }

                            if(unitToDeploy.aiCombatRole){

                                unitToDeploy.anchorRole=

                                    typeof unitToDeploy.aiCombatRole==="object"

                                    ?unitToDeploy.aiCombatRole.currentRole

                                    :unitToDeploy.aiCombatRole;

                            }

                            if(!unitToDeploy.linkVersion){

                                unitToDeploy.linkVersion=1;

                            }

                            console.log(
                                `[LNK INIT] ${unitToDeploy.name} | Cap:${unitToDeploy.maxLinkChildren} | Link:${unitToDeploy.anchorWeight}`
                            );

                            if (!mapData[r][c].units)
                                mapData[r][c].units=[];

                            mapData[r][c].units.push(unitToDeploy);

                            unitToDeploy.currentBAT -= 1; 
                            if (unitToDeploy.currentBAT < 0) unitToDeploy.currentBAT = 0;
                            unitToDeploy.currentMovePoints = 0; 
                            unitToDeploy.isDeployed = true;
                            
                            deployCount++; // 🚨 IDAGDAG SA COUNT NG NAILABAS

                            console.log(`[AI-DEPLOY] 🟢 Animating deployment of ${unitToDeploy.name}... (${deployCount}/${maxDeployPerTurn})`);
                            
                            let path = [{c: c, r: r}, {c: deployCoords.c, r: deployCoords.r}];
                            if (typeof startUnitAnimation === 'function') {
                                startUnitAnimation(path, [unitToDeploy], c, r);
                            }

                            if (typeof sleep === 'function') await sleep(600); 

                        } else {
                            console.log(`[AI-DEPLOY] 🟡 Walang bakanteng space sa labas ng ${struct.name}.`);
                        }
                    } else {
                        console.log(`   ➔ [AI-REPAIR] 🛠️ ${unit.name} stats low. Nagpapa-heal pa sa loob.`);
                    }
                }
            }
        }
    }
}

function getCounterWeight(unit,counter){

    let score=0;

    const tags=unit.unitTag||[];

    // ====================================
    // Anti Heavy
    // ====================================

    if(counter.antiArmorNeed>0){

        if(tags.includes("anti_armor"))score+=counter.antiArmorNeed*180;
        if(tags.includes("sniper"))score+=counter.antiArmorNeed*140;
        if(tags.includes("artillery"))score+=counter.antiArmorNeed*60;

    }

    // ====================================
    // Anti Artillery
    // ====================================

    if(counter.antiArtilleryNeed>0){

        if(tags.includes("scout"))score+=counter.antiArtilleryNeed*120;
        if(tags.includes("infantry"))score+=counter.antiArtilleryNeed*160;
        if(tags.includes("air"))score+=counter.antiArtilleryNeed*180;

    }

    // ====================================
    // Anti Scout
    // ====================================

    if(counter.antiScoutNeed>0){

        if(tags.includes("jammer"))score+=counter.antiScoutNeed*150;
        if(tags.includes("support"))score+=counter.antiScoutNeed*70;

    }

    // ====================================
    // Enemy Expansion
    // ====================================

    if(counter.expansionThreat>0){

        if(tags.includes("assault"))score+=counter.expansionThreat*150;
        if(tags.includes("raider"))score+=counter.expansionThreat*170;

    }

    return score;

}

// =========================================================================
// 🧮 HELPER: GET BEST UNIT TO BUILD (SMART ECONOMY & AI HINTS COUNTER)
// =========================================================================
function getBestUnitToBuild(aiId, bits, profile, armyCount, currentHubs, hasCarrier, hasAssault, focusTag, allowedDeck) {
    let allUnits = [];

    // =========================================================================
    // 🚨 0. EMERGENCY OVERRIDE: EXPANSION PROTOCOL (BUILDER PRIORITY)
    // =========================================================================
    const expansion=getAIExpansionStatus(aiId);

    if(expansion.needsExpansion){

        if(expansion.totalBuilders===0){

            let availableTools=allowedDeck.tools||[];

            let builderTool=availableTools.find(
                t=>t.structurePayload && (t.bitCost||150)<=bits
            );

            if(builderTool){

                console.log(
                    `[AI-COMMAND] Expansion ${expansion.currentHubs}/${expansion.maxHubs} -> ${builderTool.name}`
                );

                return{
                    id:builderTool.id,
                    unit:builderTool,
                    source:TOOL_LIB
                };

            }

        }

    }else{

        if(focusTag==="builder"){
            focusTag="combat";
        }

    }

    // =====================================================================
    // 🚨 1. KUNIN LAHAT NG UNITS GALING SA ALLOWED DECK
    // =====================================================================
    if(allowedDeck){

        // A. Production Units
        if(allowedDeck.units){

            allowedDeck.units.forEach(u=>{

                let actualSourceLib=null;

                for(let category in UNIT_DB){

                    if(UNIT_DB[category][u.id]){

                        actualSourceLib=UNIT_DB[category];
                        break;

                    }

                }

                allUnits.push({
                    id:u.id,
                    unit:u,
                    source:actualSourceLib,
                    type:"UNIT"
                });

            });

        }

        // B. Tools / Builders
        if(allowedDeck.tools){

            allowedDeck.tools.forEach(t=>{

                allUnits.push({
                    id:t.id,
                    unit:t,
                    source:TOOL_LIB,
                    type:"TOOL"
                });

            });

        }

        // C. Market
        if(allowedDeck.market){

            allowedDeck.market.forEach(m=>{

                allUnits.push({
                    id:m.id,
                    unit:m,
                    source:typeof MARKET_LIB!=="undefined"
                        ?MARKET_LIB
                        :null,
                    type:"MARKET"
                });

            });

        }

        // D. Weapons
        if(allowedDeck.weapons){

            allowedDeck.weapons.forEach(w=>{

                allUnits.push({
                    id:w.id,
                    unit:w,
                    source:typeof WEAPON_LIB!=="undefined"
                        ?WEAPON_LIB
                        :null,
                    type:"WEAPON"
                });

            });

        }

    }

    // =====================================================================
    // 🚫 BUILDER LOCK
    // Kapag may builder na (active / queued / deploying)
    // huwag na ulit isama ang builder sa production candidates.
    // =====================================================================

    if(
        expansion.totalBuilders>0||
        expansion.queuedBuilders>0||
        expansion.deployingBuilders>0
    ){

        allUnits=allUnits.filter(item=>{

            const tags=item.unit.unitTag||[];

            const isBuilder=
                tags.includes("builder")||
                tags.includes("founder")||
                tags.includes("can_build")||
                item.unit.structurePayload||
                item.unit.unitFunction==="tool";

            return !isBuilder;

        });

        console.log("[AI PRODUCE] Builder filtered from production list.",{
            active:expansion.totalBuilders,
            queued:expansion.queuedBuilders,
            deploying:expansion.deployingBuilders
        });

    }

    // =====================================================================
    // 2. COMMANDER OVERRIDE (SMART FILTER WITH STRICT TOOL BAN)
    // =====================================================================

    let focusedUnits=allUnits.filter(item=>{

        let tags=item.unit.unitTag||[];

        let isBuilder=
            tags.includes("can_build")||
            tags.includes("builder")||
            item.unit.unitFunction==="tool";

        let isArk=
            tags.includes("ark")||
            tags.includes("warship")||
            tags.includes("carrier");

        if(focusTag==="builder") return isBuilder;
        if(focusTag==="ark") return isArk;

        if(isBuilder||isArk) return false;

        if(focusTag==="scout")
            return tags.includes("scout")||tags.includes("recon");

        if(focusTag==="line")
            return tags.includes("tank")||
                tags.includes("heavy")||
                tags.includes("defender")||
                tags.includes("shield");

        return item.unit.unitFunction==="combat"||
            item.unit.unitFunction==="weapon";

    });

    // =====================================================================
    // 3. 🏦 STRICT SAVING LOGIC (Ang Utak ng Pag-iipon)
    // =====================================================================
    if (focusTag === 'ark') {
        let affordableArks = focusedUnits.filter(item => (item.unit.bitCost || 150) <= bits);
        
        if (affordableArks.length > 0) {
            affordableArks.sort((a,b) => {
                let scoreA = a.unit.arkRole === 'ASSAULT' ? (hasAssault ? 0 : 100) : (hasAssault ? 100 : 0);
                let scoreB = b.unit.arkRole === 'ASSAULT' ? (hasAssault ? 0 : 100) : (hasAssault ? 100 : 0);
                return scoreB - scoreA;
            });
            return {
                id: affordableArks[0].id,
                unit: affordableArks[0].unit,
                source: affordableArks[0].source
            };
        } else {
            console.log(`%c[AI-BANK] 🏦 ${aiId} is SAVING UP for a Mainframe! (Current Bits: ${bits})`, "color: #ffff00;");
            const cheapestArk = focusedUnits.reduce((a,b)=>{

                if(!a) return b;
                return (a.unit.bitCost||999999)<(b.unit.bitCost||999999)?a:b;

            },null);

            if(cheapestArk){

                console.log(
                    `[AI-BANK] Saving for ${cheapestArk.unit.name} (${bits}/${cheapestArk.unit.bitCost})`
                );

            }

            return {
                id:null,
                unit:null,
                source:null
            };
        }
    }

    let validUnits = focusedUnits.filter(item => (item.unit.bitCost || 150) <= bits);
    if (validUnits.length === 0) {
        validUnits = allUnits.filter(item => {
            let tags = item.unit.unitTag || [];
            let isBuilder = tags.includes('can_build') || tags.includes('builder') || item.unit.unitFunction === 'tool';
            let isArk = tags.includes('ark') || tags.includes('warship') || tags.includes('carrier');
            return !isBuilder && !isArk && (item.unit.bitCost || 150) <= bits; 
        });
    }

    if(validUnits.length === 0) return { id: null, source: null }; 

    // =====================================================================
    // 4. 🧠 SCORE BASED ON PERSONALITY & AI HINTS (WEAPON COUNTER)
    // =====================================================================
    validUnits.forEach(item => {
        item.score = Math.random() * 5; 

        const memory = AI_MEMORY[aiId];
        const counter = memory?.counterProfile;

        // --- 🔍 A. KUNIN ANG AI HINTS O I-GENERATE MULA SA WEAPON ACCURACY ---
        let hints = item.unit.aiHints || null;

        // Kung Weapon Unit ito, silipin ang WEAPON_LIB para sa base stats!
        if (item.unit.unitFunction === 'weapon' && typeof WEAPON_LIB !== 'undefined') {
            let actualWeapon = WEAPON_LIB[item.unit.weapon];
            
            if (actualWeapon) {
                if (!hints) hints = { counters: [], roles: [] };
                if (!hints.counters) hints.counters = [];

                // 🚨 AUTO-DETECT WEAKNESS: Kung mataas ang accuracy (hal. > 60), pilitin gawing counter!
                if (actualWeapon.accuracy) {
                    for (let targetType in actualWeapon.accuracy) {
                        if (actualWeapon.accuracy[targetType] >= 60 && !hints.counters.includes(targetType)) {
                            hints.counters.push(targetType); // e.g. Papasok si 'virus' dito kasi 73 ang accuracy niya!
                        }
                    }
                }
            }
        }

        // --- 🎯 B. I-APPLY ANG COUNTER WEIGHTS BASE SA MEMORY ---
        if (counter) {
            // Luma mong counter weight system (Kung buhay pa yung function)
            if (typeof getCounterWeight === 'function') {
                item.score += getCounterWeight(item.unit, counter);
            }

            // 🚨 BAGONG HINTS TRACKER (Cross-referencing sa Pokedex)
            if (hints && hints.counters) {
                if (memory && memory.enemyUnits) {
                    // I-scan lahat ng kalaban na naka-record sa memory ng AI
                    Object.values(memory.enemyUnits).forEach(enemy => {
                        let enemyTags = enemy.unitTag || [];
                        let enemyCorp = enemy.corpType || enemy.name?.toLowerCase() || '';

                        // Check kung may ka-match yung baril natin sa kalaban na 'to
                        let isCountered = hints.counters.some(c => 
                            enemyTags.includes(c) || enemyCorp.includes(c)
                        );

                        if (isCountered) {
                            // Bigyan ng Massive Boost base sa kung gaano kadalas makita ang kalaban
                            let sightings = enemy.sightings || 1;
                            item.score += (sightings * 50); 
                            console.log(`[AI-SMART-ARMORY] 🎯 ${aiId} boosted ${item.unit.name} (+${sightings*50} pts) dahil malakas ito laban sa ${enemy.name}!`);
                        }
                    });
                }
            }
        }
        
        // --- C. V2 PERSONALITY WEIGHTS ---
        if (profile && profile.unitWeights && item.unit.unitTag) {
            item.unit.unitTag.forEach(t => {
                if (profile.unitWeights[t]) {
                    item.score += (profile.unitWeights[t] * 10);
                }
            });
        }
        
        if (item.unit.tier && item.unit.tier > 0) {
            item.score += 30 * item.unit.tier;
        }
        
        item.score -= (item.unit.bitCost || 150) * 0.1; // Bawas score sa mamahalin para maging tipid nang onti
        if (focusTag && item.unit.unitTag) {

            const tags=item.unit.unitTag.map(t=>t.toLowerCase());

            if(tags.includes(focusTag.toLowerCase())){
                item.score+=300;
            }

        }
    });

    validUnits.sort((a,b) => b.score - a.score);
    return {
        id: validUnits[0].id,
        unit: validUnits[0].unit,
        source: validUnits[0].source
    };
}

function getAIMaxHubCount(aiId){

    let aiPlayerObj=gameState.playerSetup.find(p=>p.id===aiId);

    let maxHubs=1;

    if(aiPlayerObj&&aiPlayerObj.unlockedTechs){

        if(aiPlayerObj.unlockedTechs.includes("infra_v1"))maxHubs=2;
        if(aiPlayerObj.unlockedTechs.includes("infra_v2"))maxHubs=3;
        if(aiPlayerObj.unlockedTechs.includes("infra_v3"))maxHubs=4;

    }

    return maxHubs;

}

// ============================================================================
// 🧠 AI RESEARCH COMMANDER
// Dynamic Tech Evaluation v2 (AI Hints + Blackboard)
// ============================================================================
function getBestTechToResearch(aiId,aiDataWallet,profile,allowedTechs){

    const board=AI_BLACKBOARD[aiId];
    if(!board) return null;

    const validTechs=allowedTechs.filter(t=>t.costData<=aiDataWallet);
    if(!validTechs.length) return null;

    const playerObj=gameState.playerSetup.find(p=>p.id===aiId);
    const researched=playerObj?.unlockedTechs||[];

    // ============================================================
    // TECH COMBO
    // ============================================================

    if(profile.techComboId&&TECH_COMBO_LIB?.[profile.techComboId]){

        const combo=TECH_COMBO_LIB[profile.techComboId];

        const targetId=combo.find(id=>!researched.includes(id));

        if(targetId){

            const tech=validTechs.find(t=>t.id===targetId);

            if(tech){

                console.log(`[RESEARCH] ${aiId} follows combo -> ${tech.id}`);
                return tech;

            }

        }

    }

    const directive=typeof getPrimeDirective==="function"
        ?getPrimeDirective(aiId)
        :"EXPAND";

    let bestTech=null;
    let highestScore=-999999;

    for(const tech of validTechs){

        const knowledge=AI_TECH_KNOWLEDGE?.[tech.id];
        if(!knowledge) continue;

        let score=knowledge.totalScore;

        // ============================================================
        // DYNAMIC EVALUATION
        // ============================================================

        score+=evaluateTechValue(aiId,tech,board);

        // ============================================================
        // GAME PHASE
        // ============================================================

        switch(board.gamePhase){

            case "EARLY_GAME":
                score+=knowledge.earlyGame;
            break;

            case "MID_GAME":
                score+=knowledge.midGame;
            break;

            case "LATE_GAME":
                score+=knowledge.lateGame;
            break;

        }

        // ============================================================
        // PRIME DIRECTIVE
        // ============================================================

        switch(directive){

            case "ATTACK":
                score+=knowledge.attack;
            break;

            case "DEFEND":
                score+=knowledge.defense;
            break;

            case "EXPAND":
                score+=knowledge.infrastructure;
                score+=knowledge.mobility*0.4;
            break;

            case "EXPLORE":
                score+=knowledge.vision;
                score+=knowledge.mobility;
            break;

            case "BUILD_ARK":
                score+=knowledge.infrastructure;
                score+=knowledge.economy;
            break;

        }

        // ============================================================
        // MISSING UNIT TAGS
        // ============================================================

        if(board.missingTags?.length){

            knowledge.unlockTags.forEach(tag=>{

                if(board.missingTags.some(x=>x.tag===tag))
                    score+=120;

            });

        }

        // ============================================================
        // EXISTING ARMY
        // ============================================================

        knowledge.moduleTargets.forEach(tag=>{

            score+=(board.armyTags[tag]||0)*8;

        });

        // ============================================================
        // RESEARCH NEEDS
        // ============================================================

        if(board.research){

            if(board.research.needsDamage)
                score+=knowledge.attack;

            if(board.research.needsDefense)
                score+=knowledge.defense;

            if(board.research.needsMobility)
                score+=knowledge.mobility;

            if(board.research.needsEconomy)
                score+=knowledge.economy+knowledge.infrastructure;

        }

        // ============================================================
        // ECONOMY
        // ============================================================

        if(board.economy?.poor){

            score+=knowledge.infrastructure*0.50;
            score+=knowledge.economy;

        }

        if(board.economy?.rich){

            score+=knowledge.attack*0.35;
            score+=knowledge.unlockValue*0.30;

        }

        // ============================================================
        // RELAY DOCTRINE
        // ============================================================

        if(profile.relayDoctrine?.enabled){

            score+=knowledge.relay*profile.relayDoctrine.capturePriority;

        }

        // ============================================================
        // PERSONALITY
        // ============================================================

        score*=1+(profile.personality?.bravery||0)*0.15;
        score*=1+(profile.personality?.risk||0)*0.10;

        // ============================================================
        // STRATEGIC GOALS
        // ============================================================

        switch(directive){

            case"ATTACK":
                score*=1+(profile.strategicGoals?.assault||0);
            break;

            case"DEFEND":
                score*=1+(profile.strategicGoals?.defense||0);
            break;

            case"EXPAND":
                score*=1+(profile.strategicGoals?.expansion||0);
            break;

            case"EXPLORE":
                score*=1+(profile.strategicGoals?.exploration||0);
            break;

            case"BUILD_ARK":
                score*=1+(profile.strategicGoals?.economy||0);
            break;

        }

        // ============================================================
        // RANDOMNESS
        // ============================================================

        score+=Math.random()*5;

        console.log(
`[TECH SCORE]
${tech.id}
Score:${score.toFixed(1)}
Attack:${knowledge.attack}
Defense:${knowledge.defense}
Infra:${knowledge.infrastructure}
Economy:${knowledge.economy}
Unlock:${knowledge.unlockValue}`
        );

        if(score>highestScore){

            highestScore=score;
            bestTech=tech;

        }

    }

    if(bestTech){

        console.log(
`[RESEARCH COMMANDER]
AI:${aiId}
Directive:${directive}
Research:${bestTech.id}
Final:${highestScore.toFixed(1)}`
        );

    }

    return bestTech;

}

// ============================================================================
// 🧠 AI TECH ANALYZER
// Sinusukat kung gaano kahalaga ang isang tech sa current empire.
// ============================================================================

function evaluateTechValue(aiId,tech,board){

    let score=0;

    // ============================================================
    // 🧠 PRE-BUILT AI KNOWLEDGE
    // ============================================================

    const knowledge=AI_TECH_KNOWLEDGE?.[tech.id];

    if(knowledge){

        score+=knowledge.attack;
        score+=knowledge.defense;
        score+=knowledge.mobility;
        score+=knowledge.infrastructure;
        score+=knowledge.support;
        score+=knowledge.relay;
        score+=knowledge.economy;
        score+=knowledge.vision;
        score+=knowledge.moduleValue;
        score+=knowledge.unlockValue;
        score+=knowledge.empireValue;

    }

    // ============================================================
    // DYNAMIC BONUS
    // (Current game state lang ang chine-check dito)
    // ============================================================

    // ============================================================
    // UNLOCKED UNITS
    // ============================================================

    if(Array.isArray(tech.unlockUnits)){

        tech.unlockUnits.forEach(unit=>{

            score+=80;

            (unit.unitTag||[]).forEach(tag=>{

                if(board.missingTags.some(x=>x.tag===tag))
                    score+=90;

                if(board.profile?.unitWeights?.[tag])
                    score+=board.profile.unitWeights[tag]*8;

            });

        });

    }

    // ============================================================
    // EMPIRE BONUS
    // ============================================================

    if(tech.empireEffects){

        if(tech.empireEffects.maxProgramHub)
            score+=tech.empireEffects.maxProgramHub*140;

        if(tech.empireEffects.market)
            score+=90;

        if(tech.empireEffects.relayAura)
            score+=110;

    }

    return score;

}



// =====================================================================
// 📏 HELPER: GET CLOSEST DISTANCE
// PARA SAAN: Sumusukat ng hex/grid distance mula sa isang point papunta sa pinakamalapit na kalaban.
// =====================================================================
function getClosestDistance(c, r, entityList) {
    let minDist = 9999;
    for (let i = 0; i < entityList.length; i++) {
        let entity = entityList[i];
        // Gamitin ang iyong existing distance calculator (HexCube o Manhattan)
        let dist = getGridDistance(c, r, entity.c, entity.r);
        if (dist < minDist) {
            minDist = dist;
        }
    }
    return minDist;
}

// =====================================================================
// 🤖 CORE FUNCTION: executeAIProduce (UPGRADED TO V2 DOCTRINES)
// Ginagamit ito para bigyan ng logic ang AI sa pag gawa ng units sa 
// mga garrison hubs nila at pagbili ng Rush Orders sa Cloud Market.
// =====================================================================
async function executeAIProduce(aiId) {
    console.log(`[AI-PRODUCE] 🏭 Scanning Army and Program Hubs for ${aiId}...`);

    // =========================================================================
    // 🛠️ FUNCTION GUIDE: AI BANK INITIALIZATION (Faction-Strict Profile)
    // PARA SAAN: Sinisiguro na ang pipiliing profile ay galing lang sa 
    // sariling pamilya ng AI (halimbawa, BUG family = BUG profiles lang).
    // =========================================================================
    if (!gameState.aiBank) gameState.aiBank = {};
    if (!gameState.aiBank[aiId]) {
        
        // 1. Hanapin muna kung anong family ang AI na ito sa playerSetup
        let player = gameState.playerSetup.find(p => p.id === aiId);
        let familyId = (player && player.family && player.family.id) ? player.family.id.toUpperCase() : "SCRIPT"; // Fallback to SCRIPT kung wala
        
        let validPersonas = [];
        
        // 2. Kunin lang ang mga personas na kabilang sa family niya
        if (AI_PROFILE_LIB[familyId]) {
            let familyGroup = AI_PROFILE_LIB[familyId];
            for (let personaKey in familyGroup) {
                validPersonas.push(familyGroup[personaKey]);
            }
        }
        
        // Fallback incase mali ang ID
        if (validPersonas.length === 0) {
            console.warn(`[AI-COMMANDER] ⚠️ No profiles found for family ${familyId}. Falling back to default SCRIPT_AGGRESSIVE.`);
            validPersonas.push(AI_PROFILE_LIB.SCRIPT.AGGRESSIVE);
        }

        const randomProfile = validPersonas[Math.floor(Math.random() * validPersonas.length)];
        
        // Pinalitan ko ng profile.portraitPath para sure na may image.png ang AI commander natin
        gameState.aiBank[aiId] = { bits: 1000, data: 0, profile: randomProfile, currentFocus: 'infantry' }; 
        console.log(`[AI-COMMANDER] 🎖️ ${aiId} assigned: ${gameState.aiBank[aiId].profile.name} | Portrait: ${randomProfile.portraitPath}`);
    }

    let player = gameState.playerSetup.find(p => p.id === aiId);
    let unlockedTechs = player ? (player.unlockedTechs || []) : [];
    let hasMarketTech = unlockedTechs.includes('tech_server_market');

    let myBits = gameState.aiBank[aiId].bits;
    let myData = gameState.aiBank[aiId].data; 
    // =====================================================
    // 🧠 STRATEGIC PLAN MEMORY
    // =====================================================
    const planMemory = initAIPlanMemory(aiId);

    const reservedBits = planMemory.reserveBits || 0;
    const reservedData = planMemory.reserveData || 0;

    let spendableBits = myBits;
    let spendableData = myData;

    // Normal operation, huwag gagalawin ang reserved budget
    if (planMemory.productionGoal) {
        spendableBits = Math.max(0, myBits - reservedBits);
    }

    if (planMemory.researchGoal) {
        spendableData = Math.max(0, myData - reservedData);
    }

    // Emergency override
    let board = AI_BLACKBOARD[aiId];

    if (board && board.dangerLevel > 100) {
        spendableBits = myBits;
        spendableData = myData;

        console.log("[STRATEGIC] Emergency Override - Reserve Released.");
    }
    let myProfile = gameState.aiBank[aiId].profile;
    let currentFocus = gameState.aiBank[aiId].currentFocus || 'combat';

    let armyCount = { combat: 0, weapon: 0, tool: 0 };
    let currentHubs = 0; 
    const allowedDeck = typeof getAvailableProductionList === 'function' ? getAvailableProductionList(aiId) : [];
    console.log("[AI PRODUCE] Allowed Deck =",allowedDeck);

    console.log(
    "[AI PRODUCE] Unit Count:",
    allowedDeck.units?.length,
    "Tool Count:",
    allowedDeck.tools?.length
    );

    console.log(
    "[TECH UNLOCK]",
    player?.unlockedTechs
    );
    //console.log(
     //   "[DECK RAW]",
      //  JSON.stringify(allowedDeck,null,2)
    //);
    
    // =====================================================================
    // 🖨️ 2. MASS PRODUCTION LOGIC (Factory Queuing)
    // Dito kumukuha ng units for normal build time ang AI sa kanyang hubs.
    // =====================================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (!tile || !tile.structure || tile.structure.owner !== aiId) continue;
            let struct = tile.structure;

            if (struct.isGarrison) {
                if (!struct.productionQueue) struct.productionQueue = [];

                // A. RESEARCH DEPARTMENT
                let isAlreadyResearching = struct.researchJob != null;
                if (!isAlreadyResearching) {
                    let availableTechs = getAvailableTechs(aiId); 
                    let bestTech=null;

                    if(planMemory.researchGoal){

                        console.log(
                            "[AI RESEARCH PLAN]",
                            planMemory.researchGoal
                        );

                        bestTech=TECH_LIB?.[
                            planMemory.researchGoal.target
                        ];
                        console.log(
                        "[TECH LOOKUP]",
                        planMemory.researchGoal.target,
                        bestTech
                        );

                    }else{

                        bestTech=getBestTechToResearch(
                            aiId,
                            spendableData,
                            myProfile,
                            availableTechs
                        );

                    }
                    
                    
                    if(
                            bestTech &&
                            spendableData>=bestTech.costData
                        ){ 
                        spendableData-=bestTech.costData;
                        struct.researchJob = {
                            isTech: true,
                            techId: bestTech.id,
                            unit: bestTech, 
                            turnsLeft: bestTech.costTurn
                        };
                        if(
                            planMemory.researchGoal &&
                            bestTech.id===planMemory.researchGoal.target
                        ){

                            console.log(
                                `[STRATEGIC] Research Goal Completed -> ${bestTech.name}`
                            );

                            planMemory.researchGoal=null;
                            planMemory.reserveData=0;

                        }
                        console.log(`[AI-RESEARCH] 🧠 ${aiId} queued PROTOCOL: ${bestTech.name} | DATA left: ${myData}`);
                    }
                }

                // B. UNIT PRODUCTION 
                let maxRegularQueue = 5;
                let hubMaxCapacity = struct.garrisonSlots || 5;

                console.log("[PRODUCE LOOP]",{
                    queue:struct.productionQueue.length,
                    hubCapacity:hubMaxCapacity,
                    inside:struct.container?.length||0,
                    queuedUnits:struct.productionQueue.length
                });

                // PARA SAAN: Loop ito para i-check at punuin ang production queue hanggang sa max limit.
                while (struct.productionQueue.length < maxRegularQueue) {
                    let currentInsideCount = struct.container ? struct.container.length : 0;
                    let currentlyQueuedUnits = struct.productionQueue.length;
                    
                    // PARA SAAN: Tinitiyak na hindi lalampas sa physical limit ng Hub ang mga units.
                    if ((currentInsideCount + currentlyQueuedUnits) >= hubMaxCapacity) {
                        console.log(`[AI-PRODUCE] 🛑 Hub Physically FULL (Inside: ${currentInsideCount}, Queued: ${currentlyQueuedUnits}). Cannot queue more.`);
                        break; 
                    }
                    
                    let hasPendingCarrier = struct.container?.some(u => u.cargoSlot !== undefined) || struct.productionQueue.some(job => job.unit && job.unit.cargoSlot !== undefined);
                    let hasAssault = struct.container?.some(u => u.id === 'ark_mainframe_assault') || struct.productionQueue.some(job => job.unit && job.unit.id === 'ark_mainframe_assault');
                    
                    let decision = null;

                    console.log("[PRODUCE] Entering decision phase");

                    // =====================================================
                    // 🧠 PHASE 4 : Strategic Goal Resolver
                    // PARA SAAN: Tinitignan kung kailangan pa ba ng AI ng Ark base sa army report at needs.
                    // =====================================================
                    if(planMemory.productionGoal){
                        const report=board?.armyReport||{};
                        const need=board?.armyNeed||{};
                        const goalTag=(planMemory.productionGoal.tag||"").toLowerCase();

                        // -------------------------------------------------
                        // Ark Requests
                        // -------------------------------------------------
                        if(goalTag==="ark"){
                            const reconNeed=need.reconArk||0;
                            const assaultNeed=need.assaultArk||0;
                            const supplyNeed=need.supplyArk||0;

                            if(reconNeed<=0 && assaultNeed<=0 && supplyNeed<=0){
                                console.log("[PRODUCTION] Ark no longer needed.");
                                planMemory.productionGoal=null;
                                planMemory.reserveBits=0;
                            }
                        }
                    }

                    // =====================================================
                    // 🧠 PHASE 8.5 Goal Driven Production
                    // PARA SAAN: Kinukuha ang unit template na tutugma sa strategic goal ng AI.
                    // =====================================================
                    if(planMemory.productionGoal){
                        decision=findProductionGoal(aiId, planMemory.productionGoal, allowedDeck);
                        if(decision){
                            console.log(`[GOAL PRODUCER] Executing Goal -> ${planMemory.productionGoal.name}`);
                        }
                    }

                    console.log("[PRODUCE] Goal decision =",decision);

                    // fallback
                    // PARA SAAN: Kung walang specific goal, kukuha ng best unit na pasok sa budget at sitwasyon.
                    if(!decision){
                        decision=getBestUnitToBuild(aiId, spendableBits, myProfile, armyCount, currentHubs, hasPendingCarrier, hasAssault, currentFocus, allowedDeck);
                    }

                    console.log("[PRODUCE RESULT]",decision);
                    
                    if (!decision || !decision.id) break; 

                    let unitTemplate=decision.unit;

                    if(!unitTemplate){
                        console.warn("[AI PRODUCE] decision.unit missing!", decision);
                        break;
                    }

                    // 🚨 TINANGGAL: Ark Limit Execution ("May Ark na sa Hub. Bawal mag-stack...")
                    // Hinahayaan na natin siyang mag-queue kahit may Ark na, dahil normal unit na ang turing sa kanya.

                    console.log("[AI PRODUCE] Selected:", unitTemplate.id, unitTemplate.name, unitTemplate.unitTag, "ReqTech:", unitTemplate.reqTech);

                    // PARA SAAN: Ibabawas ang bits, i-aapply ang tech mods, at ipapasok na sa productionQueue.
                    if(spendableBits >= (unitTemplate.bitCost || 150)) {
                        myBits -= (unitTemplate.bitCost || 150);
                        spendableBits -= (unitTemplate.bitCost || 150);

                        armyCount[unitTemplate.unitFunction]++;
                        
                        let newUnit = JSON.parse(JSON.stringify(unitTemplate));
                        newUnit.owner = aiId;
                        
                        if (typeof applyTechModifiersToUnit === 'function') {
                            newUnit = applyTechModifiersToUnit(newUnit, aiId);
                        }
                        if (typeof newUnit.weapon === 'string') {
                            if (typeof WEAPON_LIB !== 'undefined' && WEAPON_LIB[newUnit.weapon]) {
                                newUnit.weapon = JSON.parse(JSON.stringify(WEAPON_LIB[newUnit.weapon]));
                            } else {
                                newUnit.weapon = { attackRange: 1, name: "Missing Weapon", damage: 5, hitCount: 1 };
                            }
                        }

                        // Siguraduhing may valid image map source bago i-queue
                        newUnit.imageSource = newUnit.imageSource || 'assets/units/default_error.png';

                        struct.productionQueue.push({
                            unit: newUnit, 
                            turnsLeft: unitTemplate.turnCost || 1
                        });

                        // =====================================================
                        // 🎯 CHECK KUNG COMPLETED NA ANG PRODUCTION GOAL
                        // PARA SAAN: Nililinis o pinapalitan ang planMemory.productionGoal kapag nakuha na ang target unit.
                        // =====================================================
                        let isGoalCompleted = false;

                        if (planMemory.productionGoal) {
                            let pGoalTag = planMemory.productionGoal.tag ? planMemory.productionGoal.tag.toLowerCase() : null;
                            let pGoalTarget = planMemory.productionGoal.target;
                            
                            let uTags = newUnit.unitTag || [];
                            let uFunc = newUnit.unitFunction ? newUnit.unitFunction.toLowerCase() : "";

                            if (pGoalTarget && newUnit.id === pGoalTarget) {
                                isGoalCompleted = true;
                            } else if (pGoalTag) {
                                let isTagMatch = uTags.includes(pGoalTag);
                                let isFuncMatch = (uFunc === pGoalTag);
                                let isCombatAlias = (pGoalTag === 'combat' && (uTags.includes('infantry') || uTags.includes('sniper') || uTags.includes('assault') || uTags.includes('heavy') || uTags.includes('line')));

                                if (isTagMatch || isFuncMatch || isCombatAlias) {
                                    isGoalCompleted = true;
                                }
                            }
                        }

                        if (isGoalCompleted) {
                            // 🚨 TINANGGAL: "Fill Ark" override logic. 
                            // Kapag tapos na ang goal na Ark, clear na lang ang memory tulad ng normal combat unit.
                            console.log(`[STRATEGIC] Goal Completed -> ${planMemory.productionGoal.name || newUnit.name}`);
                            planMemory.productionGoal = null;
                            planMemory.reserveBits = 0;
                        }

                        console.log(`   ➔ [AI-PRINT] 🖨️ Queued: ${newUnit.name} | BITS left: ${myBits}`);
                        try { let prodSfx = new Audio('assets/sound/Blip6.ogg'); prodSfx.volume = 0.5; prodSfx.play(); } catch (e) {}
                        await sleep(200);
                    } else {
                        break; 
                    }
                }
            }
        }
    }

    // =====================================================================
    // 🛒 3. CLOUD MARKET PURCHASING LOGIC (RUSH ORDERS - V2 INTEGRATED)
    // Dito tayo nag update! Babasahin na nito yung `unitWeights` at goals.
    // =====================================================================
    if (hasMarketTech) {
        let aiDifficulty = gameState.difficulty || 'HARD'; 
        let marketStock = typeof window.getCloudMarketStock === 'function' ? window.getCloudMarketStock() : [];

        if (marketStock && marketStock.length > 0) {
            let buyLimit = 0;
            let willBuy = false;

            // Budget limit scaling depende sa strategic goals at difficulty
            let economyFocus = myProfile.strategicGoals ? myProfile.strategicGoals.economy : 0.5;

            switch (aiDifficulty) {
                case 'EASY':
                    if (Math.random() < 0.3) { willBuy = true; buyLimit = 1; } break;
                case 'NORMAL':
                    if (myBits > 500 * (2 - economyFocus)) { willBuy = true; buyLimit = 2; } break;
                case 'HARD':
                    if (myBits > 400 * (2 - economyFocus)) { willBuy = true; buyLimit = 3; } break;
                case 'EXPERT':
                    if (myBits > 300) { willBuy = true; buyLimit = 4; } break;
                case 'HELL':
                    willBuy = true; buyLimit = 99; break;
            }

            if (willBuy) {
                console.log(`[CLOUD MRKT] 🤖 AI ${aiId} scanning market. Budget: ${myBits} | Eco Focus: ${economyFocus}`);
                
                while (buyLimit > 0 && myBits > 0) {
                    let availableHub = null;
                    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
                        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                            let tile = mapData[r][c];
                            if (tile && tile.structure && tile.structure.owner === aiId && tile.structure.isGarrison) {
                                if (!tile.structure.productionQueue) tile.structure.productionQueue = [];
                                
                                let insideCount = tile.structure.container ? tile.structure.container.length : 0;
                                let queuedCount = tile.structure.productionQueue.filter(job => !job.isTech).length;
                                let maxCap = tile.structure.garrisonSlots || 5;

                                if (tile.structure.productionQueue.length < 5 && (insideCount + queuedCount) < maxCap) {
                                    availableHub = tile.structure;
                                    break;
                                }
                            }
                        }
                        if (availableHub) break;
                    }
                    
                    if (!availableHub) {
                        console.log(`[CLOUD MRKT] ⚠️ ${aiId} has no available hubs for rush orders.`);
                        break; 
                    }

                    let affordableItems = marketStock.filter(item => item.stock > 0 && item.currentPrice <= spendableBits);
                    if (affordableItems.length === 0) break; 

                    let currentDirective = typeof getPrimeDirective === 'function' ? getPrimeDirective(aiId) : 'ATTACK';
                    let currentPlan = typeof generateGOAPPlan === 'function' ? generateGOAPPlan(aiId, currentDirective) : [];
                    
                    let shoppingList = [];
                    
                    // Default Tags base sa GOAP Plan
                    if (currentPlan.includes('SPAWN_SCOUT') || currentPlan.includes('SEND_RECON')) shoppingList.push('scout', 'recon');
                    if (currentPlan.includes('SPAWN_DEFENDER') || currentPlan.includes('DEFEND_FRONTLINE')) shoppingList.push('shield', 'tank', 'blocker', 'heavy'); 
                    if (currentPlan.includes('SPAWN_COMBAT') || currentPlan.includes('ASSAULT_TARGET')) shoppingList.push('infantry', 'sniper', 'assault', 'line'); 
                    // 🚨 STRICT CHECK: Idadagdag lang ang builder tags kung ZERO talaga ang current builders niya
                    if (currentPlan.includes('SPAWN_BUILDER')) {
                        let expansionStatus = typeof getAIExpansionStatus === 'function' ? getAIExpansionStatus(aiId) : null;
                        if (expansionStatus && expansionStatus.needsExpansion && expansionStatus.totalBuilders === 0) {
                            shoppingList.push('builder', 'tool', 'engineer');
                        }
                    }
                    if (planMemory?.productionGoal?.tag?.toLowerCase() === 'ark') shoppingList.push('ark');

                    // 🚨 AI V2 OVERRIDES & DOCTRINES
                    let isScript = myProfile && myProfile.id && myProfile.id.startsWith('SCRIPT');
                    if (isScript) {
                        if (currentPlan.includes('SPAWN_EMITTER')) shoppingList.push('aura_emitter');
                        if (currentPlan.includes('SPAWN_DETECTOR')) shoppingList.push('emit_detector');
                    }

                    // 🚨 GREEDY SECTOR EXPANSION FIX
                    // Kapag nasa expansion mode ang Greedy AI, kailangan nito ng engineer at carrier truck para mag-tayo ng base.
                    if (myProfile.id === 'SCRIPT_GREED' && currentPlan.includes('EXPANSION_MISSION')) {
                        shoppingList.push('engineer', 'carrier_truck');
                        console.log(`[AI-TACTICS] 🚚 Greedy Sector Expansion! Prioritizing Engineer & Carrier Truck.`);
                    }

                    // =========================================================
                    // 🔫 WEAPON ADAPTATION / COUNTER LOGIC
                    // PARA SAAN: Tinitignan kung may na-detect na dominant faction
                    // sa kalaban ang ai memory. Kung meron at naka-flag ang needWeaponSwap,
                    // bibilhin nito ang unit na may tag na "weapon" o pam-patay sa specific faction.
                    // =========================================================
                    let aiMemory = typeof getAIMemory === 'function' ? getAIMemory(aiId) : {};
                    if (aiMemory.counterProfile && aiMemory.counterProfile.needWeaponSwap) {
                        let domFaction = aiMemory.counterProfile.dominantFaction; // Halimbawa: "DATA"
                        
                        // Idadagdag ang generic "weapon" tag at ang specific killer tag (e.g., "anti_data")
                        // Siguraduhin mo lang pre na yung "weapon function unit" mo sa unit_data.js ay may tag na "weapon" o "anti_data" (o kung anuman ang faction)
                        shoppingList.push('weapon', `anti_${domFaction.toLowerCase()}`);
                        
                        console.log(`[CLOUD MRKT] 🔫 Threat Detected: ${domFaction}. Prioritizing weapon modules to counter.`);
                    }

                    // =========================================================
                    // E. V2 WEIGHTED SCORING SYSTEM (The TCG Draft Logic)
                    // =========================================================
                    affordableItems.sort((a, b) => {
                        let aScore = 0; 
                        let bScore = 0;
                        
                        let aTags = a.unit.unitTag || [];
                        let bTags = b.unit.unitTag || [];
                        const desiredArkRole = normalizeArkRole(planMemory?.productionGoal?.arkRole);

                        // 1. PRIME DIRECTIVE BONUS (Nasa GOAP plan ba?)
                        if (shoppingList.some(tag => aTags.includes(tag))) aScore += 500;
                        if (shoppingList.some(tag => bTags.includes(tag))) bScore += 500;

                        if (desiredArkRole) {
                            if (isArkCandidate(a.unit)) {
                                const roleA = normalizeArkRole(a.unit.arkRole);
                                if (roleA === desiredArkRole) aScore += 1000;
                                else if (desiredArkRole === 'RECON' && roleA === 'TRANSPORT') aScore += 300;
                            }

                            if (isArkCandidate(b.unit)) {
                                const roleB = normalizeArkRole(b.unit.arkRole);
                                if (roleB === desiredArkRole) bScore += 1000;
                                else if (desiredArkRole === 'RECON' && roleB === 'TRANSPORT') bScore += 300;
                            }
                        }

                        // 2. V2 UNIT WEIGHTS INTEGRATION
                        // Dito papasok yung dictionary points natin mula sa profile!
                        if (myProfile.unitWeights) {
                            aTags.forEach(tag => {
                                aScore += (myProfile.unitWeights[tag] || 0) * 10;
                            });
                            bTags.forEach(tag => {
                                bScore += (myProfile.unitWeights[tag] || 0) * 10;
                            });
                        }

                        // 3. TIE-BREAKER: Kunin ang mas mahal for higher tier quality
                        if (aScore === bScore) {
                            return b.currentPrice - a.currentPrice; 
                        }
                        
                        return bScore - aScore; 
                    });

                    let chosenItem = affordableItems[0];

                    // Process Payment & Express Queue
                    myBits -= chosenItem.currentPrice;
                    spendableBits -= chosenItem.currentPrice;
                    chosenItem.stock -= 1;
                    buyLimit -= 1;

                    let newUnit = JSON.parse(JSON.stringify(chosenItem.unit));
                    newUnit.owner = aiId;
                    newUnit.restState = true;
                    
                    if (typeof applyTechModifiersToUnit === 'function') {
                        newUnit = applyTechModifiersToUnit(newUnit, aiId);
                    }

                    availableHub.productionQueue.push({
                        unit: newUnit, 
                        turnsLeft: 1 // Express Delivery!
                    });

                    console.log(`   ➔ [CLOUD RUSH] 💨 V2 Purchased: ${newUnit.name} | Score Priority! Price: ${chosenItem.currentPrice}`);
                    
                    try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                    if (typeof sleep === 'function') await sleep(100);
                }
            }
        }
    } else {
        console.log(`[CLOUD MRKT] 🔒 AI ${aiId} needs 'tech_server_market' tech.`);
    }
    
    // Save state back to bank
    gameState.aiBank[aiId].bits = myBits;
    gameState.aiBank[aiId].data = myData;
}

// =========================================================================
// 🗺️ STEP 1: INFLUENCE MAP GENERATOR (WITH CACHE & SMART RESET)
// =========================================================================

// =========================================================================
// 🗺️ AI INFLUENCE MAP SYSTEM (ai_influence_map.js)
// GUMAGAMIT: Grid Scanning, Heat Decay, Terrain Awareness, & Traffic Control
// =========================================================================

window.INFLUENCE_CACHE = window.INFLUENCE_CACHE || {
    isDirty: true,
    lastAiId: null,
    heatTiles: []
};

function generateInfluenceMap(aiId) {
    if (!INFLUENCE_CACHE.isDirty && INFLUENCE_CACHE.lastAiId === aiId) {
        return; 
    }

    console.log(`[AI MAP] 🧠 Generating FRESH Influence Heat Map para kay ${aiId}...`);

    const checkImpassable = (tile) => {
        if (!tile || !tile.type) return false;
        return (tile.type === T_TYPE.MOUNTAIN || tile.type === T_TYPE.SEA || tile.type === T_TYPE.VOID) || 
               (tile.type.name === 'MOUNTAIN' || tile.type.name === 'SEA' || tile.type.name === 'VOID');
    };

    // ====================================================================
    // 1. ⚡ SMART RESET & TERRAIN TAGGING
    // ====================================================================
    if (INFLUENCE_CACHE.heatTiles.length > 0) {
        for (let pos of INFLUENCE_CACHE.heatTiles) {
            let tile = mapData[pos.r]?.[pos.c];
            if (tile) {
                let isImpassable = checkImpassable(tile);
                let barrierScore = isImpassable ? 100 : 0;
                tile.influence = { danger: 0, supply: 0, safe: 0, objective: 0, repair: 0, territory: 0, barrier: barrierScore, aura: 0, support: 0, command: 0 };
                tile.traffic = 0; 
                tile.trafficClass = 'COLD';
                tile.hasHeat = false; 
            }
        }
        INFLUENCE_CACHE.heatTiles = []; 
    } else {
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                if (mapData[r][c]) {
                    let tile = mapData[r][c];
                    let isImpassable = checkImpassable(tile);
                    tile.influence = { danger: 0, supply: 0, safe: 0, objective: 0, repair: 0, territory: 0, barrier: isImpassable ? 100 : 0, aura: 0, support: 0, command: 0 };
                    tile.traffic = 0; 
                    tile.trafficClass = 'COLD';
                    tile.hasHeat = false;
                }
            }
        }
    }

    // ====================================================================
    // 2. 📡 SCAN THE MAP PARA MAGLAGAY NG DYNAMIC HEAT & TRAFFIC
    // ====================================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            // =========================================================
            // 🚨 BAGO: VISION & RADAR CHECK (ANTI-CHEAT PARA SA HEAT)
            // =========================================================
            let isVisible = false;
            let isExplored = false;
            
            if (typeof gameState !== 'undefined' && gameState.visionMap && gameState.visionMap[aiId] && gameState.visionMap[aiId][r]) {
                isVisible = (gameState.visionMap[aiId][r][c] === 2); 
                isExplored = (gameState.visionMap[aiId][r][c] > 0); 
            }
            
            let hasPing = false;
            if (typeof gameState !== 'undefined' && gameState.radarPings && gameState.radarPings[aiId]) {
                hasPing = gameState.radarPings[aiId].some(ping => ping.c === c && ping.r === r);
            }
            
            let aiHasVision = isVisible || hasPing;

            // =========================================================
            // 🛑 ENEMY HEAT (DANGER / TERRITORY) - ONLY IF VISIBLE!
            // =========================================================
            if (aiHasVision) {
                // Makikita lang ang danger kung nakikita ng AI o may radar ping!
                if (tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId && tile.units[0].owner !== 'NEUTRAL') {
                    applyHeat(c, r, 'danger', 20, 2); 
                }
                
                if (tile.structure && tile.structure.owner !== aiId && tile.structure.owner !== 'NEUTRAL') {
                    applyHeat(c, r, 'danger', 15, 2);
                    applyHeat(c, r, 'territory', -50, 6); // Base ng kalaban, iwasan (kung nakita na)
                }
            }

            // =========================================================
            // 🟡 OBJECTIVE HEAT (NEUTRAL/ENEMY RELAYS)
            // =========================================================
            // Para puntahan ang objective, dapat at least na-explore na nila dati (isExplored) o visible ngayon.
            if (isExplored || aiHasVision) {
                if (tile.structure && (tile.structure.owner === 'NEUTRAL' || tile.structure.owner !== aiId)) {
                    applyHeat(c, r, 'objective', 40, 2);
                }
            }

            // =========================================================
            // 🟢 ALLY HEAT (SAFE, SUPPLY, REPAIR, AURA) - ALWAYS ON!
            // =========================================================
            // Alam ng AI kung nasaan ang mga base at tropa niya kahit walang specific vision check.
            
            // Captured Relays / Outposts
            if (tile.structure && tile.structure.owner === aiId && !tile.structure.isGarrison && !tile.structure.isMainframe) {
                applyHeat(c, r, 'safe', 30, 3);        
                applyHeat(c, r, 'supply', 20, 2);      
                applyHeat(c, r, 'territory', 50, 4);   
            }

            // Supply Hubs
            if (tile.structure && tile.structure.owner === aiId && tile.structure.targetType === 'SUPPLY') {
                applyHeat(c, r, 'supply', 50, 3);
            }

            // Pink Zone (Garrison/Mainframe)
            if (tile.structure && tile.structure.owner === aiId && (tile.structure.isGarrison || tile.structure.isMainframe)) {
                applyHeat(c, r, 'repair', 60, 2);
                applyHeat(c, r, 'territory', 100, 7); 
                applyTrafficHeat(c, r, 50, 2); 
            }

            // Units (Safe, Traffic, Aura)
            if (tile.units && tile.units.length > 0) {
                applyTrafficHeat(c, r, 10, 1); // Traffic is real-time physical space

                if (tile.units[0].owner === aiId) {
                    let ally = tile.units[0];
                    let isFrontliner = ally.unitTag && (ally.unitTag.includes('heavy') || ally.unitTag.includes('blocker') || ally.isArk);
                    
                    let safeHeat = isFrontliner ? 35 : 15;
                    let safeRadius = isFrontliner ? 3 : 2; 

                    applyHeat(c, r, 'safe', safeHeat, safeRadius);

                    if (ally.modules && ally.modules.length > 0) {
                        ally.modules.forEach(modId => {
                            let mod = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[modId] : null;
                            if (mod && mod.type === 'AURA_EMITTER') {
                                let auraRange = mod.auraRange || 2;
                                applyHeat(c, r, 'aura', 40, auraRange);
                            }
                        });
                    }
                }
            }

            // 🏔️ BARRIER AURA
            if (checkImpassable(tile)) {
                applyHeat(c, r, 'barrier', 20, 1);
            }
        }
    }

    INFLUENCE_CACHE.isDirty = false;
    
    if (typeof generateMobileSupportHeat === 'function') {
        generateMobileSupportHeat(aiId);
    }
    
    INFLUENCE_CACHE.lastAiId = aiId;
}

// ============================================================================
// 🚦 TRAFFIC SYSTEM (Anti-Kumpulan Engine)
// Gumagawa ng "Trapik" na babasahin ng getBestMoveTarget para umiwas!
// ============================================================================
function applyTrafficHeat(cx, cy, amount, radius) {
    for (let r = -radius; r <= radius; r++) {
        for (let c = -radius; c <= radius; c++) {
            let tr = cy + r;
            let tc = cx + c;
            
            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                let dist = Math.max(Math.abs(c), Math.abs(r)); 
                let heat = amount - (dist * 5); 
                
                if (heat > 0 && mapData[tr][tc]) {
                    let tile = mapData[tr][tc];
                    tile.traffic = (tile.traffic || 0) + heat;
                    
                    // Update Traffic Class
                    if (tile.traffic > 60) tile.trafficClass = 'HOT';
                    else if (tile.traffic > 30) tile.trafficClass = 'WARM';
                    else tile.trafficClass = 'COLD';
                    
                    if (!tile.hasHeat) {
                        tile.hasHeat = true;
                        INFLUENCE_CACHE.heatTiles.push({ r: tr, c: tc });
                    }
                }
            }
        }
    }
}

// ============================================================================
// 🌡️ INFLUENCE HELPER (FIXED NEGATIVE AURA)
// ============================================================================
function applyHeat(cx, cy, type, amount, radius) {
    for (let r = -radius; r <= radius; r++) {
        for (let c = -radius; c <= radius; c++) {
            let tr = cy + r;
            let tc = cx + c;
            
            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                let dist = Math.max(Math.abs(c), Math.abs(r)); 
                let finalHeat = 0;

                // 🚨 FIX: Tamang computation para hindi maghalo ang Positive at Negative
                if (amount > 0) {
                    finalHeat = amount - (dist * 5); // Bumababa habang lumalayo
                    if (finalHeat < 0) finalHeat = 0; // Safety guard
                } else if (amount < 0) {
                    finalHeat = amount + (dist * 5); // Umaangat papuntang 0 habang lumalayo (-50, -45, -40...)
                    if (finalHeat > 0) finalHeat = 0; // Safety guard
                }
                
                // Kapag may natirang heat at valid ang tile
                if (finalHeat !== 0 && mapData[tr][tc]) {
                    let tile = mapData[tr][tc];
                    
                    if (!tile.influence) {
                        tile.influence = { danger: 0, supply: 0, safe: 0, objective: 0, repair: 0, territory: 0, barrier: 0, aura: 0, support: 0, command: 0 };
                    }
                    
                    tile.influence[type] += finalHeat;

                    if (!tile.hasHeat) {
                        tile.hasHeat = true;
                        INFLUENCE_CACHE.heatTiles.push({ r: tr, c: tc });
                    }
                }
            }
        }
    }
}

// ============================================================================
// 🚑 PHASE 6.2 - MOBILE SUPPORT / REPAIR HEAT (BALANCED)
// ============================================================================
function generateMobileSupportHeat(aiId){
    for(let r=0;r<GRID_CFG.TOTAL_ROWS;r++){
        for(let c=0;c<GRID_CFG.TOTAL_COLS;c++){

            const tile=mapData[r][c];
            if(!tile||!tile.units) continue;

            for(const unit of tile.units){
                if(unit.owner!==aiId) continue;

                // 🚑 MOBILE REPAIR
                if(unit.repairBay||unit.canRepair){
                    applyHeat(c,r,"repair",20,2);
                }

                // 📦 MOBILE SUPPLY
                if(unit.resupplyBay||unit.canSupply){
                    applyHeat(c,r,"supply",20,2);
                }

                // 🚢 MOBILE COMMAND
                if(unit.isArk){
                    if(unit.arkRole==="ASSAULT"){
                        // 🚨 BAGO: Itinaas ko ang Command Heat (30, radius 3) 
                        // Para mas malayo ang abot niya at mas madaling sumunod ang mga ATK units
                        applyHeat(c,r,"command",30,3);
                    }

                    if(unit.arkRole==="SUPPLY"){
                        applyHeat(c,r,"repair",15,2);
                        applyHeat(c,r,"supply",15,2);
                    }
                }

            }
        }
    }
}

// =========================================================================
// 🔍 TACTICAL HELPERS & GLOBAL RADAR (UPGRADED PARA SA STRUCTURES)
// =========================================================================

// 🚨 BAGONG HELPER: Find Escort Target sa Mapa
function findFriendlyCarrierGlobal(startC, startR, aiId) {
    let nearestCarrier = null;
    let minDist = 9999;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                let carrier = tile.units.find(u => u.owner === aiId && u.cargoSlot !== undefined);
                if (carrier) {
                    let dist = getDistance(startC, startR, c, r);
                    if (dist < minDist) {
                        minDist = dist;
                        nearestCarrier = { c: c, r: r, target: carrier };
                    }
                }
            }
        }
    }
    return nearestCarrier;
}

// =========================================================================
// 👁️ HELPER: SHARED FACTION VISION CHECKER
// =========================================================================
// FUNCTION: Tinitignan kung ang isang tile ay nakikita ng KAHIT SINONG unit ng faction natin.
function isTileVisibleToFaction(targetC, targetR, aiId) {
    let aiUnits = typeof getAllUnitsByOwner === 'function' ? getAllUnitsByOwner(aiId) : [];
    
    for (let unit of aiUnits) {
        let pos = findUnitPosition(unit);
        if (pos) {
            let vision = unit.VisionRange || 3;
            // Kung pasok sa vision range ng KAHIT ISANG kakampi, visible ito!
            if (getDistance(pos.c, pos.r, targetC, targetR) <= vision) {
                return true; 
            }
        }
    }
    return false; // Wala sa shared vision (Fog of War)
}

// =========================================================================
// 🔍 UPGRADED: scanForEnemies (Structure Awareness)
// File: ai_logic.js
// =========================================================================
// =========================================================================
// 📡 OPTIMIZED RADAR & VISION SCANNER (scanForEnemies)
// =========================================================================
// =========================================================================
// 📡 OPTIMIZED RADAR & VISION SCANNER v2 (FAST + LOW LOG SPAM)
// =========================================================================
const DEBUG_AI_SCAN=false;

function scanForEnemies(cx,cy,range,aiId){

    if(DEBUG_AI_SCAN)console.time("scanForEnemies");

    const enemies=[];
    const spottedEnemies=[];

    const startRow=mapData[cy];
    const startTile=startRow?startRow[cx]:null;

    const stats=
        (startTile&&typeof getStackStats==="function")
        ?getStackStats(startTile.units,aiId,cx,cy)
        :null;

    const vision=Math.max(range||0,stats?.vision||3);
    const scanLevel=stats?.scn||0;

    const ROWS=GRID_CFG.TOTAL_ROWS;
    const COLS=GRID_CFG.TOTAL_COLS;
    const maxVisionSq=vision*vision;

    for(let dy=-vision;dy<=vision;dy++){

        const tr=cy+dy;

        if(tr<0||tr>=ROWS)continue;

        const row=mapData[tr];

        if(!row)continue;

        for(let dx=-vision;dx<=vision;dx++){

            const tc=cx+dx;

            if(tc<0||tc>=COLS)continue;

            const distSq=(dx*dx)+(dy*dy);

            if(distSq>maxVisionSq&&scanLevel===0)
                continue;

            const tile=row[tc];

            if(!tile)continue;

            const visible=(distSq<=maxVisionSq);

            let radarDetect=false;

            if(tile.units&&tile.units.length){

                radarDetect=
                    scanLevel>=
                    (tile.units[0].DTC||1);

            }

            if(!visible&&!radarDetect)
                continue;

            let enemyUnit=null;

            if(tile.units){

                for(let i=0;i<tile.units.length;i++){

                    const u=tile.units[i];

                    if(
                        u.owner!==aiId&&
                        u.owner!=="NEUTRAL"
                    ){
                        enemyUnit=u;
                        break;
                    }

                }

            }

            const enemyStructure=
                tile.structure&&
                tile.structure.owner!==aiId&&
                tile.structure.owner!=="NEUTRAL";

            if(!enemyUnit&&!enemyStructure)
                continue;

            enemies.push({
                c:tc,
                r:tr,
                target:tile,
                hasStruct:!!enemyStructure
            });

            if(enemyUnit){

                spottedEnemies.push({
                    ...enemyUnit,
                    c:tc,
                    r:tr
                });

            }

        }

    }

    // =====================================================
    // Batch Memory Update
    // =====================================================

    if(spottedEnemies.length){

        for(const enemy of spottedEnemies){

            if(typeof rememberEnemyUnit==="function")
                rememberEnemyUnit(aiId,enemy);

            if(typeof recordEnemyActivity==="function")
                recordEnemyActivity(aiId,enemy.c,enemy.r);

        }

    }

    if(DEBUG_AI_SCAN){

        console.timeEnd("scanForEnemies");

        console.log(
            `[RADAR] ${aiId} | Vision:${vision} | Scan:${scanLevel} | Contacts:${enemies.length}`
        );

    }

    return enemies;

}

function rememberEnemyUnit(aiId,enemy){

    if(!enemy)return;

    if(!AI_MEMORY[aiId]){
        AI_MEMORY[aiId]={enemyUnits:{}};
    }

    const memory=AI_MEMORY[aiId].enemyUnits;

    const key=enemy.id||enemy.name;

    if(!memory[key]){

        memory[key]={

            id:enemy.id,
            name:enemy.name,

            unitFunction:enemy.unitFunction,
            aiCombatRole:enemy.aiCombatRole,

            unitTag:[...(enemy.unitTag||[])],

            sightings:0,

            lastSeenTurn:0,

            profile:{}

        };

    }

    const rec=memory[key];

    rec.sightings++;
    rec.lastSeenTurn=gameState.turn||0;

    rec.lastSeenPosition={

        c:enemy.c,
        r:enemy.r

    };

    const activeWeapon=
        enemy.weaponConnect
        ? (enemy.weaponConnect.weaponPayload||enemy.weaponConnect.weapon)
        : enemy.weapon;

    rec.profile={

        artillery:false,
        sniper:false,
        antiArmor:false,
        support:false,
        builder:false,
        carrier:false,
        heavy:false,
        scout:false

    };

    if(activeWeapon){

        rec.attackRange=activeWeapon.attackRange||1;
        rec.damage=activeWeapon.damage||0;

        const weaponTags=activeWeapon.weaponTag||[];

        if(weaponTags.includes("artillery"))rec.profile.artillery=true;
        if(weaponTags.includes("sniper"))rec.profile.sniper=true;
        if(weaponTags.includes("anti_armor"))rec.profile.antiArmor=true;

    }

    if(enemy.unitTag){

        if(enemy.unitTag.includes("heavy"))
            rec.profile.heavy=true;

        if(enemy.unitTag.includes("scout"))
            rec.profile.scout=true;

    }

    if(enemy.toolConnect)
        rec.profile.builder=true;

    if(enemy.isArk)
        rec.profile.carrier=true;

}

// =====================================================================
// 🔍 ENEMY COMPOSITION & FACTION ANALYZER
// PARA SAAN: Ini-scan ang mga na-spot na kalaban mula sa memory ng AI.
// Bibilangin nito hindi lang ang role (heavy, sniper), kundi pati na rin
// kung anong faction sila (DATA, VIRUS, SCRIPT) para malaman ang tamang weapon counter.
// =====================================================================
function analyzeEnemyComposition(aiId){
    const result={
        heavy:0,
        artillery:0,
        sniper:0,
        scout:0,
        builder:0,
        carrier:0,
        support:0,

        antiArmorNeed:0,
        antiArtilleryNeed:0,
        antiScoutNeed:0,
        expansionThreat:0,

        heavyRatio:0,
        artilleryRatio:0,
        scoutRatio:0,
        builderRatio:0,
        carrierRatio:0,

        // 🚨 BAGO: Trackers para sa Weapon Swap Logic
        factionTally: {},
        dominantFaction: null,
        needWeaponSwap: false
    };

    const memory=getAIMemory(aiId);
    if(!memory)return result;

    Object.values(memory.enemyUnits).forEach(enemy=>{
        const p=enemy.profile||{};
        const weight=enemy.sightings||1;

        if(p.heavy)result.heavy+=weight;
        if(p.artillery)result.artillery+=weight;
        if(p.sniper)result.sniper+=weight;
        if(p.scout)result.scout+=weight;
        if(p.builder)result.builder+=weight;
        if(p.carrier)result.carrier+=weight;
        if(p.support)result.support+=weight;

        // 🚨 BAGO: Kunin ang faction ng kalaban (Adjust kung 'targetType' o 'family' ang gamit sa object mo)
        let eFaction = enemy.faction || enemy.targetType || enemy.family || 'UNKNOWN';
        if (eFaction) {
            eFaction = eFaction.toUpperCase();
            result.factionTally[eFaction] = (result.factionTally[eFaction] || 0) + weight;
        }
    });

    result.antiArmorNeed=result.heavy;
    result.antiArtilleryNeed=result.artillery+result.sniper;
    result.antiScoutNeed=result.scout;
    result.expansionThreat=result.builder;

    const total=
        result.heavy+
        result.artillery+
        result.scout+
        result.builder+
        result.carrier+
        result.support;

    if(total>0){
        result.heavyRatio=result.heavy/total;
        result.artilleryRatio=result.artillery/total;
        result.scoutRatio=result.scout/total;
        result.builderRatio=result.builder/total;
        result.carrierRatio=result.carrier/total;
    }

    // =====================================================
    // 🧠 DOMINANT FACTION RESOLVER
    // PARA SAAN: Kinakalkula kung anong faction ang pinakamarami sa board.
    // Kapag may nakitang threat, i-fa-flag ang needWeaponSwap para maka-react ang Market.
    // =====================================================
    let maxCount = 0;
    for (let f in result.factionTally) {
        if (result.factionTally[f] > maxCount && f !== 'UNKNOWN') {
            maxCount = result.factionTally[f];
            result.dominantFaction = f;
        }
    }

    // I-flag na kailangan ng weapon kung may sapat na dami ang kalaban (e.g., 2 o higit pa)
    if (result.dominantFaction && maxCount >= 2) {
        result.needWeaponSwap = true;
    }

    // =====================================================
    // DEBUG
    // =====================================================
    console.log(`[COUNTER AI] ${aiId}`,result);

    return result;
}

// =========================================================================
// 🏗️ PHASE 5 : BUILD SITE EVALUATOR
// =========================================================================
function evaluateBuilderSite(tool,unit,c,r,targetC,targetR,aiId){

    const tile=mapData[targetR]?.[targetC];

    if(!tile)return-99999;
    if(tile.structure)return-99999;

    let score=0;

    const inf=tile.influence||{};

    const traffic=tile.traffic||0;
    const trafficClass=tile.trafficClass||"DEAD";

    const danger=inf.danger||0;
    const safe=inf.safe||0;
    const supply=inf.supply||0;
    const repair=inf.repair||0;
    const aura=inf.aura||0;
    const barrier=inf.barrier||0;

    switch(tool.toolPurpose){

        // ===========================================
        // PROGRAM HUB
        // ===========================================
        case "BUILD":

            score+=safe*60;
            score+=supply*80;
            score-=danger*120;
            score-=barrier*50;

            switch(trafficClass){

                case "HOT":score-=150;break;
                case "WARM":score-=60;break;
                case "COLD":score+=80;break;
                case "DEAD":score+=40;break;

            }

        break;

        // ===========================================
        // RADAR
        // ===========================================
        case "RADAR":

            score+=safe*30;
            score+=traffic*25;

            if(danger>0)
                score+=danger*60;

        break;

        // ===========================================
        // BRIDGE
        // ===========================================
        case "BRIDGE":

            if(tile.type===T_TYPE.SEA)
                score+=1000;

            score+=traffic*80;

        break;

        // ===========================================
        // DEFENSE
        // ===========================================
        case "TURRET":

            score+=danger*120;
            score+=traffic*90;
            score+=barrier*40;
            score+=safe*15;

        break;

    }

    score+=evaluateEnemyMemoryInfluence(
        aiId,
        targetC,
        targetR,
        tool.toolPurpose
    );

    score+=evaluateEnemyActivity(
        aiId,
        targetC,
        targetR,
        tool.toolPurpose
    );

    if(window.DEBUG_AI_BUILD){
        console.log(
            `[SITE AI] ${tool.toolPurpose}`,
            `[${targetC},${targetR}]`,
            score
        );
    }

    return score;

}

// =========================================================================
// 🧠 PHASE 5.2 : ENEMY MEMORY SITE EVALUATOR
// =========================================================================
function evaluateEnemyMemoryInfluence(aiId,targetC,targetR,toolPurpose){

    const memory=getAIMemory(aiId);

    if(!memory)return 0;

    let score=0;

    Object.values(memory.enemyUnits).forEach(enemy=>{

        if(!enemy.lastSeenPosition)return;

        const dist=getDistance(
            targetC,
            targetR,
            enemy.lastSeenPosition.c,
            enemy.lastSeenPosition.r
        );

        if(dist>8)return;

        switch(toolPurpose){

            case "BUILD":

                if(dist<=4)
                    score-=400;

            break;

            case "TURRET":

                if(dist<=4)
                    score+=350;

            break;

            case "RADAR":

                if(dist>=3&&dist<=6)
                    score+=150;

            break;

            case "BRIDGE":

                if(dist<=3)
                    score+=80;

            break;

        }

    });

    return score;

}

// =========================================================================
// 🔥 PHASE 5.3 : ENEMY ACTIVITY HEATMAP
// =========================================================================
function recordEnemyActivity(aiId,c,r){

    const memory=getAIMemory(aiId);

    const key=`${c},${r}`;

    if(!memory.enemyActivity[key]){

        memory.enemyActivity[key]={

            c,
            r,
            heat:0,
            lastTurn:gameState.turn||0

        };

    }

    memory.enemyActivity[key].heat++;

    memory.enemyActivity[key].lastTurn=gameState.turn||0;

}

// =========================================================================
// 🔥 PHASE 5.3 : ENEMY ACTIVITY SCORE
// =========================================================================
function evaluateEnemyActivity(aiId,targetC,targetR,toolPurpose){

    const memory=getAIMemory(aiId);

    let score=0;

    Object.values(memory.enemyActivity||{}).forEach(node=>{

        const dist=getDistance(
            targetC,
            targetR,
            node.c,
            node.r
        );

        if(dist>8)return;

        switch(toolPurpose){

            case "BUILD":

                score-=node.heat*35;

            break;

            case "TURRET":

                score+=node.heat*45;

            break;

            case "RADAR":

                score+=node.heat*20;

            break;

            case "BRIDGE":

                score+=node.heat*15;

            break;

        }

    });

    return score;

}

// =====================================================
// PHASE 6.3
// Anchor Capacity
// =====================================================
function getAnchorCapacity(unit){

    if(!unit) return 0;

    if(unit.isArk){

        if(unit.arkRole==="ASSAULT") return 8;

        if(unit.arkRole==="SUPPLY") return 12;

        return 6;
    }

    if(unit.unitTag){

        if(unit.unitTag.includes("commander"))
            return 6;

        if(unit.unitTag.includes("heavy"))
            return 3;

        if(unit.unitTag.includes("blocker"))
            return 2;

        if(unit.unitTag.includes("support"))
            return 2;

    }

    return 1;
}

// =====================================================
// Anchor Priority
// =====================================================
function getAnchorPriority(unit){

    if(!unit) return 0;

    if(unit.isArk){

        if(unit.arkRole==="ASSAULT") return 1000;

        if(unit.arkRole==="SUPPLY") return 900;

        return 800;
    }

    if(unit.unitTag){

        if(unit.unitTag.includes("commander"))
            return 700;

        if(unit.unitTag.includes("heavy"))
            return 600;

        if(unit.unitTag.includes("blocker"))
            return 500;

        if(unit.unitTag.includes("support"))
            return 400;

    }

    return 100;
}

function getFormationPriority(unit){

    // =====================================================
    // ASSAULT ARK
    // =====================================================

    if(unit.isArk&&unit.arkRole==="ASSAULT")
        return 1000;

    // =====================================================
    // ROOT COMMANDER
    // =====================================================

    if(unit.anchorDepth===0)
        return 900;

    // =====================================================
    // SUB COMMANDER
    // =====================================================

    if((unit.linkChildrenIds?.length||0)>0)
        return 800-(unit.anchorDepth*10);

    // =====================================================
    // HEAVY
    // =====================================================

    if(unit.unitTag?.includes("heavy"))
        return 700;

    // =====================================================
    // ASSAULT UNIT
    // =====================================================

    if(unit.unitFunction==="assault")
        return 650;

    // =====================================================
    // LINKED FOLLOWERS
    // =====================================================

    if(hasAnchor(unit))
        return 600-(unit.anchorDepth*5);

    // =====================================================
    // RECON
    // =====================================================

    if(

        unit.unitFunction==="recon"||

        unit.unitTag?.includes("scout")

    )
        return 450;

    // =====================================================
    // SUPPORT
    // =====================================================

    if(

        unit.unitFunction==="support"||

        unit.unitFunction==="artillery"

    )
        return 350;

    // =====================================================
    // BUILDER
    // =====================================================

    if(

        unit.unitFunction==="tool"||

        unit.forceRole==="BLD"

    )
        return 100;

    return 500;

}

// =====================================================
// Escort Runtime State
// =====================================================
function initEscortState(unit){

    unit.escortState={

        leaderId:null,

        slot:-1,

        desiredRadius:2,

        mode:"FOLLOW",

        targetPos:null,

        waiting:false,

        intercepting:false,

        regrouping:false

    };

}

// =====================================================
// SMART CLEAN ANCHOR GRAPH
// (SAVE SAFE + HELPER VERSION)
// =====================================================
function smartCleanAnchorGraph(aiUnits){

    aiUnits.forEach(unit=>{

        // =====================================================
        // VALIDATE ANCHOR
        // =====================================================

        if(hasAnchor(unit)){

            const parent=getAnchor(unit,aiUnits);

            const isParentDead=

                !parent||

                parent.isDead||

                parent.currentHP<=0;

            const isSelf=

                parent&&

                parent.id===unit.id;

            if(isParentDead||isSelf){

                if(isParentDead){

                    console.log(

                        `📡 [LNK BROKEN] Nawala ang parent ni ${unit.name}.`

                    );

                }

                if(isSelf){

                    console.log(

                        `📡 [LNK LOOP FIXED] ${unit.name}`

                    );

                }

                clearAnchor(unit);

            }

        }

        // =====================================================
        // RESET RUNTIME LINK GRAPH
        // =====================================================

        unit.linkChildrenIds=[];

        unit.maxLinkChildren=getAnchorCapacity(unit);

        unit.anchorDepth=0;

        unit.rootAnchorId=unit.id;

        unit.linkLeaderId=null;

        unit.linkBusy=false;

        unit.linkReserved=false;

        unit._calcDone=false;

    });

}

function canBecomeCommandAnchor(unit){

    if(!unit) return false;

    if(unit.isDead) return false;

    if(unit.currentHP<=0) return false;

    // Escort target lang ang Ark
    if(unit.isArk) return false;

    if(unit.unitTag?.includes("commander"))
        return true;

    if((unit.linkChildrenIds?.length||0)>0)
        return true;

    if(getAnchorCapacity(unit)>1)
        return true;

    if(unit.unitTag?.includes("heavy"))
        return true;

    if(unit.unitTag?.includes("blocker"))
        return true;

    return false;

}

// =====================================================
// PHASE 6.4
// Build Escort Network (ID SAFE VERSION)
// =====================================================
function buildEscortNetwork(aiId){

    const aiUnits=getAllUnitsByOwner(aiId);

    if(!aiUnits?.length)
        return;

    // =====================================================
    // RESET RUNTIME DATA
    // =====================================================

    aiUnits.forEach(unit=>{

        if(!Array.isArray(unit.escortFollowerIds))
            unit.escortFollowerIds=[];

        unit.escortFollowerIds.length=0;

        if(!unit.escortState)
            initEscortState(unit);

        unit.escortState.leaderId=null;
        unit.escortState.slot=0;

    });

    // =====================================================
    // FIND ALL ACTIVE ESCORTS
    // =====================================================

    const escorts=aiUnits.filter(unit=>

        unit.forceRole==="ESCORT" &&
        unit.escortTargetId

    );

    // =====================================================
    // REBUILD ESCORT LINKS
    // =====================================================

    escorts.forEach(unit=>{

        const ark=getEscortTarget(unit,aiUnits);

        if(
            !ark ||
            ark.isDead ||
            ark.currentHP<=0
        ){

            console.warn(
                "[ESCORT LOST]",
                unit.name
            );

            unit.forceRole=null;
            clearEscortTarget(unit);

            if(unit.escortState){

                unit.escortState.leaderId=null;
                unit.escortState.slot=0;

            }

            return;

        }

        if(!Array.isArray(ark.escortFollowerIds))
            ark.escortFollowerIds=[];

        ark.escortFollowerIds.push(unit.id);

        unit.escortState.leaderId=ark.id;

    });

    // =====================================================
    // SORT ESCORT RING
    // =====================================================

    aiUnits.forEach(unit=>{

        if(!unit.escortFollowerIds?.length)
            return;

        const followers=

            unit.escortFollowerIds
                .map(id=>getUnitById(id,aiUnits))
                .filter(Boolean);

        followers.sort((a,b)=>{

            const pa=findUnitPosition(a);
            const pb=findUnitPosition(b);
            const pc=findUnitPosition(unit);

            if(!pa||!pb||!pc)
                return 0;

            const da=getDistance(
                pa.c,
                pa.r,
                pc.c,
                pc.r
            );

            const db=getDistance(
                pb.c,
                pb.r,
                pc.c,
                pc.r
            );

            return da-db;

        });

        unit.escortFollowerIds=

            followers.map(u=>u.id);

        followers.forEach((escort,index)=>{

            if(!escort.escortState)
                initEscortState(escort);

            escort.escortState.slot=index;

        });

    });

    console.log(

        "[ESCORT NETWORK READY]",

        {

            escorts:escorts.length,

            arks:aiUnits.filter(u=>u.isArk).length

        }

    );

}

function getEscortFollowers(unit,aiUnits){

    if(!unit?.escortFollowerIds?.length)
        return [];

    return unit.escortFollowerIds
        .map(id=>getUnitById(id,aiUnits))
        .filter(Boolean);

}

// =====================================================
// PHASE 6.3 - Dynamic Anchor Graph Builder (PERMANENT)
// =====================================================
function buildAnchorGraph(aiId){

    const aiUnits=getAllUnitsByOwner(aiId);

    if(!aiUnits?.length) return;

    smartCleanAnchorGraph(aiUnits);

    function isDescendant(node,target){

        const visited=new Set();
        let current=node;

        while(current&&!visited.has(current.id)){

            if(current.id===target.id)
                return true;

            visited.add(current.id);
            current=getAnchor(current,aiUnits);

        }

        return false;

    }

    //==================================================
    // RESTORE EXISTING COMMAND LINKS
    //==================================================

    aiUnits.forEach(unit=>{

        if(!unit.anchorUnitId)
            return;

        const parent=getAnchor(unit,aiUnits);

        if(
            !parent||
            parent.id===unit.id||
            parent.isArk||
            isDescendant(parent,unit)
        ){

            clearAnchor(unit);
            return;

        }

        if(!Array.isArray(parent.linkChildrenIds))
            parent.linkChildrenIds=[];

        if(!parent.linkChildrenIds.includes(unit.id))
            parent.linkChildrenIds.push(unit.id);

    });

    //==================================================
    // SORT COMMANDERS
    //==================================================

    aiUnits.sort((a,b)=>

        getAnchorPriority(b)-getAnchorPriority(a)

    );

    //==================================================
    // BUILD COMMAND TREE
    //==================================================

    for(const unit of aiUnits){

        if(hasAnchor(unit)) continue;

        if(canBecomeCommandAnchor(unit)) continue;

        const unitPos=findUnitPosition(unit);

        if(!unitPos) continue;

        let best=null;
        let bestScore=-999999;

        for(const candidate of aiUnits){

            if(candidate===unit) continue;

            if(!canBecomeCommandAnchor(candidate))
                continue;

            if((candidate.linkChildrenIds?.length||0)>=candidate.maxLinkChildren)
                continue;

            if(isDescendant(candidate,unit))
                continue;

            const pos=findUnitPosition(candidate);

            if(!pos) continue;

            let score=0;

            const dist=getDistance(

                unitPos.c,
                unitPos.r,
                pos.c,
                pos.r

            );

            score-=dist*40;

            score+=getAnchorPriority(candidate);

            score+=(candidate.currentHP||0);

            score+=(candidate.maxLinkChildren-(candidate.linkChildrenIds?.length||0))*300;

            if(candidate.influence?.command){

                score+=candidate.influence.command;

            }

            if(score>bestScore){

                bestScore=score;
                best=candidate;

            }

        }

        if(best){

            setAnchor(unit,best);

            if(!Array.isArray(best.linkChildrenIds))
                best.linkChildrenIds=[];

            if(!best.linkChildrenIds.includes(unit.id))
                best.linkChildrenIds.push(unit.id);

        }

    }

    //==================================================
    // DEPTH
    //==================================================

    function buildDepth(node,path=new Set()){

        if(!node||node._calcDone)
            return;

        if(path.has(node.id)){

            clearAnchor(node);
            node.anchorDepth=0;
            node.rootAnchorId=node.id;
            node._calcDone=true;
            return;

        }

        const nextPath=new Set(path);
        nextPath.add(node.id);

        const parent=getAnchor(node,aiUnits);

        if(!parent){

            node.anchorDepth=0;
            node.rootAnchorId=node.id;

        }else{

            buildDepth(parent,nextPath);

            node.anchorDepth=(parent.anchorDepth||0)+1;
            node.rootAnchorId=parent.rootAnchorId||parent.id;

        }

        node._calcDone=true;

    }

    for(const unit of aiUnits){
        buildDepth(unit);
    }

    aiUnits.forEach(u=>{

        delete u._calcDone;

    });

    console.log("[COMMAND GRAPH READY]");

    aiUnits.forEach(unit=>{

        unit.linkLeaderId=unit.anchorUnitId||null;

    });

}

// =========================================================================
// 🚑 PHASE 6.1 - FIND BEST SUPPORT SOURCE
// Priority:
// 1. Repair Ark
// 2. Supply Ark
// 3. Garrison
// 4. Mainframe
// =========================================================================
function findNearestSupportAnchor(aiId,startC,startR,unit){

    let best=null;
    let bestScore=-999999;

    for(let r=0;r<GRID_CFG.TOTAL_ROWS;r++){

        for(let c=0;c<GRID_CFG.TOTAL_COLS;c++){

            const tile=mapData[r]?.[c];

            if(!tile)continue;

            // =====================================================
            // FRIENDLY ARKS
            // =====================================================
            if(tile.units){

                for(const ally of tile.units){

                    if(ally.owner!==aiId)continue;

                    if(!ally.isArk)continue;

                    let score=1000;

                    const dist=getDistance(
                        startC,
                        startR,
                        c,
                        r
                    );

                    score-=dist*20;

                    // =========================================
                    // REPAIR PRIORITY
                    // =========================================
                    if(
                        unit.currentHP<unit.maxHP &&
                        ally.repairBay
                    ){
                        score+=500;
                    }

                    // =========================================
                    // RESUPPLY PRIORITY
                    // =========================================
                    let activeWeapon=
                        unit.weaponConnect
                        ?(
                            unit.weaponConnect.weapon||
                            unit.weaponConnect.weaponPayload
                        )
                        :unit.weapon;

                    const needsAmmo=
                        activeWeapon &&
                        (
                            activeWeapon.currentAmmo||0
                        )<=0;

                    if(
                        needsAmmo &&
                        ally.resupplyBay
                    ){
                        score+=450;
                    }

                    if(
                        ally.supplyPoints!==undefined
                    ){
                        score+=ally.supplyPoints;
                    }

                    const cargoFree=
                        ally.cargoSlot-
                        (ally.cargo?.length||0);

                    score+=cargoFree*30;

                    if(score>bestScore){

                        bestScore=score;

                        best={
                            type:"ARK",
                            unit:ally,
                            c,
                            r
                        };

                    }

                }

            }

            // =====================================================
            // FRIENDLY STRUCTURES
            // =====================================================
            if(
                tile.structure &&
                tile.structure.owner===aiId
            ){

                let score=0;

                const dist=getDistance(
                    startC,
                    startR,
                    c,
                    r
                );

                score-=dist*15;

                if(tile.structure.isGarrison)
                    score+=250;

                if(tile.structure.isMainframe)
                    score+=200;

                if(score>bestScore){

                    bestScore=score;

                    best={
                        type:"STRUCTURE",
                        structure:tile.structure,
                        c,
                        r
                    };

                }

            }

        }

    }

    if(best){

        console.log(
            `[SUPPORT AI] ${unit.name} -> ${best.type} @ [${best.c},${best.r}]`
        );

    }

    return best;

}

// 🚨 BAGONG HELPER: SECTOR NODE FINDER (Para sa Horde Mode Rally Points)
function getNearestSectorNode(startC, startR) {
    if (typeof globalSectorNodes === 'undefined' || globalSectorNodes.length === 0) return null;
    
    let nearest = null;
    let minDist = 9999;
    
    for (let node of globalSectorNodes) {
        let dist = getDistance(startC, startR, node.c, node.r);
        if (dist > 2 && dist < minDist) {
            minDist = dist;
            nearest = node;
        }
    }
    return nearest;
}

function shouldGarrison(unit) {
    let hpLow = unit.currentHP < unit.maxHP;
    let batLow = unit.currentBAT < (unit.maxBAT || 1);
    
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let ammoLow = false;
    
    if (activeWpn && activeWpn.maxAmmo) {
        ammoLow = activeWpn.currentAmmo < activeWpn.maxAmmo;
    }

    return hpLow || batLow || ammoLow;
}

// 🎯 FUNCTION: findNearestEnemyGlobal
// PARA SAAN: Kapag walang malapit, ito ang nagtuturo sa AI kung saan sila magmamartsa (Pathfinding Target).
// GUIDE PAANO I-EDIT: Kapag gusto mong mas maging objective-based ang AI (Focus sa Hub imbes na units), pwede mong unahin i-check ang structure dito.
function findNearestEnemyGlobal(startC, startR, aiId) {
    let nearestEnemy = null;
    let minDist = 9999;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            // 🚨 Hahanap siya kahit Unit man yan o Structure!
            let hasEnemyUnit = (tile && tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId && tile.units[0].owner !== 'NEUTRAL');
            let hasEnemyStruct = (tile && tile.structure && tile.structure.owner !== aiId && tile.structure.owner !== 'NEUTRAL');

            if (hasEnemyUnit || hasEnemyStruct) {
                let dist = getDistance(startC, startR, c, r);
                if (dist < minDist) {
                    minDist = dist;
                    nearestEnemy = { c: c, r: r };
                }
            }
        }
    }
    return nearestEnemy;
}

// =========================================================================
// 🎯 FUNCTION: getValidAIDeployTile (BAWAL SA ENEMY STACK)
// =========================================================================
const getValidAIDeployTile = (hubC, hubR, unitSize, aiId) => {
    let neighbors = getNeighbors(hubC, hubR);
    
    for (let n of neighbors) {
        let targetTile = mapData[n.r]?.[n.c];
        
        // 🚨 TILE VALIDATION: Bawal sa labas ng mapa, Void, Sea, at Mountain!
        if (targetTile && targetTile.type !== T_TYPE.VOID && targetTile.type !== T_TYPE.SEA && targetTile.type !== T_TYPE.MOUNTAIN) {
            
            let isExactCenter = (n.c === hubC && n.r === hubR);
            let hasStructure = targetTile.structure !== undefined && targetTile.structure !== null;
            
            // 🚨 BAGO: Check kung may unit dito at kung kalaban ba siya!
            let hasEnemy = targetTile.units && targetTile.units.length > 0 && targetTile.units[0].owner !== aiId;
            
            // Bawal sa center, bawal sa structure, AT BAWAL SA KALABAN
            if (!isExactCenter && !hasStructure && !hasEnemy) {
                let currentOccupancy = getTileOccupancy ? getTileOccupancy(targetTile) : (targetTile.units ? targetTile.units.length : 0);
                let incomingSize = SIZE_VAL ? (SIZE_VAL[unitSize] || 1) : 1;
                let maxSlots = typeof MAX_TILE_SLOTS !== 'undefined' ? MAX_TILE_SLOTS : 3;

                if ((currentOccupancy + incomingSize) <= maxSlots) {
                    return { c: n.c, r: n.r }; 
                }
            }
        }
    }
    return null; 
};

function findUnitPosition(unitToFind) {
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units && tile.units.includes(unitToFind)) {
                return { c: c, r: r, tile: tile };
            }
        }
    }
    return null;
}

function checkTargetInRange(unit, startC, startR, targetC, targetR) {
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    if (!activeWpn) return false;

    let minRng = activeWpn.minAttackRange || 1;
    let maxRng = activeWpn.attackRange || 1;
    let dist = getDistance(startC, startR, targetC, targetR);
    
    return (dist >= minRng && dist <= maxRng);
}

// =========================================================================
// 🚶 AI MOVEMENT EXECUTOR
// PHASE 6.8 - Formation Facing + Async Movement Manager
// =========================================================================
function performAIMovement(path, units, startC, startR){

    return new Promise(resolve=>{

        // =====================================================
        // SAFETY
        // =====================================================

        if(
            !path||
            path.length===0||
            !units||
            units.length===0
        ){
            resolve();
            return;
        }

        // =====================================================
        // UPDATE FORMATION FACING
        // Leader only
        // =====================================================

        if(path.length>=2){

            const from=path[0];
            const to=path[1];

            const dc=to.c-from.c;
            const dr=to.r-from.r;

            let facing=0;

            if(Math.abs(dc)>=Math.abs(dr)){

                facing=(dc>=0)?1:3;

            }else{

                facing=(dr>=0)?2:0;

            }

            units.forEach(unit=>{

                if(

                    !getAnchor(unit,units)||

                    (unit.linkChildrenIds?.length||0)>0

                ){

                    unit.formationFacing=facing;

                }

            });

        }

        // =====================================================
        // START MOVEMENT
        // =====================================================

        startUnitAnimation(
            path,
            units,
            startC,
            startR
        );

        // =====================================================
        // WAIT UNTIL MOVEMENT ENDS
        // =====================================================

        const timer=setInterval(()=>{

            if(gameState.mode==="ANIMATING")
                return;

            clearInterval(timer);

            // =============================================
            // POST MOVE HOOK
            // Future:
            // Formation Sync
            // Aura Update
            // ZOC Update
            // Threat Update
            // =============================================

            units.forEach(unit=>{

                unit.lastMoveTurn=
                    gameState.turnNumber||0;

                unit.lastMoveTick=
                    performance.now();

            });

            resolve();

        },30);

    });

}

// =========================================================================
// 🗺️ HELPER: FIND NEAREST UNCHARTED TILE (PARA SA RECON/SCOUT)
// =========================================================================
const findNearestUnchartedTile = (startC, startR) => {
    let bestDist = 9999;
    let target = null;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            
            // 🚨 FIX: Nilagyan natin ng `tile.influence` check para iwas CRASH kung undefined ito!
            // Gagamit tayo ng Optional Chaining (?.) para malinis!
            let safeHeat = tile?.influence?.safe || 0;
            let dangerHeat = tile?.influence?.danger || 0;

            if (tile && safeHeat === 0 && dangerHeat === 0) {
                if (tile.type && tile.type.name !== 'VOID' && tile.type.name !== 'MOUNTAIN' && tile.type.name !== 'SEA') {
                    let d = getDistance(startC, startR, c, r);
                    if (d < bestDist) {
                        bestDist = d;
                        target = { c: c, r: r };
                    }
                }
            }
        }
    }
    return target;
};

// =========================================================================
// 🏃‍♂️ PHASE 1: MANEUVER, HEAT TRAFFIC, & MINIMAX SCORING (UPGRADED)
// =========================================================================
// =========================================================================
// 🎯 OPTIMIZED AI TACTICAL SCORING ENGINE (getBestMoveTarget)
// =========================================================================
const getBestMoveTarget = (moveVisited, role, startC, startR, unit, aiId, maxCandidates) => {
    console.time("getBestMoveTarget");
    let bestTile = { c: startC, r: startR };
    let bestScore = -99999;
    let globalTarget = null;
    let globalUncharted = typeof findNearestUnchartedTile === 'function' ? findNearestUnchartedTile(startC, startR) : null;
    
    const WIDTH = typeof GRID_CFG !== 'undefined' ? GRID_CFG.TOTAL_COLS : 50;
    
    // =========================================================
    // 🧠 1. EXTRACT AI PERSONALITY PROFILE
    // =========================================================
    let pAtk = unit.aiProfile ? (unit.aiProfile.atk || 0.0) : 0.0;
    let pChr = unit.aiProfile ? (unit.aiProfile.chr || 0.0) : 0.0;
    let pSpt = unit.aiProfile ? (unit.aiProfile.spt || 0.0) : 0.0;
    let pPar = unit.aiProfile ? (unit.aiProfile.par || 0.0) : 0.0;
    let pAmb = unit.aiProfile ? (unit.aiProfile.amb || 0.0) : 0.0;
    let pDef = unit.aiProfile ? (unit.aiProfile.def || 0.0) : 0.0;
    let pCap = unit.aiProfile ? (unit.aiProfile.cap || 0.0) : 0.0;
    let pRcn = unit.aiProfile ? (unit.aiProfile.recon || 0.0) : 0.0;
    let pSup = unit.aiProfile ? (unit.aiProfile.supply || 0.0) : 0.0;
    let pLnk = unit.aiProfile ? (unit.aiProfile.link || 0.0) : 0.0;
    let pBld = unit.aiProfile ? (unit.aiProfile.bld || 0.0) : 0.0;

    // =========================================================
    // 🎭 2. PSYCHOLOGICAL EFFECTS (Morale & Health)
    // =========================================================

    let currentMorale = unit.morale !== undefined ? unit.morale : 10;

    // Base retreat threshold muna
    let dynamicRetreat = unit.retreatThreshold || 35;

    // =========================================================
    // COMMANDER AURA
    // =========================================================
    if(unit.commandAura?.active){

        pAtk += Number(unit.commandAura?.atkBonus || 0);

        dynamicRetreat += Number(unit.commandAura?.retreatPenalty || 0);

    }

    // =========================================================
    // MORALE EFFECT
    // =========================================================
    if(currentMorale <= 3){

        dynamicRetreat += 40;

        pAtk *= 0.4;

        pChr = 0;

    }else if(currentMorale >= 8){

        dynamicRetreat -= 15;

        pAtk *= 1.3;

        pChr *= 1.5;

    }

    let hpPercent=(unit.currentHP/unit.maxHP)*100;

    let isLowHP=hpPercent<dynamicRetreat;
    
    // 🚨 [BAGO] HEALTHY FLAG: Mataas pa HP at may bala!
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let outOfAmmo = activeWpn && (activeWpn.currentAmmo || 0) <= 0;
    let isHealthy = (hpPercent > 75) && !outOfAmmo;

    if (pAtk > 0 || pChr > 0 || pSpt > 0 || pAmb > 0 || ['ATK', 'LEAD', 'ROAM'].includes(role)) {
        globalTarget = typeof findNearestEnemyGlobal === 'function' ? findNearestEnemyGlobal(startC, startR, aiId) : null;
    }

    let enemiesNearby = typeof scanForEnemies === 'function' ? scanForEnemies(startC, startR, unit.VisionRange || 3, aiId) : [];
    let maxRng = activeWpn ? (activeWpn.attackRange || 1) : 1;
    let minRng = activeWpn ? (activeWpn.minAttackRange || 1) : 1;

    const relationshipUnits=
        typeof getAllUnitsByOwner==='function'
        ?getAllUnitsByOwner(aiId)
        :[];
    let anchorPos = null;
    let anchorObj =
        getAnchor(unit,relationshipUnits)||
        getEscortTarget(unit,relationshipUnits);
    if (anchorObj) {
        if (anchorObj.c !== undefined && anchorObj.r !== undefined) anchorPos = anchorObj; 
        else if (typeof findUnitPosition === 'function') anchorPos = findUnitPosition(anchorObj); 
    }

    // =========================================================
    // ⚡ 2.5 STATIC CACHE (ANTI-LAG OPTIMIZATION)
    // Iniangat sa labas ng loop para hindi paulit-ulit i-kalkula!
    // =========================================================
    let isNaval = unit.isNaval || (unit.unitTag && unit.unitTag.includes('naval'));
    let fearMultiplier = (pDef + pSpt + pAmb + pBld + 1); 
    let obj = unit.assignedObjective || null;
    let capWeight = pCap > 0 ? pCap : (role === 'CAP' ? 1.0 : 0.1);
    let defWeight = pDef > 0 ? pDef : (role === 'GRD' ? 1.0 : 0.1);
    let lnkWeight = pLnk > 0 ? pLnk : (role === 'LNK' ? 1.0 : 0.1);
    let moveRange = unit.currentMovePoints || 1;
    let maxSearchRadius = moveRange + maxRng + (unit.VisionRange || 3) + 1; // Safety Bounding Box

    // =========================================================
    // 🗺️ 3. MAIN HEX GRID EVALUATION LOOP
    // =========================================================
    let candidateKeys = Object.keys(moveVisited);

    // 🧠 DIFFICULTY SCALING: Kung mas marami ang pwedeng puntahan kaysa sa limit ng AI, kukuha lang siya ng sample.
    // Ang "HELL" difficulty (1200) ang mag-iisip nang pinakamatagal dahil mas marami siyang titingnan.
    if (maxCandidates && candidateKeys.length > maxCandidates) {
        // Fisher-Yates shuffle para random ang sample
        for (let i = candidateKeys.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidateKeys[i], candidateKeys[j]] = [candidateKeys[j], candidateKeys[i]];
        }
        candidateKeys = candidateKeys.slice(0, maxCandidates);
        console.log(`[AI-THINK] Difficulty Limited. Evaluating ${maxCandidates} of ${Object.keys(moveVisited).length} possible moves.`);
    }
    for (let key of candidateKeys) {
        let k = Number(key);
        let tr = Math.floor(k / WIDTH);
        let tc = k % WIDTH;

        // 🚨 SAFETY BOUNDING BOX: Pag lagpas na sa logic radius, instant skip!
        let distFromStart = getDistance(startC, startR, tc, tr);
        if (distFromStart > maxSearchRadius) continue;

        let tile = mapData[tr]?.[tc]; // Add safe access
        if (!tile) continue;

        let score = 0;

        // 🚫 🚨 FULL CONTAINER FILTER
        let isContainerFull = false;
        if (tile.structure && tile.structure.owner === aiId && tile.structure.isGarrison) {
            const hub = tile.structure;
            const insideCount = hub.container ? hub.container.length : 0;
            if (insideCount >= (hub.garrisonSlots || 5)) isContainerFull = true;
        }
        if (tile.units) {
            let friendlyArk = tile.units.find(u => u.owner === aiId && u.isArk && u.cargoSlot > 0 && u !== unit);
            if (friendlyArk) {
                const cargoCount = friendlyArk.cargo ? friendlyArk.cargo.length : 0;
                if (cargoCount >= friendlyArk.cargoSlot) isContainerFull = true;
            }
        }
        if (isContainerFull) {
            if (typeof canUnitFitInTile === "function" && !canUnitFitInTile(tile, unit.size)) continue; 
            score -= 5000;
        }
        
        let inf = tile.influence || { danger: 0, supply: 0, safe: 0, objective: 0, repair: 0, territory: 0, barrier: 0 };
        
        let dangInf = inf.danger || 0;
        let safeInf = inf.safe || 0;
        let supInf  = inf.supply || 0;
        let barrierInf = inf.barrier || 0; 
        let auraInf = inf.aura || 0;
        let commandInf = inf.command || 0;
        
        let coverBonus = (tile.type && tile.type.cover) ? tile.type.cover : 0;
        let isGreenZone = (safeInf > 0 && dangInf === 0);
        let isPinkZone  = (inf.repair > 0); 
        let trafficHeat = tile.traffic || 0;
        let trafficClass = tile.trafficClass || 'WARM';

        // =========================================================
        // 🚫 TILE OCCUPANCY CHECK (BIBLE: CHAPTER 12)
        // =========================================================
        // Ito ang pumipigil sa AI na mag-move sa tile na puno na o may kalaban.
        if (typeof canUnitFitInTile === "function" && !canUnitFitInTile(tile, unit.size, aiId)) {
            continue; // Skip this tile, it's full or has an enemy
        }

        // 🚨 CHECK PARA SA DEAD/CORPSE BUG (Para maka-move patong doon)
        let hasAliveEnemy = tile.units && tile.units.some(u => u.owner !== aiId && u.owner !== 'NEUTRAL' && u.owner !== 'DEAD');
        if (hasAliveEnemy) {
            continue; 
        }

        // 🏔️ DYNAMIC BARRIER AVOIDANCE
        if (barrierInf > 0) {
            if (isNaval) {
                if (tile.type.name === 'SEA') score += (barrierInf * 2); 
                else score -= (barrierInf * 50); 
            } else {
                if (tile.type.name === 'SEA') score -= (barrierInf * 100); 
                else {
                    if (maxRng <= 2) score -= (barrierInf * 20); 
                    else score -= (barrierInf * 5);
                }
            }
        }

        // =========================================================
        // 🌍 4. ENVIRONMENTAL & INFLUENCE SCORING (WITH ANTI-TAMBAY)
        // =========================================================
        score += dangInf * (10 * pAtk);
        score += dangInf * (20 * pChr) - (safeInf * (10 * pChr)); 
        score += coverBonus * (20 * pAmb + 10 * pDef + 5 * pSpt);
        score += supInf * (15 * pSup);

        // 🚨 [ANTI-TAMBAY PROTOCOL] Mapilitan ang attackers na lumabas!
        if (isHealthy && ['ATK', 'CHR', 'LEAD'].includes(role) && !obj) {
            score -= (safeInf * 50 * pAtk); 
            
            if (globalUncharted) {
                let distToUnc = getDistance(tc, tr, globalUncharted.c, globalUncharted.r);
                score += (2000 / (distToUnc + 1)) * pAtk;
            }
            if (globalTarget) {
                let distToEny = getDistance(tc, tr, globalTarget.c, globalTarget.r);
                score += (3000 / (distToEny + 1)) * pAtk;
            }
        } else {
            score += safeInf * (15 * pSpt + 10 * pDef) - (dangInf * (20 * pSpt + 10 * pDef));
        }

        // 🚨 [ANTI-KUMPULAN] Dispersion penalty
        if (!isLowHP && role !== 'GRD' && role !== 'BLD' && role !== 'SUP') {
            score -= (trafficHeat * 25); 
        }

        if (role === "LEAD" || role === "ATK" || unit.isArk) score += commandInf * 8;

        let isUncharted = (safeInf === 0 && dangInf === 0 && supInf === 0);
        if (isUncharted) score += (50 * pRcn);

        if (unit.isAuraDetector && auraInf > 0) {
            score += (auraInf * 30) + (auraInf * 20 * (pLnk + pSpt));
        }

        // 💖 5. REPAIR ZONE
        let needsRepair = (!isHealthy || (unit.battery !== undefined && unit.battery < (unit.maxBattery * 0.8)));
        if (isPinkZone) {
            score += (needsRepair ? (500 * pSpt + 500) : -100); 
            score -= (trafficHeat * 5); 
        }

        if (isLowHP || role === 'RETREAT') {
            if (isPinkZone) score += 8000;  
            if (isGreenZone) score += 1000; 
            score -= dangInf * 100; 
        }

        // =========================================================
        // 🔗 5.5 TETHER (FORMATION FIX - NO STACKING!)
        // =========================================================
        if (anchorPos && (role === 'LNK' || pLnk > 0)) {
            const distToAnchor = getDistance(tc, tr, anchorPos.c, anchorPos.r);

            if (distToAnchor === 0) {
                score -= 1500; 
            } else if (distToAnchor <= 3) {
                if (dangInf > 0) {
                    score += (1000 / distToAnchor) * lnkWeight; 
                } else {
                    if (distToAnchor >= 1 && distToAnchor <= 2) score += (2000 * lnkWeight); 
                    else score -= (200 * distToAnchor * lnkWeight); 
                }
            } else {
                score -= ((5000 * lnkWeight) + (distToAnchor * 500)); 
            }
        }

        // =========================================================
        // 🏗️ 6. BUILDER HEAT
        // =========================================================
        if (pBld > 0 || role === 'BLD') {
            score += safeInf * (15 * pBld);
            score += supInf * (10 * pBld);
            score -= dangInf * (50 * pBld);

            if (!obj) {
                if (tc === startC && tr === startR) score -= 3000; 
                if (globalUncharted) {
                    let distToUncharted = getDistance(tc, tr, globalUncharted.c, globalUncharted.r);
                    score += (2000 / (distToUncharted + 1)) * pBld;
                }
                if (trafficClass === 'HOT') score -= 1500 * pBld;
                if (trafficClass === 'WARM') score -= 500 * pBld;
            } else {
                switch (trafficClass) {
                    case 'HOT': score -= 200 * pBld; break;
                    case 'WARM': score -= 50 * pBld; break;
                    case 'COLD': score += 200 * pBld; break;
                    case 'DEAD': score -= 150 * pBld; break; 
                }
            }
        }

        // 🔮 7. FUTURE THREAT PROJECTION
        let futureDamageIncoming = 0;
        if (pChr < 1.5) {
            enemiesNearby.forEach(e => {
                let eUnit = e.unit || e;
                let eMove = eUnit.movePoints || 3;
                let eWpn = eUnit.weaponConnect ? (eUnit.weaponConnect.weapon || eUnit.weaponConnect.weaponPayload) : eUnit.weapon;
                let eRng = eWpn ? (eWpn.attackRange || 1) : 1;
                let eDist = getDistance(tc, tr, e.c, e.r);

                if (eDist <= (eMove + eRng)) {
                    futureDamageIncoming += eWpn ? (eWpn.damage * (eWpn.hitCount || 1)) : 10;
                }
            });

            if (futureDamageIncoming >= unit.currentHP) {
                let deathPenalty = (futureDamageIncoming * fearMultiplier * 10);
                if (currentMorale <= 3) deathPenalty *= 2; 
                else if (currentMorale >= 8) deathPenalty *= 0.5; 
                score -= deathPenalty;
            }
        }

        // 🎯 8. DYNAMIC KITING
        if (globalTarget) {
            let distToTarget = getDistance(tc, tr, globalTarget.c, globalTarget.r);
            if (maxRng > 1) {
                if (distToTarget < minRng) {
                    let panic = 200 * (1 + pSpt + pDef) - (100 * pChr);
                    score -= (minRng - distToTarget) * Math.max(0, panic); 
                } else if (distToTarget >= minRng && distToTarget <= maxRng) {
                    score += (500 * pAtk);
                    if (distToTarget === maxRng) score += (800 * pSpt);
                } else {
                    score -= Math.abs(distToTarget - maxRng) * (10 * (1 + pAtk + pChr));
                }
            } else {
                score -= (distToTarget * (20 * pChr + 10 * pAtk)); 
            }
        }

        // 🚩 9. TACTICAL OBJECTIVES
        if (obj) {
            let distToObj = getDistance(tc, tr, obj.c, obj.r);
            
            if (obj.type === 'CAPTURE') {
                if (distToObj === 0) score += (8000 * capWeight); 
                else score -= (distToObj * 20 * capWeight); 
            } 
            else if (obj.type === 'GUARD') {
                let guardRad = typeof COMMANDER_CFG !== 'undefined' ? COMMANDER_CFG.GUARD_RADIUS : 2;
                if (distToObj <= guardRad) score += (500 * defWeight);
                else score -= (distToObj * 20 * defWeight);
            }
            else if (obj.type === "SUPPLY") {
                if (distToObj === 0) score += 12000;
                else score -= distToObj * 40;
            }
        }

        if (tile.units && tile.units.length > 0 && tile.units[0].owner === aiId) {
            if (typeof evaluateStackSynergy === 'function') {
                score += evaluateStackSynergy(tile, unit) * (1.0 + pLnk + (pSpt * 0.5)); 
            }
        }
        if (tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId) continue; 

        // 🏆 10. RECORD BEST TILE
        if (score > bestScore) {
            bestScore = score;
            bestTile = { c: tc, r: tr };
        }
    }
    console.timeEnd("getBestMoveTarget");
    
    return bestTile;
};

// =========================================================
// 🪖 PHASE 6.7 FORMATION TREE QUEUE
// Commander -> Children -> Squad -> Builder Last
// =========================================================
function buildFormationQueue(aiUnits){

    let queue=[];
    let visited=new Set();

    function getChildPriority(unit){

        // Heavy Frontline
        if(unit.unitTag?.includes("shield")) return 1000;
        if(unit.unitTag?.includes("line")) return 950;

        // Infantry
        if(unit.unitTag?.includes("infantry")) return 900;

        // Scout
        if(unit.unitTag?.includes("scout")) return 800;

        // Artillery
        if(unit.unitTag?.includes("artillery")) return 700;

        // Jammer
        if(unit.unitTag?.includes("jammer")) return 650;

        // Assault Ark
        if(
            unit.unitTag?.includes("warship") &&
            unit.unitTag?.includes("ark") &&
            unit.arkRole==="ASSAULT"
        ) return 600;

        // Supply Ark
        if(
            unit.unitTag?.includes("ark") &&
            unit.arkRole==="SUPPLY"
        ) return 500;

        // Transport
        if(unit.unitTag?.includes("transport")) return 400;

        // Builder
        if(
            unit.unitTag?.includes("builder")||
            unit.unitTag?.includes("founder")
        ) return 10;

        return 300;
    }

    function walk(node){

        if(!node) return;
        if(visited.has(node)) return;

        visited.add(node);
        queue.push(node);

        let children=getLinkChildren(node,aiUnits);

        children.sort((a,b)=>getChildPriority(b)-getChildPriority(a));

        children
            .filter(Boolean)
            .forEach(child=>walk(child));
        children=children.filter(child=>!child.isDead);

    }

    let roots=aiUnits.filter(u=>!u.anchorUnitId);

    roots.sort((a,b)=>{

        if(a.isArk&&a.arkRole==="ASSAULT") return -1;
        if(b.isArk&&b.arkRole==="ASSAULT") return 1;

        return (a.aiProfile?.link||0)-(b.aiProfile?.link||0);

    });

    roots.forEach(root=>walk(root));

    aiUnits.forEach(u=>{

        if(!visited.has(u))
            queue.push(u);

    });

    return queue;

}

// 🚨 HELPER: Check kung outnumbered ang unit
function isOutnumbered(tile, aiId) {
    if (!tile.units) return false;
    let allies = tile.units.filter(u => u.owner === aiId).length;
    let enemies = tile.units.filter(u => u.owner !== aiId && u.owner !== 'NEUTRAL').length;
    // Condition: Kung mag-isa lang siya at may kalaban (or more than 1 kalaban)
    return (allies === 1 && enemies > 0); 
}

// 🚨 HELPER: Report mid-turn sa Blackboard
function reportEnemyToBlackboard(aiId, c, r, enemies) {
    let board = window.AI_BLACKBOARD[aiId];
    if (!board) return;

    let alreadyReported = board.enemiesSpotted.some(e => e.c === c && e.r === r);
    if (!alreadyReported) {
        board.enemiesSpotted.push({ c, r, units: enemies });
        console.log(`%c 📻 [RADIO] Unit reported contact at [${c},${r}]! Blackboard updated.`, "color: #00ffff;");
    }
}

// =========================================================================
// 🗺️ FIND EMERGENCY ZONE (Blue/Pink/Green/Cover)
// GUIDELINE PARA SA IMAGES: Gumawa ka ng 'zone_indicators.png' na may 256x64
// horizontal layout. 4 frames yun (0: Blue, 1: Pink, 2: Green, 3: Red).
// Gamitan mo ng heavy shadows at high-contrast style para lumutang sa grid!
// =========================================================================
const findEmergencyZone = (visitedTiles, startC, startR, unit, aiId) => {
    let bestZone = null;
    let highestScore = -9999;
    const WIDTH = GRID_CFG.TOTAL_COLS;

    for (let key in visitedTiles) {
        let k = Number(key);
        let tr = Math.floor(k / WIDTH);
        let tc = k % WIDTH;
        
        let targetTile = mapData[tr][tc];
        let score = 0;
        let dist = getDistance(startC, startR, tc, tr);

        // 1️⃣ TINGNAN ANG STRUCTURE TAGS (Galing sa Unit/Structure Tagging natin)
        if (targetTile.structure) {
            let sTag = targetTile.structure.tag || [];
            if (sTag.includes('repair') || sTag.includes('blue_zone')) {
                score += 500; // Pinakamataas na priority kung low HP
            }
            if (sTag.includes('battery') || sTag.includes('pink_zone')) {
                score += 400; // Pangalawang priority kung low Ammo/AP
            }
        }

        // 2️⃣ TINGNAN ANG TACTICAL INFLUENCE ZONES
        if (targetTile.influenceZone === 'GREEN') {
            score += 300; // Safe zone kasama ng mga kakampi
        } else if (targetTile.influenceZone === 'RED') {
            score -= 1000; // Wag na wag pupunta sa kalaban kung nagre-retreat!
        }

        // 3️⃣ TINGNAN ANG TERRAIN COVER (Kung walang zones na malapit)
        if (targetTile.type.coverBonus > 0) {
            score += (targetTile.type.coverBonus * 10); 
        }

        // 4️⃣ DISTANCE PENALTY (Para piliin ang pinakamalapit na safe zone)
        score -= (dist * 5);

        // EVALUATE
        if (score > highestScore && score > 0) {
            highestScore = score;
            bestZone = { c: tc, r: tr };
        }
    }

    return bestZone;
};

// =========================================================================
// 🧭 AI EVALUATE AND MOVE LOGIC (DYNAMIC ROLE SWITCHING)
// PHASE 6.6: COMMAND CHAIN & FORMATION SYNCHRONIZATION INTEGRATED
// OPTIMIZED: Dynamic Bounding Box (Anti-Lag System)
// =========================================================================
const evaluateAndMove = async (unit, tile, c, r, aiId, maxCandidates) => {
    console.log(
        "🕵️‍♂️ [AI SPY LOG] UNIT START:",
        unit.name,
        {
            forceRole: unit.forceRole,
            currentRole: unit.aiCombatRole?.currentRole,
            baseRole: unit.aiCombatRole?.baseRole,
            objective: unit.assignedObjective?.type || null,
            move: unit.currentMovePoints,
            ap: unit.currentAP,
            profile: {
                atk: unit.aiProfile?.atk,
                def: unit.aiProfile?.def,
                bld: unit.aiProfile?.bld,
                recon: unit.aiProfile?.recon,
                supply: unit.aiProfile?.supply
            }
        }
    );

    // 📊 [STATUS CHECK] Kinakalkula ang HP at Ammo
    let hpPercent = (unit.currentHP / unit.maxHP) * 100;
    let threshold = unit.retreatThreshold || 25;
    let isLowHP = (hpPercent <= threshold);

    let activeWpn = unit.weaponConnect
        ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload)
        : unit.weapon;

    let outOfAmmo = activeWpn && (activeWpn.currentAmmo || 0) <= 0;
    let outOfAP = (unit.currentAP <= 0);
    let needsRetreat = (isLowHP || outOfAmmo || outOfAP);

    // =========================================================
    // 🚑 PHASE 6.1: SUPPORT SOURCE (Emergency Supply Line)
    // =========================================================
    if (needsRetreat) {
        const support = typeof findNearestSupportAnchor === 'function' ? findNearestSupportAnchor(aiId, c, r, unit) : null;
        if (support) {
            unit.assignedObjective={

                type:"SUPPLY",

                c:support.c,
                r:support.r,

                targetId:
                    support.unit?.id||

                    support.structure?.id||

                    null,

                targetType:
                    support.unit
                        ?"UNIT"
                        :support.structure
                            ?"STRUCTURE"
                            :null

            };
            console.log(`[SUPPORT] 🚑 ${unit.name} heading to ${support.type} at [${support.c}, ${support.r}]`);
        }
    }

    // =====================================================================
    // 📡 [AURA DETECTOR CHECK] Alamin kung ang unit ay sumasagap ng Aura!
    // =====================================================================
    unit.isAuraDetector = false;
    if (unit.modules && unit.modules.length > 0) {
        let hasDetector = unit.modules.some(modId => {
            let mod = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[modId] : null;
            return mod && mod.type === 'AURA_DETECTOR';
        });
        
        if (hasDetector) {
            unit.isAuraDetector = true;
            console.log(`[AI-AURA] 📡 ${unit.name} is a DETECTOR! Will actively seek Aura Nodes.`);
        }
    }

    let outnumbered = typeof isOutnumbered === 'function' ? isOutnumbered(tile, aiId) : false;

    // 🚨 [REINFORCEMENT RADAR] Naghahanap ng kakampi sa paligid (Distance <= 4)
    let aiUnits = typeof getAllUnitsByOwner === 'function' ? getAllUnitsByOwner(aiId) : [];
    let reinforcements = aiUnits.filter(u => {
        if (u === unit || u.currentHP < (u.maxHP * 0.5)) return false;
        let uPos = typeof findUnitPosition === 'function' ? findUnitPosition(u) : null;
        return uPos && getDistance(c, r, uPos.c, uPos.r) <= 4;
    }).length;

    // 🧠 [ROLE SELECTION] Kumukuha ng order mula sa GOAP / ai_commander.js
    let chosenRole = unit.forceRole;
    // =====================================================
    // PHASE 8.1
    // Reinforcement Priority
    // =====================================================
    if(
        unit.assignedObjective &&
        (
            unit.assignedObjective.type==="REINFORCE" ||
            unit.assignedObjective.type==="REINFORCE_FRONT"
        )
    ){
        chosenRole="LNK";
    }
    let profile = unit.aiProfile || { atk: 1.0, def: 1.0, cap: 1.0 };
    // =====================================================
    // PHASE 8.2
    // Reserve Override
    // =====================================================
    if(

        unit.reserveState &&
        !unit.assignedObjective &&
        !needsRetreat

    ){

        chosenRole="RES";

    }

    // =====================================================================
    // 💀 ANCHOR DEATH CHECK (Leader Down Logic)
    // =====================================================================

    if(unit.anchorUnitId){

        const anchor=aiUnits.find(u=>

            u.id===unit.anchorUnitId

        );

        if(

            !anchor ||

            anchor.isDead ||

            anchor.currentHP<=0

        ){

            console.log(

                `[LINK BROKEN] 💔 Patay na ang Anchor ni ${unit.name}! Reverting to independent AI.`

            );

            unit.anchorUnitId=null;

            if(chosenRole==="LNK"||chosenRole==="SUP"){

                chosenRole="ATK";

                if(unit.morale!==undefined){

                    unit.morale=Math.max(

                        0,

                        unit.morale-5

                    );

                }

            }

        }

    }

    // Role assignment based on equipment and objectives
    if (!chosenRole) {
        if (unit.toolConnect && unit.toolConnect.structurePayload) {
            chosenRole = "BLD";
            console.log(`🏗️ [ROLE ASSIGN] ${unit.name} detected structure payload. Role set to BLD.`);
        } else if (unit.forceRole) {
            chosenRole = unit.forceRole;
        } else if (hasAnchor(unit) || hasEscortTarget(unit)) {
            chosenRole = "LNK";
        } else if (unit.assignedObjective) {
            switch(unit.assignedObjective.type){
                case "REINFORCE":
                case "REINFORCE_FRONT":
                    chosenRole="LNK";
                break;
                case "CAPTURE": chosenRole = "CAP"; break;
                case "GUARD": chosenRole = "DEF"; break;
                case "SUPPLY": chosenRole = "SUP"; break;
                case "BUILD": chosenRole = "BLD"; break;
                default: chosenRole = "ATK";
            }
        } else {
            chosenRole = "ATK";
        }
    }

    // =========================================================
    // COMMANDER ROLE OVERRIDE
    // =========================================================
    if((unit.linkChildrenIds?.length||0)>0){
        if(!needsRetreat){
            if(unit.isArk){
                chosenRole="ATK";
            }else if(unit.anchorDepth===0){
                chosenRole="ATK";
            }
        }
    }

    // =========================================================
    // 🧠 PHASE 6.6 PREP - COMMAND INHERITANCE
    // =========================================================
    const leader=getAnchor(unit,aiUnits);

    if(leader && !needsRetreat && chosenRole!=="BLD"){

        if(leader.assignedObjective){

            unit.assignedObjective={

                ...leader.assignedObjective,

                inherited:true,

                leaderId:leader.id

            };

            console.log(

                `[LNK] ${unit.name} inherited ${leader.assignedObjective.type} from ${leader.name}`

            );

        }

    }

    // 🚢 [MAINFRAME ARK OVERRIDE] Fleet logistics
    if (unit.isArk) {
        if (unit.arkRole === 'SUPPLY') {
            let assaultArk = aiUnits.find(u => u.isArk && u.arkRole === 'ASSAULT' && u.owner === aiId);
            if (assaultArk) {
                chosenRole = 'LNK';
                clearAnchor(unit);
                setEscortTarget(unit,assaultArk);
            } else {
                chosenRole = 'SUP';
            }
        } else if (unit.arkRole === 'ASSAULT') {
            chosenRole = 'ATK';
            if (unit.assignedObjective && unit.assignedObjective.type === 'GUARD') {
                unit.assignedObjective = null; 
            }
        }
    }

    if(chosenRole==="RES"){

        if(
            unit.currentHP<
            unit.maxHP*0.60
        ){

            chosenRole="DEF";

        }

    }

    // 🧠 [DYNAMIC ROLE SWITCHING] AI Survival Instinct
    if (chosenRole === 'ATK' && isLowHP) {
        if (reinforcements > 0) {
            chosenRole = 'DEF';
        } else if (profile.atk >= 1.5) {
            chosenRole = 'CHR';
        } else {
            chosenRole = 'RETREAT';
        }
    }

    if (chosenRole === 'PAR' && outOfAP) needsRetreat = true;

    // =====================================================================
    // 🧠 PHASE 6.6: COMMAND STATE ENGINE (COMMANDER VS CHILD)
    // =====================================================================
    // =====================================================
    // PHASE 8.4
    // Focus Fire Bonus
    // =====================================================
    unit.focusFire=
        !!window.AI_BLACKBOARD?.[aiId]
            ?.tactical
            ?.focusTarget;

    // =====================================================
    // PHASE 8.7
    // Shared Intel Flag
    // =====================================================
    unit.sharedIntel=
        !!window.AI_BLACKBOARD?.[aiId]
            ?.sharedIntel;

    if(

        unit.focusFire &&

        chosenRole==="DEF"

    ){

        chosenRole="ATK";

    }

    // =====================================================
    // PHASE 8.5
    // Priority Kill Override
    // =====================================================

    if(

        unit.focusFire &&

        chosenRole==="DEF"

    ){

        chosenRole="ATK";

    }
    if (!unit.commandState && typeof initCommandState === 'function') initCommandState(unit);

    let isCommander = !hasAnchor(unit);

    if (isCommander && unit.commandState) {
        console.log(`[PLATOON] 👑 Commander ${unit.name} is setting formation state...`);
        unit.commandState.waiting = false;
        unit.commandState.attack = false;
        unit.commandState.retreat = false;
        unit.commandState.regroup = false;

        // =====================================================
        // PHASE 8.0
        // Army Commander Override
        // =====================================================

        if(unit.armyState){

            switch(unit.armyState.stance){

                case "ATTACK":
                    chosenRole="ATK";
                break;

                case "DEFEND":
                    chosenRole="DEF";
                break;

                case "EXPAND":
                    chosenRole="CAP";
                break;

                case "EXPLORE":
                    chosenRole="RCN";
                break;

                case "FLANK":
                    chosenRole="LNK";
                break;

            }

            console.log(

            "[AI CMD]",

            {

                ai:aiId,
                unit:unit.name,
                armyState:unit.armyState,
                tactical:window.AI_BLACKBOARD?.[aiId]?.tactical

            }

            );

        }

        // =====================================================
        // PHASE 8.3
        // Tactical Override
        // =====================================================
        const tactical=
            window.AI_BLACKBOARD?.[aiId]?.tactical;

        if(tactical){

            if(

                tactical.assaultMode &&

                chosenRole==="DEF"

            ){

                chosenRole="ATK";

            }

            if(

                tactical.reserveNeeded &&

                unit.reserveState

            ){

                chosenRole="LNK";

            }

        }
        

        if (needsRetreat) {
            unit.commandState.retreat = true;
        } else if (chosenRole === 'ATK' || chosenRole === 'CHR') {
            unit.commandState.attack = true;
        } else if (chosenRole === 'DEF' || chosenRole === 'GRD') {
            unit.commandState.defend = true;
        }

        // 🚨 REGROUP CHECK
        if((unit.linkChildrenIds?.length||0)>0){

            let missingFollowers=false;

            const linkedChildren=getLinkChildren(unit,aiUnits);

            linkedChildren.forEach(child=>{

                if(!child)
                    return;

                const cPos=findUnitPosition(child);

                if(

                    cPos &&

                    getDistance(

                        c,
                        r,
                        cPos.c,
                        cPos.r

                    )>4

                ){

                    missingFollowers=true;

                }

            });

            if(

                missingFollowers &&

                !needsRetreat

            ){

                unit.commandState.waiting=true;
                unit.commandState.regroup=true;
                unit.commandState.attack=false;

                console.log(

                    `[PLATOON] ⚠️ Commander ${unit.name} waiting for regroup.`

                );

            }

        }
    } else if (leader) {
        let parent = leader;
        if (!parent.commandState && typeof initCommandState === 'function') initCommandState(parent);

        console.log(`[PLATOON] 🪖 ${unit.name} is obeying Commander ${parent.name}...`);

        if (chosenRole !== 'BLD' && parent.commandState) { 
            if (parent.commandState.waiting || parent.commandState.regroup) {
                console.log(`   ➔ Order: HOLD & REGROUP`);
                chosenRole = 'LNK'; 
                needsRetreat = false; 
            } else if (parent.commandState.retreat) {
                console.log(`   ➔ Order: ESCORT & RETREAT`);
                chosenRole = 'LNK';
                needsRetreat = true; 
            } else if (parent.commandState.attack) {
                console.log(`   ➔ Order: FORMATION ATTACK`);
                chosenRole = 'LNK'; 
                needsRetreat = false;
            } else if (parent.commandState.defend) {
                console.log(`   ➔ Order: FORMATION DEFENSE`);
                chosenRole = 'LNK';
            }
        }
    }

    // =========================================================================
    // 🛡️ DYNAMIC BOUNDING BOX (Anti-Lag Pathfinding Limit)
    // =========================================================================
    console.time("MoveZone");
    
    // Instead of full map, we limit check to capabilities
    let moveRange = unit.currentMovePoints || 1;
    let atkRange = activeWpn ? (activeWpn.attackRange || 1) : 1;
    let vision = unit.VisionRange || 3;
    let searchRadius = moveRange + atkRange + vision + 1; 

    // Generate local valid zone only
    let moveData = { visited: {}, cameFrom: {} };
    if (typeof calculateValidMoveZone === 'function') {
        // Option A: Use existing calculateValidMoveZone if it's already fast
        moveData = calculateValidMoveZone(c, r, moveRange, [unit]);
    } else {
        // Option B: Fallback simple flood fill if missing
        console.warn("[AI MOVE] calculateValidMoveZone is missing, using basic local limits");
        moveData.visited[`${c},${r}`] = true;
    }

    if (!moveData || !moveData.visited || Object.keys(moveData.visited).length === 0) {
        console.warn(`🕵️‍♂️ [SPY LOG - STUCK] UNIT: ${unit.name} | ROLE: ${chosenRole} | LOC: [${c},${r}]`);
        unit.currentMovePoints = 0;
        return;
    }
    console.timeEnd("MoveZone");

    // =========================================================================
    // 🏗️ [BUILDER RELOCATION & ACTION MODE]
    // =========================================================================
    if (chosenRole === 'BLD' && unit.assignedObjective && unit.assignedObjective.type === 'BUILD') {
        let buildC = unit.assignedObjective.c;
        let buildR = unit.assignedObjective.r;
        let bestMove = null;
        let bestScore = -9999;
        const WIDTH = typeof GRID_CFG !== 'undefined' ? GRID_CFG.TOTAL_COLS : 50;

        for (let key in moveData.visited) {
            let k = Number(key);
            let tr = Math.floor(k / WIDTH);
            let tc = k % WIDTH;
            let dist = getDistance(tc, tr, buildC, buildR);

            let moveScore = -dist; 
            if (dist === 1) moveScore += 1000; 
            if (dist === 0) moveScore -= 500;  

            if (moveScore > bestScore) {
                bestScore = moveScore;
                bestMove = { c: tc, r: tr };
            }
        }

        if (bestMove) {
            let path = typeof reconstructPath === 'function' ? reconstructPath(moveData.cameFrom, bestMove.c, bestMove.r, c, r) : [{c,r}, {c:bestMove.c, r:bestMove.r}];
            if (path.length > 0) await performAIMovement(path, [unit], c, r);
        }

        let currentPos = typeof findUnitPosition === 'function' ? findUnitPosition(unit) : null;
        if (currentPos) {
            let finalDist = getDistance(currentPos.c, currentPos.r, buildC, buildR);
            if (finalDist <= 1) unit.isReadyToBuild = true; 
        }

        unit.currentMovePoints = 0;
        return; 
    }

    // =========================================================================
    // 🚑 [EMERGENCY RESUPPLY OVERRIDE] AI Survival Zone Pathfinding
    // =========================================================================
    let emergencyTarget = null;
    if (needsRetreat && chosenRole !== 'CHR') {
        emergencyTarget = typeof findEmergencyZone === 'function' ? findEmergencyZone(moveData.visited, c, r, unit, aiId) : null;
        if (emergencyTarget) {
            console.log(`%c ➔ [RETREAT] ${unit.name} heading to Tactical Zone [${emergencyTarget.c},${emergencyTarget.r}]`, "color:#00ffff;");
            chosenRole = 'RETREAT';
        }
    }

    let bestTarget=null;

    // =====================================================
    // PHASE 8.9
    // Target Arbitration Queue
    // =====================================================
    const targetQueue=[];

    function queueTarget(

        score,
        c,
        r,
        source

    ){

        if(

            c===undefined ||
            r===undefined

        ){

            return;

        }

        targetQueue.push({

            score,
            c,
            r,
            source

        });

    }

    // =====================================================
    // PHASE 8.1
    // Reinforcement Follow
    // =====================================================
    if(

        unit.assignedObjective &&

        (

            unit.assignedObjective.type==="REINFORCE"||

            unit.assignedObjective.type==="REINFORCE_FRONT"

        )

    ){

        const commander=

            getUnitById(

                unit.assignedObjective.commanderId,

                aiUnits

            );

        if(commander){

            const cPos=findUnitPosition(commander);

            if(cPos){

                queueTarget(

                    70,

                    cPos.c,
                    cPos.r,

                    "REINFORCE"

                );

            }

        }

    }

    // =====================================================
    // PHASE 8.2
    // Reserve Position
    // =====================================================
    if (chosenRole === "RES") {

        const reserveTactical =
            window.AI_BLACKBOARD?.[aiId]?.tactical;

        // Emergency reserve deployment
        if (reserveTactical?.reserveNeeded) {

            chosenRole = "LNK";

        } else {

            // Stay behind commander while waiting
            const board =
                window.AI_BLACKBOARD?.[aiId];

            const commander =
                getAnchor(unit,aiUnits) ||
                board?.armyState?.target;

            let pos = null;

            if (commander) {
                pos = findUnitPosition(commander);
            }

            if (pos) {

                const offsets = [
                    { c: -1, r: 0 },
                    { c: 1, r: 0 },
                    { c: 0, r: -1 },
                    { c: 0, r: 1 },
                    { c: -1, r: 1 },
                    { c: 1, r: -1 }
                ];

                let reservePositionQueued = false;

                for (const off of offsets) {

                    const tc = pos.c + off.c;
                    const tr = pos.r + off.r;

                    if (moveData.visited?.[`${tc},${tr}`]) {

                        queueTarget(
                            60,
                            tc,
                            tr,
                            "RESERVE"
                        );

                        reservePositionQueued = true;
                        break;
                    }
                }

                // Walang valid adjacent reserve tile: manatili sa current position.
                if (!reservePositionQueued) {

                    queueTarget(
                        60,
                        c,
                        r,
                        "RESERVE"
                    );
                }
            }
        }
    }

    // =====================================================
    // PHASE 8.3
    // Tactical Assault Target
    // =====================================================

    const tactical=
        window.AI_BLACKBOARD?.[aiId]?.tactical;

    if(

        tactical?.assaultMode &&

        unit.armyState?.target

    ){

        const pos=findUnitPosition(
            unit.armyState.target
        );

        if(pos){

            queueTarget(

                80,
                pos.c,
                pos.r,
                "TACTICAL"

            );

        }

    }

    // =====================================================
    // PHASE 8.4
    // Focus Fire Override
    // =====================================================
    const focusTarget=
        window.AI_BLACKBOARD?.[aiId]
        ?.tactical
        ?.focusTarget;

    if(

        focusTarget

    ){

        const pos=
            findUnitPosition(
                focusTarget
            );

        if(pos){

            queueTarget(

                90,
                pos.c,
                pos.r,
                "FOCUS"

            );

        }

    }

    // =====================================================
    // PHASE 8.5
    // Strategic Target Override
    // =====================================================
    const priorityTarget=
        window.AI_BLACKBOARD?.[aiId]
        ?.priorityTarget;

    // =====================================================
    // PHASE 8.5
    // Priority Kill Override
    // =====================================================
    unit.priorityKill=!!priorityTarget&&chosenRole==="ATK";

    if(

        priorityTarget &&

        !needsRetreat

    ){

        const pos=findUnitPosition(priorityTarget);

        if(pos){

            queueTarget(

                100,
                pos.c,
                pos.r,
                "PRIORITY"

            );

        }

    }





    // =====================================================
    // PHASE 8.7
    // Shared Intel
    // =====================================================
    const sharedIntel=
        window.AI_BLACKBOARD?.[aiId]
        ?.sharedIntel;

    if(

        !bestTarget &&

        sharedIntel?.enemies

    ){

        const reserve=
            window.AI_BLACKBOARD?.[aiId]
            ?.attackReservation;

        for(

            const key in
            sharedIntel.enemies

        ){

            const enemy=
                sharedIntel.enemies[key];

            if(

                !enemy ||
                enemy.c===undefined ||
                enemy.r===undefined

            ){

                continue;

            }

            const reserveKey=
                `${enemy.c},${enemy.r}`;

            if(

                reserve?.[reserveKey]

            ){

                continue;

            }

            queueTarget(

                40,
                enemy.c,
                enemy.r,
                "INTEL"

            );

            break;

        }

    }
    

    // =====================================================
    // PHASE 8.8
    // Reserve Final Target
    // =====================================================
    if(

        bestTarget

    ){

        const reserve=
            window.AI_BLACKBOARD?.[aiId]
            ?.attackReservation;

        if(

            reserve

        ){

            const reserveKey=
                `${bestTarget.c},${bestTarget.r}`;

            reserve[reserveKey]={

                unit:unit.name,
                turn:gameState.gameTurn

            };

        }

    }

    // =====================================================
    // PHASE 8.9
    // Resolve Best Target
    // =====================================================
    if(

        targetQueue.length>0

    ){

        targetQueue.sort(

            (a,b)=>b.score-a.score

        );

        bestTarget={

            c:targetQueue[0].c,
            r:targetQueue[0].r

        };

    }

    // =========================================================
    // 🛡️ PHASE 6.7: FOLLOW LEADER (DYNAMIC FORMATION TARGETING)
    // =========================================================
        if(

            leader &&

            unit.assignedObjective &&

            unit.assignedObjective.inherited

        ){
        let leaderPos = typeof findUnitPosition === 'function' ? findUnitPosition(leader) : null;

        if (leaderPos) {
            leader.c = leaderPos.c;
            leader.r = leaderPos.r;

            let formationTarget = typeof getFormationTargetTile === 'function' ? getFormationTargetTile(unit, leader, aiUnits) : {c: leader.c, r: leader.r};
            
            let targetKey = `${formationTarget.c},${formationTarget.r}`;
            
            if (moveData.visited && moveData.visited[targetKey]) {
                bestTarget = { c: formationTarget.c, r: formationTarget.r };
            } else {
                let closestDist = 9999;
                for (let key in moveData.visited) {
                    let k = Number(key);
                    let tr = Math.floor(k / GRID_CFG.TOTAL_COLS);
                    let tc = k % GRID_CFG.TOTAL_COLS;
                    
                    let distToOffset = getDistance(tc, tr, formationTarget.c, formationTarget.r);
                    if (distToOffset < closestDist) {
                        closestDist = distToOffset;
                        bestTarget = { c: tc, r: tr };
                    }
                }
            }
            console.log(`[FORMATION] 🪖 ${unit.name} executing ${leader.activeFormation || 'WEDGE'}! Target: [${bestTarget.c}, ${bestTarget.r}]`);
        }
    }

    if(!bestTarget) {
        if (emergencyTarget) {
             bestTarget = emergencyTarget;
        } else if (typeof getBestMoveTarget === 'function') {
             bestTarget = getBestMoveTarget(moveData.visited, chosenRole, c, r, unit, aiId, maxCandidates);
        } else {
            // Localized Heat scoring fallback if getBestMoveTarget is missing
             let bestScore = -999999;
             for (let key in moveData.visited) {
                let k = Number(key);
                let tr = Math.floor(k / GRID_CFG.TOTAL_COLS);
                let tc = k % GRID_CFG.TOTAL_COLS;
                let candTile = mapData[tr]?.[tc];
                
                let score = 0 - getDistance(c, r, tc, tr);
                if (candTile && candTile.influence) {
                     if (chosenRole === 'ATK' || chosenRole === 'LNK') score += (candTile.influence.danger || 0);
                     else score -= (candTile.influence.danger || 0);
                     score += (candTile.influence.safe || 0);
                }
                
                if (score > bestScore) { bestScore = score; bestTarget = {c: tc, r: tr}; }
             }
        }
    }

    // 🧗‍♂️ [ANTI-STUCK / WALL-HUGGING FIX]
    if (bestTarget && bestTarget.c === c && bestTarget.r === r && ['ATK', 'CHR', 'PAR'].includes(chosenRole)) {
        let enemiesInRange = typeof scanForEnemies === 'function' ? scanForEnemies(c, r, atkRange, aiId) : [];

        if (enemiesInRange.length === 0) {
            let reconTarget = typeof getBestMoveTarget === 'function' ? getBestMoveTarget(moveData.visited, 'RCN', c, r, unit, aiId) : null;
            if (reconTarget) bestTarget = reconTarget;
        }
    }

    // =====================================================================
    // 🚶 EXECUTE NORMAL MOVEMENT (FORMATION INTEGRITY AWARE)
    // =====================================================================
    if(bestTarget){

        if (chosenRole === "RES") {

            const dist = getDistance(
                c,
                r,
                bestTarget.c,
                bestTarget.r
            );

            if (dist <= 4) {

                console.log(
                    `[RESERVE] ${unit.name} holding reserve line`
                );

                bestTarget = { c, r };
            }
        }

        // =====================================================
        // Commander Formation Integrity
        // =====================================================

        if(isCommander){

            if(typeof evaluateFormationIntegrity==="function"){

                evaluateFormationIntegrity(unit,aiUnits);

            }

            const state=unit.commandState||{};

            if(state.waiting){

                if(state.formationStatus==="BROKEN"){

                    console.log(
                        `[FORMATION] 🚨 ${unit.name} waiting (BROKEN FORMATION)`
                    );

                }else if(state.formationStatus==="STRETCHED"){

                    console.log(
                        `[FORMATION] ⏳ ${unit.name} waiting (Followers catching up)`
                    );

                }else{

                    console.log(
                        `[FORMATION] 🛑 ${unit.name} holding formation`
                    );

                }

            }

        }

        // =====================================================
        // Commander waits
        // =====================================================

        if(
            isCommander &&
            unit.commandState?.waiting
        ){

            // Commander holds position.
        }

        // =====================================================
        // Normal Movement
        // =====================================================

        else if(
            bestTarget.c!==c ||
            bestTarget.r!==r
        ){

            let fallbackTarget=null;
            if(
                (unit.isArk || (unit.unitTag||[]).includes("ark") || (unit.unitTag||[]).includes("carrier")) &&
                (!bestTarget || (bestTarget.c===c && bestTarget.r===r))
            ){
                fallbackTarget=getFallbackMoveTargetForUnit(unit, moveData, c, r);
                if(fallbackTarget){
                    bestTarget={c:fallbackTarget.c,r:fallbackTarget.r};
                }
            }

            let targetTile=
                mapData[bestTarget.r]?.[bestTarget.c];

            if(
                targetTile &&
                typeof reserveTileSlot==="function"
            ){

                reserveTileSlot(
                    targetTile,
                    unit
                );

            }

            let path=
                typeof reconstructPath==="function"
                ?reconstructPath(
                    moveData.cameFrom,
                    bestTarget.c,
                    bestTarget.r,
                    c,
                    r
                )
                :[
                    {c,r},
                    {
                        c:bestTarget.c,
                        r:bestTarget.r
                    }
                ];

            if(path.length>1){

                let moveCost=
                    path.length-1;

                if(
                    typeof window.aStar==="function" &&
                    moveCost<=moveRange
                ){

                    let aStarPath=
                        window.aStar(
                            c,
                            r,
                            bestTarget.c,
                            bestTarget.r,
                            aiId
                        );

                    if(
                        aStarPath &&
                        aStarPath.length>1 &&
                        (aStarPath.length-1)<=moveRange
                    ){

                        await performAIMovement(
                            aStarPath,
                            [unit],
                            c,
                            r
                        );

                    }else{

                        await performAIMovement(
                            path,
                            [unit],
                            c,
                            r
                        );

                    }

                }else{

                    await performAIMovement(
                        path,
                        [unit],
                        c,
                        r
                    );

                }

            }

        }

    }

    let unitPos=
    typeof findUnitPosition==="function"
    ?findUnitPosition(unit)
    :null;

    if(typeof updateUnitMorale==="function"){
        updateUnitMorale(unit);
    }

    // =========================================================================
    // 🎯 POST MOVE ACTIONS (Sync sa Planetfall Structures)
    // =========================================================================
    if (unitPos) {
        let currentTile = mapData[unitPos.r][unitPos.c];

        if (typeof clearTileReservation === 'function') {
            clearTileReservation(currentTile, unit);
        }

        // 🚩 [CAPTURE RELAY] 
        if (unit.canCapture && unit.currentAP > 0 && currentTile.type.name === 'RELAY' && currentTile.owner !== aiId) {
            currentTile.owner = aiId;
            unit.currentAP--;
            unit.assignedObjective = null;

            currentTile.modules = []; 
            if (typeof reapplyTechToCapturedStructure === 'function') reapplyTechToCapturedStructure(currentTile, aiId);
            
            console.log(`[CAPTURE] 📡 ${unit.name} secured the Relay! Base tile secured.`);
            try { new Audio('assets/sound/install-up.ogg').play(); } catch (e) {}
            
            if (typeof updateMapAuras === 'function') updateMapAuras();
        }

        // 🛡️ [AUTO GARRISON & BOARDING]
        let isBoarding = false;

        if (currentTile.structure && currentTile.structure.owner === aiId && currentTile.structure.isGarrison) {
            if ((typeof shouldGarrison === 'function' && shouldGarrison(unit)) || needsRetreat) {
                let hub = currentTile.structure;
                if (!hub.container) hub.container = [];
                
                if (hub.container.length < (hub.garrisonSlots || 5)) {
                    hub.container.push(unit);

                    // =====================================================
                    // 🏠 GARRISON BOARDING PROTECTION
                    // =====================================================
                    unit.turnLoaded = gameState.turnIndex;

                    isBoarding = true;
                }
            }
        }

        if (!isBoarding && currentTile.units) {
            let friendlyArk = currentTile.units.find(u => u.owner === aiId && u.isArk && u.cargoSlot > 0 && u !== unit);
            if (friendlyArk) {
                if (!friendlyArk.cargo) friendlyArk.cargo = [];
                if (friendlyArk.cargo.length < friendlyArk.cargoSlot) {
                    friendlyArk.cargo.push(unit);

                    // =====================================================
                    // 🚢 CARGO BOARDING PROTECTION
                    // Fresh cargo cannot unload until next turn.
                    // =====================================================
                    unit.turnLoaded = gameState.turnIndex;

                    isBoarding = true;
                }
            }
        }

        // 3. 🚨 APPLY REST STATE O OVERFLOW BOUNCE
        if (isBoarding) {
            let idx = currentTile.units.indexOf(unit);
            if (idx > -1) currentTile.units.splice(idx, 1);

            unit.restState = true; 
            unit.currentMovePoints = 0;
            unit.currentAP = 0;
            
        } else {
            let currentIdx = currentTile.units.indexOf(unit);
            if (currentIdx > -1) currentTile.units.splice(currentIdx, 1);

            if (typeof canUnitFitInTile === 'function' && canUnitFitInTile(currentTile, unit.size)) {
                currentTile.units.push(unit);
            } else {
                console.warn(`[OVERFLOW] 🚨 Puno na ang Tile! Umatras si ${unit.name} sa previous hex.`);
                let prevTile = mapData[r][c]; 
                if (!prevTile.units) prevTile.units = [];
                
                if (!prevTile.units.includes(unit)) prevTile.units.push(unit);
                
                unit.c = c;
                unit.r = r;
                unitPos = { c: c, r: r }; 
            }
        }

        // 👁️ [MID-TURN RECON REPORT]
        if (chosenRole === 'RCN' || (unit.unitTag && unit.unitTag.includes('scout'))) {
            let visionRange = unit.VisionRange || 3;
            let spotted = typeof scanForEnemies === 'function' ? scanForEnemies(unitPos.c, unitPos.r, visionRange, aiId) : [];

            if (spotted.length > 0 && typeof reportEnemyToBlackboard === 'function') {
                spotted.forEach(spot => {
                    reportEnemyToBlackboard(aiId, spot.r, spot.c, spot.target.units);
                });
            }

            if (unit.tempReconTarget && getDistance(unitPos.c, unitPos.r, unit.tempReconTarget.c, unit.tempReconTarget.r) <= visionRange) {
                unit.tempReconTarget = null;
            }
        }
    }

    if(leader){
        console.log(`🔗 ${unit.name} follows ${leader.name} | depth=${unit.anchorDepth}`);
    }

    // =====================================================
    // PHASE 8.1
    // Reinforcement Complete
    // =====================================================
    if(

        unit.assignedObjective &&
        unit.assignedObjective.type==="REINFORCE"

    ){

        const commander=

            getUnitById(

                unit.assignedObjective.commanderId,

                aiUnits

            );

        const myPos=findUnitPosition(unit);
        const cmdPos=commander
            ?findUnitPosition(commander)
            :null;

        if(
            commander &&
            myPos &&
            cmdPos &&
            getDistance(
                myPos.c,
                myPos.r,
                cmdPos.c,
                cmdPos.r
            )<=2
        ){

            console.log(
                `[REINFORCE] ${unit.name} joined ${commander.name}`
            );
            console.log(
                `[REINFORCE COMPLETE] ${unit.name} attached to ${commander.name}`
            );

            unit.assignedObjective=null;

            if(!Array.isArray(commander.linkChildrenIds))
                commander.linkChildrenIds=[];

            if(!commander.linkChildrenIds.includes(unit.id))
                commander.linkChildrenIds.push(unit.id);

            setAnchor(

                unit,

                commander

            );

        }

    }

    unit.currentMovePoints = 0;
};

// =====================================================================
// 🚚 SUPPLY ARK : FORWARD RELAY DEPLOYMENT LOGIC
// PARA SAAN: Kinokontrol ang pag-usad ng Supply Ark. Hahanap ito ng pag-aari mong Relay Node na pinakamalapit sa frontline (enemies) pero nananatiling "safe" (walang kalaban sa immediate hex/grid vicinity).
// =====================================================================

function executeSupplyArkMovement(aiId, arkUnit, boardState) {
    let myRelays = boardState.structures.filter(s => s.owner === aiId && s.type === 'relay_node');
    let enemyUnits = boardState.units.filter(u => u.owner !== aiId);
    
    // PARA SAAN: Kung walang relay, fallback logic ay mag-stay malapit sa Main Hub.
    if (!myRelays || myRelays.length === 0) {
        console.log(`[AI-MOVE] 🛑 Walang active relay nodes para kay ${arkUnit.name}. Naka-standby sa safe zone.`);
        return null; 
    }

    let bestRelay = null;
    let bestScore = -9999;
    
    // PARA SAAN: Iniikot ang lahat ng kontroladong Relay Nodes para hanapin ang pinaka-optimal na puwesto para sa Supply Ark.
    for (let i = 0; i < myRelays.length; i++) {
        let relay = myRelays[i];
        
        // 1. Tiyakin na ligtas ang Relay Node (Safe Zone Check)
        // PARA SAAN: Binabasa ang distansya ng pinakamalapit na kalaban. Kung sobrang lapit (halimbawa, loob ng 3 hex/grid tiles), hindi ito safe.
        let closestEnemyDist = getClosestDistance(relay.c, relay.r, enemyUnits);
        let isSafe = closestEnemyDist > 3; 
        
        if (!isSafe) {
            console.log(`[AI-MOVE] ⚠️ Relay sa [${relay.c}, ${relay.r}] ay under threat (Enemy Dist: ${closestEnemyDist}). Iniwasan.`);
            continue;
        }

        // 2. Kalkulahin ang "Frontline Value"
        // PARA SAAN: Mas mataas ang score kung mas malapit ang Relay sa general frontline o main objective, para hindi masyadong malayo ang lalakbayin ng mga damaged units para mag-repair.
        let distanceToFrontline = calculateDistanceToFrontline(relay, boardState.frontlineCoords);
        
        // Inverting the distance so smaller distance means higher score
        let nodeScore = 100 - distanceToFrontline; 

        if (nodeScore > bestScore) {
            bestScore = nodeScore;
            bestRelay = relay;
        }
    }

    // PARA SAAN: Kung may nahanap na magandang Relay Node, i-set ito as movement target ng Ark.
    if (bestRelay) {
        console.log(`[AI-MOVE] 🚚 ${arkUnit.name} hopping to Forward Relay sa [${bestRelay.c}, ${bestRelay.r}]. Score: ${bestScore}`);
        
        // I-set ang target node sa state machine / pathfinding memory ng unit
        arkUnit.movementTarget = {
            c: bestRelay.c,
            r: bestRelay.r,
            intent: 'setup_forward_supply'
        };
        
        // Execute pathfinding patungo sa target (Gamit ang existing Hex/Grid A* pathfinding mo)
        requestPathfind(arkUnit, bestRelay.c, bestRelay.r);
        return bestRelay;
    } else {
        console.log(`[AI-MOVE] 🛑 Walang safe na Forward Relay para kay ${arkUnit.name}. Holding position.`);
        return null;
    }
}

// =========================================================================
// 🛡️ PHASE 6.7: FORMATION & ZOC CONTROLLER (formations.js)
// =========================================================================

const FORMATION_LIBRARY={

    WEDGE:{

        COMMANDER:{offsetC:0,offsetR:0},

        SHIELD:{offsetC:-1,offsetR:1},
        INFANTRY:{offsetC:1,offsetR:1},
        ARTILLERY:{offsetC:0,offsetR:-2},

        SNIPER:{offsetC:2,offsetR:-3},
        JAMMER:{offsetC:-2,offsetR:-2},
        SCOUT:{offsetC:0,offsetR:3},
        BUILDER:{offsetC:0,offsetR:-3},
        ARK:{offsetC:0,offsetR:0}

    },

    BARRICADE:{

        COMMANDER:{offsetC:0,offsetR:-1},

        SHIELD:{offsetC:-1,offsetR:0},
        INFANTRY:{offsetC:1,offsetR:0},
        ARTILLERY:{offsetC:0,offsetR:-2},

        SNIPER:{offsetC:2,offsetR:-2},
        JAMMER:{offsetC:-2,offsetR:-1},
        SCOUT:{offsetC:2,offsetR:1},
        BUILDER:{offsetC:0,offsetR:-3},
        ARK:{offsetC:0,offsetR:-1}

    },

    CONVOY:{

        COMMANDER:{offsetC:0,offsetR:0},

        SHIELD:{offsetC:0,offsetR:2},
        INFANTRY:{offsetC:-1,offsetR:0},
        ARTILLERY:{offsetC:1,offsetR:0},

        SNIPER:{offsetC:2,offsetR:-1},
        JAMMER:{offsetC:-2,offsetR:-1},
        SCOUT:{offsetC:0,offsetR:3},
        BUILDER:{offsetC:0,offsetR:-1},
        ARK:{offsetC:0,offsetR:0}

    },

    SCOUT:{

        COMMANDER:{offsetC:0,offsetR:0},

        SHIELD:{offsetC:-2,offsetR:1},
        INFANTRY:{offsetC:-1,offsetR:0},
        ARTILLERY:{offsetC:1,offsetR:2},

        SNIPER:{offsetC:2,offsetR:1},
        JAMMER:{offsetC:-2,offsetR:2},
        SCOUT:{offsetC:0,offsetR:4},
        BUILDER:{offsetC:0,offsetR:-2},
        ARK:{offsetC:0,offsetR:0}

    }

};

// =====================================================
// PHASE 6.8
// Rotate Formation Offsets
// =====================================================
function rotateFormationOffset(offset,facing){

    if(!offset)
        return {offsetC:0,offsetR:0};

    const c=offset.offsetC;
    const r=offset.offsetR;

    switch(facing){

        // North
        default:
        case 0:
            return{
                offsetC:c,
                offsetR:r
            };

        // East
        case 1:
            return{
                offsetC:r,
                offsetR:-c
            };

        // South
        case 2:
            return{
                offsetC:-c,
                offsetR:-r
            };

        // West
        case 3:
            return{
                offsetC:-r,
                offsetR:c
            };

    }

}

// =========================================================================
// 🛡️ PHASE 6.7
// Dynamic Formation Generator
// =========================================================================
function getFormationTargetTile(followerUnit, commanderUnit, aiUnits){

    if(!commanderUnit)
        return null;

    const relationshipUnits=
        Array.isArray(aiUnits)
        ?aiUnits
        :getAllUnitsByOwner(commanderUnit.owner);

    updateCommanderFormation(commanderUnit,relationshipUnits);
    updateCommanderAura(commanderUnit,relationshipUnits);

    // --------------------------------------------------
    // Formation Selection
    // --------------------------------------------------

    let formationName="WEDGE";

    const obj=commanderUnit.assignedObjective?.type;

    if(obj==="BUILD"||obj==="FORWARD_BASE")
        formationName="CONVOY";

    else if(
        obj==="DEFEND"||
        obj==="GUARD"||
        obj==="HOLD_LINE"
    )
        formationName="BARRICADE";

    commanderUnit.activeFormation=formationName;

    const formation=
        FORMATION_LIBRARY[formationName]||
        FORMATION_LIBRARY.WEDGE;

    // --------------------------------------------------
    // Collect Followers
    // --------------------------------------------------

    let followers=getLinkChildren(commanderUnit,relationshipUnits);

    if(followers.length===0){

        return{
            c:commanderUnit.c,
            r:commanderUnit.r
        };

    }

    // --------------------------------------------------
    // Build Dynamic Role Buckets
    // --------------------------------------------------

    const buckets={
        SHIELD:[],
        INFANTRY:[],
        ARTILLERY:[],
        SCOUT:[],
        BUILDER:[]
    };

    for(const u of followers){

        let role="INFANTRY";

        if(
            u.forceRole==="BLD"||
            u.unitFunction==="tool"
        ){
            role="BUILDER";
        }
        else if(
            u.unitTag?.includes("shield")
        ){
            role="SHIELD";
        }
        else if(
            u.unitTag?.includes("artillery")
        ){
            role="ARTILLERY";
        }
        else if(
            u.unitTag?.includes("scout")
        ){
            role="SCOUT";
        }

        buckets[role].push(u);

    }

    // --------------------------------------------------
    // Generate Formation Queue
    // --------------------------------------------------

    const queue=[];

    Object.keys(buckets).forEach(role=>{

        buckets[role].forEach(u=>{

            queue.push({
                unit:u,
                role:role
            });

        });

    });

    // fallback
    if(queue.length===0){

        return{
            c:commanderUnit.c,
            r:commanderUnit.r
        };

    }

    // --------------------------------------------------
    // Stable Slot Assignment
    // --------------------------------------------------

    queue.sort((a,b)=>{

        const da=getFormationPriority(a.unit);
        const db=getFormationPriority(b.unit);

        return db-da;

    });

    let slotIndex=
        queue.findIndex(x=>x.unit===followerUnit);

    if(slotIndex<0){

        return{
            c:commanderUnit.c,
            r:commanderUnit.r
        };

    }

    // --------------------------------------------------
    // Get Base Offset
    // --------------------------------------------------

    const role=queue[slotIndex].role;

    const baseOffset=
        formation[role]||
        formation.INFANTRY||
        {
            offsetC:0,
            offsetR:0
        };

    const rotatedOffset=
        rotateFormationOffset(
            baseOffset,
            commanderUnit.formationFacing||0
        );

    // --------------------------------------------------
    // Duplicate Slot Expansion
    // --------------------------------------------------

    const sameRole=
        queue.filter(x=>x.role===role);

    const sameIndex=
        sameRole.findIndex(x=>x.unit===followerUnit);

    const spread=Math.floor(sameIndex/2)+1;

    const side=(sameIndex%2===0)?-1:1;

    const finalC=
        commanderUnit.c+
        rotatedOffset.offsetC+
        (side*spread);

    const finalR=
        commanderUnit.r+
        rotatedOffset.offsetR;

    // =====================================================
    // SMART FORMATION SEARCH
    // =====================================================

    let bestTile={
        c:finalC,
        r:finalR
    };

    let bestScore=-999999;

    for(let rr=finalR-2;rr<=finalR+2;rr++){

        for(let cc=finalC-2;cc<=finalC+2;cc++){

            if(
                rr<0||
                cc<0||
                rr>=GRID_CFG.TOTAL_ROWS||
                cc>=GRID_CFG.TOTAL_COLS
            )continue;

            const tile=mapData[rr]?.[cc];

            if(!tile)continue;

            let score=1000;

            const dist=getDistance(
                finalC,
                finalR,
                cc,
                rr
            );

            score-=dist*40;

            // -----------------------------------
            // Occupied Tile
            // -----------------------------------

            if(tile.units?.length>0)
                score-=500;

            // -----------------------------------
            // Reserved Tile
            // -----------------------------------

            if(tile.reserved)
                score-=300;

            // -----------------------------------
            // Terrain
            // -----------------------------------

            if(tile.moveCost>=999)
                continue;

            // -----------------------------------
            // Danger
            // -----------------------------------

            const danger=
                tile.influence?.danger||0;

            score-=danger*25;

            // -----------------------------------
            // Command Aura
            // -----------------------------------

            score+=
                (tile.influence?.command||0)*15;

            // -----------------------------------
            // Stay Close
            // -----------------------------------

            score-=getDistance(
                commanderUnit.c,
                commanderUnit.r,
                cc,
                rr
            )*10;

            // =====================================================
            // ROLE PERSONALITY
            // =====================================================

            switch(role){

                case "SHIELD":

                    score+=danger*35;

                    break;

                case "INFANTRY":

                    score+=danger*10;

                    break;

                case "ARTILLERY":

                    score-=danger*20;

                    score+=dist*8;

                    break;

                case "SCOUT":

                    score-=danger*40;

                    score+=dist*12;

                    break;

                case "BUILDER":

                    score-=danger*60;

                    score+=
                        (tile.influence?.command||0)*20;

                    break;

            }

            if(score>bestScore){

                bestScore=score;

                bestTile={
                    c:cc,
                    r:rr
                };

            }

        }

    }

    return bestTile;

}

// =========================================================================
// 🧠 PHASE 7.6 - FORMATION BEHAVIOR FSM
// =========================================================================

function updateCommanderFormation(commander,aiUnits){

    if(!commander) return;

    const relationshipUnits=
        Array.isArray(aiUnits)
        ?aiUnits
        :getAllUnitsByOwner(commander.owner);

    const obj=commander.assignedObjective?.type||"";

    const hpPercent=
        (commander.currentHP||0)/
        Math.max(1,commander.maxHP||1);

    const followers=

        getLinkChildren(

            commander,

            relationshipUnits

        );

    const nearbyEnemy=
        typeof scanForEnemies==="function"
        ?scanForEnemies(
            commander.c,
            commander.r,
            6,
            commander.owner
        ).length
        :0;

    let formation="WEDGE";

    switch(obj){

        case "ATTACK":
        case "SEARCH_AND_DESTROY":

            formation=
                nearbyEnemy>=3
                ?"WEDGE"
                :"SCOUT";
            break;

        case "FORWARD_BASE":
        case "BUILD":

            formation="CONVOY";
            break;

        case "DEFEND":
        case "HOLD_LINE":

            formation="BARRICADE";
            break;

        case "CAPTURE":
        case "EXPLORE":

            formation="SCOUT";
            break;

    }

    if(hpPercent<0.35)
        formation="BARRICADE";

    if(followers.length<=1)
        formation="SCOUT";

    commander.activeFormation=formation;

    commander.formationFacing=
        calculateFormationFacing(commander);

}

// =========================================================================
// 🛡️ PHASE 7.7 - FORMATION INTEGRITY MONITOR
// =========================================================================

function evaluateFormationIntegrity(commander,aiUnits){

    if(!commander)
        return;

    const relationshipUnits=
        Array.isArray(aiUnits)
        ?aiUnits
        :getAllUnitsByOwner(commander.owner);

    commander.commandState||={};

    const followers=getLinkChildren(commander,relationshipUnits);

    if(followers.length===0){

        commander.commandState.waiting=false;
        commander.commandState.formationStatus="READY";
        return;

    }

    let alive=0;
    let stretched=0;
    let broken=0;

    const regroupRadius=
        commander.commandState.regroupRadius||4;

    const brokenRadius=
        regroupRadius+2;

    for(const unit of followers){

        if(unit.currentHP<=0)
            continue;

        alive++;

        const d=getDistance(
            commander.c,
            commander.r,
            unit.c,
            unit.r
        );

        if(d>regroupRadius)
            stretched++;

        if(d>brokenRadius)
            broken++;

    }

    let status="READY";

    if(broken>=2){

        status="BROKEN";

    }else if(stretched>0){

        status="STRETCHED";

    }

    commander.commandState.formationStatus=status;

    commander.commandState.waiting=
        status!=="READY";

    commander.commandState.activeFollowers=alive;

}

// =========================================================================
// 🛡️ PHASE 7.8 - COMMANDER AURA SYSTEM
// =========================================================================
const COMMANDER_AURA_RADIUS=3;

function updateCommanderAura(commander,aiUnits){

    if(!commander)return;

    const relationshipUnits=
        Array.isArray(aiUnits)
        ?aiUnits
        :getAllUnitsByOwner(commander.owner);

    const pos=findUnitPosition(commander);
    if(!pos)return;

    const followers=getLinkChildren(commander,relationshipUnits);

    followers.forEach(unit=>{

        if(!unit)return;

        const uPos=findUnitPosition(unit);
        if(!uPos)return;

        const dist=getDistance(
            pos.c,
            pos.r,
            uPos.c,
            uPos.r
        );

        if(dist<=COMMANDER_AURA_RADIUS){

            unit.commandAura={

                active:true,
                commanderId:commander.id,
                moraleBonus:1,
                atkBonus:0.15,
                defenseBonus:0.10,
                retreatPenalty:-10

            };

        }else{

            unit.commandAura=null;

        }

    });

}

// =========================================================================
// ❤️ PHASE 7.9 - MORALE CONTROLLER (SAFE VERSION)
// =========================================================================
function updateUnitMorale(unit){

    if(!unit)return;

    if(unit.morale===undefined)
        unit.morale=6;

    let morale=unit.morale;

    const hp=(unit.currentHP/unit.maxHP)*100;

    if(hp<25)
        morale--;

    // Commander Aura
    if(unit.commandAura?.active)
        morale+=unit.commandAura.moraleBonus||1;

    // Leader Down
    const aiUnits=getAllUnitsByOwner(unit.owner);
    const anchor=getAnchor(unit,aiUnits);

    if(unit.anchorUnitId&&!anchor)
        morale-=2;

    // Safe Position Lookup
    const pos=typeof findUnitPosition==="function"
        ?findUnitPosition(unit)
        :null;

    // Kung wala pa siyang position (moving/animation),
    // huwag na lang muna mag-scan ngayong frame.
    if(pos){

        const nearbyEnemies=scanForEnemies(
            pos.c,
            pos.r,
            2,
            unit.owner
        );

        if(nearbyEnemies&&nearbyEnemies.length>=4)
            morale--;

    }

    morale=Math.max(0,Math.min(10,morale));

    unit.morale=morale;

}



// =========================================================================
// 📐 Calculate Formation Facing
// =========================================================================

function calculateFormationFacing(commander){

    if(!commander)
        return 0;

    const obj=commander.assignedObjective;

    if(!obj){

        commander.formationFacing=0;
        return 0;

    }

    const dc=obj.c-commander.c;
    const dr=obj.r-commander.r;

    let facing=0;

    if(Math.abs(dc)>Math.abs(dr)){

        facing=dc>0?1:3;

    }else{

        facing=dr>0?2:0;

    }

    commander.formationFacing=facing;

    return facing;

}

// =========================================================================
// 🧠 UPDATE 2: MANEUVER BUILDER LOGIC (Ang Fallback ng AI)
// =========================================================================
async function executeBuilderLogic(unit, c, r, aiId) {
    if (!unit.structurePayload && !(unit.toolConnect && unit.toolConnect.structurePayload)) return false;

    // 🚨 HUB CAPACITY CHECKER (Dynamic na rin!)
    const currentHubs=getAIHubCount(aiId);
    const maxHubs=getAIMaxHubCount(aiId);

    if (currentHubs >= maxHubs) {
        console.log(`[BUILDER] 🛑 AI ${aiId} cannot build. Max Hub limit reached (${maxHubs}/${maxHubs}).`);
        return false; 
    }

    let neighbors = getNeighbors(c, r);
    let bestSite = null;
    let bestScore = -9999;

    for (let n of neighbors) {
        let nTile = mapData[n.r]?.[n.c];
        
        if (nTile && nTile.type !== T_TYPE.VOID && nTile.type !== T_TYPE.SEA && 
            nTile.type !== T_TYPE.MOUNTAIN && nTile.type !== T_TYPE.FOREST && !nTile.structure) {
            
            // 🚨 6-ADJACENT RULE
            let adjNeighbors = getNeighbors(n.c, n.r);
            let hasBadNeighbor = false;
            
            for (let adj of adjNeighbors) {
                let adjTile = mapData[adj.r]?.[adj.c];
                if (
                    adjTile &&
                    (
                        adjTile.type === T_TYPE.MOUNTAIN ||
                        adjTile.type === T_TYPE.SEA ||
                        adjTile.type === T_TYPE.VOID
                    )
                ) {
                    hasBadNeighbor = true;
                    break;
                }
            }
            
            if (hasBadNeighbor) continue;

            // 🚨 7-HEX TERRITORY RULE CHECK PARA SA AI
            if (typeof isSafeDistanceFromHubs === 'function' && !isSafeDistanceFromHubs(n.c, n.r)) {
                continue; // I-skip! Hindi pwede dito kasi may katabing hub na.
            }

            // 🚨 TRAFFIC RULE
            const tool=
                unit.toolConnect
                    ?unit.toolConnect
                    :unit;

            let score=evaluateBuilderSite(
                tool,
                unit,
                c,
                r,
                n.c,
                n.r,
                aiId
            );

            if (score > bestScore) {
                bestScore = score;
                bestSite = n;
            }

            console.log(

                `[SITE SCORE] ${tool.toolPurpose}`,

                n.c,
                n.r,

                score

            );
        }
    }

    if (bestSite) {
        let nTile = mapData[bestSite.r][bestSite.c];
        console.log(`[BUILDER] AI ${aiId} deploying structure at [C:${bestSite.c}, R:${bestSite.r}] (Traffic: ${nTile.traffic || 0})!`);
        
        let structId = unit.toolConnect ? unit.toolConnect.structurePayload[0] : unit.structurePayload[0];
        let newStructure = JSON.parse(JSON.stringify(STRUCTURE_LIB[structId]));
        newStructure.owner = aiId;
        nTile.structure = newStructure;
        
        unit.currentAP = 0;
        
        // I-reset ang slot kung galing sa toolConnect ang ginamit
        if (unit.toolConnect && unit.toolConnect.structurePayload) {
            unit.toolConnect = null;
            if (unit.connectSlot !== undefined) unit.connectSlot += 1; // Ibalik ang slot!
        } else {
            unit.structurePayload = null;
        }
        
        try {
            let aiBuildSfx = new Audio('assets/sound/build.ogg');
            aiBuildSfx.volume = 0.8;
            aiBuildSfx.play();
        } catch (e) {}
        
        console.log(`   ➔ ⏱️ [AI-PAUSE] ${unit.name} is deploying structure. Constructing...`);
        await sleep(1000); 

        return true;
    }
    
    return false;
}

// =========================================================================
// 🏃‍♂️ HIT AND RUN LOGIC (ROTATION HELPER)
// =========================================================================
async function performHitAndRun(unit, startC, startR, aiId) {
    if (unit.currentMovePoints <= 0) return; // Walang move points? Stop.

    let activeProfile = unit.aiProfile || { par: 1.0, spt: 1.0, amb: 1.0 };

    // 🚨 PHASE 4 FIX: Titingnan natin kung Hit and Run (PAR) o Support (SPT) siya.
    // Kung malakas ang loob niya (CHR > 1.5), hindi siya aatras!
    if (activeProfile.chr >= 1.5) return; 

    console.log(`   ➔ [HIT-AND-RUN] ${unit.name} repositioning...`);

    let moveData = calculateValidMoveZone(startC, startR, unit.currentMovePoints, [unit]);
    
    // Gagamitin natin yung 'PAR' (Partisan) role para tumakbo siya sa Green Zone or Cover
    let bestTarget = getBestMoveTarget(moveData.visited, 'PAR', startC, startR, unit, aiId);

    if (bestTarget.c !== startC || bestTarget.r !== startR) {
        let path = reconstructPath(moveData.cameFrom, bestTarget.c, bestTarget.r, startC, startR);
        if (path.length > 0) {
            await performAIMovement(path, [unit], startC, startR);
            unit.currentMovePoints = 0; // Ubos na move points after hit and run
        }
    }
}

// =========================================================================
// ⚔️ PHASE 4: COORDINATED SQUAD ATTACK (LETHAL FOCUS FIRE)
// =========================================================================
async function evaluateAndAttackStack(tile, c, r, aiId) {

    let attackingSquad = tile.units.filter(
        u => u.owner === aiId && u.currentAP > 0
    );

    if (attackingSquad.length === 0) return;

    let maxVision = 0;
    let maxAttackRange = 0; 
    let primaryAttacker = attackingSquad[0];

    attackingSquad.forEach(u => {
        let v = u.VisionRange || 3;
        if (v > maxVision) maxVision = v;
        
        let activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
        if (activeWpn && activeWpn.attackRange > maxAttackRange) {
            maxAttackRange = activeWpn.attackRange;
        }
    });

    let enemiesNearby = scanForEnemies(c, r, maxVision, aiId);

    // BLIND FIRE SA PINGS (Shared Vision)
    if (maxAttackRange >= 3 && gameState.radarPings && gameState.radarPings.length > 0) {
        gameState.radarPings.forEach(ping => {
            let distToPing = getDistance(c, r, ping.c, ping.r);
            if (distToPing <= maxAttackRange) {
                let isVisible = typeof isTileVisibleToFaction === 'function' ? isTileVisibleToFaction(ping.c, ping.r, aiId) : false;
                if (!isVisible) {
                    let targetTile = mapData[ping.r]?.[ping.c];
                    if (targetTile) {
                        enemiesNearby.push({ c: ping.c, r: ping.r, target: targetTile, isPing: true, hasStruct: !!targetTile.structure });
                    }
                }
            }
        });
    }

    if (enemiesNearby.length === 0) return;

    let bestEnemy = null;
    let bestScore = -999999;

    let atkWeapon = getActiveWeapon(primaryAttacker);
    let expectedDamage = (atkWeapon.damage || 0) * (atkWeapon.hitCount || 1);
    let squadExpectedDamage = expectedDamage * attackingSquad.length;

    for (let enemy of enemiesNearby) {
        let targetTile = enemy.target;
        // 🚨 FIX: Huwag mag-continue agad! I-check natin kung may units OR structure.
        let hasUnits = targetTile.units && targetTile.units.length > 0;
        let hasStruct = enemy.hasStruct || (targetTile.structure && targetTile.structure.owner !== aiId);

        if (!hasUnits && !hasStruct) continue;

        let score = 0;

        // A. SIEGE/STRUCTURE TARGETING (Priority!)
        if (hasStruct) {
            let structHp = targetTile.structure.currentHP || 100;
            score += (squadExpectedDamage >= structHp) ? 4000 : 800;
            if (targetTile.structure.structureTag?.includes('capital')) score += 5000;
            if (targetTile.structure.isDefenseNode) score += 1500;
            console.log(`[SIEGE COMMAND] 🧨 Target [${enemy.c}, ${enemy.r}] is a building! Score: ${score}`);
        }

        // B. UNIT COMBAT TARGETING
        if (hasUnits) {
            let defender = targetTile.units[0]; 
            let hp = defender.currentHP;
            let tileCover = targetTile.type?.cover || 0;
            let hitChance = typeof calculateHitChance === 'function' ? calculateHitChance(primaryAttacker, defender, 0, targetTile.units.length, atkWeapon, tileCover) : 50;

            if (hitChance > 15 || (primaryAttacker.aiProfile && primaryAttacker.aiProfile.chr >= 1.5)) {
                score += hitChance * 2;
                score += (squadExpectedDamage >= hp) ? 5000 : (1000 - hp);
            }
            
            // Payload vs Blocker Awareness
            if (atkWeapon.payloadHit && defender.isBlocker && defender.block?.includes(atkWeapon.payloadHit)) {
                score -= 2000;
            }
        }

        if (score > bestScore) {
            bestScore = score;
            bestEnemy = enemy;
        }
    }

    if (!bestEnemy) return;

    let targetC = bestEnemy.c;
    let targetR = bestEnemy.r;
    let targetTile = bestEnemy.target;

    console.log(
        `%c 🎯 [FOCUS FIRE] Selected target [${targetC},${targetR}] Score:${bestScore}`,
        "color:yellow;font-weight:bold;"
    );

    // =====================================================================
    // 📡 FIND ALL NEARBY STACKS THAT CAN JOIN ATTACK
    // =====================================================================
    let attackersByTile = {};

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {

            let checkR = r + dr;
            let checkC = c + dc;

            let t = mapData[checkR]?.[checkC];

            if (!t || !t.units) continue;

            let eligible = t.units.filter(u =>
                u.owner === aiId &&
                u.currentAP > 0 &&
                typeof checkTargetInRange === 'function' && checkTargetInRange(
                    u, checkC, checkR, targetC, targetR
                )
            );

            if (eligible.length > 0) {
                attackersByTile[`${checkC},${checkR}`] = eligible;
            }
        }
    }

    let attackerKeys = Object.keys(attackersByTile);
    if (attackerKeys.length === 0) return;

    console.log(
        `%c ⚔️ [FOCUS FIRE STRIKE] ${attackerKeys.length} stacks attacking ONE target [${targetC},${targetR}]`,
        "color:#ff0000;font-weight:bold;"
    );

    // =====================================================================
    // 💥 EXECUTE ATTACKS
    // =====================================================================
    for (const key of attackerKeys) {

        // 🚨 UPGRADE: Check para sa mga Units AT Structures bago mag-abort!
        // Inaalam nito kung may natitira pang units na buhay o structure na buo
        const hasAliveUnits = targetTile.units && targetTile.units.length > 0;
        const hasAliveStruct = targetTile.structure && targetTile.structure.owner !== aiId;

        // Target already dead? (Wala nang unit AT walang structure na pwedeng sirain)
        if (!hasAliveUnits && !hasAliveStruct) {
            console.log(`[FOCUS FIRE] Target destroyed or empty. Remaining attackers standing down.`);
            break; // 🛑 Hihinto lang ang pag-atake kung wala talagang target!
        }

        let [atkC, atkR] = key.split(',').map(Number);
        let squad = attackersByTile[key];

        // ⚔️ Tatawagin na nito ang combat_calc.js para mag-trigger ng heavy-shadow explosion.png!
        await executeAttack(
            squad,
            targetTile,
            atkC,
            atkR,
            targetC,
            targetR
        );

        squad.forEach(u => {
            u.currentAP -= 1;
        });

        // =================================================================
        // 🏃 HIT AND RUN
        // =================================================================
        for (const unit of squad) {
            await performHitAndRun(unit, atkC, atkR, aiId);
        }
    }
}

// =========================================================================
// 🏭 [BAGONG HELPER] AI HUB COUNTER
// =========================================================================
// FUNCTION: Nag-i-scan sa buong mapa para bilangin kung ilang Program Hub (Garrison) meron ang AI.
// GUIDE PAANO I-EDIT: Maganda itong gamitin sa future kung magdadagdag tayo ng Tech Tree limit!
// Bilangin ang Hubs (Garrison) - Naka-set na natin dati pero siguruhin nating hindi 'to nagbabago
const getAIHubCount = (aiId) => {
    let hubCount = 0;
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.structure && tile.structure.owner === aiId && tile.structure.isGarrison) {
                hubCount++;
            }
        }
    }
    return hubCount;
};

// =========================================================================
// 🧠 UPDATE 1: HFSM BUILDER LOGIC (X-Ray Debug & Absolute Priority)
// =========================================================================
async function executeBuilderHFSM(aiId) {
    console.log(`🕵️‍♂️ [SPY LOG] HFSM: 🔍 Scanning Expansion Teams para kay ${aiId}...`);

    let actualCurrentHubs = 0;
    let existingHubPositions = [];

    // 🚨 BAGO: Kilalanin kung BUG Family ba itong AI na ito
    let playerObj = gameState.playerSetup.find(p => p.id === aiId);
    let isBugFamily = playerObj && playerObj.family && playerObj.family.id === 'BUG';

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            const t = mapData[r]?.[c];
            if (t && t.structure && t.structure.owner === aiId && t.structure.isGarrison) {
                actualCurrentHubs++;
                existingHubPositions.push({ c, r });
            }
        }
    }

    const maxHubs = getAIMaxHubCount(aiId);

    if (actualCurrentHubs >= maxHubs) {
        console.log(`🕵️‍♂️ [SPY LOG] HFSM: 🛑 Cancelled: Na-reach na ng ${aiId} ang Max Hub limit (${actualCurrentHubs}/${maxHubs}).`);
        return false;
    }

    // 🚨 2. HANAPIN ANG BUILDER AT I-EVALUATE ANG NEIGHBORS
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                for (let unit of tile.units) {

                    if (unit.owner === aiId && unit.currentAP > 0 && unit.toolConnect && unit.toolConnect.structurePayload) {
                        console.log(`🕵️‍♂️ [SPY LOG] UNIT: ${unit.name} | ROLE: BLD | ACTION: FOUND_BUILDER_READY | LOC: [${c},${r}]`);

                        let neighbors = getNeighbors(c, r);
                        let bestSite = null;
                        let bestScore = -9999;

                        for (let n of neighbors) {
                            let nTile = mapData[n.r]?.[n.c];

                            // 🚨 BAGO: Check kung RELAY tile ito (Bawal mag-build!)
                            let isRelayTile = nTile && (nTile.type === T_TYPE.RELAY || (nTile.type && nTile.type.name === 'RELAY'));

                            if (!nTile || nTile.structure || isRelayTile) {
                                console.log(`🕵️‍♂️ [SPY LOG] TILE_CHECK: [${n.c},${n.r}] ❌ Bawal: May nakatayo na o isa itong RELAY Node.`);
                                continue;
                            }

                            // 🚨 FACTION TERRAIN RULES
                            if (isBugFamily) {
                                // Kapag BUG, DAPAT sa FOREST lang!
                                if (nTile.type !== T_TYPE.FOREST) {
                                    continue;
                                }
                            } else {
                                // Kapag NORMAL, Bawal sa Void, Sea, Mountain, at Forest!
                                if (nTile.type === T_TYPE.VOID || nTile.type === T_TYPE.SEA || 
                                    nTile.type === T_TYPE.MOUNTAIN || nTile.type === T_TYPE.FOREST) {
                                    continue;
                                }
                            }

                            // 🚨 6-ADJACENT RULE (Wag dikit sa dagat/bundok)
                            let adjNeighbors = getNeighbors(n.c, n.r);
                            let hasBadNeighbor = false;
                            for (let adj of adjNeighbors) {
                                let adjTile = mapData[adj.r]?.[adj.c];
                                if (adjTile && (adjTile.type === T_TYPE.MOUNTAIN || adjTile.type === T_TYPE.SEA)) {
                                    hasBadNeighbor = true; break;
                                }
                            }
                            if (hasBadNeighbor) {
                                console.log(`🕵️‍♂️ [SPY LOG] TILE_CHECK: [${n.c},${n.r}] ❌ Bawal: Masyadong dikit sa Bundok o Dagat.`);
                                continue;
                            }

                            // 🚨 7-HEX TERRITORY RULE
                            let tooCloseToHub = false;
                            for (let hub of existingHubPositions) {
                                if (getDistance(n.c, n.r, hub.c, hub.r) < 7) {
                                    tooCloseToHub = true;
                                    break;
                                }
                            }
                            if (tooCloseToHub) {
                                console.log(`🕵️‍♂️ [SPY LOG] TILE_CHECK: [${n.c},${n.r}] ❌ Bawal: Masyadong malapit sa ibang Hub (< 7 hexes).`);
                                continue;
                            }

                            // 🚨 TRAFFIC RULE
                            const score = evaluateBuilderSite(unit.toolConnect, unit, c, r, n.c, n.r, aiId);
                            if (score > bestScore) {
                                bestScore = score;
                                bestSite = n;
                            }
                        }

                        if (bestSite) {
                            let targetTile = mapData[bestSite.r][bestSite.c];
                            let structId = unit.toolConnect.structurePayload[0];

                            if (typeof STRUCTURE_LIB !== 'undefined' && STRUCTURE_LIB[structId]) {
                                let newStructure = JSON.parse(JSON.stringify(STRUCTURE_LIB[structId]));
                                newStructure.owner = aiId;
                                targetTile.structure = newStructure;

                                console.log(`🕵️‍♂️ [SPY LOG] UNIT: ${unit.name} | ROLE: BLD | ACTION: DEPLOYED_STRUCTURE | TARGET_HEX: [${bestSite.c},${bestSite.r}] | STRUCTURE: ${newStructure.name}`);

                                unit.currentAP -= 1;
                                unit.toolConnect = null;
                                if (unit.connectSlot !== undefined) unit.connectSlot += 1;

                                if (typeof restoreUnitBaseState === 'function') {
                                    restoreUnitBaseState(unit);
                                } else {
                                    unit.forceRole = 'ATK'; 
                                    unit.assignedObjective = null;
                                }

                                try {
                                    let sfx = new Audio('assets/sound/build.ogg');
                                    sfx.volume = 0.8;
                                    sfx.play();
                                } catch (e) { }

                                await sleep(1000);
                                return true;
                            }

                        } else {
                            console.log(`🕵️‍♂️ [SPY LOG] UNIT: ${unit.name} | ROLE: BLD | ACTION: NO_ADJACENT_VALID_SITE | INITIATING: WIDE_SEARCH`);

                            let searchRadius = 8;
                            let relocationTarget = null;
                            let relocationScore = -99999;

                            for (let rr = Math.max(0, r - searchRadius); rr <= Math.min(GRID_CFG.TOTAL_ROWS - 1, r + searchRadius); rr++) {
                                for (let cc = Math.max(0, c - searchRadius); cc <= Math.min(GRID_CFG.TOTAL_COLS - 1, c + searchRadius); cc++) {

                                    let scanTile = mapData[rr]?.[cc];
                                    if (!scanTile) continue;

                                    let isScanRelay = scanTile.type === T_TYPE.RELAY || (scanTile.type && scanTile.type.name === 'RELAY');

                                    if (scanTile.structure || isScanRelay) continue;

                                    // 🚨 FACTION TERRAIN RULES (WIDE SEARCH)
                                    if (isBugFamily) {
                                        if (scanTile.type !== T_TYPE.FOREST) continue;
                                    } else {
                                        if (scanTile.type === T_TYPE.VOID || scanTile.type === T_TYPE.SEA || 
                                            scanTile.type === T_TYPE.MOUNTAIN || scanTile.type === T_TYPE.FOREST) {
                                            continue;
                                        }
                                    }

                                    let tooClose = false;
                                    for (let hub of existingHubPositions) {
                                        if (getDistance(cc, rr, hub.c, hub.r) < 7) {
                                            tooClose = true;
                                            break;
                                        }
                                    }

                                    if (tooClose) continue;

                                    let score = evaluateBuilderSite(unit.toolConnect, unit, c, r, cc, rr, aiId);
                                    score -= getDistance(c, r, cc, rr) * 5;

                                    if (score > relocationScore) {
                                        relocationScore = score;
                                        relocationTarget = { c: cc, r: rr };
                                    }
                                }
                            }

                            if (relocationTarget) {
                                unit.assignedObjective = { type: 'BUILD', c: relocationTarget.c, r: relocationTarget.r };
                                unit.forceRole = 'BLD';
                                console.log(`🕵️‍♂️ [SPY LOG] UNIT: ${unit.name} | ROLE: BLD | ACTION: RELOCATION_ASSIGNED | TARGET_HEX: [${relocationTarget.c},${relocationTarget.r}]`);
                            } else {
                                console.log(`🕵️‍♂️ [SPY LOG] UNIT: ${unit.name} | ROLE: BLD | ACTION: WIDE_SEARCH_FAILED | NO_SITES_IN_RADIUS`);
                            }
                        }
                    }
                }
            }
        }
    }
    return false;
}

// =========================================================================
// 🧠 AI COMMANDER LOGIC (PHASE 3: RELAY WARFARE & BORDER CONTROL)
// =========================================================================

const COMMANDER_CFG = {
    PRIORITY_NEUTRAL: 100,
    PRIORITY_ENEMY: 150,
    HEAT_CAPTURE_BASE: 100,
    CAPTURE_RADIUS: 3,
    GUARD_RADIUS: 2 // Gaano kalayo ang babantayan ng guard mula sa Relay
};

const scanRelayNodes = (aiId) => {
    let objectives = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            if (tile.type && tile.type.name === 'RELAY') {
                if (tile.owner !== aiId) {
                    // TARGET PARA I-CAPTURE
                    let score = tile.owner === 'NEUTRAL' ? COMMANDER_CFG.PRIORITY_NEUTRAL : COMMANDER_CFG.PRIORITY_ENEMY;
                    objectives.push({ c, r, owner: tile.owner, priority: score, type: 'CAPTURE' });
                } else {
                    // TARGET PARA BANTAYAN (GUARD)
                    objectives.push({ c, r, owner: tile.owner, priority: 200, type: 'GUARD' });
                }
            }
        }
    }
    return objectives.sort((a, b) => b.priority - a.priority);
};

const assignCommanderObjectives = (aiId, aiUnitsArray) => {
    console.log(`[COMMANDER] 📡 ${aiId} is evaluating global objectives (Capture & Defense)...`);
    
    let objectives = scanRelayNodes(aiId);
    let availableUnits = aiUnitsArray.filter(u => !u.assignedObjective);
    
    // Separate Objectives
    let capTargets = objectives.filter(o => o.type === 'CAPTURE');
    let grdTargets = objectives.filter(o => o.type === 'GUARD');

    // 1. 🚩 CAPTURE ASSIGNMENT (Priority 1)
    let capUnits = availableUnits.filter(u => u.canCapture);
    for (let obj of capTargets) {
        if (capUnits.length === 0) break; 
        
        let bestUnitIndex = 0; // Simpleng kunin ang unang available
        let assignedUnit = capUnits[bestUnitIndex];
        
        assignedUnit.assignedObjective = { c: obj.c, r: obj.r, type: 'CAPTURE' };
        console.log(`   ➔ 🎯 Assigned [${assignedUnit.name}] to CAPTURE Relay at [${obj.c}, ${obj.r}]`);
        
        if (typeof applyHeat === 'function') applyHeat(obj.c, obj.r, 'capture', COMMANDER_CFG.HEAT_CAPTURE_BASE, COMMANDER_CFG.CAPTURE_RADIUS);
        
        capUnits.splice(bestUnitIndex, 1);
        availableUnits = availableUnits.filter(u => u !== assignedUnit); // Remove from general pool
    }

    // 2. 🛡️ GUARD ASSIGNMENT (Priority 2)
    // Titingnan kung may Relay tayo, at bibigyan natin ng bodyguard
    for (let obj of grdTargets) {
        // Alamin kung ilang guards na ang naka-assign sa Relay na 'to
        let currentGuards = aiUnitsArray.filter(u => u.assignedObjective && u.assignedObjective.c === obj.c && u.assignedObjective.r === obj.r && u.assignedObjective.type === 'GUARD');
        
        // Max 2 guards per Relay para hindi maubos ang army natin
        let guardsNeeded = 2 - currentGuards.length; 
        
        while (guardsNeeded > 0 && availableUnits.length > 0) {
            // Kunin ang mga combat units na pwedeng mag-guard (mas maganda kung frontline o may baril)
            let guardCandidates = availableUnits.filter(u => u.unitFunction === 'combat' || u.unitFunction === 'weapon');
            if(guardCandidates.length === 0) break;

            let assignedUnit = guardCandidates[0];
            assignedUnit.assignedObjective = { c: obj.c, r: obj.r, type: 'GUARD' };
            console.log(`   ➔ 🛡️ Assigned [${assignedUnit.name}] to GUARD Relay at [${obj.c}, ${obj.r}]`);
            
            availableUnits = availableUnits.filter(u => u !== assignedUnit);
            guardsNeeded--;
        }
    }
};

// =========================================================================
// 📡 COMMANDER HELPER: RECON DISPATCHER
// =========================================================================
function assignReconToPing(aiId) {
    // 🚨 FIX 1: Kukunin na natin ang array ng pings gamit ang aiId dahil Object na ito
    let pings = gameState.radarPings ? gameState.radarPings[aiId] : [];
    
    // I-check kung may laman ang array ng AI na ito
    if (!pings || pings.length === 0) return;

    // 🚨 FIX 2: I-loop ang nakuhang array (pings) imbes na buong object
    for (let ping of pings) {
        let bestRecon = null;
        let bestDist = 9999;

        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            
            // 🚨 SAFETY GUARD: Siguraduhing may laman ang row bago mag-scan ng column
            if (!mapData[r]) continue; 

            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r][c];
                if (!tile?.units) continue;

                for (let unit of tile.units) {
                    if (unit.owner !== aiId) continue;

                    // Hahanap lang tayo ng unit na may tag na 'recon' o 'scout'
                    let tags = unit.unitTag || [];
                    if (tags.includes('recon') || tags.includes('scout')) {
                        
                        // Siguraduhing wala pa siyang ibang mission
                        if (!unit.forceRole && !unit.assignedObjective) {
                            let dist = getDistance(c, r, ping.c, ping.r);

                            if (dist < bestDist) {
                                bestDist = dist;
                                bestRecon = unit;
                            }
                        }
                    }
                }
            }
        }

        if (bestRecon) {
            bestRecon.tempReconTarget = ping;
            bestRecon.forceRole = 'RCN'; // I-lock natin ang role niya
            console.log(`[COMMANDER] 📡 Recon dispatched! ${bestRecon.name} assigned to Ping (${ping.c},${ping.r})`);
        }
    }
}

/**
 * Guide: getHexNeighbors(hexOrTile)
 * Kinukuha nito ang 6 adjacent tiles gamit ang offset coordinate system 
 * at row parity (isEven) para tumugma sa grid_map.js logic ng laro.
 */
function getHexNeighbors(hexOrTile) {
    if (!hexOrTile) {
        console.warn('[AOE DEBUG] Invalid hex input:', hexOrTile);
        return [];
    }

    // Block Code: Coordinate Extraction
    // Ligtas na kinukuha ang column (c) at row (r) mula sa tile object o coordinate object.
    let c = Number.isFinite(hexOrTile.c) ? hexOrTile.c : (Number.isFinite(hexOrTile.q) ? hexOrTile.q : hexOrTile.col);
    let r = Number.isFinite(hexOrTile.r) ? hexOrTile.r : (Number.isFinite(hexOrTile.row) ? hexOrTile.row : hexOrTile.y);

    if (!Number.isFinite(c) || !Number.isFinite(r)) {
        console.warn('[AOE DEBUG] Hex has no valid coordinates:', hexOrTile);
        return [];
    }

    // Block Code: Offset Grid Neighbor Calculation
    // Gumagamit ng isEven parity katulad ng getNeighbors sa grid_map.js
    const isEven = (r % 2 === 0);
    const neighborCoords = [
        { c: isEven ? c : c + 1, r: r - 1 }, 
        { c: c + 1, r: r },                  
        { c: isEven ? c : c + 1, r: r + 1 }, 
        { c: isEven ? c - 1 : c, r: r + 1 }, 
        { c: c - 1, r: r },                  
        { c: isEven ? c - 1 : c, r: r - 1 }  
    ];

    let neighbors = [];
    for (const coord of neighborCoords) {
        // Siguraduhing pasok sa map boundaries bago kunin sa mapData
        if (typeof GRID_CFG !== 'undefined' && 
            coord.r >= 0 && coord.r < GRID_CFG.TOTAL_ROWS && 
            coord.c >= 0 && coord.c < GRID_CFG.TOTAL_COLS) {
            let tile = mapData?.[coord.r]?.[coord.c];
            if (tile) {
                // Siguraduhing may c at r properties ang tile reference para sa sunod na evaluations
                tile.c = coord.c;
                tile.r = coord.r;
                neighbors.push(tile);
            }
        }
    }
    return neighbors;
}

/**
 * Guide: getAoETiles(centerHex, aoeRange)
 * Ibinabalik nito ang center tile at ang mga kalapit nitong tiles 
 * batay sa itinakdang aoeRange ng armas.
 */
function getAoETiles(centerHex, aoeRange) {
    if (!centerHex) return [];
    
    // Siguraduhing may c at r ang centerHex kung tile man ito
    if (centerHex.c === undefined && centerHex.q !== undefined) centerHex.c = centerHex.q;
    if (centerHex.r === undefined && centerHex.row !== undefined) centerHex.r = centerHex.row;

    const radius = Number(aoeRange) || 0;
    if (radius >= 1) {
        let neighbors = getHexNeighbors(centerHex);
        return [centerHex, ...neighbors];
    }
    return [centerHex];
}

/**
 * Guide: findOptimalAoETarget(shooter, weapon, primaryTarget, shooterHex, primaryTargetHex)
 * Sinimulan ang virtual simulation ng AI para hanapin ang pinakamagandang sentro 
 * ng AOE blast para sa maximum damage sa kalaban habang iniiwasan ang friendly fire.
 */
function findOptimalAoETarget(shooter, weapon, primaryTarget, shooterHex, primaryTargetHex) {
    const originHex = shooterHex || shooter?.hex;
    const targetHex = primaryTargetHex || primaryTarget?.hex || (primaryTarget?.c !== undefined ? primaryTarget : null);
    
    if (!originHex || !targetHex || !weapon) {
        console.warn('[AOE DEBUG] Missing AOE coordinates/weapon:', { originHex, targetHex, weapon, primaryTarget });
        return null;
    }

    const candidateHexes = [...getHexNeighbors(targetHex), targetHex];
    let bestTargetHex = null;
    let bestScore = -Infinity;
    const maxRange = weapon.attackRange ?? weapon.castRange ?? Infinity;
    const aoeRadius = weapon.aoeRange ?? weapon.aoeRadius ?? 0;

    for (const candidateHex of candidateHexes) {
        if (!candidateHex) continue;

        if (typeof isWithinWeaponRange === 'function' &&
            !isWithinWeaponRange(originHex, candidateHex, maxRange)) continue;

        const aoeTiles = getAoETiles(candidateHex, aoeRadius);
        let enemyDamageScore = 0;
        let friendlyDamageScore = 0;
        let hitsPrimaryTarget = false;
        const isPrimaryHighPrio = primaryTarget?.hasTag &&
            (primaryTarget.hasTag('HIGH_PRIO') || primaryTarget.isHighValue);

        for (const tile of aoeTiles) {
            const occupants = tile?.units || (tile?.unit ? [tile.unit] : []);
            for (const occupant of occupants) {
                if (!occupant) continue;
                const expectedDamage = typeof calculateExpectedDamage === 'function'
                    ? calculateExpectedDamage(weapon, occupant)
                    : (weapon.damage || 1);

                if (typeof isAlly === 'function' && isAlly(shooter, occupant)) {
                    friendlyDamageScore += expectedDamage;
                } else if (
                    (typeof isEnemy === 'function' && isEnemy(shooter, occupant)) ||
                    (occupant.owner !== shooter.owner && occupant.owner !== 'NEUTRAL')
                ) {
                    enemyDamageScore += expectedDamage;
                    if (occupant === primaryTarget) hitsPrimaryTarget = true;
                }
            }
        }

        if (!hitsPrimaryTarget) continue;
        let score = enemyDamageScore;
        if (friendlyDamageScore > 0) {
            score -= friendlyDamageScore * (isPrimaryHighPrio ? 1.5 : 10);
        }
        if (score > bestScore) {
            bestScore = score;
            bestTargetHex = candidateHex;
        }
    }
    return bestTargetHex;
}

// =========================================================================
// ⚔️ COMBAT EVALUATOR (FOG OF WAR SAFE VERSION)
// =========================================================================
function evaluateAttackAdvantage(attackingUnits,attackerTile){

    if(!attackingUnits?.length)
        return null;

    if(!attackerTile)
        return null;

    const attacker=attackingUnits[0];
    const aiId=attacker.owner;

    const weapon=
        attacker.weaponConnect
            ?(attacker.weaponConnect.weapon||attacker.weaponConnect.weaponPayload)
            :attacker.weapon;

    if(
        !weapon||
        attacker.currentAP<=0||
        (weapon.currentAmmo||0)<=0
    )
        return null;

    const board=
        window.AI_BLACKBOARD?.[aiId];

    if(!board)
        return null;

    const contacts=
        board.enemiesSpotted||[];

    if(!contacts.length)
        return null;

    const maxRange=
        weapon.attackRange||1;

    const profile=
        attacker.aiProfile||{
            aggression:1,
            cowardice:1,
            teamwork:1,
            greed:1,
            discipline:1,
            atk:1
        };

    let best={
        score:-999999
    };

    for(const contact of contacts){

        const c=contact.c;
        const r=contact.r;

        if(
            getDistance(
                attackerTile.c,
                attackerTile.r,
                c,
                r
            )>maxRange
        )
            continue;

        const tile=mapData[r]?.[c];

        if(!tile)
            continue;

        const enemies=(contact.units||[]).filter(enemy=>

            enemy.owner!==aiId&&
            enemy.owner!=="NEUTRAL"&&
            !enemy.isDead&&
            !enemy.replayVisualHidden&&
            (enemy.currentHP||0)>0

        );

        let targetEnemy = null;
        let isStructure = false;

        if(enemies.length > 0) {
             targetEnemy = enemies[0];
        } else if (tile.structure && tile.structure.owner !== aiId && tile.structure.owner !== 'NEUTRAL' && tile.structure.currentHP > 0 && !tile.structure.replayVisualHidden) {
             targetEnemy = tile.structure;
             isStructure = true;
        }

        if(!targetEnemy)
            continue;

        // ============================================
        // Local Support
        // ============================================

        let nearbyAllies=0;
        let nearbyEnemies=0;

        const sR=Math.max(0,r-2);
        const eR=Math.min(GRID_CFG.TOTAL_ROWS-1,r+2);

        const sC=Math.max(0,c-2);
        const eC=Math.min(GRID_CFG.TOTAL_COLS-1,c+2);

        for(let rr=sR;rr<=eR;rr++){

            for(let cc=sC;cc<=eC;cc++){

                const t=mapData[rr]?.[cc];

                if(!t?.units)
                    continue;

                for(const u of t.units){

                    if(
                        u.isDead||
                        u.currentHP<=0
                    )
                        continue;

                    if(u.owner===aiId)
                        nearbyAllies++;
                    else
                        nearbyEnemies++;

                }

            }

        }

        // We only evaluate targetEnemy to simplify
        const enemy = targetEnemy;

        let score=0;

        score+=nearbyAllies*8*profile.teamwork;
        score-=nearbyEnemies*10;

        const atk=
            attacker.attack||
            attacker.currentATK||
            100;

        const def=
            enemy.defense||
            enemy.currentDEF||
            enemy.currentFortification||
            50;

        const maxHpTarget = enemy.maxHP || 100;

        const dmg=
            Math.max(
                5,
                atk-(def*0.4)
            );

        const counterDamage=
            isStructure ? (enemy.damage || 0) : (enemy.attack||50);

        const killChance=
            Math.min(
                100,
                (dmg/enemy.currentHP)*100
            );

        const hpPercent=
            (enemy.currentHP/maxHpTarget)*100;

        score+=dmg*4;
        score+=killChance*2;

        if(dmg>=enemy.currentHP)
            score+=150;

        if(hpPercent<=40)
            score+=20;

        if(hpPercent<=25)
            score+=40;

        if(dmg-enemy.currentHP>20)
            score-=10;

        // ============================================
        // Priority Targets
        // ============================================

        if(isStructure) {
            score+=250; // High priority for enemy structures like Program Hubs/Nodes
            if(enemy.isGarrison) score+=50; // extra priority for garrisons
        } else {
            if(enemy.isCommander)
                score+=300;

            if(enemy.isBuilder)
                score+=180;

            if(enemy.unitFunction==="artillery")
                score+=170;

            if(enemy.unitFunction==="support")
                score+=40;

            if(enemy.unitTag?.includes("sniper"))
                score+=160;

            if(enemy.unitFunction==="research")
                score+=150;

            if(enemy.canCapture)
                score+=60;

            if(enemy.structurePayload)
                score+=180;

            if(enemy.aiMarked)
                score+=30;
        }

        // ============================================
        // Blackboard Priority
        // ============================================

        if(
            board.priorityTarget?.id===
            enemy.id
        )
            score+=120;

        if(
            attacker.lastAttacker===
            enemy.id
        )
            score+=70;

        // ============================================
        // Counter Attack
        // ============================================

        if(counterDamage>=attacker.currentHP)
            score-=120;

        else if(
            counterDamage>
            attacker.currentHP*0.5
        )
            score-=60;

            // ============================================
            // Objective Bonus
            // ============================================

            if(tile.type?.name==="RELAY")
                score+=120;

            if(
                tile.structure&&
                tile.structure.owner&&
                tile.structure.owner!==aiId
            )
                score+=250;

            // ============================================
            // Payload Hit Bonus Injection Awareness
            // ============================================
            if(weapon.moduleInject && typeof MODULE_LIB !== 'undefined') {
                let mDebuff = MODULE_LIB[weapon.moduleInject];
                if (mDebuff) {
                    // Extra incentive kapag malala ang debuff (e.g., glitch speed -AP, -MP)
                    score += 80;
                    if(mDebuff.mod_GlitchSpeed) score += 50; 
                }
            }


            // ============================================
            // Splash / Area of Effect (aoeRange)
            // ============================================

            let splashRadiusCheck = weapon.aoeRange || weapon.splashRadius || 0;

            if(splashRadiusCheck > 0){

                let splash=0;
                let payloadHits = 0; // count possible victims of debuff module

                const radius=splashRadiusCheck;

                for(
                    let rr=Math.max(0,r-radius);
                    rr<=Math.min(GRID_CFG.TOTAL_ROWS-1,r+radius);
                    rr++
                ){

                    for(
                        let cc=Math.max(0,c-radius);
                        cc<=Math.min(GRID_CFG.TOTAL_COLS-1,c+radius);
                        cc++
                    ){

                        if(
                            getDistance(
                                c,
                                r,
                                cc,
                                rr
                            )>radius
                        )
                            continue;

                        const t=
                            mapData[rr]?.[cc];

                        if(!t?.units)
                            continue;

                        for(const u of t.units){

                            if(
                                u.isDead||
                                u.currentHP<=0
                            )
                                continue;

                            // 🚨 Iwas friendly fire kung may AOE Splash
                            if (u.owner === aiId || u.owner === 'NEUTRAL') {
                                // 🧠 AI LOGIC: I-check kung gaano ka-healthy ang ally
                                let hpPercentage = (u.currentHP / u.maxHP) * 100;

                                if (hpPercentage <= 25) {
                                    // COLLATERAL DAMAGE ALLOWED:
                                    // Kung 25% HP pababa na lang ang kakampi (mamamatay na din), 
                                    // papayag ang AI na isakripisyo ito kung maganda ang tama sa kalaban.
                                    score -= 25; // Maliit na penalty lang
                                    console.log(`[AI AOE] Collateral damage considered for dying ally: ${u.name}`);
                                } else {
                                    // AVOID FRIENDLY FIRE:
                                    // Kung healthy pa ang kakampi, sobrang laki ng penalty para umiwas ang AI
                                    // at maghanap ng ibang target o i-adjust ang target tile niya.
                                    score -= 500; 
                                }
                            } else {
                                // TAMA SA KALABAN:
                                splash++;
                                
                                // Extra score if Splash will inject a status effect
                                if (weapon.moduleInject || weapon.statusEffect) {
                                    score += 25; // Debuff per enemy caught!
                                }
                            }
                        }
                        
                    }
                }
                score+=splash*35;
            }

            if(
                weapon.currentAmmo<=1
            )
                score-=40;

            score*=profile.atk||1;

            if(score>best.score){

                best={

                    score,

                    attacker,

                    defender:enemy,

                    attackerTile,

                    defenderTile:tile,

                    estimatedDamage:dmg,

                    counterDamage,

                    killChance

                };

            }



    } // end of outer loop for contacts

    return best.score>-999999
        ?best
        :null;

}

// =====================================================================
// 🧹 GHOST RESERVATION CLEANER (Garbage Collector)
// PARA SAAN: Nililinis ang mga naiwang reservation sa tile kung ang unit ay patay, 
// naging string na lang (serialization bug), o nag-cancel ng galaw.
// =====================================================================
function clearGhostReservations() {
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (tile && tile.reservations && tile.reservations.length > 0) {
                // PARA SAAN: Sinasala ang mga nakalista sa reservations. 
                // Kung ang unit ay invalid, patay na, o buhay pero naiwang nakatengga ang reservation, buburahin ito.
                tile.reservations = tile.reservations.filter(res => {
                    let unit = res.unit;
                    
                    // 1. Check kung nawala sa memory ang unit object
                    if (!unit) return false;

                    // 2. Mobile/Cloud Sync Fix: Check kung naging string (ID) ang unit object
                    if (typeof unit === 'string') {
                        console.log(`[CLEANUP] 🗑️ Wiped orphaned string ID reservation at R:${r} C:${c}`);
                        return false; 
                    }
                    
                    // 3. Check kung patay na ang unit
                    if (unit.isDead || unit.currentHP <= 0 || unit.isCorpse) {
                        console.log(`[CLEANUP] 🗑️ Wiped dead/ghost reservation of ${unit.name} at R:${r} C:${c}`);
                        return false; 
                    }

                    // 4. Living Ghost Fix: Check kung buhay ang unit pero WALA sa tile na ito at HINDI na gumagalaw
                    // (Na-interrupt ang movement touch command sa mobile)
                    let isNotOnTile = (unit.c !== c || unit.r !== r);
                    let isNotMoving = !unit.isMoving && (!unit.path || unit.path.length === 0);
                    
                    if (isNotOnTile && isNotMoving) {
                        console.log(`[CLEANUP] 🗑️ Wiped living ghost reservation of ${unit.name} at R:${r} C:${c}`);
                        return false;
                    }

                    // Keep reservation kung valid at on-the-way talaga
                    return true; 
                });
            }
        }
    }
}
// =========================================================================
// 🤖 MAIN AI TURN HOOK (COMMANDER AI)
// =========================================================================
const executeAITurn = async (aiId, difficulty = "NORMAL") => {

    // ----------------------------------------------------------
    // AI ONLY
    // ----------------------------------------------------------
    if (!aiId.startsWith("AI_")) {
        console.log(`[AI SKIP] ${aiId}`);
        return;
    }

    // ----------------------------------------------------------
    // Difficulty Settings
    // ----------------------------------------------------------
    const DIFFICULTY_LIMITS = {
        EASY: 50,
        NORMAL: 200,
        HARD: 500,
        EXPERT: 900,
        HELL: 1200
    };

    const maxCandidates =
        DIFFICULTY_LIMITS[difficulty] || 200;

    window.AI_CURRENT_CANDIDATE_LIMIT = maxCandidates;

    console.log("");
    console.log("====================================================================");
    console.log(`🤖 AI SYSTEM BOOT : ${aiId}`);
    console.log(`🎚 Difficulty      : ${difficulty}`);
    console.log(`🧠 Candidates      : ${maxCandidates}`);
    console.log("====================================================================");

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    let currentTask = 0;

    // ==========================================================
    // AI MEMORY
    // ==========================================================
    const memory = getAIMemory(aiId);

    if (typeof analyzeEnemyComposition === "function") {
        memory.counterProfile =
            analyzeEnemyComposition(aiId);

        console.log(`[COUNTER PROFILE]`, memory.counterProfile);
    }

    // ==========================================================
    // BLACKBOARD INIT
    // ==========================================================
    window.AI_BLACKBOARD = window.AI_BLACKBOARD || {};

    if (!window.AI_BLACKBOARD[aiId]) {

        window.AI_BLACKBOARD[aiId] = {

            relaysSpotted: [],
            enemiesSpotted: [],
            hubsSpotted: [],
            knownThreats: [],
            neutralRelays: [],
            enemyRelays: [],
            chokepoints: [],
            frontlines: [],
            tickets: [],
            emergencyTickets: []

        };

    }

    const board=window.AI_BLACKBOARD[aiId];

    // ==========================================================
    // UNIT CACHE (ONCE PER TURN)
    // ==========================================================

    const aiUnits=getAllUnitsByOwner(aiId);

    buildUnitCache(aiUnits);

    // ==========================================================
    // CPU PROFILER
    // ==========================================================
    console.log("");
    console.log("================ AI CPU PROFILER ================");

    console.time("BLACKBOARD");
    updateBlackboard(aiId);
    console.timeEnd("BLACKBOARD");

    const directive = getPrimeDirective(aiId);

    if (typeof updateStrategicPlanner === "function") {

        console.time("PLANNER");
        updateStrategicPlanner(aiId, directive);
        console.timeEnd("PLANNER");

    }

    console.time("GOAP");
    const plan = generateGOAPPlan(aiId, directive);
    console.timeEnd("GOAP");

    console.time("DISPATCH");
    dispatchTasks(aiId, plan);
    console.timeEnd("DISPATCH");

    console.time("ANCHOR");
    buildAnchorGraph(aiId);
    console.timeEnd("ANCHOR");

    updateArmyCommander(aiId);
    updateArmyFocus(aiId);
    updateArmyReinforcement(aiId);
    updateBattlefieldReserve(aiId);
    updateTacticalIntelligence(aiId);
    updateTargetPriority(aiId);
    updateCommanderCoordination(aiId);
    updateSharedArmyIntel(aiId);
    updateAttackReservation(aiId);

    if (typeof buildEscortNetwork === "function") {

        console.time("ESCORT");
        buildEscortNetwork(aiId);
        console.timeEnd("ESCORT");

    }

    if (typeof assignReconToPing === "function") {

        console.time("RECON");
        assignReconToPing(aiId);
        console.timeEnd("RECON");

    }

    console.time("DEPARTMENT");
    executeAppointDepartment(aiId);
    console.timeEnd("DEPARTMENT");

    console.time("COMMAND");
    assignTicketsToCommanders(aiId, board);
    console.timeEnd("COMMAND");

    console.log("=================================================");

    // =====================================================
    // STEP 1 COMPLETE
    // Blackboard, GOAP, Commander, Departments finished.
    // =====================================================

    // 🗺️ STEP 2: PRE-TURN SETUP & QUEUE SCANNER
let aiUnitQueue = [];

for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {

    for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {

        const tile = mapData[r][c];

        if (!tile) continue;

        if (tile.units) {

            tile.units.forEach(u => {

                if (u.owner === aiId) {

                    u.restState = false;
                    aiUnitQueue.push(u);

                }

            });

        }

        if (
            tile.structure &&
            tile.structure.owner === aiId &&
            tile.structure.container
        ) {

            tile.structure.container.forEach(u => {

                if (u.owner === aiId) {

                    u.restState = false;

                }

            });

        }

    }

}

let totalTasks = Math.max(1, aiUnitQueue.length);

const bumpProgress = async () => {

    currentTask++;

    gameState.aiProgress =
        Math.min(100, (currentTask / totalTasks) * 100);

    await sleep(50);

};

// =====================================================
// Influence
// =====================================================

console.time("INFLUENCE");

if (typeof generateInfluenceMap === "function")
    generateInfluenceMap(aiId);

console.timeEnd("INFLUENCE");

// =====================================================
// Auto Equip
// =====================================================

if (
    typeof AI_CFG !== "undefined" &&
    AI_CFG.ENABLE_AUTO_EQUIP &&
    typeof executeAIEquip === "function"
) {

    console.time("EQUIP");

    await executeAIEquip(aiId);

    console.timeEnd("EQUIP");

}

// =====================================================
// Formation Queue
// =====================================================

if (typeof buildFormationQueue === "function") {

    aiUnitQueue =
        buildFormationQueue(aiUnitQueue);

}

// =====================================================
// MAIN UNIT LOOP
// =====================================================

console.time("MOVE");

console.log(
`--- ⚔️ HARDCORE QUEUE (${aiUnitQueue.length}) ---`
);

for (let i = 0; i < aiUnitQueue.length; i++) {

    const unit = aiUnitQueue[i];

    if (
        unit.isDead ||
        unit.currentHP <= 0 ||
        unit.currentAP <= 0
    ) {

        await bumpProgress();
        continue;

    }

    let pos = findUnitPosition(unit);

    if (!pos) {

        await bumpProgress();
        continue;

    }

    // --------------------------
    // PRE ATTACK
    // --------------------------

    if (
        typeof evaluateAttackAdvantage === "function"
    ) {

        const atk =
            evaluateAttackAdvantage(
                [unit],
                mapData[pos.r][pos.c]
            );

        if (atk && atk.score > 10) {

            if (typeof updateAllVision === "function")
                updateAllVision(true);

            await sleep(100);

        }

    }

    // --------------------------
    // MOVE
    // --------------------------

    if (
        unit.currentMovePoints > 0 &&
        typeof evaluateAndMove === "function"
    ) {

        console.time(`MOVE-${unit.name}`);

        await evaluateAndMove(
            unit,
            pos.tile,
            pos.c,
            pos.r,
            aiId,
            maxCandidates
        );

        console.timeEnd(`MOVE-${unit.name}`);

        if (typeof invalidateInfluenceCache === "function")
            invalidateInfluenceCache();

        if (typeof generateInfluenceMap === "function")
            generateInfluenceMap(aiId);

    }

    // --------------------------
    // POST ATTACK
    // --------------------------

    if (
        unit.currentAP > 0 &&
        typeof evaluateAttackAdvantage === "function"
    ) {

        const newPos =
            findUnitPosition(unit);

        if (newPos) {

            console.time(`ATTACK-${unit.name}`);

            const atk=
            evaluateAttackAdvantage(
                [unit],
                mapData[pos.r][pos.c]
            );

            console.timeEnd(`ATTACK-${unit.name}`);

            if (atk && atk.score > 10) {

                if (typeof updateAllVision === "function")
                    updateAllVision(true);

                await sleep(100);

            }

        }

    }

    // --------------------------
    // Carrier
    // --------------------------

    if (
        unit.cargoSlot !== undefined &&
        typeof executeArkUnload === "function"
    ) {

        const p = findUnitPosition(unit);

        if (p)
            await executeArkUnload(
                unit,
                p.c,
                p.r,
                aiId
            );

    }

    await bumpProgress();

}

console.timeEnd("MOVE");

// =====================================================
// Cleanup Combat
// =====================================================

console.time("COMBAT");

if (typeof runCombatPhase === "function")
    await runCombatPhase(aiId, false);

console.timeEnd("COMBAT");

// =====================================================
// Builder
// =====================================================

console.time("BUILDER");

if (
    typeof AI_CFG !== "undefined" &&
    AI_CFG.ENABLE_BUILDER_HFSM &&
    typeof executeBuilderHFSM === "function"
) {

    const built =
        await executeBuilderHFSM(aiId);

    if (
        built &&
        typeof generateInfluenceMap === "function"
    ) {

        generateInfluenceMap(aiId);

    }

}

console.timeEnd("BUILDER");

// =====================================================
// Logistics
// =====================================================

console.time("LOGISTICS");

if (typeof executeAIGarrison === "function")
    await executeAIGarrison(aiId);

if (typeof executeAIProduce === "function")
    await executeAIProduce(aiId);

console.timeEnd("LOGISTICS");

// =====================================================
// Production FSM
// =====================================================

console.time("FSM");

const finalDirective =
    getPrimeDirective(aiId);

if (typeof executeProductionFSM === "function")
    executeProductionFSM(
        aiId,
        finalDirective
    );

if (typeof executeResearchFSM === "function")
    executeResearchFSM(
        aiId,
        finalDirective
    );

console.timeEnd("FSM");

// =====================================================
// FINISH
// =====================================================

gameState.aiProgress = 100;

console.log("");

console.log("================ CPU SUMMARY ================");
console.log("Kung alin ang pinakamataas dito, siya ang bottleneck.");
console.log("=============================================");

console.log(`🤖 ${aiId} finished turn.`);

AI_UNIT_CACHE=null;

if(typeof invalidateInfluenceCache==="function")
    invalidateInfluenceCache();

if(window.AI_BLACKBOARD?.[aiId]){

    delete window.AI_BLACKBOARD[aiId].temporaryTargets;
    delete window.AI_BLACKBOARD[aiId].pathCache;
    delete window.AI_BLACKBOARD[aiId].reachableTiles;
    delete window.AI_BLACKBOARD[aiId].candidateMoves;

}

// 🧹 BAGO: TAWAGIN ANG GARBAGE COLLECTOR DITO
if(typeof clearGhostReservations === "function") {
    clearGhostReservations();
    console.log(`[SYSTEM] 🧹 Ghost reservations cleared after ${aiId}'s turn.`);
}

if(typeof endCurrentTurn==="function"){

    setTimeout(()=>{

        endCurrentTurn();

    },300);

}

};


// =========================================================================
// 🧠 HELPER: TIERED COMBAT RUNNER (For Rotation & Hit-and-Run)
// =========================================================================
async function runCombatPhase(aiId, onlyExistingTargets) {
    let activeTiles = [];
    
    // I-scan kung sinong mga units ang may Action Points (AP) pa
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units && tile.units.some(u => u.owner === aiId && u.currentAP > 0)) {
                activeTiles.push({ tile, c, r });
            }
        }
    }

    // Pag-isipin at pa-atakehin
    for (let stackPos of activeTiles) {
        if (onlyExistingTargets) {
            // Sa Phase 1, titingin lang tayo kung may target NA agad sa paligid.
            // Kung wala, skip muna para makapag-move sila sa Phase 2.
            let enemies = scanForEnemies(stackPos.c, stackPos.r, 5, aiId);
            if (enemies.length === 0) continue;
        }
        await evaluateAndAttackStack(stackPos.tile, stackPos.c, stackPos.r, aiId);
        
        // Mag-pause ng konti para hindi mag-overlap ang animations
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        await sleep(200); 
    }
}


// =========================================================================
// 🛠️ PHASE 2 PREP: BUILDER & ARRANGE HELPERS (DO NOT DELETE - STANDBY)
// =========================================================================
/*
const evaluateStackForBuild = (aiUnitsArray, targetTile, c, r) => { 
    let score = 0, builderIndex = -1;
    for (let i = 0; i < aiUnitsArray.length; i++) {
        let u = aiUnitsArray[i];
        if (u.toolConnect && (u.toolConnect.name.includes("seeder") || u.toolConnect.type === "BUILDER")) {
            if (targetTile && targetTile.type.name !== 'VOID' && !targetTile.structure) {
                score += 100; builderIndex = i; break;
            }
        }
    }
    return { score, builderIndex, c, r }; 
};

const evaluateAttackAdvantage = (aiUnitsArray, targetTile) => {
    let score = 0, bestUnitIndex = 0;
    if (!targetTile.units || targetTile.units.length === 0) return { score: 0, bestUnitIndex: 0 };
    let playerFrontUnit = targetTile.units[0];
    let playerWeapon = playerFrontUnit.weaponConnect ? playerFrontUnit.weaponConnect.name : playerFrontUnit.weapon;
    for (let i = 0; i < aiUnitsArray.length; i++) {
        let u = aiUnitsArray[i];
        let aiWeapon = u.weaponConnect ? u.weaponConnect.name : u.weapon;
        if (checkWeaponAdvantage(aiWeapon, playerWeapon)) {
            score += 50; bestUnitIndex = i; break;
        }
    }
    return { score, bestUnitIndex };
};
*/