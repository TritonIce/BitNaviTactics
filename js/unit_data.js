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

// =========================================================================
// 📚 MASTER UNIT DATABASE (unit_data.js)
// Pinagsasama ang lahat ng faction lists sa iisang nested dictionary.
// =========================================================================

// Sinisiguro natin na hindi mag-e-error ang laro kung sakaling may nakalimutang 
// file na i-load sa HTML. Kung wala, gagawin lang niyang blankong object {}.
const UNIT_DB = {
    DATA: typeof DATA_LIB !== 'undefined' ? DATA_LIB : {},
    VIRUS: typeof VIRUS_LIB !== 'undefined' ? VIRUS_LIB : {},
    SCRIPT: typeof SCRIPT_LIB !== 'undefined' ? SCRIPT_LIB : {},
    BUG: typeof BUG_LIB !== 'undefined' ? BUG_LIB : {},
    CLOUD: typeof CLOUD_LIB !== 'undefined' ? CLOUD_LIB : {}
};

console.log("[UNIT_DB] 🗄️ Master Database Assembled! Total Factions Loaded: ", Object.keys(UNIT_DB).length);
console.log(UNIT_DB);

// =========================================================================
// 🎟️ TILE RESERVATION SYSTEM (PHASE 6.6 SYNC)
// =========================================================================

function reserveTileSlot(tile, unit) {
    if (!tile) return;
    if (!tile.reservations) tile.reservations = [];
    
    // I-check kung naka-reserve na siya para hindi dumoble
    if (!tile.reservations.find(r => r.unit === unit)) {
        tile.reservations.push({ unit: unit, size: unit.size });
    }
}

function clearTileReservation(tile, unit) {
    if (!tile || !tile.reservations) return;
    tile.reservations = tile.reservations.filter(r => r.unit !== unit);
}

/**
 * 🧮 SYSTEM CAPACITY CHECKER (Updated: Isasama na ang mga bangkay!)
 */
function getTileOccupancy(tile, ignoreUnits = []) {
    if (!tile) return 0;
    
    let cost = 0;

    // 1. Bilangin ang mga BUHAY na nandiyan na physically (tile.units)
    if (tile.units) {
        tile.units.forEach(u => {
            if (ignoreUnits.includes(u)) return;
            if (u.isDead || u.currentHP <= 0 || u.isCorpse) return;
            cost += SIZE_VAL[u.size] || 1; 
        });
    }

    // 2. 🚨 PHASE 6.6: I-add ang OCCUPANCY ng mga NAKA-RESERVE (Paparating pa lang)
    if (tile.reservations && tile.reservations.length > 0) {
        tile.reservations.forEach(res => {
            // Kung nasa ignore list ang unit (e.g. sarili niya ang ineevaluate), wag ibilang
            if (!ignoreUnits.includes(res.unit)) {
                cost += SIZE_VAL[res.size] || 1;
            }
        });
    }

    // (Patay/Corpses ay hindi na binibilang, pwede na tapakan)
    return cost;
}

function canUnitFitInTile(tile, unitSize) {
    let currentCost = getTileOccupancy(tile);
    let addedCost = SIZE_VAL[unitSize] || 1;
    
    // 🚨 MAX_TILE_SLOTS check, isinasama na ang mga nagpa-reserve
    return (currentCost + addedCost) <= MAX_TILE_SLOTS;
}

/**
 * 🪖 UNIT SPAWNER ENGINE (With Weapon & Faction Injection)
 */
/**
 * 🪖 UNIT SPAWNER ENGINE (With Weapon & Faction Injection)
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

    // =================================================================
    // 🔍 SMART LOOKUP: Hanapin ang unitId sa loob ng nested UNIT_DB
    // =================================================================
    let template = null;
    let foundCategory = null;
    for (const category in UNIT_DB) {
        if (UNIT_DB[category][unitId]) {
            template = UNIT_DB[category][unitId];
            foundCategory = category;
            break; 
        }
    }

    if (!template) {
        console.log(`--- ❌ SYSTEM: Unit ID [${unitId}] not found in any DB Category! ---`);
        return;
    }

    if (canUnitFitInTile(tile, template.size)) {
        let newUnit = JSON.parse(JSON.stringify(template));
        newUnit.owner = owner; 
        
        // =================================================================
        // 🧬 FACTION BOOST INJECTION
        // =================================================================
        if (typeof gameState !== 'undefined' && gameState.playerSetup) {
            let pObj = gameState.playerSetup.find(p => p.id === owner);
            let playerFaction = (pObj && pObj.family) ? pObj.family.id : null;
            
            if (typeof applyFamilyBoosts === 'function' && playerFaction) {
                newUnit = applyFamilyBoosts(newUnit, playerFaction);
                console.log(`[SPAWN] 🧬 Faction Boosts applied to ${newUnit.name} (${playerFaction})`);
            }
        }

        // =================================================================
        // 🚨 WEAPON INJECTION LOGIC
        // =================================================================
        if (typeof newUnit.weapon === 'string') {
            if (typeof WEAPON_LIB !== 'undefined' && WEAPON_LIB[newUnit.weapon]) {
                newUnit.weapon = JSON.parse(JSON.stringify(WEAPON_LIB[newUnit.weapon]));
            } else {
                console.error(`--- ❌ SYSTEM ERROR: Weapon ID '${newUnit.weapon}' not found in WEAPON_LIB! ---`);
                newUnit.weapon = { attackRange: 1, name: "Missing Weapon", damage: 1, hitCount: 1 };
            }
        }
        
        // =================================================================
        // 💽 BUILT-IN MODULE PARSER (Class Stats Injector)
        // PARA SAAN: Binabasa ang mga string ID sa unit.modules (tulad ng 'mod_class_infantry')
        // at kino-convert sa totoong object mula sa MODULE_LIB, sabay apply ng base stats.
        // Tinitiyak nito na hindi sasabog ang currentHP at maxHP sync natin sa loadout.
        // =================================================================
        if (newUnit.modules && newUnit.modules.length > 0) {
            let processedModules = [];
            
            newUnit.modules.forEach(modId => {
                // Kung string (hardcoded sa UNIT_DB), i-parse natin at kunin ang stats
                if (typeof modId === 'string' && typeof MODULE_LIB !== 'undefined' && MODULE_LIB[modId]) {
                    let modData = JSON.parse(JSON.stringify(MODULE_LIB[modId]));
                    processedModules.push(modData);

                    // I-apply ang stats ng class module sa unit
                    if (modData.stats) {
                        for (let statKey in modData.stats) {
                            if (newUnit[statKey] !== undefined) {
                                newUnit[statKey] += modData.stats[statKey];
                                
                                // Auto-sync mechanics para sa mga may limitasyon
                                if (statKey === 'maxHP') newUnit.currentHP += modData.stats[statKey];
                                if (statKey === 'maxBAT') newUnit.currentBAT += modData.stats[statKey];
                                if (statKey === 'movePoints') newUnit.currentMovePoints += modData.stats[statKey];
                            }
                        }
                    }
                } else if (typeof modId === 'object') {
                    // Kung object na siya (galing sa ibang mechanics), retain lang
                    processedModules.push(modId);
                }
            });
            
            // I-override ang old array para object data na ang babasahin ng system sa deployment
            newUnit.modules = processedModules;
        }

        // =================================================================
        // PAG-DEPLOY SA HEX GRID
        // =================================================================
        if (!tile.units) tile.units = [];
        tile.units.push(newUnit);
        console.log(`--- 🪖 SYSTEM: Spawned ${template.name} (${owner}) from [${foundCategory}] at [${c}, ${r}] ---`);
        return newUnit; 
    } else {
        console.log(`--- 🚧 SYSTEM: Cannot spawn ${template.name}. Tile at [${c}, ${r}] is full (Includes Reservations)! ---`);
        return null;
    }
}

// =========================================================================
// 🛠️ TILE OCCUPANCY & BOARDING SYSTEM (PERFECT SYNC WITH PHASE 6.6)
// =========================================================================

function processUnitTileEntry(tile, unit, fallbackTile, newC, newR) {
    let isBoarding = false;

    // 🚨 PHASE 6.6: Nakapasok na siya nang pisikal sa tile, kaya burahin na ang reservation niya dito!
    clearTileReservation(tile, unit);

    // =========================================================
    // 🚨 RULE 1: STRUCTURE / PROGRAM HUB BOARDING
    // =========================================================
    if (tile.structure && tile.structure.owner === unit.owner && tile.structure.isGarrison) {
        if (!tile.structure.container) tile.structure.container = [];
        
        let maxHubSlots = tile.structure.garrisonSlots || 5; 

        if (tile.structure.container.length < maxHubSlots) { 
            tile.structure.container.push(unit);
            isBoarding = true;
            console.log(`[BOARDING] 🏢 ${unit.name} docked inside ${tile.structure.name} (${tile.structure.container.length}/${maxHubSlots})`);
        }
    }

    // =========================================================
    // 🚨 RULE 2: ARK BOARDING (Kung puno na o walang Hub)
    // =========================================================
    if (!isBoarding && tile.units) {
        let friendlyArk = tile.units.find(u => 
            u.owner === unit.owner && 
            u.isArk === true && 
            u.cargoSlot > 0 && 
            u !== unit // Bawal ipasok ang sarili
        );
        
        if (friendlyArk) {
            if (!friendlyArk.cargo) friendlyArk.cargo = [];
            
            if (friendlyArk.cargo.length < friendlyArk.cargoSlot) {
                friendlyArk.cargo.push(unit);
                isBoarding = true;
                console.log(`[BOARDING] 🚢 ${unit.name} loaded into Ark ${friendlyArk.name} (${friendlyArk.cargo.length}/${friendlyArk.cargoSlot})`);
            }
        }
    }

    // =========================================================
    // 🚨 APPLY REST STATE (Bawal na lumabas this turn!)
    // =========================================================
    if (isBoarding) {
        unit.currentMovePoints = 0; 
        unit.currentAP = 0;         
        unit.c = newC; 
        unit.r = newR;
        return true;
    }

    // =========================================================
    // 🚨 RULE 3: KASYA PA BA SA LABAS (HEX) KUNG HINDI NAKASAKAY?
    // =========================================================
    // Tandaan: Ang canUnitFitInTile ay nagbabasa na rin ngayon ng ibang NAKA-RESERVE na units!
    if (typeof canUnitFitInTile === 'function' && canUnitFitInTile(tile, unit.size)) {
        if (!tile.units) tile.units = [];
        tile.units.push(unit);
        unit.c = newC; 
        unit.r = newR;
        return true; 
    } 
    
    // =========================================================
    // 🚨 RULE 4: OVERFLOW! BOUNCE BACK SA PINANGGALINGAN
    // =========================================================
    console.warn(`[OVERFLOW] 🚨 Puno na ang Tile [${newC}, ${newR}] (Hub/Ark + Hex limit reached). Umatras si ${unit.name}!`);
    
    // Ibabalik sa old tile nang hindi binabago ang unit.c at unit.r niya
    if (fallbackTile) {
        if (!fallbackTile.units) fallbackTile.units = [];
        fallbackTile.units.push(unit);
        
        // Kung sakaling umatras siya, baka kailangan ring i-reserve pabalik yung old tile niya (Safety measure)
        reserveTileSlot(fallbackTile, unit);
    }
    return false;
}