// =========================================================================
// 🧮 AI COMBAT POWER EVALUATOR (ai_combat_score.js)
// Ginagamit para sukatin ang lakas ng unit, ng buong stack, at ang Risk.
// =========================================================================

/**
 * 📊 FUNCTION: evaluateUnitPower
 * PARA SAAN: Kinakalkula ang "Combat Score" ng isang unit base sa HP, BAT, at Baril.
 * GUIDE PAANO I-EDIT: Pwede mong taasan ang multiplier ng DMG kung gusto mong 
 * mas matapang ang AI pag may hawak na heavy weapon.
 */
const evaluateUnitPower = (unit) => {
    if (unit.currentHP <= 0) return 0;

    let score = 0;
    
    // 1. Survivability Score (Base sa HP at Battery)
    let hpWeight = (unit.currentHP / unit.maxHP) * 50; 
    let batWeight = (unit.currentBAT / (unit.maxBAT || 1)) * 20;
    
    score += hpWeight + batWeight;

    // 2. Weapon Power Score (Tinitignan ang TAG o actual stats ng naka-connect na baril)
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    
    if (activeWpn) {
        let dps = (activeWpn.damage || 0) * (activeWpn.hitCount || 1);
        let ammoWeight = (activeWpn.currentAmmo > 0) ? 30 : 0; // Walang kwenta baril pag walang bala!
        
        score += dps + ammoWeight;
    }

    return score;
};

/**
 * 🌲 FUNCTION: evaluateCoverAndTerrain
 * PINAG-ISA: Mas efficient na code. Dito kinakalcula ang halaga ng Forest/Mountain.
 */
const evaluateCoverAndTerrain = (tile) => {
    if (!tile) return 0;
    let score = 0;
    if (tile.type.name === 'FOREST') score += 30;
    if (tile.type.name === 'MOUNTAIN' && tile.type.cover > 0) score += 15;
    if (gameState.gameTurn > 5 && tile.type.name === 'FOREST') score += 20; 
    return score;
};

/**
 * 📡 FUNCTION: evaluateJammerTacticalScore
 * PARA SAAN: Tinuturuan ang AI na ilagay ang Jammer kung saan "magulo" o maraming kalaban.
 */
const evaluateJammerTacticalScore = (tile, aiId, jammingRange) => {
    let score = 0;
    // Tignan ang paligid ng tile kung may kalaban
    for (let r = -jammingRange; r <= jammingRange; r++) {
        for (let c = -jammingRange; c <= jammingRange; c++) {
            let tr = tile.r + r;
            let tc = tile.c + c;
            let nTile = mapData[tr]?.[tc];
            
            // Kung may kalaban sa range na ito, bigyan ng score ang tile na ito
            if (nTile && nTile.units && nTile.units.some(u => u.owner !== aiId && u.owner !== 'NEUTRAL')) {
                score += 20; // +20 points per enemy unit in range
            }
        }
    }
    return score;
};

/**
 * 🛡️ FUNCTION: evaluateStackPower
 * PARA SAAN: Pinag-a-add ang lakas ng lahat ng kakampi sa iisang tile.
 */
const evaluateStackPower = (tile, ownerId) => {
    let totalPower = 0;
    if (tile && tile.units) {
        tile.units.forEach(u => {
            if (u.owner === ownerId) {
                totalPower += evaluateUnitPower(u);
            }
        });
    }
    return totalPower;
};

/**
 * ⚠️ FUNCTION: calculateRisk
 * PARA SAAN: Iba-bawas ang power ng kalaban sa power ng AI. 
 * RESULTA: Positive = Kayang bugbugin. Negative = Tagilid ang AI, dapat umatras.
 */
const calculateRisk = (aiUnitOrStack, targetTile, aiId, c, r) => {
    let aiPower = 0;
    
    // Check kung single unit o array
    if (Array.isArray(aiUnitOrStack)) {
        aiUnitOrStack.forEach(u => aiPower += evaluateUnitPower(u));
    } else {
        aiPower = evaluateUnitPower(aiUnitOrStack);
    }

    // 1. Enemy Power (Known units)
    let enemyPower = 0;
    if (targetTile.units && targetTile.units.length > 0) {
        enemyPower = evaluateStackPower(targetTile, targetTile.units[0].owner);
    }

    // 2. Ping Threat (Unknown enemies)
    // Dito papasok ang kaba ng AI!
    let pingThreat = evaluatePingThreat(c, r);
    
    // Total Threat = Known units + Potential ping threat
    let totalEnemyThreat = enemyPower + pingThreat;

    // RISK FORMULA
    let riskScore = aiPower - totalEnemyThreat;
    
    if (pingThreat > 0) {
        console.log(`[RISK RADAR] ⚠️ PING DETECTED! Adding ${pingThreat} to threat level at [${c},${r}].`);
    }
    
    console.log(`[RISK RADAR] AI Power: ${Math.floor(aiPower)} vs Total Threat: ${Math.floor(totalEnemyThreat)} | Risk Result: ${Math.floor(riskScore)}`);
    return riskScore;
};

/**
 * 🧩 FUNCTION: evaluateStackSynergy (Phase 1.8 Support)
 * PARA SAAN: Tinatanong ng AI: "Ano makukuha ko pag sumama ako sa tile na 'to?"
 */
const evaluateStackSynergy = (tile, incomingUnit) => {
    let synergyScore = 0;
    
    if (!tile.units || tile.units.length === 0) return 0;
    if (tile.units.length >= 3) return -999; // Puno na, bawal na pumasok!

    let hasFront = tile.units.some(u => u.unitFunction === 'combat' && u.maxHP > 100);
    let hasSupport = tile.units.some(u => u.unitFunction === 'tool' || u.unitFunction === 'supply');

    // Kung Frontline ang incoming unit, at walang frontline sa tile, malaking bonus!
    if (incomingUnit.unitFunction === 'combat' && incomingUnit.maxHP > 100 && !hasFront) {
        synergyScore += 30;
    }
    
    // Kung Support ang incoming, at may Frontline na sa tile para protektahan siya, bonus!
    if ((incomingUnit.unitFunction === 'tool' || incomingUnit.unitFunction === 'supply') && hasFront) {
        synergyScore += 40;
    }

    // Penalty kung puro same type (hal. 3 Infantry lang na walang support)
    if (incomingUnit.unitFunction === 'combat' && hasFront) {
        synergyScore += 5; // Maliit na bonus na lang kasi redundant
    }

    return synergyScore;
};

/**
 * 🛰️ FUNCTION: evaluatePingThreat
 * PARA SAAN: Binibigyan ng "Threat Score" ang isang tile kung may radar ping.
 * Kung may ping, mag-a-assume tayo na may kalaban (Mid-level threat).
 */
const evaluatePingThreat = (c, r) => {
    if (!gameState.radarPings) return 0;
    
    // Hanapin kung may ping sa tile na ito (gamit yung c at r)
    const isPinged = gameState.radarPings.some(ping => ping.c === c && ping.r === r);
    
    // 40 ang threat score. 
    // Kung mas mataas ang ilalagay mo rito, mas matatakot (o mas magiging agresibo) ang AI.
    return isPinged ? 40 : 0;
};