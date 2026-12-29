// =========================================================================
// 🔫 WEAPON LIBRARY (THE "WEAPON FUNCTIONS")
// File: js/weapon.js
// =========================================================================

const WEAPON_LIB = {
    // ---------------------------------------------------------
    // 8-BIT TIER (Light, Fast, No Penalties)
    // ---------------------------------------------------------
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
        weaponTag: ['kinetic', 'light', 'rapid'],

        // 🚨 PAYLOAD SYSTEM
        payloadHit: 'nullifier', 
        payloadHitBonus: { damage: 1 },
        
        accuracy: {
            'data': 80, 'virus': 25, 'bug': 75, 'script': 70,
            'firewall': 65, 'daemon': 40, 'cloud': 12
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