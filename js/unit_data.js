// =========================================================================
// 📦 UNIT DATABASE, STATS, & CONFIGURATION (BITS BATTLE TACTICS)
// File: js/unit_data.js
// =========================================================================

const SIZE_VAL = { 'S': 1, 'M': 2, 'L': 3, 'H': 3 };
const MAX_TILE_SLOTS = 3;

// Global Corp Advantage Reference (GALE > VIO > DEEP > GALE)
const CORP_ADVANTAGE = {
    'GALE': 'VIO',
    'VIO': 'DEEP',
    'DEEP': 'GALE'
};

const UNIT_DB = {
    'AAA': {
        id: 'AAA', name: 'INF-GRE-001', size: 'S', sx: 0, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry', 'line', 'GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        
        // Base Stats
        maxHP: 35, currentHP: 35,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 30, currentBAT: 30,
        maxAP: 1, currentAP: 1,
        
        // Connect System 
        connectSlot: 1,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 24, // percent ng ilag            
        VisionRange: 2, // mata    
        SCN: 1, ScanRange: 2, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 1, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_code_breaker', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 120, 
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 1.8, //aggresive sa pag sugod 
            def: 0.5, //ang mag hold ng position
            cap: 1.0, // mas mataas mas greed sa capture node
            supply: 0.8, // level sa gusto magpa supply
            recon: 0.3  // level ng role sa recon
        },
        riskWeight: 1.0, // risking level
        retreatThreshold: 20 // Aatras kapag HP ay 35% o pababa
    },

    'AAB': {
        id: 'AAB', name: 'SCOUT-GRE-002', size: 'S', sx: 1, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['recon', 'scout', 'GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        
        // Base Stats
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 45, currentBAT: 45,
        maxAP: 1, currentAP: 1,
        
        // Connect System 
        connectSlot: 0,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 45, // percent ng ilag            
        VisionRange: 4, // mata    
        SCN: 2, ScanRange: 6, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 2, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_code_breaker', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: 'firewall_protocol', //given ability
        equippedAbility: null,

        bitCost: 100, 
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 0.7, //aggresive sa pag sugod 
            def: 0.5, //ang mag hold ng position
            cap: 1.5, // mas mataas mas greed sa capture node
            supply: 1.0, // level sa gusto magpa supply
            recon: 1.9  // level ng role sa recon
        },
        riskWeight: 0.2, // risking level
        retreatThreshold: 75 // Aatras kapag HP ay 35% o pababa
    },

    'AAC': {
        id: 'AAC', name: 'INF-DOM-001', size: 'S', sx: 2, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry', 'line'],
        seekTag: ['artillery'], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        
        // Base Stats
        maxHP: 43, currentHP: 43,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,
        
        // Connect System 
        connectSlot: 1,
        weaponConnect: null, 
        toolConnect: null,
        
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
            atk: 1.9, //aggresive sa pag sugod 
            def: 1.0, //ang mag hold ng position
            cap: 0.7, // mas mataas mas greed sa capture node
            supply: 0.7, // level sa gusto magpa supply
            recon: 0.2  // level ng role sa recon
        },
        riskWeight: 1.0, // risking level
        retreatThreshold: 20 // Aatras kapag HP ay 35% o pababa
    },

    'AAD': {
        id: 'AAD', name: 'TANK-GOL-001', size: 'M', sx: 4, sy: 0,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['shield', 'tank', 'line'],
        seekTag: ['artillary'], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: null,
        
        // Base Stats
        maxHP: 65, currentHP: 65,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 45, currentBAT: 45,
        maxAP: 1, currentAP: 1,
        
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
            atk: 0.8, //aggresive sa pag sugod 
            def: 1.5, //ang mag hold ng position
            cap: 0.2, // mas mataas mas greed sa capture node
            supply: 0.5, // level sa gusto magpa supply
            recon: 0.2  // level ng role sa recon
        },
        riskWeight: 1.3, // risking level
        retreatThreshold: 15 // Aatras kapag HP ay 35% o pababa
    },

    //JAMMER unit:

    'AAE': {
        id: 'AAE', name: 'JAM_GRE-001', size: 'S', sx: 1, sy: 1,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: false, // flase if hindi
        unitTag: ['jammer'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: null,
        
        // Base Stats
        maxHP: 25, currentHP: 25,
        movePoints: 2, currentMovePoints: 2,  
        maxBAT: 40, currentBAT: 40,
        maxAP: 1, currentAP: 1,
        
        // Connect System 
        connectSlot: 0,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 60, // percent ng ilag            
        VisionRange: 3, // mata    
        SCN: 0, ScanRange: 0, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 0, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        //JAMMING STATS:
        isJammer: true,
            jammerStats: {
                jammingRange: 3,
            },

        bitCost: 120, 
        turnCost: 2,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 0.5, //aggresive sa pag sugod 
            def: 0.5, //ang mag hold ng position
            cap: 0.2, // mas mataas mas greed sa capture node
            supply: 0.9, // level sa gusto magpa supply
            recon: 0.5  // level ng role sa recon
        },
        riskWeight: 0.2, // risking level
        retreatThreshold: 80 // Aatras kapag HP ay 35% o pababa
    },

    'AAF': {
        id: 'AAF', name: 'INF-GRE-002', size: 'S', sx: 2, sy: 1,
        
        // Tags & Classification (Cyber Theme)
        unitFunction: 'combat', //combat, weapon, tool
        canCapture: true, // flase if hindi
        unitTag: ['infantry', 'line', 'GRE_Architype'],
        seekTag: [], //mga hinahanap nyang weapon function to connect
        targetType: 'data', 
        corpType: 'GALE',
        
        // Base Stats
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,  
        maxBAT: 35, currentBAT: 35,
        maxAP: 1, currentAP: 1,
        
        // Connect System 
        connectSlot: 0,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 35, // percent ng ilag            
        VisionRange: 3, // mata    
        SCN: 0, ScanRange: 0, //SCN - ang level ng scan, ScanRange - ang wide ng ma scan nya.
        DTC: 2, // detection level - kapag mataas ang SCN ng kalaban sa DTC makikita ka nya sa radar, pero pag mas mataas ang detect level, mahirap ka makita sa radar.
        
        // 🚨 STRING REFERENCE NA LANG! (Kukunin sa weapon.js)
        weapon: '8bit_codify', //weapon name

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null, //given ability
        equippedAbility: null,

        bitCost: 100, 
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 1.8, //aggresive sa pag sugod 
            def: 0.5, //ang mag hold ng position
            cap: 1.2, // mas mataas mas greed sa capture node
            supply: 0.8, // level sa gusto magpa supply
            recon: 0.6  // level ng role sa recon
        },
        riskWeight: 1.5, // risking level
        retreatThreshold: 20 // Aatras kapag HP ay 35% o pababa
    },

    // ---------------------------------------------------------
    // ⚔️ WEAPON FUNCTION UNITS (EQUIPABLE NODES)
    // ---------------------------------------------------------
    'wpn_node_virus_cannon': {
        id: 'wpn_node_virus_cannon', name: 'W.CANN', size: 'S', sx: 7, sy: 0,
        
        // 🚨 ITO ANG PINAKA-IMPORTANTE PARA GUMANA ANG CONNECT SYSTEM!
        unitFunction: 'weapon', 
        unitTag: ['weapon_node'],
        weaponTag: ['artillery', 'heavy_virus'],
        targetType: 'script', 
        corpType: 'DEEP',
        
        // Base Stats (Habang naglalakad siya sa map bago i-connect)
        maxHP: 30, currentHP: 30,
        movePoints: 2, currentMovePoints: 2,  
        maxBAT: 10, currentBAT: 10,
        maxAP: 1, currentAP: 1, // 0 ang AP kasi hindi siya nakakaatake mag-isa
        
        // Connect System (0 slot kasi siya yung iko-connect, bawal siya kabitan)
        connectSlot: 0,
        weaponConnect: null, 
        toolConnect: null,
        
        // Stealth, Evasion & Vision
        EVA: 10,            
        VisionRange: 2,     
        SCN: 1, ScanRange: 2, 
        DTC: 0,             
        
        // 🚨 PAYLOAD: Eto yung baril na i-o-override niya pag kinabit sa Combat Unit!
        weapon: '16bit_virus_cannon',

        // 🚨 BAGONG ABILITY SYSTEM
        coreAbility: null,
        equippedAbility: null,

        bitCost: 100, 
        turnCost: 1,

        // 🤖 AI PERSONALITY PROFILE (PHASE 0)
        aiProfile: { 
            atk: 1.2, 
            def: 0.8, 
            cap: 1.0, 
            supply: 1.0, 
            recon: 1.5,
            amb: 2.0,    // 🚨 BAGO: Sobrang taas na Ambush priority!
            grd: 1.5     // 🚨 BAGO: Maganda pangbantay ng Relay (Guard)
        },
        riskWeight: 1.2,
        retreatThreshold: 35 // Aatras kapag HP ay 35% o pababa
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
        
        maxHP: 120, currentHP: 120,
        movePoints: 5, currentMovePoints: 5,  
        maxBAT: 100, currentBAT: 100,
        maxAP: 1, currentAP: 1, 
        
        connectSlot: 0, weaponConnect: null, toolConnect: null,
        EVA: 5, VisionRange: 2, SCN: 5, ScanRange: 6, DTC: 8, 
        
        weapon: '16bit_virus_cannon', 
        coreAbility: null, equippedAbility: null,
        bitCost: 600, turnCost: 3,  

        aiProfile: { atk: 0.5, def: 1.2, cap: 0.3, supply: 1.9, recon: 0.5 },
        riskWeight: 0.2, retreatThreshold: 65, 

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
        unitTag: ['warship', 'carrier', 'heavy_armor', 'ark'],
        seekTag: ['heavy_artillery', 'radar_array'], 
        targetType: 'data', 
        corpType: 'GALE',
        
        maxHP: 200, currentHP: 200,
        movePoints: 3, currentMovePoints: 3,  
        maxBAT: 250, currentBAT: 250,
        maxAP: 1, currentAP: 1, 
        
        connectSlot: 0, weaponConnect: null, toolConnect: null,
        EVA: 5, VisionRange: 3, SCN: 5, ScanRange: 6, DTC: 8, 
        
        weapon: '16bit_virus_cannon', 
        coreAbility: null, equippedAbility: null,
        bitCost: 800, turnCost: 4,  

        aiProfile: { atk: 1.5, def: 0.8, cap: 0.3, supply: 0.9, recon: 0.5 },
        riskWeight: 0.2, retreatThreshold: 25, 

        // 🚨 MAINFRAME ARK PHASE 1 PROPERTIES 🚨
        isArk: true,                 
        arkRole: "ASSAULT",          // Battle-ready flagship
        canSupply: true,
        cargoSlot: 4,               // 🚨 Sinunod natin yung 12 cargo slots sa Roadmap mo!
        cargo: [],                   
        repairBay: true, resupplyBay: true,    
        maxSupplyPoints: 300, supplyPoints: 300 
    }
};

/**
 * 🧮 SYSTEM CAPACITY CHECKER
 */
function getTileOccupancy(tile, ignoreUnits = []) {
    if (!tile || !tile.units) return 0;
    let cost = 0;
    tile.units.forEach(u => {
        if (!ignoreUnits.includes(u)) {
            cost += SIZE_VAL[u.size] || 1; 
        }
    });
    return cost;
}

function canUnitFitInTile(tile, unitSize) {
    let currentCost = getTileOccupancy(tile);
    let addedCost = SIZE_VAL[unitSize] || 1;
    
    // 🚨 SIGURADUHIN NA WALA KANG GANYAN DITO:
    // tile.units.some(u => u.name !== newUnit.name) <-- BURA MO TO KUNG MERON!
    
    return (currentCost + addedCost) <= MAX_TILE_SLOTS;
}

/**
 * 🪖 UNIT SPAWNER ENGINE (With Weapon Injection)
 */
function spawnUnitToTile(c, r, unitId, owner = 'HUMAN') {
    if (!mapData || !mapData[r] || !mapData[r][c]) {
        console.log(`--- ❌ SYSTEM: Invalid coordinates [${c}, ${r}] ---`);
        return;
    }

    const tile = mapData[r][c];
    
    if (tile.type === T_TYPE.VOID || tile.type === T_TYPE.SEA) {
        console.log(`--- ❌ SYSTEM: Cannot spawn on VOID/SEA at [${c}, ${r}] ---`);
        return;
    }

    const template = UNIT_DB[unitId];
    if (!template) {
        console.log(`--- ❌ SYSTEM: Unit ID [${unitId}] not found in Database! ---`);
        return;
    }

    if (canUnitFitInTile(tile, template.size)) {
        // 1. DEEP COPY ng Base Unit
        let newUnit = JSON.parse(JSON.stringify(template));
        newUnit.owner = owner; 
        
        // 2. 🚨 WEAPON INJECTION LOGIC (Hanapin sa weapon.js ang stat ng baril)
        if (typeof newUnit.weapon === 'string') {
            if (typeof WEAPON_LIB !== 'undefined' && WEAPON_LIB[newUnit.weapon]) {
                newUnit.weapon = JSON.parse(JSON.stringify(WEAPON_LIB[newUnit.weapon]));
            } else {
                console.error(`--- ❌ SYSTEM ERROR: Weapon ID '${newUnit.weapon}' not found in WEAPON_LIB! ---`);
                newUnit.weapon = { attackRange: 1, name: "Missing Weapon", damage: 1, hitCount: 1 };
            }
        }
        
        tile.units.push(newUnit);
        console.log(`--- 🪖 SYSTEM: Spawned ${template.name} (${owner}) at [${c}, ${r}] ---`);
        
        // 🚨 ITO LANG ANG IDADAGDAG MO: Ibabalik natin yung object!
        return newUnit; 
    } else {
        console.log(`--- 🚧 SYSTEM: Cannot spawn ${template.name}. Tile at [${c}, ${r}] is full! ---`);
        return null;
    }
}