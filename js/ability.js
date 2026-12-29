// =========================================================================
// ⚡ ABILITY LIBRARY (PROGRAM PROTOCOLS)
// File: js/ability.js
// =========================================================================

const ABILITY_LIB = {
    'test_ability': {
        id: "test_ability",
        name: "Version Up",
        abilityType: "update",
        description: "+2 HitCount sa active weapon.",
        spd: 50,
        batCost: 5,
        target: "self",
        effect: {
            hitCount: 2
        }
    },
    'firewall_protocol': {
        id: "firewall_protocol",
        name: "Firewall Install",
        abilityType: "install",
        description: "+15 EVA para umiwas sa atake.",
        spd: 80, // Mas mabilis to mag-activate kesa sa Version Up
        batCost: 8,
        target: "self",
        effect: {
            eva: 15
        }
    }
};