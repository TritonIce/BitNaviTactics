// =========================================================================
// ⚡ ABILITY LIBRARY (PROGRAM PROTOCOLS)
// File: js/ability.js
// =========================================================================

const ABILITY_LIB = {
    'test_ability': {
        id: "test_ability",
        name: "Version Up",
        abilityType: "update",
        description: "+2 HitCount sa active weapon.",
        spd: 50,
        batCost: 5,
        target: "self",
        effect: {
            hitCount: 2
        }
    },

    'accuracy_10': {
        id: "accuracy_10",
        name: "Graphics Up",
        abilityType: "update",
        description: "+10 Accuracy sa active weapon.",
        spd: 30,
        batCost: 5,
        target: "self",
        effect: {
            accuracy: 10
        }
    },

    'firewall_protocol': {
        id: "firewall_protocol",
        name: "Firewall Install",
        abilityType: "install",
        description: "+15 EVA para umiwas sa atake.",
        spd: 80, // Mas mabilis to mag-activate kesa sa Version Up
        batCost: 8,
        target: "self",
        effect: {
            eva: 15
        }
    }
};

// =========================================================================
// 💽 MODULE LIBRARY (Hardware & Software Patches para sa Units)
// =========================================================================
const MODULE_LIB = {
    'mod_long_leg': {
        id: 'mod_long_leg',
        name: 'Overclocked Actuators', // Astig na name sa UI
        desc: '+1 MP, +3 EVA',
        showOnMap: false, // Hindi ipapakita sa mapa
        stats:{
            movePoints:1,
            currentMovePoints:1,
            EVA:3
        },

        aiHints:{
            role:'MOBILITY',

            score:25,

            improves:[
                'MOVE',
                'SURVIVABILITY'
            ]
        }
    },
    'mod_thick_layer': {
        id: 'mod_thick_layer',
        name: 'Heavy Firewall',
        showOnMap: false,
        desc: '+10 Max HP',
        stats: { 
            maxHP: 10, 
            currentHP: 10 
        }
    },
    'mod_code_v2': {
        id: 'mod_code_v2',
        name: 'Script Optimizer V2',
        showOnMap: false,
        desc: '+10 BAT (Battery)',
        stats: { 
            maxBAT: 10, 
            currentBAT: 10 
        }
    },
    // --- 📡 THE EMITTERS (AURAS) ---
    'mod_script_link_lv1': {
        name: 'Script Link Lv1',
        type: 'AURA_EMITTER',
        desc: 'Emits a Script Link aura within 2 tiles.',
        showOnMap: false,
        auraName: 'SCRIPT_LINK', // Ito ang hahanapin ng detector
        auraRange: 2,             // 2 tiles ang layo ng emit
        aiHints:{

            role:'AURA',

            value:70,

            strategy:[
                'FORMATION',
                'SUPPORT'
            ]

        }
    },
    'mod_script_link_lv2': {
        name: 'Script Link Lv2',
        type: 'AURA_EMITTER',
        desc: 'Emits a Script Link aura within 3 tiles.',
        showOnMap: false,
        auraName: 'SCRIPT_LINK', 
        auraRange: 3             // 3 tiles ang layo pag na-upgrade
    },

    // --- 🔌 THE RECEIVERS (DETECTORS) ---
    'mod_plug_link': {
        name: 'Plug Link Receiver',
        type: 'AURA_DETECTOR',
        desc: '+2 EVA, +1 DTC, +1 MP, if Detects Script Link aura and grants bonuses.',
        showOnMap: false,
        detectsAura: 'SCRIPT_LINK', // Dapat mag-match sa auraName ng emitter
        bonusStats: { 
            EVA: 2,           // +2 Evasion
            DTC: 1,           // +1 Detection
            movePoints: 1     // +1 Movement Speed
        },
        aiHints:{

            role:'RECEIVER',

            value:45,

            requiresAura:'SCRIPT_LINK'

        }
    },

    // Ilagay ito sa MODULE_LIB mo:
    // Ilagay ito sa MODULE_LIB mo (Hanapin ang mod_extend_link block at palitan)
    'mod_extend_link': {
        id: 'mod_extend_link',
        name: 'Relay Extend Link',
        type: 'AURA_RELAY',
        desc: 'Relays Script Link aura from Emitters to Receivers within 4 tiles.',
        showOnMap: false,
        detectsAura: 'SCRIPT_LINK', 
        emitsAura: 'SCRIPT_LINK',   
        auraCheckRange: 4,          // 🚨 BAGO: Gaano kalayo ang radar niya para sumagap ng Emitter?
        auraRange: 4,                // Gaano kalayo ang ibabato niyang signal pabalik?
        aiHints:{
            role:'RELAY',
            value:95,
            createsNetwork:true,
            strategy:['AURA_CHAIN','EMPIRE_CONTROL']
        }
    },

    'mod_boost_cache_alpha': {
        id: 'mod_boost_cache_alpha',
        name: 'Boost Cache Alpha', // Astig na name sa UI
        desc: 'Installs lightweight cache for better reflex. Grants +2 EVA.',
        showOnMap: false, // Hindi ipapakita sa mapa
        stats: {
            EVA: 2
        },
        aiHints: {
            role: 'EVASION',
            score: 45,
            improves: [
                'EVASION',
                'SURVIVABILITY'
            ],
            strategy: ['DEFENSIVE', 'COVER_SEEKING']
        }
    },

    'mod_boost_byts_alpha': {
        id: 'mod_boost_byts_alpha',
        name: 'Boost Byts Alpha', // Astig na name sa UI
        desc: 'Reinforces core structural data for frontline combat. Grants +2 Max HP.',
        showOnMap: false, // Hindi ipapakita sa mapa
        stats: {
            maxHP: 2
        },
        aiHints: {
            role: 'SURVIVABILITY',
            score: 55,
            improves: [
                'SURVIVABILITY',
                'SUSTAIN'
            ],
            strategy: ['FRONTLINE', 'ASSAULT']
        }
    },

    'mod_boost_upload_beta' : {
        id: 'mod_boost_upload_beta',
        name: 'Boost Upload Beta', // Astig na name sa UI
        desc: 'Overclocks movement algorithms for rapid deployment. Grants +1 Move Point.',
        showOnMap: false, // Hindi ipapakita sa mapa
        stats: {
            movePoints: 1
        },
        aiHints: {
            role: 'MOBILITY',
            score: 85,
            improves: [
                'MOBILITY',
                'MAP_CONTROL'
            ],
            strategy: ['EXPANDING', 'FLANKING']
        }
    },

    'mod_boost_cache_beta'  : {
        id: 'mod_boost_cache_beta',
        name: 'Boost Cache Beta', // Astig na name sa UI
        desc: 'Advanced evasion subroutines for high-risk zones. Grants +3 EVA.',
        showOnMap: false, // Hindi ipapakita sa mapa
        stats: {
            EVA: 3
        },
        aiHints: {
            role: 'EVASION',
            score: 60,
            improves: [
                'EVASION',
                'SURVIVABILITY'
            ],
            strategy: ['DEFENSIVE', 'HOLD_POSITION']
        }
    },

    // ===========================================
    // �️ PASSIVE BOOST MODULES
    // ===========================================
    'mod_data_boost': {
        id: 'mod_data_boost',
        name: 'Data Passives',
        showOnMap: false,
        desc: 'Faction trait: +2 EVA, +5 Max BAT',
        stats: { EVA: 2, maxBAT: 5, currentBAT: 5 } // Note: BAT needs to be refilled too!
    },
    'mod_virus_boost': {
        id: 'mod_virus_boost',
        name: 'Virus Passives',
        showOnMap: false,
        desc: 'Faction trait: +1 DTC, +1 SCN, +1 Scan Range',
        stats: { DTC: 1, SCN: 1, ScanRange: 1 }
    },
    'mod_script_boost': {
        id: 'mod_script_boost',
        name: 'Script Passives',
        showOnMap: false,
        desc: 'Faction trait: +2 DTC, +1 EVA',
        stats: { DTC: 2, EVA: 1 }
    },
    'mod_bug_boost': {
        id: 'mod_bug_boost',
        name: 'Bug Passives',
        showOnMap: false,
        desc: 'Faction trait: +3 EVA',
        stats: { EVA: 3 }
    },

    //============================================
    // UNIT CLASS/ROLES MODULES
    //============================================

    'mod_class_infantry': {
        id: 'mod_class_infantry',
        name: 'Infantry Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Infantry. Grants standard frontline stats.',
        stats: { 
            // Halimbawa: Dito na ang base HP o Armor na dagdag para sa lahat ng infantry
            maxHP: 1, 
            //currentHP: 1,
            EVA: 2
        },
        aiHints: {
            role: 'FRONTLINE',
            value: 50,
            strategy: ['DEFENSE', 'ASSAULT'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    'mod_class_scout': {
        id: 'mod_class_scout',
        name: 'Scout Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Scout. Grants standard reconnaissance stats.',
        stats: { 
            // Halimbawa: Dito na ang base HP o Armor na dagdag para sa lahat ng infantry
            movePoints: 1, 
            //currentMovePoints: 1,
            SCN: 1,
            DTC: 1
        },
        aiHints: {
            role: 'RECON',
            value: 50,
            strategy: ['SCOUT', 'FLANK'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    'mod_class_shield': {
        id: 'mod_class_shield',
        name: 'Shield Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Shield. Grants standard defensive stats.',
        stats: { 
            maxHP: 4,
            movePoints: -1, // Slower movement for shield units
        },
        aiHints: {
            role: 'DEFENSE',
            value: 50,
            strategy: ['HOLD', 'GUARD'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    'mod_class_artillery': {
        id: 'mod_class_artillery',
        name: 'Artillery Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Artillery. Grants standard long-range stats.',
        stats: { 
            SCN: 1,
            DTC: 2
        },
        aiHints: {
            role: 'ARTILLERY',
            value: 50,
            strategy: ['BOMBARD', 'SUPPORT'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    'mod_class_jammer': {
        id: 'mod_class_jammer',
        name: 'Jammer Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Jammer. Grants standard electronic warfare stats.',
        stats: { 
            EVA: -1,
            SCN: 2,
            DTC: 2
        },
        aiHints: {
            role: 'RECON',
            value: 50,
            strategy: ['SCOUT', 'FLANK'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    'mod_class_sniper': {
        id: 'mod_class_sniper',
        name: 'Sniper Protocol',
        type: 'CLASS_BASE',
        showOnMap: false,
        desc: 'Base class module for Sniper. Grants standard long-range stats.',
        stats: { 
            movePoints: 2, 
            EVA: -1,
            VisionRange: 2
        },
        aiHints: {
            role: 'RECON',
            value: 50,
            strategy: ['SCOUT', 'FLANK'] // Babasahin ito ng FSM AI mo para sa decision making
        }
    },

    // ===========================================
    // 💀 DEBUFF MODULES
    // ===========================================
    'mod_waller_exe': {
        id: 'mod_waller_exe',
        name: 'Waller EXE',
        type: 'AURA_EMITTER', // We use aura emitter to spread the tile cost aura
        showOnMap: true,       // Debuff aura, so kita sa mapa
        auraName: 'WALLER_COST_AURA', // New aura tag specific to tile movement hindrance
        auraRange: 1, // Adjacent tiles
        desc: 'Adjacent tiles become harder to step into for enemies.',
        aiHints: {
            role: 'AREA_DENIAL',
            value: 60,
            strategy: ['DEFENSE']
        }
    },
    'mod_glitch_speed': {
        id: 'mod_glitch_speed',
        name: 'Glitch Speed',
        desc: '-3 Move Points every turn start',
        duration: 2, // Lasts for 2 turns
        showOnMap: true,
        isDebuff: true, // Mark this as a negative module
        applyChance: 0.70,
        turnTickStat: { currentMovePoints: -3 }
    },
    'mod_disable_leg': {
        id: 'mod_disable_leg',
        name: 'Disabled Legs',
        desc: 'Cannot move. MP reset to 0.',
        duration: 2, // Example duration, set dynamically later
        showOnMap: true,
        isDebuff: true,
        turnTickStat: { currentMovePoints: 'ZERO' } // Special string flag to wipe MP to 0
    },
    'mod_disable_arm': {
        id: 'mod_disable_arm',
        name: 'Disabled Arms',
        desc: 'Cannot act or attack. AP reset to 0.',
        duration: 2,
        showOnMap: true,
        isDebuff: true,
        turnTickStat: { currentAP: 'ZERO' }
    },
    'mod_vision_degrade_v1': {
        id: 'mod_vision_degrade_v1',
        name: 'Vision Degrade v1',
        desc: '-1 Vision Range.',
        duration: 2,
        showOnMap: true,
        isDebuff: true,
        stats: { VisionRange: -1 } // Applied once statically
    },
    'mod_bug_size': {
        id: 'mod_bug_size',
        name: 'Bug Size',
        desc: 'Unit becomes Size L.',
        duration: 2,
        showOnMap: true,
        isDebuff: true,
        stats: { size: 'L' } 
    },
    'mod_bug_dmg': {
        id: 'mod_bug_dmg',
        name: 'Bug Damage v1',
        desc: 'Takes damage over time.',
        duration: 3,
        showOnMap: true,
        isDebuff: true,
        turnTickStat: { currentHP: -5 } 
    },
    'mod_static_error': {
        id: 'mod_static_error',
        name: 'Static Error',
        desc: 'Arms and Legs disabled.',
        duration: 2,
        showOnMap: true,
        isDebuff: true,
        turnTickStat: { currentMovePoints: 'ZERO', currentAP: 'ZERO' }
    }
};