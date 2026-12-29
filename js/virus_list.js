const VIRUS_LIB = {

    //VIRUS

    'AAG': {
        id: 'AAG', 
        name: 'VNavi-001', 
        size: 'S', 
        sx: 4, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['infantry'], // Mga pagkakakilanlan ng unit
        seekTag: ['artillery', 'sniper'], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 0,           
        reqTech: null, 

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 20, currentHP: 20,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 36, currentBAT: 36,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_infantry'],
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 16, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 1, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: 'test_ability', // Given inherent ability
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
        bitCost: 180, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.0,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.4,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.9,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.7, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 20, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAH': {
        id: 'AAH', 
        name: 'VNavi-002', 
        size: 'S', 
        sx: 5, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['shield'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: 'VIO',
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 20, currentHP: 20,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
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
        EVA: 15, // Percent ng ilag (Evasion)            
        VisionRange: 4, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: 'test_ability', // Given inherent ability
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
        bitCost: 220, 
        turnCost: 3,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.6,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.5,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.4,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.9,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.7, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 20, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },


    'AAI': {
        id: 'AAI', 
        name: 'VXNavi-I1', 
        size: 'S', 
        sx: 3, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['infantry'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: 'VIO',
        legProfile: { 'GRASS': 1, 'SEASIDE': 2, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'virus_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 20, currentHP: 20,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 36, currentBAT: 36,
        maxAP: 1, currentAP: 1,
        
        morale: 10,
        maxMorale: 10,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_infantry'],
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 18, // Percent ng ilag (Evasion)            
        VisionRange: 4, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 1, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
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
        bitCost: 190, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.0,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.8,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 1.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.4,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.0, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 30, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAJ': {
        id: 'AAJ', 
        name: 'VXNavi-SN1', 
        size: 'S', 
        sx: 6, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['sniper'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'virus_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 21, currentHP: 21,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 0, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_sniper'],
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 15, // Percent ng ilag (Evasion)            
        VisionRange: 4, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 1, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 3, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_find', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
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
        bitCost: 240, 
        turnCost: 3,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.9,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.8,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.2,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 1.8,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.5, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 30, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAL': {
        id: 'AAL', 
        name: 'VXNavi-S1', 
        size: 'M', 
        sx: 8, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['shield'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'virus_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 26, currentHP: 26,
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
        EVA: 15, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 1, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 3, // Range ng apektado sa jam
            },
        isBlocker: true, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 250, 
        turnCost: 3,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.2,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.2,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.2, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 13, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAL-1': {
        id: 'AAL-1', 
        name: 'VXNavi-J1', 
        size: 'S', 
        sx: 4, sy: 2, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['jammer'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'virus_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 20, currentHP: 20,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang ikabit
        modules: ['mod_class_jammer'],
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 17, // Percent ng ilag (Evasion)            
        VisionRange: 5, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 4, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_vrs_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: true, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 3, // Range ng apektado sa jam
            },
        isBlocker: true, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 260, 
        turnCost: 3,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.5,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.5,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 1.6,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.8,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.5, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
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

    //virus warship

    'AAM': {
        id: 'AAM', 
        name: 'SUP-VRS-001', 
        size: 'H', 
        sx: 9, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['supply', 'transport', 'ark'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'virus', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 2,           // 0 means free/basic
        reqTech: 'virus_v2',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 133, currentHP: 133,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 105, currentBAT: 105,
        maxAP: 1, currentAP: 1,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 0, // Ilang equipment ang kayang ikabit
        weaponConnect: null, 
        toolConnect: null,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 12, // Percent ng ilag (Evasion)            
        VisionRange: 4, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 0, // Lawak ng nasasagap ng radar
        DTC: 3, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '16bit_syntax_pulse', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: null, // Given inherent ability
        equippedAbility: null, // Kinabit na ability module

        // =========================================================
        // 📡 JAMMING & 🛡️ BLOCKER STATS
        // =========================================================
        isJammer: true, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 4, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 850, 
        turnCost: 4,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.5,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.3,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0,
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.2, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 25, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🚢 MAINFRAME ARK PROPERTIES (OPTIONAL)
        // =========================================================
        // 🚨 TANGGALIN O I-SET SA FALSE KUNG HINDI ITO FLAGSHIP/WARSHIP
        isArk: true,                 // Para madaling ma-scan ng Commander AI
        arkRole: "SUPPLY",           // Roles: TRANSPORT, ASSAULT, SUPPLY, RESERVE
        canSupply: true,             // Pwede mag-transfer ng BAT/Ammo sa mga katabi
        cargoSlot: 3,                // Max units na kasya sa tiyan niya
        cargo: [],                   // Array lagayan ng laman (Wag gagalawin)
        repairBay: false,            // Kung true, naghe-heal ang mga units sa loob
        resupplyBay: true,           // Kung true, nagre-refill ng BAT/Ammo sa loob
        maxSupplyPoints: 100,        // Total points ng supply na pwede ibigay
        supplyPoints: 100,           // Current supply points

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

}