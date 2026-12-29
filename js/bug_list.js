const BUG_LIB = {

    'bug-a': {
        id: 'bug-a', 
        name: 'BNavi-001', 
        size: 'S', 
        sx: 0, sy: 4, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['infantry'], // Mga pagkakakilanlan ng unit
        seekTag: ['artillery', 'sniper'], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'bug', 
        corpType: null,
        legProfile: { 'GRASS': 2, 'SEASIDE': 2, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 19, currentHP: 19,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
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
        EVA: 18, // Percent ng ilag (Evasion)            
        VisionRange: 3, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 1, // Lawak ng nasasagap ng radar
        DTC: 0, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '8bit_bug_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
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
        bitCost: 110, 
        turnCost: 1,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.6,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.0,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.8,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 1.3,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.0,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.0,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 1.5, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
        retreatThreshold: 5, // Aatras at maghahanap ng repair kapag ang HP ay umabot ng XX% o pababa.

        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'bug-b': {
        id: 'bug-b', 
        name: 'BNavi-002', 
        size: 'S', 
        sx: 1, sy: 4, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: true, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['sniper'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'bug', 
        corpType: null,
        legProfile: { 'GRASS': 2, 'SEASIDE': 2, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'bug_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 19, currentHP: 19,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // =========================================================
        // 🔗 CONNECT SYSTEM
        // =========================================================
        connectSlot: 1, // Ilang equipment ang kayang 
        modules: ['mod_class_sniper'],
        maxModules: 1,
        weaponConnect: null, 
        toolConnect: null,
        combatClass:'sniper',
        aiCombatRole:null,
        prepared:false,
        
        // =========================================================
        // 👁️ STEALTH, EVASION & RADAR VISION
        // =========================================================
        EVA: 15, // Percent ng ilag (Evasion)            
        VisionRange: 4, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 3, // Scan Level (Lakas ng radar)
        ScanRange: 3, // Lawak ng nasasagap ng radar
        DTC: 3, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '16bit_bug_find', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
        coreAbility: 'accuracy_10', // Given inherent ability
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
        bitCost: 160, 
        turnCost: 2,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.0,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.9,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 1.5,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 1.0,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.0,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.0,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
        },
        
        // 🩸 SURVIVAL INSTINCTS
        riskWeight: 0.7, // Risk factor. (Kung 2.0, mas matapang at hindi takot ma-outnumber. Kung 0.5, duwag).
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

    'bug-c': {
        id: 'bug-c', 
        name: 'ArkNavi-001', 
        size: 'H', 
        sx: 2, sy: 4, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['supply', 'transport', 'ark', 'drone_transport', 'assaultArk'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'bug', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 2, 'FOREST': 1, 'MOUNTAIN': 2, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'bug_v1',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 133, currentHP: 133,
        movePoints: 6, currentMovePoints: 6,  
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
        isJammer: false, // Set to true kung nangja-jam
            jammerStats: {
                jammingRange: 4, // Range ng apektado sa jam
            },
        isBlocker: false, // Set to true kung kaya mag-block ng payloads
        block: ['nullifier'], // Ang kaya niyang i-block na payloadHit ng weapon

        // =========================================================
        // 💰 ECONOMY
        // =========================================================
        bitCost: 700, 
        turnCost: 4,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.5,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.6,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.6,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.9,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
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
        arkRole: "ASSAULT",           // Roles: TRANSPORT, ASSAULT, SUPPLY, RESERVE
        canSupply: true,             // Pwede mag-transfer ng BAT/Ammo sa mga katabi
        cargoSlot: 2,                // Max units na kasya sa tiyan niya
        cargo: [],                   // Array lagayan ng laman (Wag gagalawin)
        repairBay: true,            // Kung true, naghe-heal ang mga units sa loob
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