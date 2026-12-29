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
        
        unitTag: ['tool', 'builder', 'founder'],
        
        // Base Stats (Habang naglalakad siya sa map bago i-connect)
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,
        maxBAT: 20, currentBAT: 20,
        maxAP: 1, currentAP: 1,
        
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

        bitCost: 150,
        turnCost: 2,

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
        
        unitTag: ['tool', 'builder', 'founder'],
        
        maxHP: 25, currentHP: 25,
        movePoints: 4, currentMovePoints: 4,
        maxBAT: 20, currentBAT: 20,
        maxAP: 1, currentAP: 1,
        
        connectSlot: 0,
        weaponConnect: null,
        toolConnect: null,
        
        EVA: 20,
        VisionRange: 4,
        SCN: 1, ScanRange: 4,
        DTC: 1,
        
        coreAbility: null,
        equippedAbility: null,
        
        defaultWeapon: '8bit_light_mg',
        
        structurePayload: ['data_program_hub'],

        bitCost: 150,
        turnCost: 2,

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
    }
};