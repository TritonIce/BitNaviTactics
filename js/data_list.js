const DATA_LIB = {

    //DATA units

    'AAA': {
        id: 'AAA', name: 'DNavi-003', size: 'S', sx: 0, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry','GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 1,           // 0 means free/basic
        reqTech: 'data_v1',     // Walang kailangan i-research
        
        // Base Stats
        maxHP: 21, currentHP: 21,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,

        // =========================================================
        // 🎭 MORALE SYSTEM (Scale: 0 to 10)
        // =========================================================
        morale: 10,       // Current morale (10 = Full Confidence)
        maxMorale: 10,    // Hangganan ng morale
        
        // Connect System 
        connectSlot: 1,
        modules: ['mod_class_infantry'],
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // Stealth, Evasion & Vision
        EVA: 19, // percent ng ilag            
        VisionRange: 3, // mata    
        SCN: 0, ScanRange: 1, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_data_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 120, 
        turnCost: 2,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.4,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.5,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.8,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.3,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.8,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 1.0, // risking level
        retreatThreshold: 20, // Aatras kapag HP ay 35% o pababa
        
        // =========================================================
        // 🧠 AI MEMORY (DYNAMIC RUNTIME DATA)
        // =========================================================
        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    'AAB': {
        id: 'AAB', name: 'DNavi-002', size: 'S', sx: 1, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['scout', 'GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        legProfile: { 'GRASS': 1, 'SEASIDE': 2, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // Base Stats
        maxHP: 18, currentHP: 18,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // Connect System 
        connectSlot: 0,
        modules: ['mod_class_scout'],
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 15, // percent ng ilag            
        VisionRange: 4, // mata    
        SCN: 1, ScanRange: 3, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_data_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: 'firewall_protocol', //given ability
        equippedAbility: null,

        bitCost: 100, 
        turnCost: 1,

        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.7,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.4,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.5,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.4,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.4,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 1.9,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.8,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 0.4,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 0.2, // risking level
        retreatThreshold: 75, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   // ID ng huling bumaril sa kanya
            revengeTargetPos: null,  // Huling location ng bumaril sa kanya {c, r}
            turnsWithoutCombat: 0    // Bibilangin kung gaano na siya katagal walang ginagawa
        },
    },

    //JAMMER unit:

    'AAE': {
        id: 'AAE', name: 'DNavi-005', size: 'S', sx: 1, sy: 1,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: false, // flase if hindi
        unitTag: ['jammer'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1,           
        reqTech: 'data_v1', 
        
        // Base Stats
        maxHP: 21, currentHP: 21,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // Connect System 
        connectSlot: 0,
        modules: ['mod_class_jammer'],
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 17, // percent ng ilag            
        VisionRange: 4, // mata    
        SCN: 0, ScanRange: 4, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 0, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_data_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        //JAMMING STATS:
        isJammer: true,
            jammerStats: {
                jammingRange: 3,
            },

        bitCost: 140, 
        turnCost: 2,

        // 🤖 JAMMER AI PERSONALITY PROFILE
        aiProfile: { 
            atk: 0.1,    // 🚨 Sobrang baba para hindi pumasok sa Red Zone
            chr: 0.0,    // 🚨 Never magsu-suicide charge
            spt: 2.0,    // ✅ Laging sa Green Zone at buffer distance
            par: 1.5,    // ✅ Tatakbo palayo pag tapos na mag-jam o gumalaw
            amb: 2.0,    // ✅ Hahanap ng matataas na Cover (Gubat/Bundok)
            def: 1.5,    // ✅ Mag-ho-hold position
            cap: 0.1,    // Wag mang-agaw ng Relay, iwan sa Infantry
            recon: 0.5,
            supply: 0.5,
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 0.2, // 🚨 Sobrang duwag, iiwas pag na-detect ang kalaban!
        retreatThreshold: 60, // 🚨 Aatras agad kapag nabawasan ng konting HP

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },
    },

    'AAF': {
        id: 'AAF', name: 'DNavi-001', size: 'S', sx: 2, sy: 1,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry', 'GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        // 🚨 BAGO: TECH PROGRESSION LOCKS
        tier: 0,           // 0 means free/basic
        reqTech: null,     // Walang kailangan i-research
        
        // Base Stats
        maxHP: 20, currentHP: 20,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,

        morale: 10,
        maxMorale: 10,
        
        // Connect System 
        connectSlot: 0,
        modules: ['mod_class_infantry'],
        weaponConnect: null, 
        toolConnect: null,

        combatClass:'infantry',
        aiCombatRole:null,
        prepared:false,
        
        // Stealth, Evasion & Vision
        EVA: 17, // percent ng ilag            
        VisionRange: 3, // mata    
        SCN: 0, ScanRange: 1, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 0, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_data_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 100, 
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 1.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 1.0,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 0.4,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.4,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 0.5,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 1.2,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.8,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 0.3,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0,     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
            bld: 0.0
        },
        riskWeight: 1.5, // risking level
        retreatThreshold: 20, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },

        
    },

    // ---------------------------------------------------------
    // ⚔️ WEAPON FUNCTION UNITS (EQUIPABLE NODES)
    // ---------------------------------------------------------
    'wpn_node_virus_cannon': {
        id: 'wpn_node_virus_cannon', name: 'DNavi-004', size: 'S', sx: 7, sy: 0,
        
        // 🚨 ITO ANG PINAKA-IMPORTANTE PARA GUMANA ANG CONNECT SYSTEM!
        unitFunction: 'weapon', 
        canCapture: false,
        unitTag: ['weapon_node', 'line', 'artillery', 'switch_artillery_mode'],
        weaponTag: ['artillery'],
        targetType: 'data', 
        corpType: null,
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 1, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 1,           
        reqTech: 'data_v1', 
        
        // Base Stats (Habang naglalakad siya sa map bago i-connect)
        maxHP: 21, currentHP: 21,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 33, currentBAT: 33,
        maxAP: 1, currentAP: 1, // 0 ang AP kasi hindi siya nakakaatake mag-isa

        morale: 10,
        maxMorale: 10,

        aiProfileMod: {
            atk: -0.9,  // Bawas sugod sa danger zone
            chr: -0.7,  // Tanggalin ang pagka-berserker
            spt: +1.5,  // Pilitin siyang tumambay sa Green Zone (Safe) at bumaril sa malayo
            amb: +0.8,  // Yakapin ang mga bundok at puno (Cover)
            def: +0.5   // Mas maging maingat
        },
        
        // Connect System (0 slot kasi siya yung iko-connect, bawal siya kabitan)
        connectSlot: 0,
        modules: ['mod_class_artillery'],
        weaponConnect: null, 
        toolConnect: null,

        weaponCombatClass:'artillery',
        weaponRole:'ARTILLERY',
        
        // Stealth, Evasion & Vision
        EVA: 15,            
        VisionRange: 3,     
        SCN: 2, ScanRange: 4, 
        DTC: 2,             
        
        // 🚨 PAYLOAD: Eto yung baril na i-o-override niya pag kinabit sa Combat Unit!
        weapon: '8bit_data_crash',
        weaponCombine: '16bit_data_crash',

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null,
        equippedAbility: null,

        bitCost: 130, 
        turnCost: 2,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.5,  // 🚨 TINAASAN NATIN: Para sumugod siya sa Red Zone (Kalaban)
            chr: 0.8,  
            spt: 1.6,  // 🚨 BINABAAN NATIN: Para hindi siya masyadong ma-adik sa pag-tambay sa Base
            par: 0.5,  
            amb: 0.9,  
            def: 0.8,  
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     
            recon: 0.5,   
            supply: 0.3,  
            link: 1.8     // 🚨 TINAASAN NATIN: Para pilitin siyang dumikit o sumunod sa mga kakamping combat units!
        },
        riskWeight: 1.4,
        retreatThreshold: 10, // Aatras kapag HP ay 35% o pababa

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },

    },


    // =========================================================================
    // 🚢 MAINFRAME ARKS & LOGISTICS (PHASE 1: FOUNDATION)
    // Pwede mong i-replace ang lumang 'gale_supply_carrier' at 'gale_assault_carrier' dito.
    // =========================================================================

    'ark_supply_unit': {
        id: 'ark_supply_unit', 
        name: 'ARK SUPPLIER', 
        size: 'H', 
        sx: 0, sy: 1, // 🎨 IMAGE GUIDE: Dito mo i-set ang coordinates ng image.png mo para sa Ark
        
        unitFunction: 'combat', 
        canCapture: false, 
        unitTag: ['supply', 'heavy_armor', 'transport', 'ark'],
        seekTag: ['heavy_artillery', 'radar_array'], 
        targetType: 'data', 
        corpType: 'GALE',
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },   
        
        tier: 2,           
        reqTech: 'data_v2',
        
        maxHP: 120, currentHP: 120,
        movePoints: 5, currentMovePoints: 5,  
        maxBAT: 100, currentBAT: 100,
        maxAP: 1, currentAP: 1, 

        morale: 10,
        maxMorale: 10,
        
        connectSlot: 0, weaponConnect: null, toolConnect: null,
        EVA: 5, VisionRange: 2, SCN: 5, ScanRange: 6, DTC: 8, 
        
        weapon: '16bit_virus_cannon', 
        coreAbility: null, equippedAbility: null,
        bitCost: 750, turnCost: 4,  

        aiProfile: { 
            // ⚔️ COMBAT BEHAVIORS
            atk: 0.8,  // (ATK) Standard Attack - Prio sumugod at pumasok sa Red Zone.
            chr: 0.3,  // (CHR) Charge - Prio ang pagiging Berserker (walang atrasan, ignore safe zone).
            spt: 1.9,  // (SPT) Support - Prio mag-stay sa Green Zone (likod) at umatake sa max range.
            par: 0.3,  // (PAR) Partisan - Hit and Run. Prio ang tumakbo palayo kapag 0 AP na.
            amb: 0.3,  // (AMB) Ambush - Prio maghanap ng matataas na Cover (Forest/Mountain) at mag-antay.
            def: 1.2,  // (DEF) Defense - Prio mag-hold ng position at magbantay ng assigned target.
            
            // 🛠️ TACTICAL & UTILITY BEHAVIORS
            cap: 0.0,     // (CAP) Capture - Prio ang pag-lapit at pag-agaw sa mga Relay Nodes.
            recon: 0.5,   // (RCN/SCT) Recon/Scout - Prio ang pagpunta sa Fog of War (Uncharted) at iwas sa Danger.
            supply: 1.9,  // (SUP/LNE) Supply/Line - Prio maghanap ng low traffic at ligtas na daan para mag-deliver.
            link: 1.0     // (LNK) Link - Prio ang pag-sunod, pag-escort, at pag-board sa mga Ark/Flagships.
        },
        riskWeight: 0.2, retreatThreshold: 65, 

        aiMemory: {
            revengeTargetId: null,   
            revengeTargetPos: null,  
            turnsWithoutCombat: 0    
        },

        // 🚨 MAINFRAME ARK PHASE 1 PROPERTIES 🚨
        isArk: true,                 // Para madaling ma-scan ng Commander AI
        arkRole: "SUPPLY",           // Roles: TRANSPORT, ASSAULT, SUPPLY, RESERVE
        canSupply: true,             // Pwede mag-transfer ng BAT/Ammo
        cargoSlot: 3,                // Max units na kasya sa tiyan
        cargo: [],                   // Array lagayan ng laman
        repairBay: false, resupplyBay: true,    
        maxSupplyPoints: 100, supplyPoints: 100 
    },

    'ark_mainframe_assault': {
        id: 'ark_mainframe_assault', 
        name: 'ARK MAINFRAME', 
        size: 'H', 
        sx: 0, sy: 1, // 🎨 IMAGE GUIDE: Coordinates sa spritesheet para sa Dreadnought image.png
        
        unitFunction: 'combat', 
        canCapture: true, 
        unitTag: ['warship', 'carrier', 'heavy_armor', 'ark', 'assaultArk'],
        seekTag: ['heavy_artillery', 'radar_array'], 
        targetType: 'data', 
        corpType: 'GALE',
        legProfile: { 'GRASS': 1, 'SEASIDE': 1, 'SEA': 99, 'FOREST': 2, 'MOUNTAIN': 99, 'RELAY': 1, 'VOID': 99 },

        tier: 2,           
        reqTech: 'data_v2',
        
        maxHP: 200, currentHP: 200,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 250, currentBAT: 250,
        maxAP: 1, currentAP: 1, 

        morale: 10,
        maxMorale: 10,
        
        connectSlot: 0, weaponConnect: null, toolConnect: null,
        EVA: 5, VisionRange: 3, SCN: 5, ScanRange: 6, DTC: 8, 
        
        weapon: '16bit_virus_cannon', 
        coreAbility: null, equippedAbility: null,
        bitCost: 950, turnCost: 5,  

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
        cargoSlot: 4,               // 🚨 Sinunod natin yung 12 cargo slots sa Roadmap mo!
        cargo: [],                   
        repairBay: true, resupplyBay: true,    
        maxSupplyPoints: 300, supplyPoints: 300 
    },

}