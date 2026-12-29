// =========================================================================
// 🔫 WEAPON LIBRARY (THE "WEAPON FUNCTIONS")
// File: js/weapon.js
// =========================================================================

const WEAPON_LIB = {
    //DATA WEAPONS----------------------------------
    
    '8bit_data_codify': {
        name: '8bit DATA-CODIFY',
        damage: 4,
        hitCount: 6,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit','data' , 'codify', 'direct'],
        
        accuracy: {
            'data': 47, 'virus': 73, 'bug': 57, 'script': 55,
            'firewall': 41, 'daemon': 32, 'cloud': 50
        },
        targetCorp: {}
    },

    '8bit_data_crash': {
        name: '8bit DATA-CRASH',
        damage: 8,
        hitCount: 2,
        attackRange: 3,
        minAttackRange: 2,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 1,        
        aoeShape: 'diamond',
        movePenalty: 0,     
        weaponTag: ['8bit','data' ,'crash', 'range_cannon'],
        moduleInject: 'mod_glitch_speed',
        
        accuracy: {
            'data': 37, 'virus': 63, 'bug': 53, 'script': 44,
            'firewall': 28, 'daemon': 20, 'cloud': 40
        },
        targetCorp: {}
    },

    '16bit_data_crash': {
        name: '8bit DATA-CRASH',
        damage: 8,
        hitCount: 2,
        attackRange: 4,
        minAttackRange: 2,
        maxAmmo: 6,
        currentAmmo: 6,
        aoeRange: 1,        
        aoeShape: 'diamond',
        movePenalty: 0,     
        weaponTag: ['16bit','data' ,'crash', 'range_cannon'],
        moduleInject: 'mod_glitch_speed',
        
        accuracy: {
            'data': 37, 'virus': 64, 'bug': 54, 'script': 42,
            'firewall': 28, 'daemon': 20, 'cloud': 40
        },
        targetCorp: {}
    },
    
    //---------------------------------------------

    //VIRUS WEAPONS--------------------------------

    '8bit_vrs_codify': {
        name: '8bit VRS-CODIFY',
        damage: 3,
        hitCount: 7,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 6,
        currentAmmo: 6,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit', 'virus', 'codify','kinetic', 'light'],
        
        accuracy: {
            'data': 32, 'virus': 47, 'bug': 73, 'script': 58,
            'firewall': 54, 'daemon': 41, 'cloud': 50
        },
        targetCorp: {}
    },

    '8bit_vrs_find': {
        name: '8bit VRS-FIND',
        damage: 10,
        hitCount: 1,
        attackRange: 6,
        minAttackRange: 4,
        maxAmmo: 8,
        currentAmmo: 8,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit', 'virus', 'find', 'kinetic', 'light'],
        
        accuracy: {
            'data': 50, 'virus': 67, 'bug': 93, 'script': 83,
            'firewall': 72, 'daemon': 60, 'cloud': 70
        },
        targetCorp: {}
    },

    //---------------------------------------------

    //SCRIPT WEAPONS--------------------------------

    '8bit_script_codify': {
        name: '8bit S-CODIFY',
        damage: 4,
        hitCount: 6,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit', 'script', 'codify','kinetic', 'light'],
        
        accuracy: {
            'data': 58, 'virus': 40, 'bug': 27, 'script': 47,
            'firewall': 73, 'daemon': 60, 'cloud': 50
        },
        targetCorp: {}
    },

    '8bit_script_crash': {
        name: '8bit S-CRASH',
        damage: 8,
        hitCount: 2,
        attackRange: 4,
        minAttackRange: 2,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 1,        
        aoeShape: 'diamond',
        movePenalty: 0,     
        weaponTag: ['8bit', 'script', 'crash','kinetic', 'light'],
        
        accuracy: {
            'data': 45, 'virus': 27, 'bug': 20, 'script': 37,
            'firewall': 63, 'daemon': 53, 'cloud': 40
        },
        targetCorp: {}
    },

    '8bit_script_split': {
        name: '8bit S-SPLIT',
        damage: 11,
        hitCount: 1,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit', 'script', 'split','kinetic', 'light'],
        
        accuracy: {
            'data': 56, 'virus': 38, 'bug': 25, 'script': 45,
            'firewall': 71, 'daemon': 58, 'cloud': 48
        },
        targetCorp: {}
    },

    //---------------------------------------------

    //BUG WEAPON-----------------------------------

    '8bit_bug_codify': {
        name: '8bit BUG-CODIFY',
        damage: 3,
        hitCount: 8,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['8bit', 'bug', 'codify', 'direct'],
        
        accuracy: {
            'data': 40, 'virus': 30, 'bug': 47, 'script': 73,
            'firewall': 60, 'daemon': 58, 'cloud': 47
        },
        targetCorp: {}
    },

    '16bit_bug_find': {
        name: '16bit BUG-FIND',
        damage: 11,
        hitCount: 1,
        attackRange: 6,
        minAttackRange: 4,
        maxAmmo: 6,
        currentAmmo: 6,
        aoeRange: 0,        // 🚨 BAGO: Ginawang AOE 1
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['16bit', 'bug', 'find', 'sniper', 'long_range'],
        moduleInject: 'mod_glitch_speed', // 🚨 BAGO: I-i-inject nito ang Glitch Speed sa lahat ng tamaan
        
        accuracy: {
            'data': 63, 'virus': 52, 'bug': 67, 'script': 93,
            'firewall': 78, 'daemon': 75, 'cloud': 67
        },
        targetCorp: {}
    },


    //---------------------------------------------

    '8bit_light_mg': {
        name: '8-bit Light MG',
        damage: 3,
        hitCount: 4,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 80, 'virus': 67, 'bug': 90, 'script': 75,
            'firewall': 40, 'daemon': 55, 'cloud': 70
        },
        targetCorp: { 'VIO': 10 }
    },

    '8bit_codify': {
        name: '8-bit CODIFY',
        damage: 2,
        hitCount: 3,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 25, 'virus': 25, 'bug': 30, 'script': 75,
            'firewall': 10, 'daemon': 25, 'cloud': 25
        },
        targetCorp: {}
    },

    '8bit_scriptDot': {
        name: '8-bit SDOT',
        damage: 2,
        hitCount: 6,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 45, 'virus': 40, 'bug': 30, 'script': 15,
            'firewall': 10, 'daemon': 25, 'cloud': 25
        },
        targetCorp: {}
    },

    '8bit_Bug_breath': {
        name: '8-bit BUG BREATH',
        damage: 4,
        hitCount: 2,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 45, 'virus': 15, 'bug': 30, 'script': 55,
            'firewall': 20, 'daemon': 25, 'cloud': 25
        },
        targetCorp: {}
    },

    '8bit_v_code': {
        name: '8-bit V-CODE',
        damage: 3,
        hitCount: 4,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 57, 'virus': 19, 'bug': 35, 'script': 59,
            'firewall': 25, 'daemon': 25, 'cloud': 25
        },
        targetCorp: {}
    },
    
    '8bit_smg': {
        name: '8-bit SMG',
        damage: 2,
        hitCount: 6, // Maraming burst pero mahina
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: 0,
        weaponTag: ['kinetic', 'light', 'rapid'],
        
        accuracy: {
            'data': 80, 'virus': 50, 'bug': 95, 'script': 70,
            'firewall': 20, 'daemon': 40, 'cloud': 60
        },
        targetCorp: { 'GALE': 10 }
    },

    '8bit_code_breaker': {
        name: '8-bit CODE-BR',
        damage: 2,
        hitCount: 6, // Maraming burst pero mahina
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: 0,
        weaponTag: ['kinetic', 'light', 'rapid'],
        
        accuracy: {
            'data': 80, 'virus': 50, 'bug': 95, 'script': 70,
            'firewall': 20, 'daemon': 40, 'cloud': 12
        },
        targetCorp: {}
    },

    '8bit_syntax_pulse': {
        name: '8-bit SYNTAX-P',
        damage: 4,
        hitCount: 4, // Maraming burst pero mahina
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: 0,
        weaponTag: ['kinetic', 'light', 'rapid', 'PLH_nullifier'],

        // 🚨 PAYLOAD SYSTEM
        payloadHit: 'nullifier', 
        payloadHitBonus: { damage: 1 },
        
        accuracy: {
            'data': 80, 'virus': 25, 'bug': 75, 'script': 70,
            'firewall': 65, 'daemon': 40, 'cloud': 12
        },
        targetCorp: {}
    },

    '8bit_virus_cannon': {
        name: '8-bit Virus Cannon',
        damage: 6,
        hitCount: 2,
        attackRange: 3,
        minAttackRange: 2,  // Bawal sa katabi
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 1,        
        aoeShape: 'hex',
        movePenalty: 0,    // Mabigat!
        weaponTag: ['artillery'],
        
        accuracy: {
            'data': 40, 'virus': 45, 'bug': 20, 'script': 45,
            'firewall': 35, 'daemon': 30, 'cloud': 30
        },
        targetCorp: { 'DEEP': 5 }
    },

    '8bit_script_cannon': {
        name: '8-bit Script Cannon',
        damage: 4,
        hitCount: 4,
        attackRange: 2,
        minAttackRange: 1,  // Bawal sa katabi
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,    // Mabigat!
        weaponTag: ['artillery'],
        
        accuracy: {
            'data': 65, 'virus': 65, 'bug': 20, 'script': 45,
            'firewall': 35, 'daemon': 30, 'cloud': 30
        },
        targetCorp: {}
    },

    '16bit_eye_codify': {
        name: '16-bit EYE CODIFY',
        damage: 10,
        hitCount: 2,
        attackRange: 7,
        minAttackRange: 3,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,        
        aoeShape: 'none',
        movePenalty: 0,     
        weaponTag: ['kinetic', 'light'],
        
        accuracy: {
            'data': 65, 'virus': 25, 'bug': 30, 'script': 75,
            'firewall': 10, 'daemon': 25, 'cloud': 25
        },
        targetCorp: {}
    },

    '16bit_syntax_pulse': {
        name: '16-bit SYNTAX-P',
        damage: 3,
        hitCount: 6, // Maraming burst pero mahina
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: 0,
        weaponTag: ['kinetic', 'light', 'rapid'],
        
        accuracy: {
            'data': 80, 'virus': 25, 'bug': 75, 'script': 70,
            'firewall': 65, 'daemon': 40, 'cloud': 12
        },
        targetCorp: {}
    },

    // ---------------------------------------------------------
    // 16-BIT TIER (Standard, Reliable)
    // ---------------------------------------------------------
    '16bit_assault_rifle': {
        name: '16-bit Assault Rifle',
        damage: 4,
        hitCount: 3,
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: 0,
        weaponTag: ['kinetic', 'standard'],
        
        accuracy: {
            'data': 90, 'virus': 75, 'bug': 80, 'script': 85,
            'firewall': 50, 'daemon': 60, 'cloud': 75
        },
        targetCorp: { 'DEEP': 10 }
    },

    '16bit_virus_cannon': {
        name: '16-bit Virus Cannon',
        damage: 12,
        hitCount: 2,
        attackRange: 4,
        minAttackRange: 2,  // Bawal sa katabi
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 1,        
        aoeShape: 'hex',
        movePenalty: -1,    // Mabigat!
        weaponTag: ['corrosive', 'heavy', 'artillery'],
        
        accuracy: {
            'data': 90, 'virus': 40, 'bug': 50, 'script': 85,
            'firewall': 95, 'daemon': 60, 'cloud': 30
        },
        targetCorp: { 'DEEP': 15 }
    },

    // ---------------------------------------------------------
    // 32-BIT TIER (Heavy Assault, Armor Piercing)
    // ---------------------------------------------------------
    '32bit_burst_gun': {
        name: '32-bit Burst Gun',
        damage: 10,
        hitCount: 3, // Total 30 possible damage
        attackRange: 1,
        minAttackRange: 1,
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: -1, // Vehicle/Heavy mount kaya bumabagal
        weaponTag: ['kinetic', 'heavy', 'piercing'],
        
        accuracy: {
            'data': 95, 'virus': 85, 'bug': 90, 'script': 80,
            'firewall': 70, 'daemon': 65, 'cloud': 50
        },
        targetCorp: { 'VIO': 10 }
    },

    // ---------------------------------------------------------
    // 64-BIT TIER (Siege / Destroyer)
    // ---------------------------------------------------------
    '64bit_destroyer': {
        name: '64-bit Destroyer',
        damage: 40,
        hitCount: 1, // Isang putok, burado
        attackRange: 2, // Long Range
        minAttackRange: 2, // Bawal sa malapitan
        maxAmmo: 4,
        currentAmmo: 4,
        aoeRange: 0,
        aoeShape: 'none',
        movePenalty: -1, 
        weaponTag: ['energy', 'siege', 'heavy'],
        
        accuracy: {
            'data': 60, 'virus': 70, 'bug': 50, 'script': 65,
            'firewall': 95, 'daemon': 90, 'cloud': 40
        },
        targetCorp: { 'DEEP': 10 }
    }
};