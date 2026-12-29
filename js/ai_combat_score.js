// =========================================================================
// 🧮 AI COMBAT POWER EVALUATOR (ai_combat_score.js)
// Ginagamit para sukatin ang lakas ng unit, ng buong stack, at ang Risk.
// =========================================================================

// =====================================================
// AI REFERENCE RESOLVER
// (SAVE SAFE HELPERS)
// =====================================================

// =====================================================
// Runtime Unit Cache
// =====================================================

let AI_UNIT_CACHE=null;

function buildUnitCache(aiUnits){

    AI_UNIT_CACHE=new Map();

    if(!Array.isArray(aiUnits))
        return AI_UNIT_CACHE;

    for(const unit of aiUnits){

        if(!unit?.id)
            continue;

        AI_UNIT_CACHE.set(unit.id,unit);

    }

    return AI_UNIT_CACHE;

}

// -----------------------------------------------------
// Find Unit by ID
// -----------------------------------------------------
function getUnitById(unitId,aiUnits){

    if(!unitId)
        return null;

    if(
        !AI_UNIT_CACHE||
        (Array.isArray(aiUnits)&&AI_UNIT_CACHE.size!==aiUnits.length)
    ){
        buildUnitCache(aiUnits);
    }

    const unit=AI_UNIT_CACHE.get(unitId);

    if(
        !unit||
        unit.isDead||
        unit.currentHP<=0
    ){
        return null;
    }

    return unit;

}

// -----------------------------------------------------
// Resolve Anchor
// -----------------------------------------------------
function getAnchor(unit,aiUnits){

    if(!unit?.anchorUnitId)
        return null;

    return getUnitById(

        unit.anchorUnitId,

        aiUnits

    );

}

// -----------------------------------------------------
// Resolve Escort Target
// -----------------------------------------------------
function getEscortTarget(unit,aiUnits){

    if(!unit?.escortTargetId)
        return null;

    return getUnitById(

        unit.escortTargetId,

        aiUnits

    );

}

// -----------------------------------------------------
// Resolve Link Children
// -----------------------------------------------------
function getLinkChildren(unit,aiUnits){

    if(
        !unit||
        !Array.isArray(aiUnits)||
        !unit.linkChildrenIds?.length
    )
        return [];

    const aliveChildren=[];

    unit.linkChildrenIds=
        unit.linkChildrenIds.filter(unitId=>{

            const child=getUnitById(unitId,aiUnits);

            if(!child)
                return false;

            aliveChildren.push(child);

            return true;

        });

    return aliveChildren;

}

// -----------------------------------------------------
// Resolve Root Anchor
// -----------------------------------------------------
function getRootAnchor(unit,aiUnits){

    if(!unit)
        return null;

    let node=unit;
    const visited=new Set();

    while(node?.anchorUnitId&&!visited.has(node.id)){

        visited.add(node.id);

        const parent=getAnchor(node,aiUnits);

        if(!parent||visited.has(parent.id))
            break;

        node=parent;

    }

    return node;

}

// -----------------------------------------------------
// Safe Setter : Anchor
// -----------------------------------------------------
function setAnchor(unit,anchor){

    if(!unit)
        return;

    unit.anchorUnitId=anchor?.id||null;

    if(!anchor)
        return;

    if(!Array.isArray(anchor.linkChildrenIds))
        anchor.linkChildrenIds=[];

    if(!anchor.linkChildrenIds.includes(unit.id))
        anchor.linkChildrenIds.push(unit.id);

}
// -----------------------------------------------------
// Safe Setter : Escort
// -----------------------------------------------------
function setEscortTarget(unit,target){

    unit.escortTargetId=

        target?.id||null;

}

// -----------------------------------------------------
// Clear Anchor
// -----------------------------------------------------
function clearAnchor(unit,aiUnits){

    if(!unit)
        return;

    const parent=getAnchor(unit,aiUnits);

    if(parent?.linkChildrenIds){

        parent.linkChildrenIds=
            parent.linkChildrenIds.filter(

                id=>id!==unit.id

            );

    }

    unit.anchorUnitId=null;

}

// -----------------------------------------------------
// Clear Escort
// -----------------------------------------------------
function clearEscortTarget(unit){

    unit.escortTargetId=null;

}

// =====================================================
// Relationship Helpers
// =====================================================

function hasAnchor(unit){

    return !!unit.anchorUnitId;

}

function hasEscortTarget(unit){

    return !!unit.escortTargetId;

}

function isLinked(unit){

    return hasAnchor(unit)||hasEscortTarget(unit);

}

/**
 * 📊 FUNCTION: evaluateUnitPower
 * PARA SAAN: Kinakalkula ang "Combat Score" ng isang unit base sa HP, BAT, at Baril.
 */
const evaluateUnitPower = (unit) => {
    if (unit.currentHP <= 0) return 0;

    let score = 0;
    
    // 1. Survivability Score (Base sa HP at Battery)
    let hpWeight = (unit.currentHP / unit.maxHP) * 50; 
    let batWeight = (unit.currentBAT / (unit.maxBAT || 1)) * 20;
    
    score += hpWeight + batWeight;

    // 2. Weapon Power Score
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    
    if (activeWpn) {
        let dps = (activeWpn.damage || 0) * (activeWpn.hitCount || 1);
        let ammoWeight = (activeWpn.currentAmmo > 0) ? 30 : 0; 
        
        // 🚨 BAGO: Kung ang baril ay may PayloadHit (PLH_), bigyan ng bonus score
        // dahil alam ng AI na may +1 DMG at special effect ito!
        let tags = activeWpn.weaponTag || [];
        if (tags.some(t => t.startsWith('PLH_'))) {
            dps += 15; // Payload Hit Bonus!
        }

        score += dps + ammoWeight;
    }

    // 🚨 BAGO: Bonus kung Blocker siya (Mataas ang value ng buhay niya)
    if (unit.isBlocker) score += 20;

    return score;
};

/**
 * 🌲 FUNCTION: evaluateCoverAndTerrain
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
 * 🚨 BAGO: Tinuruan ang Jammer na mag-hunt ng mga SCOUT at RECON!
 */
const evaluateJammerTacticalScore = (tile, aiId, jammingRange) => {
    let score = 0;
    for (let r = -jammingRange; r <= jammingRange; r++) {
        for (let c = -jammingRange; c <= jammingRange; c++) {
            let tr = tile.r + r;
            let tc = tile.c + c;
            let nTile = mapData[tr]?.[tc];
            
            if (nTile && nTile.units) {
                nTile.units.forEach(u => {
                    if (u.owner !== aiId && u.owner !== 'NEUTRAL') {
                        let tags = u.unitTag || [];
                        
                        // Kung Scout o Recon ang nasa paligid, super taas ng score! (Pang-bulag)
                        if (tags.includes('scout') || tags.includes('recon')) {
                            score += 80;
                            console.log(`[JAMMER AI] 📡 Target locked on Enemy Scout at [${tc},${tr}]!`);
                        } else {
                            // Kung normal combat unit, +20 lang
                            score += 20; 
                        }
                    }
                });
            }
        }
    }
    return score;
};

/**
 * 🛡️ FUNCTION: evaluateStackPower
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
 * ⚠️ FUNCTION: calculateRisk (WITH PAYLOAD/BLOCKER AWARENESS)
 */
const calculateRisk = (aiUnitOrStack, targetTile, aiId, c, r) => {
    let aiPower = 0;
    let aiHasPLH = false;
    let aiHasBlocker = false;

    let aiArray = Array.isArray(aiUnitOrStack) ? aiUnitOrStack : [aiUnitOrStack];
    
    aiArray.forEach(u => {
        aiPower += evaluateUnitPower(u);
        if (u.isBlocker) aiHasBlocker = true;
        
        let wpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
        if (wpn && wpn.weaponTag && wpn.weaponTag.some(t => t.startsWith('PLH_'))) aiHasPLH = true;
    });

    // =========================================================
    // 🚨 BAGO: FOG OF WAR & RADAR VISION CHECK (ANTI-CHEAT)
    // =========================================================
    let isVisible = false;
    // Check kung currently visible (2) sa mata ng AI faction na ito
    if (gameState.visionMap && gameState.visionMap[aiId] && gameState.visionMap[aiId][r]) {
        isVisible = (gameState.visionMap[aiId][r][c] === 2); 
    }
    
    let hasPing = false;
    // Check kung may radar ping sa tile na ito
    if (gameState.radarPings && gameState.radarPings[aiId]) {
        hasPing = gameState.radarPings[aiId].some(ping => ping.c === c && ping.r === r);
    }

    // 1. Enemy Power Evaluation
    let enemyPower = 0;
    let enemyHasBlocker = false;

    // 🚨 FIX: I-evaluate lang ang kalaban KUNG NAKIKITA o MAY PING!
    // Kung nakatago sa hidden tile / fogs at walang ping, ZERO threat ang tingin ng AI dito.
    if ((isVisible || hasPing) && targetTile.units && targetTile.units.length > 0) {
        // Double check na kalaban nga yung nakita (hindi sariling tropa)
        if (targetTile.units[0].owner !== aiId && targetTile.units[0].owner !== 'NEUTRAL') {
            enemyPower = evaluateStackPower(targetTile, targetTile.units[0].owner);
            enemyHasBlocker = targetTile.units.some(u => u.isBlocker);
        }
    }

    // 🚨 BAGO: TACTICAL AWARENESS LOGIC (Updated)
    // Dagdag kumpyansa lang kapag nakikita nila na walang blocker ang kalaban.
    if (aiHasPLH && !enemyHasBlocker && (isVisible || hasPing)) {
        aiPower += 50; 
        console.log(`[RISK RADAR] 💥 AI detected unshielded enemy! Payload Advantage Active.`);
    }

    // B. Kung may Blocker ang AI at magde-defend
    if (aiHasBlocker) {
        enemyPower *= 0.7; // Babawasan ng 30% ang perceived threat ng kalaban.
    }

    // 2. Ping Threat (Nananatiling valid dahil radar ping ito)
    let pingThreat = evaluatePingThreat(c, r);
    
    // Total Perceived Threat ng AI (Base sa kung ano LANG ang alam niya)
    let totalEnemyThreat = enemyPower + pingThreat;

    // RISK FORMULA
    let riskScore = aiPower - totalEnemyThreat;
    return riskScore;
};

/**
 * 🧩 FUNCTION: evaluateStackSynergy
 */
const evaluateStackSynergy=(tile,incomingUnit,ownerId)=>{

    if(!tile||!incomingUnit) return 0;

    let score=0;

    if(!tile.units||tile.units.length===0)
        return 10;

    if(tile.units.length>=3)
        return -9999;

    const board=AI_BLACKBOARD?.[ownerId];
    const doctrine=board?.profile?.stackDoctrine;

    if(!doctrine)
        return 0;

    const tags=incomingUnit.unitTag||[];

    const slots=[
        doctrine.front||[],
        doctrine.middle||[],
        doctrine.rear||[]
    ];

    const slotIndex=tile.units.length;

    const desired=slots[slotIndex]||[];

    // ==========================================================
    // PERFECT SLOT MATCH
    // ==========================================================

    desired.forEach(tag=>{

        if(tags.includes(tag))
            score+=80;

    });

    // ==========================================================
    // BLOCKER BONUS
    // ==========================================================

    if(doctrine.preferBlocker){

        const hasBlocker=tile.units.some(u=>u.isBlocker);

        if(incomingUnit.isBlocker&&!hasBlocker)
            score+=60;

    }

    // ==========================================================
    // AURA BONUS
    // ==========================================================

    if(doctrine.keepAura){

        if(tags.includes("aura_emitter"))
            score+=40;

        if(tags.includes("emit_detector"))
            score+=30;

    }

    // ==========================================================
    // SUPPORT BONUS
    // ==========================================================

    if(doctrine.keepSupportAlive){

        const hasFront=tile.units.some(u=>u.isBlocker);

        if(hasFront&&(
            tags.includes("support")||
            tags.includes("artillery")||
            tags.includes("sniper")
        )){
            score+=35;
        }

    }

    // ==========================================================
    // DUPLICATE BONUS
    // Pwede ang 3 Sniper kung personality gusto yun.
    // ==========================================================

    const duplicates={};

    tile.units.forEach(u=>{

        (u.unitTag||[]).forEach(tag=>{

            duplicates[tag]=(duplicates[tag]||0)+1;

        });

    });

    tags.forEach(tag=>{

        if(duplicates[tag])
            score+=duplicates[tag]*8;

    });

    return score;

};

/**
 * 🛰️ FUNCTION: evaluatePingThreat
 */
const evaluatePingThreat = (c, r) => {
    if (!gameState.radarPings) return 0;
    const isPinged = gameState.radarPings.some(ping => ping.c === c && ping.r === r);
    return isPinged ? 40 : 0;
};

// ============================================================================
// 🛡️ SMART STACK FORMATION (PROFILE DRIVEN)
// PURPOSE:
// Inaayos ang order ng units sa loob ng stack base sa personality.
// Hindi lang HP ang basehan.
// ============================================================================

const optimizeStackFormation=(tile,ownerId)=>{

    if(!tile||!tile.units||tile.units.length<=1)
        return;

    const board=AI_BLACKBOARD?.[ownerId];
    const doctrine=board?.profile?.stackDoctrine;

    if(!doctrine){
        tile.units.sort((a,b)=>(b.currentHP||0)-(a.currentHP||0));
        return;
    }

    tile.units.sort((a,b)=>{

        const scoreA=getStackPositionScore(a,doctrine);
        const scoreB=getStackPositionScore(b,doctrine);

        return scoreB-scoreA;

    });

};

// ============================================================================
// 🎯 STACK SLOT SCORE
// PURPOSE:
// Binibigyan ng score ang unit para malaman kung dapat
// siyang nasa Front / Middle / Rear.
// ============================================================================

function getStackPositionScore(unit,doctrine){

    let score=0;

    const tags=unit.unitTag||[];

    // =====================================================
    // FRONT
    // =====================================================

    doctrine.front?.forEach(tag=>{

        if(tags.includes(tag))
            score+=300;

    });

    // =====================================================
    // MIDDLE
    // =====================================================

    doctrine.middle?.forEach(tag=>{

        if(tags.includes(tag))
            score+=200;

    });

    // =====================================================
    // REAR
    // =====================================================

    doctrine.rear?.forEach(tag=>{

        if(tags.includes(tag))
            score+=100;

    });

    // =====================================================
    // BLOCKER BONUS
    // =====================================================

    if(unit.isBlocker)
        score+=80;

    // =====================================================
    // HEAVY BONUS
    // =====================================================

    if(tags.includes("heavy"))
        score+=40;

    // =====================================================
    // HP BONUS
    // =====================================================

    score+=(unit.currentHP||0);

    // =====================================================
    // BAT BONUS
    // =====================================================

    score+=((unit.currentBAT||0)/5);

    // =====================================================
    // KEEP SUPPORT SAFE
    // =====================================================

    if(doctrine.keepSupportAlive){

        if(
            tags.includes("support")||
            tags.includes("sniper")||
            tags.includes("artillery")||
            tags.includes("jammer")
        ){
            score-=40;
        }

    }

    return score;

}
