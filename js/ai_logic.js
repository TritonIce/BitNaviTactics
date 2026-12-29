// =========================================================================
// 🧠 AI TACTICAL CORE (ai_logic.js)
// PHASE 1.7: Search & Destroy Protocol (Global Radar + Cover Tactics)
// =========================================================================

// =========================================================================
// 🧠 PRIME COMMANDER PROFILES (Utility AI Biases)
// =========================================================================
const AI_PROFILE_LIB = {
    SWARMER: {
        id: 'SWARMER',
        name: 'Zerg Rush Commander',
        description: 'Mahilig sa murang infantry para i-flood ang mapa.',
        preferredTags: ['infantry', 'light', 'scout', 'warship', 'supply', 'jammer', 'weapon_node'],
        buildBias: { combat: 0.7, weapon: 0.2, tool: 0.1 } // 70% ng time combat unit ang bibilhin
    },
    JUGGERNAUT: {
        id: 'JUGGERNAUT',
        name: 'Heavy Armor General',
        description: 'Bumubuo ng pader. Mahilig sa makukunat at matataas ang HP.',
        preferredTags: ['tank', 'shield', 'heavy', 'defender', 'warship', 'supply', 'jammer', 'weapon_node'],
        buildBias: { combat: 0.5, weapon: 0.4, tool: 0.1 }
    },
    ARTILLERY: {
        id: 'ARTILLERY',
        name: 'Siege Master',
        description: 'Gusto ng malayuang barilan. Puro weapon nodes at snipers.',
        preferredTags: ['sniper', 'artillery', 'cannon', 'warship', 'supply', 'jammer', 'weapon_node'],
        buildBias: { combat: 0.3, weapon: 0.6, tool: 0.1 }
    }
};

// =========================================================================
// 🤖 AI SETTINGS & CONFIGURATION
// Para mabilis i-on/off ang mga modules natin tuwing nagte-test!
// =========================================================================
const AI_CFG = {
    ENABLE_BUILDER_HFSM: true, // 🚨 Naka-OFF muna para hindi higupin ng Program Hub ang mga Nodes!
    ENABLE_AUTO_EQUIP: true     // 🔗 Naka-ON para mapulot ng AI yung mga pre-spawned Weapon Nodes
};

// =========================================================================
// 🔌 PHASE 0.5: AI AUTO-EQUIP SYSTEM (UPGRADED WITH METATAGS)
// Function: Hahanapin ng AI kung compatible ang weapon sa kanyang seekTag.
// =========================================================================
async function executeAIEquip(aiId) {
    console.log(`[AI-EQUIP] 📡 Scanning stacks for ${aiId} to link equipment...`);
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile || !tile.units) continue;

            // I-scan lahat ng units na nasa loob ng iisang tile (Stack)
            for (let i = 0; i < tile.units.length; i++) {
                let unit = tile.units[i];
                
                // 🚨 Check kung Combat Unit ito ng AI at kung may available slot
                if (unit.owner === aiId && unit.unitFunction === 'combat' && unit.connectSlot > 0) {
                    
                    let bestWeaponIndex = -1;
                    let bestScore = -1;

                    // Mag-loop pabalik para i-check ang mga kasama sa stack (naghahanap ng best match)
                    for (let j = tile.units.length - 1; j >= 0; j--) {
                        let subUnit = tile.units[j];
                        
                        // Siguraduhing hindi niya iche-check ang sarili niya
                        if (subUnit !== unit && subUnit.owner === aiId) {
                            
                            // 🔫 WEAPON CONNECTION CHECK
                            if (subUnit.unitFunction === 'weapon' && !unit.weaponConnect) {
                                
                                // 🚨 METATAG SYNERGY CHECK
                                // I-check kung may intersection/match ang seekTag ni Unit at weaponTag ni SubUnit
                                let isMatch = false;
                                if (unit.seekTag && subUnit.weaponTag) {
                                    isMatch = unit.seekTag.some(tag => subUnit.weaponTag.includes(tag));
                                }
                                
                                // Score system: Mas mataas pag match!
                                let matchScore = isMatch ? 100 : 10; // Kung hindi match, pwede pa rin pulutin pero mababa ang priority.

                                if (matchScore > bestScore) {
                                    bestScore = matchScore;
                                    bestWeaponIndex = j;
                                }
                            }
                        }
                    }

                    // 🔗 EXECUTE BEST CONNECTION
                    if (bestWeaponIndex !== -1) {
                        let chosenWeapon = tile.units[bestWeaponIndex];
                        console.log(`   ➔ [AI-EQUIP] 🔗 SYNERGY MATCH! ${unit.name} equipped Weapon: ${chosenWeapon.name} (Score: ${bestScore})`);
                        
                        unit.weaponConnect = JSON.parse(JSON.stringify(chosenWeapon));
                        unit.connectSlot -= 1;
                        tile.units.splice(bestWeaponIndex, 1); 

                        // 🚨 BAGONG ADD-ON: AI SOUND & TIMING PAUSE!
                        try {
                            let aiConnectSfx = new Audio('assets/sound/connect.ogg');
                            aiConnectSfx.volume = 0.8;
                            aiConnectSfx.play();
                        } catch (e) {
                            console.log("[AUDIO ERROR] AI Connect sound:", e);
                        }
                        
                        // Hihinto ang AI ng 0.8 seconds para ma-appreciate ng player na nag-equip siya
                        console.log(`   ➔ ⏱️ [AI-PAUSE] ${unit.name} is finalizing connection...`);
                        await sleep(800); 
                    }
                }
            }
        }
    }
}

// =========================================================================
// 🏥 PHASE 0.8: AI GARRISON DEPLOYMENT
// =========================================================================
async function executeAIGarrison(aiId) {
    console.log(`[AI-GARRISON] 🏥 Scanning Program Hubs for ${aiId}...`);

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (!tile || !tile.structure || tile.structure.owner !== aiId) continue;
            let struct = tile.structure;

            if (struct.isGarrison && struct.container && struct.container.length > 0) {
                
                // =========================================================
                // 🚢 INTERNAL BOARDING PHASE: Pagsakayin ang mga tropa sa loob ng Hub!
                // =========================================================
                let carriersInside = struct.container.filter(u => u.cargoSlot !== undefined);
                
                for (let carrier of carriersInside) {
                    if (!carrier.cargo) carrier.cargo = [];
                    
                    // Maghanap ng mga Infantry/Combat na pwedeng isakay (Pabalik ang loop para safe sa splice)
                    for (let j = struct.container.length - 1; j >= 0; j--) {
                        let passenger = struct.container[j];
                        
                        // Kung hindi siya yung mismong barko at combat unit siya
                        if (passenger !== carrier && passenger.cargoSlot === undefined && passenger.unitFunction === 'combat') {
                             if (carrier.cargo.length < carrier.cargoSlot) {
                                  carrier.cargo.push(passenger); // Pasok sa tiyan ng barko!
                                  struct.container.splice(j, 1); // Tanggalin sa main garrison pool
                                  console.log(`   ➔ [AI-ORG] 📦 Loaded ${passenger.name} into ${carrier.name} internally.`);
                             }
                        }
                    }
                }

                // =========================================================
                // 🚀 DEPLOYMENT PHASE 
                // =========================================================
                for (let i = struct.container.length - 1; i >= 0; i--) {
                    let unit = struct.container[i];

                    let hpPercent = (unit.currentHP / unit.maxHP) * 100;
                    let batPercent = (unit.currentBAT / (unit.maxBAT || 1)) * 100;
                    
                    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
                    let ammoReady = true; 
                    if (activeWpn && activeWpn.maxAmmo) {
                        let ammoPercent = (activeWpn.currentAmmo / activeWpn.maxAmmo) * 100;
                        if (ammoPercent < 100) ammoReady = false; 
                    }

                    // 🚨 CARRIER DEPLOYMENT CHECKER
                    if (unit.cargoSlot !== undefined) {
                        if (!unit.cargo || unit.cargo.length < unit.cargoSlot) {
                            console.log(`   ➔ [AI-HOLD] ⚓ ${unit.name} waiting for full cargo (${unit.cargo?.length || 0}/${unit.cargoSlot}). Hindi pa ide-deploy.`);
                            continue; // I-skip ang pag-deploy! Wait sa next turn.
                        } else {
                            console.log(`   ➔ [AI-READY] 🚀 ${unit.name} is FULL and ready to deploy!`);
                        }
                    }

                    // 🚨 KUNG FULL NA ANG STATS AT CARGO, LALABAS NA!
                    if (hpPercent >= 95 && batPercent >= 95 && ammoReady) {
                        const unitToDeploy = struct.container[i];
                        const deployCoords = getValidAIDeployTile(c, r, unitToDeploy.size || 'S'); 

                        if (deployCoords) {
                            // 1. Tanggalin sa Garrison
                            struct.container.splice(i, 1); 

                            // 2. 🚨 ILAPAG SA BASE TILE MUNA (Para dito mag-start ang drawing ng animation)
                            if (!mapData[r][c].units) mapData[r][c].units = [];
                            mapData[r][c].units.push(unitToDeploy);

                            // 3. I-consume ang resources
                            unitToDeploy.currentBAT -= 1; 
                            if (unitToDeploy.currentBAT < 0) unitToDeploy.currentBAT = 0;
                            // Set to 0 MP kasi deployment move na ito!
                            unitToDeploy.currentMovePoints = 0; 
                            unitToDeploy.isDeployed = true;

                            console.log(`[AI-DEPLOY] 🟢 Animating deployment of ${unitToDeploy.name} to [C:${deployCoords.c}, R:${deployCoords.r}]`);
                            
                            // 🚨 THE ANIMATION TRIGGER (Parang player deploy na siya ngayon!)
                            let path = [{c: c, r: r}, {c: deployCoords.c, r: deployCoords.r}];
                            startUnitAnimation(path, [unitToDeploy], c, r);

                            // 📦 CARGO STRUCTURAL CHECK LOGS
                            if (unitToDeploy.cargoSlot !== undefined) {
                                const cargoCount = unitToDeploy.cargo ? unitToDeploy.cargo.length : 0;
                                console.log(`   ➔ [CARGO-CHECK] 📦 ${unitToDeploy.name} has ${cargoCount}/${unitToDeploy.cargoSlot} units inside.`);
                                if (cargoCount > 0) {
                                    unitToDeploy.cargo.forEach(passenger => console.log(`      ➔ 👤 Passenger: ${passenger.name}`));
                                }
                            }

                            // ⏳ I-pause ang AI Loop habang umaandar ang animation (600ms)
                            await sleep(600); 

                        } else {
                            console.log(`[AI-DEPLOY] 🟡 Walang bakanteng space sa labas ng ${struct.name} para kay ${unitToDeploy.name}.`);
                        }
                    } else {
                        console.log(`   ➔ [AI-REPAIR] 🛠️ ${unit.name} stats low. Nagpapa-heal pa sa loob.`);
                    }
                }
            }
        }
    }
}

// =========================================================================
// 🧮 HELPER: GET BEST UNIT TO BUILD (OVERRIDE BY COMMANDER DIRECTIVE)
// =========================================================================
function getBestUnitToBuild(aiId, bits, profile, armyCount, currentHubs, hasCarrier, hasAssault, focusTag) {
    let validUnits = [];
    // 🚨 FIX: Inalis ang weapon library dahil nasa UNIT_DB na lahat
    let sources = [ {lib: UNIT_DB, type: 'combat'}, {lib: TOOL_LIB, type: 'tool'} ];

    // 1. Kunin lahat ng pasok sa budget
    for(let src of sources) {
        if(typeof src.lib === 'undefined') continue;
        for(let key in src.lib) {
            let u = src.lib[key];
            if((u.bitCost || 150) <= bits) {
                validUnits.push({ id: key, unit: u, source: src.lib });
            }
        }
    }

    if(validUnits.length === 0) return { id: null, source: null };

    // 🚨 STRICT BLOCKER: Kapag hindi inutos na bumili ng builder, BURAHIN lahat ng tools/builders sa options!
    // Ito ang pipigil sa "Virus Core Seeder" bug mo.
    if (focusTag !== 'builder') {
        validUnits = validUnits.filter(item => {
            let tags = item.unit.unitTag || [];
            let isBuilder = tags.includes('can_build') || tags.includes('builder') || item.unit.unitFunction === 'tool';
            return !isBuilder; // Wag isama kung builder siya
        });
    }

    // 2. COMMANDER OVERRIDE (Focus Tag Filtering)
    let focusedUnits = validUnits.filter(item => {
        let tags = item.unit.unitTag || [];
        
        if (focusTag === 'builder') return tags.includes('can_build') || tags.includes('builder');
        if (focusTag === 'scout') return tags.includes('scout') || tags.includes('recon');
        if (focusTag === 'infantry') return tags.includes('infantry');
        if (focusTag === 'tank' || focusTag === 'defender') return tags.includes('tank') || tags.includes('heavy') || tags.includes('defender');
        if (focusTag === 'combat') return item.unit.unitFunction === 'combat' || item.unit.unitFunction === 'weapon';
        
        return false;
    });

    // Fallback kung walang eksaktong match
    if (focusedUnits.length > 0) {
        validUnits = focusedUnits;
    } else {
        console.log(`[AI-PRODUCE] ⚠️ Walang abot-kayang unit para sa focus: ${focusTag}. Fallback sa natitirang valid units.`);
    }

    if(validUnits.length === 0) return { id: null, source: null }; 

    // 3. SCORE BASED ON PERSONALITY (I-sort yung natitira base sa gusto ng General)
    validUnits.forEach(item => {
        item.score = Math.random() * 10; 
        
        // Priority base sa Profile Tags
        if (profile && profile.preferredTags && item.unit.unitTag) {
            item.unit.unitTag.forEach(t => {
                if (profile.preferredTags.includes(t)) item.score += 50;
            });
        }
        
        // Priority sa murang unit para mabilis maka-dami
        item.score -= (item.unit.bitCost || 150) * 0.1;
    });

    // Kunin ang pinakamataas ang score!
    validUnits.sort((a,b) => b.score - a.score);
    return { id: validUnits[0].id, source: validUnits[0].source };
}

// =========================================================================
// 🏭 PHASE 0.9: AI PRODUCTION SYSTEM (Upgraded Prime Commander Logic)
// =========================================================================
async function executeAIProduce(aiId) {
    console.log(`[AI-PRODUCE] 🏭 Scanning Army and Program Hubs for ${aiId}...`);

    // 1. INITIALIZE BANK & ASSIGN PERSONALITY KUNG WALA PA
    if (!gameState.aiBank) gameState.aiBank = {};
    if (!gameState.aiBank[aiId]) {
        // Randomly assign a personality from our CONST library!
        const profileKeys = Object.keys(AI_PROFILE_LIB);
        const randomProfile = profileKeys[Math.floor(Math.random() * profileKeys.length)];
        
        gameState.aiBank[aiId] = { 
            bits: 500,
            profile: AI_PROFILE_LIB[randomProfile],
            currentFocus: 'infantry' // Default start
        }; 
        console.log(`[AI-COMMANDER] 🎖️ ${aiId} is assigned as: ${gameState.aiBank[aiId].profile.name}`);
    }

    let myBits = gameState.aiBank[aiId].bits;
    let myProfile = gameState.aiBank[aiId].profile;

    // 🚨 BAGO: Kukunin na natin kung ano ang utos ng Prime Commander!
    let currentFocus = gameState.aiBank[aiId].currentFocus || 'combat';

    let armyCount = { combat: 0, weapon: 0, tool: 0 };
    let currentHubs = 0; 
    
    // 2. 🖨️ MASS PRODUCTION LOGIC (SMART EVALUATION)
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            if (!tile || !tile.structure || tile.structure.owner !== aiId) continue;
            let struct = tile.structure;

            if (struct.isGarrison) {
                if (!struct.productionQueue) struct.productionQueue = [];

                while (struct.productionQueue.length < 5) {
                    
                    // CLEANUP: Inalis na ang duplicate na declarations dito.
                    let hasPendingCarrier = false;
                    if (struct.container && struct.container.some(u => u.cargoSlot !== undefined)) hasPendingCarrier = true;
                    if (struct.productionQueue.some(job => job.unit.cargoSlot !== undefined)) hasPendingCarrier = true;

                    let hasAssault = false;
                    if (struct.container && struct.container.some(u => u.id === 'ark_mainframe_assault')) hasAssault = true;
                    if (struct.productionQueue && struct.productionQueue.some(job => job.unit.id === 'ark_mainframe_assault')) hasAssault = true;

                    // 🚨 INJECTION: Ipinasa na natin ang "currentFocus" sa getBestUnitToBuild
                    let decision = getBestUnitToBuild(aiId, myBits, myProfile, armyCount, currentHubs, hasPendingCarrier, hasAssault, currentFocus);
                    
                    let chosenUnitId = decision.id;
                    let templateSource = decision.source;

                    if (!templateSource || !templateSource[chosenUnitId]) break;
                    let unitTemplate = templateSource[chosenUnitId];

                    if (myBits >= (unitTemplate.bitCost || 150)) {
                        myBits -= (unitTemplate.bitCost || 150); 
                        armyCount[unitTemplate.unitFunction]++; 
                        
                        let newUnit = JSON.parse(JSON.stringify(unitTemplate));
                        newUnit.owner = aiId;
                        
                        if (typeof newUnit.weapon === 'string') {
                            if (typeof WEAPON_LIB !== 'undefined' && WEAPON_LIB[newUnit.weapon]) {
                                newUnit.weapon = JSON.parse(JSON.stringify(WEAPON_LIB[newUnit.weapon]));
                            } else {
                                newUnit.weapon = { attackRange: 1, name: "Missing Weapon", damage: 5, hitCount: 1 };
                            }
                        }

                        struct.productionQueue.push({
                            unit: newUnit, 
                            turnsLeft: unitTemplate.turnCost || 1
                        });

                        console.log(`   ➔ [AI-PRINT] 🖨️ (Order: ${currentFocus.toUpperCase()} | Bias: ${myProfile.id}) Queued: ${newUnit.name} | Cost: -${unitTemplate.bitCost || 150} BITS`);
                        
                        // 🎵 Pwede kang mag-add ng floating image.png ng gear icon dito tuwing nagpaparami sila
                        try { let prodSfx = new Audio('assets/sound/Blip6.ogg'); prodSfx.volume = 0.5; prodSfx.play(); } catch (e) {}
                        await sleep(300);
                    } else {
                        break; // Wala ng pera!
                    }
                }
            }
        }
    }
    gameState.aiBank[aiId].bits = myBits;
}

// =========================================================================
// 🗺️ STEP 1: INFLUENCE MAP GENERATOR
// =========================================================================
function generateInfluenceMap(aiId) {
    console.log(`[AI MAP] Generating Influence Heat Map para kay ${aiId}...`);

    // Reset natin ang influence sa buong mapa
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            if (mapData[r][c]) {
                mapData[r][c].influence = { danger: 0, supply: 0, safe: 0, objective: 0 };
            }
        }
    }

    // Scan the map para maglagay ng Heat
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            // 🛑 DANGER HEAT (Enemy Units/Structures)
            if (tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId) {
                applyHeat(c, r, 'danger', 20, 2); 
            }
            if (tile.structure && tile.structure.owner !== aiId && tile.structure.owner !== 'NEUTRAL') {
                applyHeat(c, r, 'danger', 15, 2);
            }

            // 🔵 SUPPLY HEAT (Supply Hubs/Structures)
            if (tile.structure && tile.structure.owner === aiId && tile.structure.targetType === 'SUPPLY') {
                applyHeat(c, r, 'supply', 50, 3);
            }

            // 🟢 SAFE HEAT (Friendly Units)
            if (tile.units && tile.units.length > 0 && tile.units[0].owner === aiId) {
                applyHeat(c, r, 'safe', 15, 1);
            }

            // 🟡 OBJECTIVE HEAT (Neutral/Enemy Nodes)
            if (tile.structure && (tile.structure.owner === 'NEUTRAL' || tile.structure.owner !== aiId)) {
                applyHeat(c, r, 'objective', 40, 2);
            }
        }
    }

    // 🚨 DAGDAG: AI PROTECTION PARA SA RALLY POINTS / INVISIBLE NODES
    if (typeof globalSectorNodes !== 'undefined') {
        for (let node of globalSectorNodes) {
            let tile = mapData[node.r]?.[node.c];
            if (tile) {
                tile.influence.objective += 50; // Hatakin sila patungo dito!
                
                // Kapag may AI unit na nagbabantay, lalong magugustuhan nilang mag-stay
                if (tile.units && tile.units.length > 0 && tile.units[0].owner === aiId) {
                    tile.influence.safe += 30;
                }
            }
        }
    }
}

// Helper para kumalat ang Heat (Simple Radius Logic)
function applyHeat(cx, cy, type, amount, radius) {
    for (let r = -radius; r <= radius; r++) {
        for (let c = -radius; c <= radius; c++) {
            let tr = cy + r;
            let tc = cx + c;
            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                let dist = Math.max(Math.abs(c), Math.abs(r)); 
                let finalHeat = amount - (dist * 5); 
                if (finalHeat > 0 && mapData[tr][tc]) {
                    mapData[tr][tc].influence[type] += finalHeat;
                }
            }
        }
    }
}

// =========================================================================
// 🔍 TACTICAL HELPERS & GLOBAL RADAR (UPGRADED PARA SA STRUCTURES)
// =========================================================================

// 🚨 BAGONG HELPER: Find Escort Target sa Mapa
function findFriendlyCarrierGlobal(startC, startR, aiId) {
    let nearestCarrier = null;
    let minDist = 9999;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                let carrier = tile.units.find(u => u.owner === aiId && u.cargoSlot !== undefined);
                if (carrier) {
                    let dist = getDistance(startC, startR, c, r);
                    if (dist < minDist) {
                        minDist = dist;
                        nearestCarrier = { c: c, r: r, target: carrier };
                    }
                }
            }
        }
    }
    return nearestCarrier;
}

// =========================================================================
// 👁️ HELPER: SHARED FACTION VISION CHECKER
// =========================================================================
// FUNCTION: Tinitignan kung ang isang tile ay nakikita ng KAHIT SINONG unit ng faction natin.
function isTileVisibleToFaction(targetC, targetR, aiId) {
    let aiUnits = typeof getAllUnitsByOwner === 'function' ? getAllUnitsByOwner(aiId) : [];
    
    for (let unit of aiUnits) {
        let pos = findUnitPosition(unit);
        if (pos) {
            let vision = unit.VisionRange || 3;
            // Kung pasok sa vision range ng KAHIT ISANG kakampi, visible ito!
            if (getDistance(pos.c, pos.r, targetC, targetR) <= vision) {
                return true; 
            }
        }
    }
    return false; // Wala sa shared vision (Fog of War)
}

function scanForEnemies(cx, cy, range, aiId) {
    let enemies = [];
    
    // Kunin ang stats
    let startTile = mapData[cy]?.[cx];
    let stats = startTile ? getStackStats(startTile.units, aiId, cx, cy) : null;
    let aiMaxVision = stats ? stats.vision : 3;
    let aiMaxScn = stats ? stats.scn : 0;

    for (let r = -aiMaxVision; r <= aiMaxVision; r++) {
        for (let c = -aiMaxVision; c <= aiMaxVision; c++) {
            let tr = cy + r, tc = cx + c;
            let dist = Math.sqrt(c*c + r*r); // Euclidean distance para sa vision
            
            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                let tile = mapData[tr][tc];
                if (!tile || !tile.units || tile.units.length === 0) continue;

                // 🚨 BAGO: "Physical Sight" (VisionRange) > Radar Ping (SCN)
                // Kung nasa loob ng VisionRange, kita mo sila agad kahit jammed ka.
                let isDirectlyVisible = (dist <= aiMaxVision);
                
                // Kung nasa labas ng Vision, Radar Scan na ang gagamitin
                let isRadarDetected = (aiMaxScn >= (tile.units[0].DTC || 1));

                if (isDirectlyVisible || isRadarDetected) {
                    // Check kung may kalaban sa tile na 'to
                    let hasEnemy = tile.units.some(u => u.owner !== aiId && u.owner !== 'NEUTRAL');
                    if (hasEnemy) {
                        enemies.push({ c: tc, r: tr, target: tile });
                    }
                }
            }
        }
    }
    return enemies;
}

// 🚨 BAGONG HELPER: SECTOR NODE FINDER (Para sa Horde Mode Rally Points)
function getNearestSectorNode(startC, startR) {
    if (typeof globalSectorNodes === 'undefined' || globalSectorNodes.length === 0) return null;
    
    let nearest = null;
    let minDist = 9999;
    
    for (let node of globalSectorNodes) {
        let dist = getDistance(startC, startR, node.c, node.r);
        if (dist > 2 && dist < minDist) {
            minDist = dist;
            nearest = node;
        }
    }
    return nearest;
}

function shouldGarrison(unit) {
    let hpLow = unit.currentHP < unit.maxHP;
    let batLow = unit.currentBAT < (unit.maxBAT || 1);
    
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let ammoLow = false;
    
    if (activeWpn && activeWpn.maxAmmo) {
        ammoLow = activeWpn.currentAmmo < activeWpn.maxAmmo;
    }

    return hpLow || batLow || ammoLow;
}

// 🎯 FUNCTION: findNearestEnemyGlobal
// PARA SAAN: Kapag walang malapit, ito ang nagtuturo sa AI kung saan sila magmamartsa (Pathfinding Target).
// GUIDE PAANO I-EDIT: Kapag gusto mong mas maging objective-based ang AI (Focus sa Hub imbes na units), pwede mong unahin i-check ang structure dito.
function findNearestEnemyGlobal(startC, startR, aiId) {
    let nearestEnemy = null;
    let minDist = 9999;
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            // 🚨 Hahanap siya kahit Unit man yan o Structure!
            let hasEnemyUnit = (tile && tile.units && tile.units.length > 0 && tile.units[0].owner !== aiId && tile.units[0].owner !== 'NEUTRAL');
            let hasEnemyStruct = (tile && tile.structure && tile.structure.owner !== aiId && tile.structure.owner !== 'NEUTRAL');

            if (hasEnemyUnit || hasEnemyStruct) {
                let dist = getDistance(startC, startR, c, r);
                if (dist < minDist) {
                    minDist = dist;
                    nearestEnemy = { c: c, r: r };
                }
            }
        }
    }
    return nearestEnemy;
}

// =========================================================================
// 🎯 FUNCTION: getValidAIDeployTile (NA-UPDATE NA ANG CONSTRAINTS)
// =========================================================================
const getValidAIDeployTile = (hubC, hubR, unitSize) => {
    let neighbors = getNeighbors(hubC, hubR);
    
    for (let n of neighbors) {
        let targetTile = mapData[n.r]?.[n.c];
        
        // 🚨 TILE VALIDATION: Bawal sa labas ng mapa, Void, Sea, at Mountain!
        if (targetTile && targetTile.type !== T_TYPE.VOID && targetTile.type !== T_TYPE.SEA && targetTile.type !== T_TYPE.MOUNTAIN) {
            
            let isExactCenter = (n.c === hubC && n.r === hubR);
            let hasStructure = targetTile.structure !== undefined && targetTile.structure !== null;
            
            if (!isExactCenter && !hasStructure) {
                let currentOccupancy = getTileOccupancy ? getTileOccupancy(targetTile) : (targetTile.units ? targetTile.units.length : 0);
                let incomingSize = SIZE_VAL ? (SIZE_VAL[unitSize] || 1) : 1;
                let maxSlots = typeof MAX_TILE_SLOTS !== 'undefined' ? MAX_TILE_SLOTS : 3;

                if ((currentOccupancy + incomingSize) <= maxSlots) {
                    return { c: n.c, r: n.r }; 
                }
            }
        }
    }
    return null; 
};

function findUnitPosition(unitToFind) {
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units && tile.units.includes(unitToFind)) {
                return { c: c, r: r, tile: tile };
            }
        }
    }
    return null;
}

function checkTargetInRange(unit, startC, startR, targetC, targetR) {
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    if (!activeWpn) return false;

    let minRng = activeWpn.minAttackRange || 1;
    let maxRng = activeWpn.attackRange || 1;
    let dist = getDistance(startC, startR, targetC, targetR);
    
    return (dist >= minRng && dist <= maxRng);
}

function performAIMovement(path, units, startC, startR) {
    return new Promise(resolve => {
        startUnitAnimation(path, units, startC, startR);
        let checkInterval = setInterval(() => {
            if (gameState.mode !== 'ANIMATING') {
                clearInterval(checkInterval);
                resolve(); 
            }
        }, 50);
    });
}

// =========================================================================
// 🏃‍♂️ PHASE 1: MANEUVER & STACKING ENGINE (UPDATED WITH KITING & RANGE BUFFER)
// =========================================================================
const getBestMoveTarget = (moveVisited, role, startC, startR, unit, aiId) => {
    let bestTile = { c: startC, r: startR };
    let bestScore = -9999;
    let globalTarget = null;
    
    // Width para sa key calculation (Dapat match sa GRID_CFG.TOTAL_COLS)
    const WIDTH = GRID_CFG.TOTAL_COLS;
    
    if (['ATK', 'RCN', 'AMB', 'LEAD', 'ROAM'].includes(role)) {
        globalTarget = findNearestEnemyGlobal(startC, startR, aiId);
    }

    let enemiesNearby = scanForEnemies(startC, startR, unit.VisionRange || 3, aiId);
    let hasEnemyInSight = enemiesNearby.length > 0;

    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let maxRng = activeWpn ? (activeWpn.attackRange || 1) : 1;
    let minRng = activeWpn ? (activeWpn.minAttackRange || 1) : 1;

    // 🚨 FIX: Gamitin ang Object.entries para ma-iterate ang object
    for (let [key, cost] of Object.entries(moveVisited)) {
        
        // 🚨 FIX: I-convert ang integer key pabalik sa c at r
        let k = Number(key);
        let tr = Math.floor(k / WIDTH);
        let tc = k % WIDTH;

        let tile = mapData[tr][tc];
        if (!tile) continue;

        let score = 0;
        let isFrontline = (tile.influence && tile.influence.safe > 0 && (tile.influence.danger > 0 || tile.influence.objective > 0));
        let coverBonus = (tile.type && tile.type.cover) ? tile.type.cover : 0;

        if (isFrontline) score += 150;

        if (unit.isJammer && unit.jammerStats) {
            score += evaluateJammerTacticalScore({c: tc, r: tr}, aiId, unit.jammerStats.jammingRange);
        }

        if (typeof isUnderJamming === 'function' && isUnderJamming(tc, tr, aiId) && !hasEnemyInSight) {
            score -= 100;
        }

        // =========================================================
        // 🎯 UNIVERSAL KITING LOGIC
        // =========================================================
        if (globalTarget && maxRng > 1 && ['ATK', 'AMB', 'ROAM', 'LEAD'].includes(role)) {
            let distToTarget = getDistance(tc, tr, globalTarget.c, globalTarget.r);
            
            if (distToTarget < minRng) {
                score -= (minRng - distToTarget) * 200; 
            } 
            else if (distToTarget >= minRng && distToTarget <= maxRng) {
                score += 500; 
                score += (distToTarget * 30);
            } 
            else {
                score -= Math.abs(distToTarget - maxRng) * 10;
            }
        }

        // 🚨 ROLE LOGIC (BINALIK ANG CAPTURE AT DEFEND SCORING)
        if (role === 'CAP' && unit.assignedObjective) {
            let obj = unit.assignedObjective;
            let distToRelay = getDistance(tc, tr, obj.c, obj.r);
            if (distToRelay === 0) score += 8000; 
            else score -= (distToRelay * 20); 
            score += coverBonus;
        } 
        else if (role === 'DEF') {
            let safeHaven = findNearestSafeHaven(unit, aiId); 
            if (safeHaven) {
                let dist = getDistance(tc, tr, safeHaven.c, safeHaven.r);
                if (dist === 0) score += 8000; 
                else score -= (dist * 10);
            } else {
                score += (tile.influence.safe * 5); 
                score -= (tile.influence.danger * 10);
            }
        }
        else if (role === 'AMB') {
            // Gustong-gusto niya ang cover (Forest = +20 coverBonus)
            score += (coverBonus * 10); 
            score -= (tile.influence.danger * 2); 
            score += (tile.influence.safe * 2);
            // Tinanggal natin dito yung hardcoded range dahil sinalo na siya sa Universal Kiting sa taas!
        }
        else if (role === 'LEAD') {
            let isIntersection = (tile.influence && tile.influence.safe > 0 && tile.influence.danger > 0);
            if (isIntersection) score += 1000;
            else if (tile.influence && tile.influence.danger > 0) score += 500;
            
            if (unit.assignedObjective) {
                let distToObj = getDistance(tc, tr, unit.assignedObjective.c, unit.assignedObjective.r);
                score += (5000 / (distToObj + 1)); 
            }
            score += coverBonus * 2;
        }
        else if (role === 'RCN') {
            if (unit.tempReconTarget) {
                let distToPing = getDistance(tc, tr, unit.tempReconTarget.c, unit.tempReconTarget.r);
                let idealDistance = (unit.VisionRange || 3) - 1; 
                score += 800 - (Math.abs(distToPing - idealDistance) * 100) + coverBonus;
            } else {
                let isUncharted = (tile.influence.safe === 0 && tile.influence.danger === 0 && tile.influence.supply === 0);
                if (isUncharted) score += 500; 
                else score -= (tile.influence.safe * 5); 
                score += coverBonus * 2;
            }
        }
        else if (role === 'GRD' && unit.assignedObjective) {
            let obj = unit.assignedObjective;
            let distToGuard = Math.max(Math.abs(tc - obj.c), Math.abs(tr - obj.r));
            score += (distToGuard === 0) ? 300 : (distToGuard <= COMMANDER_CFG.GUARD_RADIUS ? 500 : -(distToGuard * 20));
            score += coverBonus * 3;
        } 
        else if (role === 'ATK' || role === 'ROAM' || role === 'LNK') {
            if (role === 'LNK' && unit.tempEscortTarget) {
                let distToAnchor = getDistance(tc, tr, unit.tempEscortTarget.c, unit.tempEscortTarget.r);
                score += (1000 / (distToAnchor + 1)); 
            }
            
            score += (tile.influence.danger || 0) + coverBonus;

            // 🪓 KUNG MELEE UNIT ITO (maxRng === 1), Mag-rush nang diretso sa kalaban!
            if (globalTarget && maxRng === 1) {
                score -= (getDistance(tc, tr, globalTarget.c, globalTarget.r) * 10);
            }
        }

        if (tile.units.length > 0 && tile.units[0].owner === aiId) score += evaluateStackSynergy(tile, unit);
        if (tile.units.length > 0 && tile.units[0].owner !== aiId) continue;

        if (score > bestScore) {
            bestScore = score;
            bestTile = { c: tc, r: tr };
        }
    }
    return bestTile;
};

// 🚨 HELPER: Check kung outnumbered ang unit
function isOutnumbered(tile, aiId) {
    if (!tile.units) return false;
    let allies = tile.units.filter(u => u.owner === aiId).length;
    let enemies = tile.units.filter(u => u.owner !== aiId && u.owner !== 'NEUTRAL').length;
    // Condition: Kung mag-isa lang siya at may kalaban (or more than 1 kalaban)
    return (allies === 1 && enemies > 0); 
}

// 🚨 HELPER: Report mid-turn sa Blackboard
function reportEnemyToBlackboard(aiId, c, r, enemies) {
    let board = window.AI_BLACKBOARD[aiId];
    if (!board) return;

    let alreadyReported = board.enemiesSpotted.some(e => e.c === c && e.r === r);
    if (!alreadyReported) {
        board.enemiesSpotted.push({ c, r, units: enemies });
        console.log(`%c 📻 [RADIO] Unit reported contact at [${c},${r}]! Blackboard updated.`, "color: #00ffff;");
    }
}

// =========================================================================
// 🧭 AI EVALUATE AND MOVE LOGIC (WITH SURVIVAL INSTINCTS)
// =========================================================================
const evaluateAndMove = async (unit, tile, c, r, aiId) => {
    // 🚨 1. INSTINCT & PACK CHECK
    let hpPercent = unit.currentHP / unit.maxHP;
    let batPercent = unit.currentBAT / (unit.maxBAT || 1);
    let activeWpn = unit.weaponConnect ? (unit.weaponConnect.weapon || unit.weaponConnect.weaponPayload) : unit.weapon;
    let outOfAmmo = activeWpn && (activeWpn.currentAmmo || 0) <= 0;
    
    // 🚨 BAGO: HIT AND RUN LOGIC
    let outOfAP = (unit.currentAP <= 0); // Ibig sabihin tapos na siyang umatake!

    // Isinama natin ang outOfAP sa trigger ng retreat
    let needsRetreat = (hpPercent <= 0.35 || batPercent <= 0.1 || outOfAmmo || outOfAP);
    let outnumbered = isOutnumbered(tile, aiId);

    // 🚨 2. MID-TURN BLACKBOARD UPDATE (Report kung may kalaban sa tile)
    let enemiesInTile = tile.units.filter(u => u.owner !== aiId && u.owner !== 'NEUTRAL');
    if (enemiesInTile.length > 0) reportEnemyToBlackboard(aiId, c, r, enemiesInTile);

    // 🚨 3. BUILDER LOGIC (Keep)
    if (unit.structurePayload && unit.currentAP > 0 && !needsRetreat && !outnumbered) {
        let didBuild = await executeBuilderLogic(unit, c, r, aiId);
        if (didBuild) return; 
    }

    if (unit.currentMovePoints <= 0) return; 

    // ROLE ASSIGNMENT
    let chosenRole = unit.forceRole;
    
    if (!chosenRole) {
        if (unit.structurePayload || (unit.toolConnect && unit.toolConnect.structurePayload)) {
            chosenRole = 'BUILD';
        } 
        else if (needsRetreat || outnumbered) {
            chosenRole = 'DEF'; // DEF role means lalayo sa danger at lalapit sa safe zone
            unit.assignedObjective = findNearestSafeHaven(unit, aiId);
            
            // Iba ang log pag Hit and Run vs Instinct
            if (outOfAP) {
                console.log(`%c   ➔ [HIT & RUN] ${unit.name} out of AP, retreating to safe zone!`, "color: #ffaa00;");
            } else {
                console.log(`%c   ➔ [INSTINCT] ${unit.name} retreating! (Stats: ${Math.round(hpPercent*100)}% | Outnumbered: ${outnumbered})`, "color: #ff5555;");
            }
        } 
        else if (unit.assignedObjective) {
            if (unit.assignedObjective.type === 'CAPTURE' && unit.canCapture) chosenRole = 'CAP';
            else if (unit.assignedObjective.type === 'GUARD') chosenRole = 'GRD';
            else chosenRole = 'ATK';
        } 
        else {
            chosenRole = 'ATK';
        }
    }
    
    // PATHFINDING
    let moveData = calculateValidMoveZone(c, r, unit.currentMovePoints, [unit]);
    let bestTarget = getBestMoveTarget(moveData.visited, chosenRole, c, r, unit, aiId);

    console.log(`[AI-MOVE] ${unit.name} (${chosenRole}) moving to [${bestTarget.c},${bestTarget.r}]`);

    if (bestTarget.c !== c || bestTarget.r !== r) {
        let path = reconstructPath(moveData.cameFrom, bestTarget.c, bestTarget.r, c, r);
        if (path.length > 0) await performAIMovement(path, [unit], c, r);
    }

    // POST-MOVE ACTIONS
    let unitPos = findUnitPosition(unit);
    if (unitPos) {
        let currentTile = mapData[unitPos.r][unitPos.c];

        // Capture Relay
        if (unit.canCapture && unit.currentAP > 0 && currentTile.type.name === 'RELAY' && currentTile.owner !== aiId) {
            currentTile.owner = aiId;
            unit.currentAP -= 1;
            unit.assignedObjective = null;
            try { new Audio('assets/sound/install-up.ogg').play(); } catch(e){}
            await sleep(500); 
        }

        // Garrison
        if (currentTile.structure && currentTile.structure.owner === aiId && currentTile.structure.isGarrison) {
            if (shouldGarrison(unit) || needsRetreat) {
                let hub = currentTile.structure;
                if (!hub.container) hub.container = [];
                if (hub.container.length < (hub.garrisonSlots || 5)) {
                    hub.container.push(unit);
                    let idx = currentTile.units.indexOf(unit);
                    if (idx > -1) currentTile.units.splice(idx, 1);
                }
            }
        }

        // 🚨 BAGO: MID-TURN RECON REPORTING (Post-Move)
        if (chosenRole === 'RCN' || (unit.unitTag && unit.unitTag.includes('scout'))) {
            let vision = unit.VisionRange || 3;
            let spotted = scanForEnemies(unitPos.c, unitPos.r, vision, aiId);
            if (spotted.length > 0) {
                spotted.forEach(spot => reportEnemyToBlackboard(aiId, spot.r, spot.c, spot.target.units));
            }
            if (unit.tempReconTarget) {
                if (getDistance(unitPos.c, unitPos.r, unit.tempReconTarget.c, unit.tempReconTarget.r) <= vision) {
                    unit.tempReconTarget = null;
                }
            }
        }
    }

    unit.currentMovePoints = 0; 
};

// =========================================================================
// 🧠 UPDATE 2: MANEUVER BUILDER LOGIC (Ang Fallback ng AI)
// =========================================================================
async function executeBuilderLogic(unit, c, r, aiId) {
    if (!unit.structurePayload) return false;

    // 🚨 HUB CAPACITY CHECKER (Fallback protection)
    let currentHubs = getAIHubCount(aiId);
    let maxHubs = 1; 

    if (currentHubs >= maxHubs) {
        console.log(`[BUILDER] 🛑 AI ${aiId} cannot build. Max Hub limit reached (${maxHubs}/${maxHubs}).`);
        return false; 
    }

    let neighbors = getNeighbors(c, r);
    let bestSite = null;
    let bestScore = -9999;

    for (let n of neighbors) {
        let nTile = mapData[n.r]?.[n.c];
        
        if (nTile && nTile.type !== T_TYPE.VOID && nTile.type !== T_TYPE.SEA && 
            nTile.type !== T_TYPE.MOUNTAIN && nTile.type !== T_TYPE.FOREST && !nTile.structure) {
            
            // 🚨 6-ADJACENT RULE
            let adjNeighbors = getNeighbors(n.c, n.r);
            let hasBadNeighbor = false;
            
            for (let adj of adjNeighbors) {
                let adjTile = mapData[adj.r]?.[adj.c];
                if (adjTile && (adjTile.type === T_TYPE.MOUNTAIN || adjTile.type === T_TYPE.SEA)) {
                    hasBadNeighbor = true;
                    break;
                }
            }
            
            if (hasBadNeighbor) continue;

            // 🚨 TRAFFIC RULE
            let score = -(nTile.traffic || 0);

            if (score > bestScore) {
                bestScore = score;
                bestSite = n;
            }
        }
    }

    if (bestSite) {
        let nTile = mapData[bestSite.r][bestSite.c];
        console.log(`[BUILDER] AI ${aiId} deploying structure at [C:${bestSite.c}, R:${bestSite.r}] (Traffic: ${nTile.traffic || 0})!`);
        
        let structId = unit.structurePayload[0];
        let newStructure = JSON.parse(JSON.stringify(STRUCTURE_LIB[structId]));
        newStructure.owner = aiId;
        nTile.structure = newStructure;
        
        unit.currentAP = 0;
        
        // 🚨 BAGO: I-reset ang slot kung galing sa toolConnect ang ginamit
        if (unit.toolConnect && unit.toolConnect.structurePayload) {
            unit.toolConnect = null;
            if (unit.connectSlot !== undefined) unit.connectSlot += 1; // Ibalik ang slot!
        } else {
            unit.structurePayload = null;
        }
        
        try {
            let aiBuildSfx = new Audio('assets/sound/build.ogg');
            aiBuildSfx.volume = 0.8;
            aiBuildSfx.play();
        } catch (e) {}
        
        console.log(`   ➔ ⏱️ [AI-PAUSE] ${unit.name} is deploying structure. Constructing...`);
        await sleep(1000); 

        return true;
    }
    
    return false;
}

// =========================================================================
// 🏃‍♂️ HIT AND RUN LOGIC (ROTATION HELPER)
// =========================================================================
async function performHitAndRun(unit, startC, startR, aiId) {
    if (unit.currentMovePoints <= 0) return; // Walang move points? Stop.

    console.log(`   ➔ [HIT-AND-RUN] ${unit.name} repositioning...`);

    // Gagamit tayo ng 'ROAM' role para makahanap ng magandang pwesto (cover/retreat)
    let moveData = calculateValidMoveZone(startC, startR, unit.currentMovePoints, [unit]);
    let bestTarget = getBestMoveTarget(moveData.visited, 'ROAM', startC, startR, unit, aiId);

    // Kung may magandang pwesto na iba sa current, gumalaw!
    if (bestTarget.c !== startC || bestTarget.r !== startR) {
        let path = reconstructPath(moveData.cameFrom, bestTarget.c, bestTarget.r, startC, startR);
        if (path.length > 0) {
            await performAIMovement(path, [unit], startC, startR);
            unit.currentMovePoints = 0; // Ubos na move points after hit and run
        }
    }
}

// =========================================================================
// ⚔️ PHASE 2: COORDINATED SQUAD ATTACK (FOCUS FIRE VERSION)
// =========================================================================
async function evaluateAndAttackStack(tile, c, r, aiId) {

    let attackingSquad = tile.units.filter(
        u => u.owner === aiId && u.currentAP > 0
    );

    if (attackingSquad.length === 0) return;

    // =====================================================================
    // 👀 DETERMINE MAX VISION & RADAR PINGS
    // =====================================================================
    let maxVision = 0;
    let maxAttackRange = 0; // Kailangan nating alamin kung may long-range weapon sila

    attackingSquad.forEach(u => {
        let v = u.VisionRange || 3;
        if (v > maxVision) maxVision = v;
        
        let activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
        if (activeWpn && activeWpn.attackRange > maxAttackRange) {
            maxAttackRange = activeWpn.attackRange;
        }
    });

    let enemiesNearby = scanForEnemies(c, r, maxVision, aiId);

    // 🚨 BAGO: BLIND FIRE SA PINGS (SHARED VISION AWARE)
    if (maxAttackRange >= 3 && gameState.radarPings && gameState.radarPings.length > 0) {
        gameState.radarPings.forEach(ping => {
            let distToPing = getDistance(c, r, ping.c, ping.r);
            
            // Kung pasok sa attack range ng artillery/sniper natin
            if (distToPing <= maxAttackRange) {
                
                // 👁️ SHARED VISION CHECK: Kita ba ito ng faction natin?
                let isVisible = isTileVisibleToFaction(ping.c, ping.r, aiId);
                
                if (!isVisible) {
                    // WALA SA VISION = Nasa Fog of War = 100% KALABAN YAN!
                    let targetTile = mapData[ping.r]?.[ping.c];
                    
                    if (targetTile) {
                        enemiesNearby.push({ c: ping.c, r: ping.r, target: targetTile, isPing: true });
                        console.log(`%c 📡 [BLIND FIRE] ${aiId} detected a Hostile PING in Fog of War at [${ping.c},${ping.r}]!`, "color: #ffaa00;");
                    }
                } else {
                    // KUNG VISIBLE: Hindi na ito blind fire. 
                    // Kung kakampi man 'yung ping, safe siya. Kung kalaban, regular attack na ang gagawin niya.
                    // console.log(`[SHARED VISION] PING at [${ping.c},${ping.r}] is already visible. Skipping blind fire.`);
                }
            }
        });
    }

    if (enemiesNearby.length === 0) return;

    // =====================================================================
    // 🎯 TARGET SELECTION (FOCUS FIRE)
    // Pick only ONE target enemy stack
    // =====================================================================
    let bestEnemy = null;
    let bestScore = -999999;

    for (let enemy of enemiesNearby) {

        let targetTile = enemy.target;

        if (!targetTile || !targetTile.units || targetTile.units.length === 0)
            continue;

        let totalHP = 0;

        targetTile.units.forEach(unit => {
            totalHP += (unit.currentHP || 0);
        });

        let unitCount = targetTile.units.length;

        // Lower HP = higher priority
        // Lower unit count = higher priority

        let score = 1000;

        score -= totalHP;
        score -= (unitCount * 50);

        // Bonus kung may wounded unit
        let woundedCount = targetTile.units.filter(
            u => u.currentHP < (u.maxHP * 0.5)
        ).length;

        score += woundedCount * 100;

        if (score > bestScore) {
            bestScore = score;
            bestEnemy = enemy;
        }
    }

    if (!bestEnemy) return;

    let targetC = bestEnemy.c;
    let targetR = bestEnemy.r;
    let targetTile = bestEnemy.target;

    console.log(
        `%c 🎯 [FOCUS FIRE] Selected target [${targetC},${targetR}] Score:${bestScore}`,
        "color:yellow;font-weight:bold;"
    );

    // =====================================================================
    // 📡 FIND ALL NEARBY STACKS THAT CAN JOIN ATTACK
    // =====================================================================
    let attackersByTile = {};

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {

            let checkR = r + dr;
            let checkC = c + dc;

            let t = mapData[checkR]?.[checkC];

            if (!t || !t.units) continue;

            let eligible = t.units.filter(u =>
                u.owner === aiId &&
                u.currentAP > 0 &&
                checkTargetInRange(
                    u,
                    checkC,
                    checkR,
                    targetC,
                    targetR
                )
            );

            if (eligible.length > 0) {
                attackersByTile[`${checkC},${checkR}`] = eligible;
            }
        }
    }

    let attackerKeys = Object.keys(attackersByTile);

    if (attackerKeys.length === 0) return;

    console.log(
        `%c ⚔️ [FOCUS FIRE STRIKE] ${attackerKeys.length} stacks attacking ONE target [${targetC},${targetR}]`,
        "color:#ff0000;font-weight:bold;"
    );

    // =====================================================================
    // 💥 EXECUTE ATTACKS
    // =====================================================================
    for (let key of attackerKeys) {

        // Target already dead?
        if (!targetTile.units || targetTile.units.length === 0) {
            console.log(
                `[FOCUS FIRE] Target destroyed. Remaining attackers standing down.`
            );
            break;
        }

        let [atkC, atkR] = key.split(',').map(Number);

        let squad = attackersByTile[key];

        await executeAttack(
            squad,
            targetTile,
            atkC,
            atkR,
            targetC,
            targetR
        );

        squad.forEach(u => {
            u.currentAP -= 1;
        });

        // =================================================================
        // 🏃 HIT AND RUN
        // =================================================================
        for (let unit of squad) {
            await performHitAndRun(
                unit,
                atkC,
                atkR,
                aiId
            );
        }
    }
}

// =========================================================================
// 🏭 [BAGONG HELPER] AI HUB COUNTER
// =========================================================================
// FUNCTION: Nag-i-scan sa buong mapa para bilangin kung ilang Program Hub (Garrison) meron ang AI.
// GUIDE PAANO I-EDIT: Maganda itong gamitin sa future kung magdadagdag tayo ng Tech Tree limit!
const getAIHubCount = (aiId) => {
    let hubCount = 0;
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.structure && tile.structure.owner === aiId && tile.structure.isGarrison) {
                hubCount++;
            }
        }
    }
    return hubCount;
};

// =========================================================================
// 🧠 UPDATE 1: HFSM BUILDER LOGIC (Ang Priority Expansion ng AI)
// =========================================================================
async function executeBuilderHFSM(aiId) {
    console.log(`[HFSM] 🔍 Scanning Expansion Teams para kay ${aiId}...`);

    // 🚨 1. HUB CAPACITY CHECKER PARA SA AI
    let currentHubs = getAIHubCount(aiId);
    let maxHubs = 1; // Future Tech Limit

    if (currentHubs >= maxHubs) {
        console.log(`[HFSM] 🛑 Cancelled: Na-reach na ng ${aiId} ang Max Hub limit (${currentHubs}/${maxHubs}).`);
        return false; // I-abort agad ang scanning!
    }

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                for (let unit of tile.units) {
                    
                    if (unit.owner === aiId && unit.currentAP > 0 && unit.toolConnect && unit.toolConnect.structurePayload) {
                        let neighbors = getNeighbors(c, r);
                        let bestSite = null;
                        let bestScore = -9999;

                        for (let n of neighbors) {
                            let nTile = mapData[n.r]?.[n.c];
                            
                            if (nTile && nTile.type !== T_TYPE.VOID && nTile.type !== T_TYPE.SEA && 
                                nTile.type !== T_TYPE.MOUNTAIN && nTile.type !== T_TYPE.FOREST && !nTile.structure) {
                                
                                // 🚨 6-ADJACENT RULE
                                let adjNeighbors = getNeighbors(n.c, n.r);
                                let hasBadNeighbor = false;
                                for (let adj of adjNeighbors) {
                                    let adjTile = mapData[adj.r]?.[adj.c];
                                    if (adjTile && (adjTile.type === T_TYPE.MOUNTAIN || adjTile.type === T_TYPE.SEA)) {
                                        hasBadNeighbor = true; break;
                                    }
                                }
                                
                                if (hasBadNeighbor) continue; 
                                
                                // 🚨 TRAFFIC RULE
                                let score = -(nTile.traffic || 0); 
                                if (score > bestScore) {
                                    bestScore = score;
                                    bestSite = n;
                                }
                            }
                        }

                        if (bestSite) {
                            let targetTile = mapData[bestSite.r][bestSite.c];
                            let structId = unit.toolConnect.structurePayload[0];
                            
                            if (typeof STRUCTURE_LIB !== 'undefined' && STRUCTURE_LIB[structId]) {
                                let newStructure = JSON.parse(JSON.stringify(STRUCTURE_LIB[structId]));
                                newStructure.owner = aiId;
                                targetTile.structure = newStructure; 

                                console.log(`   ➔ [HFSM-BUILD] 🏢 SUCCESS! ${newStructure.name} deployed at [C:${bestSite.c}, R:${bestSite.r}]!`);

                                unit.currentAP -= 1;
                                unit.toolConnect = null; 
                                unit.connectSlot += 1; 
                                
                                try {
                                    let hfsmBuildSfx = new Audio('assets/sound/build.ogg');
                                    hfsmBuildSfx.volume = 0.8;
                                    hfsmBuildSfx.play();
                                } catch (e) {}

                                await sleep(1000);
                                return true; 
                            }
                        } else {
                            console.log(`   ➔ [HFSM-WAIT] Walang safe tile na pasok sa conditions. Holding position.`);
                        }
                    }
                }
            }
        }
    }
    return false; 
}

// =========================================================================
// 🧠 AI COMMANDER LOGIC (PHASE 3: RELAY WARFARE & BORDER CONTROL)
// =========================================================================

const COMMANDER_CFG = {
    PRIORITY_NEUTRAL: 100,
    PRIORITY_ENEMY: 150,
    HEAT_CAPTURE_BASE: 100,
    CAPTURE_RADIUS: 3,
    GUARD_RADIUS: 2 // Gaano kalayo ang babantayan ng guard mula sa Relay
};

const scanRelayNodes = (aiId) => {
    let objectives = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            if (tile.type && tile.type.name === 'RELAY') {
                if (tile.owner !== aiId) {
                    // TARGET PARA I-CAPTURE
                    let score = tile.owner === 'NEUTRAL' ? COMMANDER_CFG.PRIORITY_NEUTRAL : COMMANDER_CFG.PRIORITY_ENEMY;
                    objectives.push({ c, r, owner: tile.owner, priority: score, type: 'CAPTURE' });
                } else {
                    // TARGET PARA BANTAYAN (GUARD)
                    objectives.push({ c, r, owner: tile.owner, priority: 200, type: 'GUARD' });
                }
            }
        }
    }
    return objectives.sort((a, b) => b.priority - a.priority);
};

const assignCommanderObjectives = (aiId, aiUnitsArray) => {
    console.log(`[COMMANDER] 📡 ${aiId} is evaluating global objectives (Capture & Defense)...`);
    
    let objectives = scanRelayNodes(aiId);
    let availableUnits = aiUnitsArray.filter(u => !u.assignedObjective);
    
    // Separate Objectives
    let capTargets = objectives.filter(o => o.type === 'CAPTURE');
    let grdTargets = objectives.filter(o => o.type === 'GUARD');

    // 1. 🚩 CAPTURE ASSIGNMENT (Priority 1)
    let capUnits = availableUnits.filter(u => u.canCapture);
    for (let obj of capTargets) {
        if (capUnits.length === 0) break; 
        
        let bestUnitIndex = 0; // Simpleng kunin ang unang available
        let assignedUnit = capUnits[bestUnitIndex];
        
        assignedUnit.assignedObjective = { c: obj.c, r: obj.r, type: 'CAPTURE' };
        console.log(`   ➔ 🎯 Assigned [${assignedUnit.name}] to CAPTURE Relay at [${obj.c}, ${obj.r}]`);
        
        if (typeof applyHeat === 'function') applyHeat(obj.c, obj.r, 'capture', COMMANDER_CFG.HEAT_CAPTURE_BASE, COMMANDER_CFG.CAPTURE_RADIUS);
        
        capUnits.splice(bestUnitIndex, 1);
        availableUnits = availableUnits.filter(u => u !== assignedUnit); // Remove from general pool
    }

    // 2. 🛡️ GUARD ASSIGNMENT (Priority 2)
    // Titingnan kung may Relay tayo, at bibigyan natin ng bodyguard
    for (let obj of grdTargets) {
        // Alamin kung ilang guards na ang naka-assign sa Relay na 'to
        let currentGuards = aiUnitsArray.filter(u => u.assignedObjective && u.assignedObjective.c === obj.c && u.assignedObjective.r === obj.r && u.assignedObjective.type === 'GUARD');
        
        // Max 2 guards per Relay para hindi maubos ang army natin
        let guardsNeeded = 2 - currentGuards.length; 
        
        while (guardsNeeded > 0 && availableUnits.length > 0) {
            // Kunin ang mga combat units na pwedeng mag-guard (mas maganda kung frontline o may baril)
            let guardCandidates = availableUnits.filter(u => u.unitFunction === 'combat' || u.unitFunction === 'weapon');
            if(guardCandidates.length === 0) break;

            let assignedUnit = guardCandidates[0];
            assignedUnit.assignedObjective = { c: obj.c, r: obj.r, type: 'GUARD' };
            console.log(`   ➔ 🛡️ Assigned [${assignedUnit.name}] to GUARD Relay at [${obj.c}, ${obj.r}]`);
            
            availableUnits = availableUnits.filter(u => u !== assignedUnit);
            guardsNeeded--;
        }
    }
};

// =========================================================================
// 📡 COMMANDER HELPER: RECON DISPATCHER
// =========================================================================
function assignReconToPing(aiId) {
    // 🚨 FIX 1: Kukunin na natin ang array ng pings gamit ang aiId dahil Object na ito
    let pings = gameState.radarPings ? gameState.radarPings[aiId] : [];
    
    // I-check kung may laman ang array ng AI na ito
    if (!pings || pings.length === 0) return;

    // 🚨 FIX 2: I-loop ang nakuhang array (pings) imbes na buong object
    for (let ping of pings) {
        let bestRecon = null;
        let bestDist = 9999;

        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            
            // 🚨 SAFETY GUARD: Siguraduhing may laman ang row bago mag-scan ng column
            if (!mapData[r]) continue; 

            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r][c];
                if (!tile?.units) continue;

                for (let unit of tile.units) {
                    if (unit.owner !== aiId) continue;

                    // Hahanap lang tayo ng unit na may tag na 'recon' o 'scout'
                    let tags = unit.unitTag || [];
                    if (tags.includes('recon') || tags.includes('scout')) {
                        
                        // Siguraduhing wala pa siyang ibang mission
                        if (!unit.forceRole && !unit.assignedObjective) {
                            let dist = getDistance(c, r, ping.c, ping.r);

                            if (dist < bestDist) {
                                bestDist = dist;
                                bestRecon = unit;
                            }
                        }
                    }
                }
            }
        }

        if (bestRecon) {
            bestRecon.tempReconTarget = ping;
            bestRecon.forceRole = 'RCN'; // I-lock natin ang role niya
            console.log(`[COMMANDER] 📡 Recon dispatched! ${bestRecon.name} assigned to Ping (${ping.c},${ping.r})`);
        }
    }
}


// =========================================================================
// 🤖 MAIN AI TURN HOOK (TIERED COMBAT + COMMANDER BLACKBOARD)
// =========================================================================
// 🚨 FIX: Nag-accept na tayo ng difficulty param
const executeAITurn = async (aiId, difficulty = 'NORMAL') => {
    
    // 🚨 BAGO: EARLY EXIT - Patayin ang AI kung tao ang naglalaro! (P1, P2)
    if (!aiId.startsWith('AI_')) {
        console.log(`[AI SKIP] Hindi ito AI, kalaban mo 'yan pre! (${aiId})`);
        return;
    }

    console.log(`\n====================================================================`);
    console.log(`🤖 AI SYSTEM BOOT: Processing Turn for [${aiId}] [Skill: ${difficulty}]`);
    console.log(`====================================================================`);

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    let currentTask = 0;

    // 🗃️ STEP 1: BLACKBOARD & COMMANDER INTEL (CRITICAL SEQUENCE)
    if (typeof updateBlackboard === 'function') {
        
        // 🚨 FIX 4: Safety Initializer para sa Blackboard!
        // Kung walang utak pa si AI, gawan natin para walang crash sa 'relaysSpotted'
        window.AI_BLACKBOARD = window.AI_BLACKBOARD || {};
        if (!window.AI_BLACKBOARD[aiId]) {
            window.AI_BLACKBOARD[aiId] = { relaysSpotted: [], enemiesSpotted: [], hubsSpotted: [], knownThreats: [] };
        }
        
        // 1. Refresh Intel (Blackboard)
        updateBlackboard(aiId);
        
        // 2. Logic Decision (Prime Commander -> GOAP)
        let directive = getPrimeDirective(aiId);      
        let plan = generateGOAPPlan(aiId, directive); 
        dispatchTasks(aiId, plan);                    
        
        // 3. PRIMARY MISSION ASSIGNMENT 
        assignTroopsToTickets(aiId);                  
        
        // 4. TACTICAL SUPPORT & SQUAD MAGNET 
        executeAppointDepartment(aiId);               
        
        // 5. LOGISTICS & TECH
        executeProductionFSM(aiId, directive);        
        executeResearchFSM(aiId, directive);          
    }

    // 🗺️ STEP 2: PRE-TURN SETUP & QUEUE SCANNER
    let aiUnitQueue = [];
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                tile.units.forEach(u => {
                    if (u.owner === aiId) {
                        u.restState = false; 
                        aiUnitQueue.push(u); 
                    }
                });
            }
        }
    }
    let totalTasks = 1 + aiUnitQueue.length; 
    
    const bumpProgress = async () => {
        currentTask++;
        gameState.aiProgress = Math.min(100, (currentTask / totalTasks) * 100);
        await sleep(200); 
    };

    console.log(`[AI STATE] 🗺️ Initializing Global Radar & Infrastructure...`);
    generateInfluenceMap(aiId); 
    assignReconToPing(aiId);

    if (AI_CFG.ENABLE_BUILDER_HFSM && typeof executeBuilderHFSM === 'function') {
        let justBuilt = await executeBuilderHFSM(aiId);
        if (justBuilt) generateInfluenceMap(aiId); 
    }

    if (AI_CFG.ENABLE_AUTO_EQUIP) await executeAIEquip(aiId);
    await executeAIGarrison(aiId);
    await executeAIProduce(aiId);
    await bumpProgress(); 

    // =====================================================================
    // ⚔️ TIER 1: INITIAL STRIKES
    // =====================================================================
    console.log(`\n--- ⚔️ TIER 1: INITIAL COORDINATED STRIKES ---`);
    await runCombatPhase(aiId, true); 

    // =====================================================================
    // 🔵 TIER 2: MANEUVER & ROTATION 
    // =====================================================================
    console.log(`\n--- 🔵 TIER 2: TACTICAL MANEUVER & ROTATION ---`);
    for (let unit of aiUnitQueue) {
        let freshPos = findUnitPosition(unit);
        if (freshPos) {
            await evaluateAndMove(unit, freshPos.tile, freshPos.c, freshPos.r, aiId);
            generateInfluenceMap(aiId); 
        }
        await bumpProgress(); 
    }

    // =====================================================================
    // 🚢 TIER 2.5: CARRIER FRONTLINE UNLOAD
    // =====================================================================
    console.log(`\n--- 🚀 TIER 2.5: CARRIER FRONTLINE UNLOAD ---`);
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                let carrier = tile.units.find(u => u && u.owner === aiId && u.cargoSlot !== undefined);
                if (carrier && typeof executeArkUnload === 'function') {
                    await executeArkUnload(carrier, c, r, aiId);
                }
            }
        }
    }

    // =====================================================================
    // 🔴 TIER 3: PURSUIT & SECONDARY STRIKES
    // =====================================================================
    console.log(`\n--- 🔴 TIER 3: PURSUIT & SECONDARY STRIKES ---`);
    await runCombatPhase(aiId, false); 

    // =====================================================================
    // 🏁 END TURN CLEANUP
    // =====================================================================
    gameState.aiProgress = 100; 
    console.log(`\n--- 🤖 AI SYSTEM: ${aiId} has finished all operations. ---`);
    
    if (typeof endCurrentTurn === 'function') {
        setTimeout(() => { endCurrentTurn(); }, 500); 
    }
};

// =========================================================================
// 🧠 HELPER: TIERED COMBAT RUNNER (For Rotation & Hit-and-Run)
// =========================================================================
async function runCombatPhase(aiId, onlyExistingTargets) {
    let activeTiles = [];
    
    // I-scan kung sinong mga units ang may Action Points (AP) pa
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (tile && tile.units && tile.units.some(u => u.owner === aiId && u.currentAP > 0)) {
                activeTiles.push({ tile, c, r });
            }
        }
    }

    // Pag-isipin at pa-atakehin
    for (let stackPos of activeTiles) {
        if (onlyExistingTargets) {
            // Sa Phase 1, titingin lang tayo kung may target NA agad sa paligid.
            // Kung wala, skip muna para makapag-move sila sa Phase 2.
            let enemies = scanForEnemies(stackPos.c, stackPos.r, 5, aiId);
            if (enemies.length === 0) continue;
        }
        await evaluateAndAttackStack(stackPos.tile, stackPos.c, stackPos.r, aiId);
        
        // Mag-pause ng konti para hindi mag-overlap ang animations
        const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        await sleep(200); 
    }
}


// =========================================================================
// 🛠️ PHASE 2 PREP: BUILDER & ARRANGE HELPERS (DO NOT DELETE - STANDBY)
// =========================================================================
/*
const evaluateStackForBuild = (aiUnitsArray, targetTile, c, r) => { 
    let score = 0, builderIndex = -1;
    for (let i = 0; i < aiUnitsArray.length; i++) {
        let u = aiUnitsArray[i];
        if (u.toolConnect && (u.toolConnect.name.includes("seeder") || u.toolConnect.type === "BUILDER")) {
            if (targetTile && targetTile.type.name !== 'VOID' && !targetTile.structure) {
                score += 100; builderIndex = i; break;
            }
        }
    }
    return { score, builderIndex, c, r }; 
};

const evaluateAttackAdvantage = (aiUnitsArray, targetTile) => {
    let score = 0, bestUnitIndex = 0;
    if (!targetTile.units || targetTile.units.length === 0) return { score: 0, bestUnitIndex: 0 };
    let playerFrontUnit = targetTile.units[0];
    let playerWeapon = playerFrontUnit.weaponConnect ? playerFrontUnit.weaponConnect.name : playerFrontUnit.weapon;
    for (let i = 0; i < aiUnitsArray.length; i++) {
        let u = aiUnitsArray[i];
        let aiWeapon = u.weaponConnect ? u.weaponConnect.name : u.weapon;
        if (checkWeaponAdvantage(aiWeapon, playerWeapon)) {
            score += 50; bestUnitIndex = i; break;
        }
    }
    return { score, bestUnitIndex };
};
*/

