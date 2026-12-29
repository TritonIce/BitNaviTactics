// =========================================================================
// 🏢 STRUCTURE LIBRARY (PROGRAM HUBS / BASES)
// File: js/structure.js
// =========================================================================

// =========================================================================
// 🏗️ HELPER: TERRITORIAL HUB CHECKER (7-HEX RULE)
// PARA SAAN: Pinipigilan ang pag-spam ng Program Hub sa iisang area.
// =========================================================================
function isSafeDistanceFromHubs(targetC, targetR) {
    // I-scan ang buong mapa kung may nakatayo nang Program Hub (isGarrison)
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            
            // Hanapin ang kahit anong structure na Garrison (Hub)
          if (tile && tile.structure && tile.structure.isGarrison) {
                let dist = getDistance(targetC, targetR, c, r);
                
                // Kapag may nakitang Hub na pasok sa 7 hexes, bawal mag-build!
                if (dist < 7) {
                    return false; 
                }
            }
        }
    }
    return true; // Safe! Walang umabot sa 7-hex radius.
}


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

    'script_program_hub': {
        name: 'Script Program Hub',
        targetType: 'script',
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
    },

    'bug_program_hub': {
        name: 'Bug Program Hub',
        targetType: 'bug',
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
        
        structureTag: ['capital', 'program_hub', 'bug']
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
        dataIncome: 5,      // Ready for future Tech Points
        coverBonus: 5,     // 10% Evasion cover bonus
        isCapturable: true,
        typeRef: 'RELAY',    // Pang-link sa T_TYPE natin
        modules: []
    }
    // Future nodes:
    // TECH_SHRINE: { id: 'TECH_SHRINE', bitIncome: 0, dataIncome: 25, isCapturable: true }
};