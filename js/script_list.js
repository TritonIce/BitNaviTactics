const SCRIPT_LIB = {

    //script

    'AAO': {
        id: 'AAO', 
        name: 'SNavi-001', 
        size: 'S', 
        sx: 0, sy: 2, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['infantry', 'emit_detector', 'link_infantry'], // Mga pagkakakilanlan ng unit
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
        maxHP: 21, currentHP: 21,
        movePoints: 2, currentMovePoints: 2,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang 
        modules: ['mod_class_infantry'],
        maxModules: 1,
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 17, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_script_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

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
        bitCost: 90, 
        turnCost: 1,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.2,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.5,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.3, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 10, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAP': {
        id: 'AAP', 
        name: 'SNavi-002', 
        size: 'S', 
        sx: 1, sy: 2, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['scout'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'script', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 18, currentHP: 18,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_scout'],
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 15, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 2, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 1, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_script_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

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
        bitCost: 95, 
        turnCost: 1,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.2,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.7,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.5,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 0.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.8, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 10, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAR': {
        id: 'AAR', 
        name: 'SNavi-003', 
        size: 'S', 
        sx: 2, sy: 2, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['artillery', 'line'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'script', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'script_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 21, currentHP: 21,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_artillery'],
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 17, // Percent ng ilag (Evasion)            
        VisionRange: 5, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_script_crash', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 3, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 130, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.7,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.8,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.2, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 10, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.
        

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAR-1': {
        id: 'AAR-1', 
        name: 'SNavi-004', 
        size: 'M', 
        sx: 3, sy: 2, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['shield', 'aura_emitter', 'line', 'link_shield'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'script', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'script_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 28, currentHP: 28,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_shield'],
        weaponConnect: null, 
        toolConnect: null,
        combatClass:'shield',
        aiCombatRole:null,
        prepared:false,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 13, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 1, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_script_split', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 3, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 140, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.6,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.9,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.6, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 10, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.
        

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    //ARK

    's_ark_1': {
        id: 's_ark_1', 
        name: 'S.Ark-001', 
        size: 'H', 
        sx: 5, sy: 2, // 🎨 IMAGE GUIDE: Coordinates sa spritesheet para sa Dreadnought image.png
        
        unitFunction: 'combat', 
        canCapture: true, 
        unitTag: ['warship', 'carrier', 'heavy_armor', 'ark', 'aura_emitter', 'link_ark', 'assaultArk'],
        seekTag: ['heavy_artillery', 'radar_array'], 
        targetType: 'script', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 2, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1,           
        reqTech: 'script_v1',
        
        maxHP: 200, currentHP: 200,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 250, currentBAT: 250,
        maxAP: 1, currentAP: 1, 

        morale: 10,
        maxMorale: 10,
        
        connectSlot: 0, modules: ['mod_script_link_lv2' ], weaponConnect: null, toolConnect: null,
        EVA: 5, VisionRange: 3, SCN: 5, ScanRange: 6, DTC: 8, 
        
        weapon: '16bit_virus_cannon', 
        coreAbility: null, equippedAbility: null,
        bitCost: 650, turnCost: 3,  

        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.4,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.5,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.3,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.4,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 1.9,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
        },
        riskWeight: 0.2, retreatThreshold: 25, 

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },

        // 🚨 MAINFRAME ARK PHASE 1 PROPERTIES 🚨
        isArk: true,                 
        arkRole: "ASSAULT",          // Battle-ready flagship
        canSupply: true,
        cargoSlot: 6,               // 🚨 Sinunod natin yung 12 cargo slots sa Roadmap mo!
        cargo: [],                   
        repairBay: true, resupplyBay: true,    
        maxSupplyPoints: 300, supplyPoints: 300 
    },

}