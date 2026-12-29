// =========================================================================
// 🛠️ TOOL LIBRARY (THE "CORE SEEDERS")
// File: js/tools.js
// =========================================================================

const TOOL_LIB = {
    'virus_core_seeder': {
        id: 'virus_core_seeder',
        name: 'Virus Core Seeder',
        size: 'S',
        sx: 1, sy: 0, // 🚨 SPRITE COORD (Unit)
        
        unitFunction: 'tool',
        targetType: 'virus',
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },
        
        unitTag: ['tool', 'builder', 'founder'],
        
        // Base Stats (Habang naglalakad siya sa map bago i-connect)
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,
        maxBAT: 20, currentBAT: 20,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,

        //gamitin ito kung weapon/tool ang unitFunction
        aiProfileMod: {
            atk: -0.9,  // Bawas sugod sa danger zone
            chr: -0.7,  // Tanggalin ang pagka-berserker
            spt: +0.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: +0.5,   // Mas maging maingat
            cap: +0.0,
            recon: +0.0,
            supply: +0.0,
            link: +0.0,
            bld: +2.0
        },
        
        // Connect System (0 slot kasi siya yung iko-connect)
        connectSlot: 0,
        weaponConnect: null,
        toolConnect: null,
        
        EVA: 20,
        VisionRange: 4,
        SCN: 1, ScanRange: 4,
        DTC: 1,
        
        coreAbility: null,
        equippedAbility: null,
        
        // 🚨 Gumamit ako ng default weapon na nasa weapon.js natin
        defaultWeapon: '8bit_smg', 
        
        // ITO YUNG BUBUUIN NIYANG STRUCTURE PAG-CONNECT
        structurePayload: ['virus_program_hub'],
        toolCombatClass:'builder',
        toolRole:'BLD',
        toolPurpose:"BUILD",

        bitCost: 150,
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 1.2, 
            def: 0.8, 
            cap: 1.0, 
            supply: 1.0, 
            recon: 1.5 
        },
        riskWeight: 1.2,
        retreatThreshold: 35 // Aatras kapag HP ay 35% o pababa
    },

    'data_core_seeder': {
        id: 'data_core_seeder',
        name: 'Data Core Seeder',
        size: 'S',
        sx: 1, sy: 0, // 🚨 SPRITE COORD (Unit)
        
        unitFunction: 'tool',
        targetType: 'data',
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },
        
        unitTag: ['tool', 'builder', 'founder'],
        
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,
        maxBAT: 20, currentBAT: 20,
        maxAP: 1, currentAP: 1,
        
        connectSlot: 0,
        weaponConnect: null,
        toolConnect: null,

        morale: 10,
        maxMorale: 10,

        //gamitin ito kung weapon/tool ang unitFunction
        aiProfileMod: {
            atk: -0.9,  // Bawas sugod sa danger zone
            chr: -0.7,  // Tanggalin ang pagka-berserker
            spt: +0.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: +0.5,   // Mas maging maingat
            cap: +0.0,
            recon: +0.0,
            supply: +0.0,
            link: +0.0,
            bld: +2.0
        },
        
        EVA: 20,
        VisionRange: 4,
        SCN: 1, ScanRange: 4,
        DTC: 1,
        
        coreAbility: null,
        equippedAbility: null,
        
        defaultWeapon: '8bit_light_mg',
        
        structurePayload: ['data_program_hub'],
        toolCombatClass:'builder',
        toolRole:'BLD',
        toolPurpose:"BUILD",

        bitCost: 150,
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 1.2, 
            def: 0.8, 
            cap: 1.0, 
            supply: 1.0, 
            recon: 1.5 
        },
        riskWeight: 1.2,
        retreatThreshold: 35 // Aatras kapag HP ay 35% o pababa
    },

    'AAQ': {
        id: 'AAQ', 
        name: 'BLD-CDE-001', 
        size: 'S', 
        sx: 1, sy: 0, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'tool', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['tool', 'builder', 'founder'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'script', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 35, currentHP: 35,
        movePoints: 5, currentMovePoints: 5,  
        maxBAT: 45, currentBAT: 45,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,

        //gamitin ito kung weapon/tool ang unitFunction
        aiProfileMod: {
            atk: -0.9,  // Bawas sugod sa danger zone
            chr: -0.7,  // Tanggalin ang pagka-berserker
            spt: +0.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: +0.5,   // Mas maging maingat
            cap: +0.0,
            recon: +0.0,
            supply: +0.0,
            link: +0.0,
            bld: +2.0
        },
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 20, // Percent ng ilag (Evasion)            
        VisionRange: 5, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 3, // Scan Level (Lakas ng radar)
        ScanRange: 5, // Lawak ng nasasagap ng radar
        DTC: 1, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_scriptDot', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module..

        structurePayload: ['script_program_hub'],
        toolCombatClass:'builder',
        toolRole:'BLD',
        toolPurpose:"BUILD",

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 4, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 100, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.2,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.7,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.5,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.2, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 15, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    //BUG

    'bug-seed-01': {
        id: 'bug-seed-01', 
        name: 'BLD-BUG-001', 
        size: 'S', 
        sx: 1, sy: 0, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'tool', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['tool', 'builder', 'founder'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'bug', 
        corpType: null,
        legProfile: { 'GRASS': 2, 'SEASIDE': 2, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 35, currentHP: 35,
        movePoints: 5, currentMovePoints: 5,  
        maxBAT: 45, currentBAT: 45,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,

        //gamitin ito kung weapon/tool ang unitFunction
        aiProfileMod: {
            atk: -0.9,  // Bawas sugod sa danger zone
            chr: -0.7,  // Tanggalin ang pagka-berserker
            spt: +0.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: +0.5,   // Mas maging maingat
            cap: +0.0,
            recon: +0.0,
            supply: +0.0,
            link: +0.0,
            bld: +2.0
        },
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 20, // Percent ng ilag (Evasion)            
        VisionRange: 5, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 3, // Scan Level (Lakas ng radar)
        ScanRange: 5, // Lawak ng nasasagap ng radar
        DTC: 1, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_scriptDot', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module..

        structurePayload: ['bug_program_hub'],
        toolCombatClass:'builder',
        toolRole:'BLD',
        toolPurpose:"BUILD",

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 4, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 100, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.2,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.7,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.5,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.2, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 15, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },
};