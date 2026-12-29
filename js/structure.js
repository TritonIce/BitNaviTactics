// =========================================================================
// 🏢 STRUCTURE LIBRARY (PROGRAM HUBS / BASES)
// File: js/structure.js
// =========================================================================

const STRUCTURE_LIB = {
    'virus_program_hub': {
        name: 'Virus Program Hub',
        targetType: 'virus',
        sx: 0, sy: 2, // 🚨 SPRITE COORD (Structure)

        maxHP: 100, currentHP: 100,
        maxFortification: 50, currentFortification: 50,
        
        EVA: 0,
        effectRange: 0,
        effectCause: null,
        
        isDamage: false,
        damage: 0,
        debuff: null,
        
        isGarrison: true,
        garrisonSlots: 5,
        currentGarrison: [],
        
        canRepair: true,
        canSupply: true,

        bitIncome: 200,
        dataIncome: 5,
        
        structureTag: ['capital', 'program_hub', 'virus']
    },

    'data_program_hub': {
        name: 'Data Program Hub',
        targetType: 'data',
        sx: 0, sy: 2, // 🚨 SPRITE COORD (Structure)

        maxHP: 100, currentHP: 100,
        maxFortification: 50, currentFortification: 50,
        
        EVA: 0,
        effectRange: 0,
        effectCause: null,
        
        isDamage: false,
        damage: 0,
        debuff: null,
        
        isGarrison: true,
        garrisonSlots: 5,
        currentGarrison: [],
        
        canRepair: true,
        canSupply: true,

        bitIncome: 200,
        dataIncome: 5,
        
        structureTag: ['capital', 'program_hub', 'data']
    },

    'firewall_program_hub': {
        name: 'Firewall Program Hub',
        targetType: 'firewall',
        sx: 0, sy: 2, // 🚨 SPRITE COORD (Structure)

        maxHP: 100, currentHP: 100,
        maxFortification: 50, currentFortification: 50,
        
        EVA: 0,
        effectRange: 0,
        effectCause: null,
        
        isDamage: false,
        damage: 0,
        debuff: null,
        
        isGarrison: true,
        garrisonSlots: 5,
        currentGarrison: [],
        
        canRepair: true,
        canSupply: true,

        bitIncome: 200,
        dataIncome: 5,
        
        structureTag: ['capital', 'program_hub', 'firewall']
    }
};



// =========================================================================
// 🌐 MAP NODE LIBRARY (Mga capturable resource tiles tulad sa Endless Legend)
// =========================================================================
const NODE_LIB = {
    RELAY: {
        id: 'RELAY',
        name: 'DATA RELAY',
        bitIncome: 50,      // 💰 +50 BITS per turn kapag na-capture
        dataIncome: 0,      // Ready for future Tech Points
        coverBonus: 10,     // 10% Evasion cover bonus
        isCapturable: true,
        typeRef: 'RELAY'    // Pang-link sa T_TYPE natin
    }
    // Future nodes:
    // TECH_SHRINE: { id: 'TECH_SHRINE', bitIncome: 0, dataIncome: 25, isCapturable: true }
};