const CLOUD_LIB = {

    //neutal

    'AAK': {
        id: 'AAK', 
        name: 'SNP-CLD-001', 
        size: 'S', 
        sx: 7, sy: 1, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['sniper'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        isNeutralTech: true,
        reqTech: 'cloud_v0',     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 65, currentHP: 65,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 60, currentBAT: 60,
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
        EVA: 10, // Percent ng ilag (Evasion)            
        VisionRange: 5, // Hanggang saan ang physical na nakikita (Mata)    
        SCN: 0, // Scan Level (Lakas ng radar)
        ScanRange: 0, // Lawak ng nasasagap ng radar
        DTC: 3, // Detection Level - Pag mataas ito, hindi siya ma-scan ng kalaban
        
        // =========================================================
        // 🔫 WEAPON & ABILITIES
        // =========================================================
        weapon: '16bit_eye_codify', // 🚨 STRING REFERENCE NA LANG (Kukunin sa WEAPON_LIB)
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
        bitCost: 210, 
        turnCost: 3,

        // =========================================================
        // 🤖 AI PERSONALITY PROFILE (12-STATE MULTIPLIERS)
        // =========================================================
        // Dito mo ititimpla kung paano kikilos ang unit sa FSM Roles
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.2,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.8,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.9,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 1.9,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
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

    'AAC': {
        id: 'AAC', name: 'INF-DOM-001', size: 'S', sx: 2, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry', 'anti_data'],
        seekTag: ['artillery'], //mga hinahanap nyang weapon function to connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1,
        isNeutralTech: true,           
        reqTech: 'unit_cloud_infantry_1', 
        
        // Base Stats
        maxHP: 43, currentHP: 43,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // Connect System 
        connectSlot: 1,
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // Stealth, Evasion & Vision
        EVA: 30, // percent ng ilag            
        VisionRange: 2, // mata    
        SCN: 0, ScanRange: 0, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_syntax_pulse', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 170, 
        turnCost: 2,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.9,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.2,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.5,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.5,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.0,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.7,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.2,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 1.0, // risking level
        retreatThreshold: 20, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },
        
    },

    'AAD': {
        id: 'AAD', name: 'TANK-GOL-001', size: 'M', sx: 4, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: [
        
            'shield', 'anti_data',
        
            'blocker_nullifier'
        
        ],
        seekTag: ['artillery'], //mga hinahanap nyang weapon function to connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1, 
        isNeutralTech: true,          
        reqTech: 'unit_cloud_shield_1', 
        
        // Base Stats
        maxHP: 65, currentHP: 65,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 45, currentBAT: 45,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // Connect System 
        connectSlot: 1,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 15, // percent ng ilag            
        VisionRange: 2, // mata    
        SCN: 0, ScanRange: 0, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '16bit_syntax_pulse', //weapon name

        isBlocker: true,
        block: ['nullifier'],

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 200, 
        turnCost: 3,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.7,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.8,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.8,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.1,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.2,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.2,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 1.3, // risking level
        retreatThreshold: 15, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },
        

    },

    'CW-001': {
        id: 'CW-001', name: 'INF-CLD-W01', size: 'S', sx: 0, sy: 3,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'weapon', //combat, weapon, tool
        canCapture: false, // flase if hindi
        unitTag: ['infantry', 'weapon_data'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1,
        isNeutralTech: true,           
        reqTech: 'unit_cloud_infantry_1', 
        
        // Base Stats
        maxHP: 43, currentHP: 43,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,

        aiProfileMod: {
            atk: +0.5,  // Bawas sugod sa danger zone
            chr: -0.2,  // Tanggalin ang pagka-berserker
            spt: -0.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: -0.5   // Mas maging maingat
        },
        
        // Connect System 
        connectSlot: 1,
        weaponConnect: null, 
        toolConnect: null,

        weaponCombatClass:'infantry',
        weaponRole:'INFANTRY',
        
        // Stealth, Evasion & Vision
        EVA: 30, // percent ng ilag            
        VisionRange: 2, // mata    
        SCN: 0, ScanRange: 0, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_data_codify', //weapon name
        weaponCombine: '8bit_data_codify',

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 170, 
        turnCost: 2,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.9,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.2,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.3,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.5,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.5,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.0,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.7,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.2,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.2,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 1.0, // risking level
        retreatThreshold: 20, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },

        // Sa loob ng CW-001 definitions mo:
        aiHints: {
            category: 'WEAPON',
            
            // Anong class ng kalaban ang kaya niyang i-counter?
            counters: [
                'virus',     // Dahil 73 ang accuracy niya dito
                'bug',       // 57 accuracy
                'script'     // 55 accuracy
            ],
            
            // Anong role niya sa battlefield? (Para mag-match sa Needs ng AI)
            roles: [
                'ANTI_INFANTRY', // Pwede mong idagdag ito
                'DIRECT_COMBAT'
            ],
            
            // Kung ilan ang base value niya sa scoring system
            value: 60
        }
        
    },

    'cloud-a': {
        id: 'cloud-a', 
        name: 'C.Ark-001', 
        size: 'H', 
        sx: 3, sy: 3, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['scout', 'transport', 'ark', 'drone_transport'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 2, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 95, currentHP: 95,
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
        bitCost: 250, 
        turnCost: 1,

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
        arkRole: "RECON",           // Roles: TRANSPORT, ASSAULT, SUPPLY, RESERVE
        canSupply: false,             // Pwede mag-transfer ng BAT/Ammo sa mga katabi
        cargoSlot: 2,                // Max units na kasya sa tiyan niya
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

    'cloud-b': {
        id: 'cloud-b', 
        name: 'C.Ark-002', 
        size: 'H', 
        sx: 2, sy: 3, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['supply', 'transport', 'ark', 'drone_transport'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 2, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 95, currentHP: 95,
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
        bitCost: 250, 
        turnCost: 1,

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
            supply: 1.8,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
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
        cargoSlot: 2,                // Max units na kasya sa tiyan niya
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

    'cloud-c': {
        id: 'cloud-c', 
        name: 'C.Ark-003', 
        size: 'H', 
        sx: 1, sy: 3, // Coordinates sa spritesheet
        
        // =========================================================
        // 🏷️ TAGS & CLASSIFICATION (Cyber Theme)
        // =========================================================
        unitFunction: 'combat', // combat, weapon, tool, warship, supply
        canCapture: false, // true kung kaya mang-agaw ng Relay, false kung hindi
        unitTag: ['warship', 'transport', 'ark', 'drone_transport', 'assaultArk'], // Mga pagkakakilanlan ng unit
        seekTag: [], // Mga hinahanap niyang weapon function para mag-connect
        targetType: 'cloud', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 2, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // =========================================================
        // ❤️ BASE STATS
        // =========================================================
        maxHP: 95, currentHP: 95,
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
        bitCost: 280, 
        turnCost: 1,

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
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.6,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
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
        canSupply: false,             // Pwede mag-transfer ng BAT/Ammo sa mga katabi
        cargoSlot: 3,                // Max units na kasya sa tiyan niya
        cargo: [],                   // Array lagayan ng laman (Wag gagalawin)
        repairBay: true,            // Kung true, naghe-heal ang mga units sa loob
        resupplyBay: true,           // Kung true, nagre-refill ng BAT/Ammo sa loob
        maxSupplyPoints: 300,        // Total points ng supply na pwede ibigay
        supplyPoints: 300,           // Current supply points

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