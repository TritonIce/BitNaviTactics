// =========================================================================
// 🧬 TECHNOLOGY TREE & UPGRADES LIBRARY
// File: js/tech.js
// =========================================================================

// =========================================================================
// 🧬 TECHNOLOGY TREE & UPGRADES LIBRARY
// =========================================================================
const TECH_LIB = {
    // 🟢 UNIVERSAL TECHS (Lahat ng Faction pwedeng mag-research)
    'patch_v1': {
        id: 'patch_v1',
        name: 'Basic Patch v1.0',
        desc: 'Universal update. Nagbibigay ng +5 Max HP sa lahat ng Infantry units.',
        factions: ['ALL'], 
        reqTech: [],       
        costData: 5, costTurn: 1, sx: 1, sy: 2,
        techTag: ['HP_UP', 'UNIT_INF'], // 🚨 AI TAGGING: Madaling hanapin ng Juggernaut!
        modifiers: [ { targetRules: { unitTag: ['infantry'] }, stat: 'maxHP', value: 2 } ]
    },

    'tech_server_market': {
        id: 'tech_server_market',
        name: 'Cloud Server',
        desc: 'Universal update. Nagbibigay ng +5 Max HP sa lahat ng Infantry units.',
        factions: ['ALL'], 
        reqTech: [],       
        costData: 5, costTurn: 1, sx: 1, sy: 2,
        techTag: ['SERVER_MARKET'], // 🚨 AI TAGGING: Madaling hanapin ng Juggernaut!
        modifiers: []
    },

    // 🔵 DATA FAMILY TECHS

    'data_alpha_v1': {
        id: 'data_alpha_v1',
        name: 'Data Alpha Patch',
        desc: 'Adds Boost Cache Alpha module, granting +2 EVA to all infantry and scout units.',
        factions: ['data'], 
        reqTech: [],
        costData: 25, costTurn: 2, sx: 1, sy: 0,
        techTag: ['EVA_UP', 'INFANTRY_BOOST_EVA', 'SCOUT_BOOST_EVA'], 
        excludes: ['data_beta_v1'],
        grantModules: [
            { 
                targetRules: { unitTag: ['scout'] }, 
                moduleId: 'mod_boost_cache_alpha' 
            },
            { 
                targetRules: { unitTag: ['infantry'] }, 
                moduleId: 'mod_boost_cache_alpha' 
            },
        ],
        // 🧠 AI HINTS: Ginagamit para malaman ng AI na pampataas ng survivability ito.
        // Mababa ang base value pero tataas kung tagged as LOW_EVA_ARMY ang FSM state.
        aiHints: {
            category: 'STAT',
            affects: [
                {
                    target: ['infantry', 'scout'],
                    stat: 'EVA',
                    amount: 2
                }
            ],
            value: 45, 
            useWhen: [
                'LOW_EVA_ARMY',
                'DEFENSIVE'
            ]
        }
    },

    'data_alpha_v2': {
        id: 'data_alpha_v2',
        name: 'Data Alpha Patch v2',
        desc: 'Adds Boost Byts Alpha module, granting +2 maxHP to all infantry and scout units.',
        factions: ['data'], 
        reqTech: ['data_alpha_v1'],
        costData: 35, costTurn: 3, sx: 1, sy: 0,
        techTag: ['HP_UP', 'INFANTRY_BOOST_HP', 'SCOUT_BOOST_HP'], 
        excludes: [],
        grantModules: [
            { 
                targetRules: { unitTag: ['scout'] }, 
                moduleId: 'mod_boost_byts_alpha' 
            },
            { 
                targetRules: { unitTag: ['infantry'] }, 
                moduleId: 'mod_boost_byts_alpha' 
            },
        ],
        // 🧠 AI HINTS: Idinagdag para mas ma-prioritize ng AI kapag ubos na ang HP ng frontline 
        // at kailangan nila ng raw survivability sa pakikipagpalitan ng putok.
        aiHints: {
            category: 'STAT',
            affects: [
                {
                    target: ['infantry', 'scout'],
                    stat: 'HP',
                    amount: 2
                }
            ],
            value: 55, 
            useWhen: [
                'LOW_HP_ARMY',
                'SUSTAIN'
            ]
        }
    },

    'data_beta_v1': {
        id: 'data_beta_v1',
        name: 'Data Beta Patch v1',
        desc: 'Adds Boost Upload Beta module, granting +1 movePoints to all infantry units.',
        factions: ['data'], 
        reqTech: [],
        costData: 45, costTurn: 4, sx: 1, sy: 0,
        techTag: ['MOVE_UP', 'INFANTRY_BOOST_MOVE'], 
        excludes: ['data_alpha_v1'],
        grantModules: [
            { 
                targetRules: { unitTag: ['infantry'] }, 
                moduleId: 'mod_boost_upload_beta' 
            },
        ],
        // 🧠 AI HINTS: Mataas ang value dahil ang movement point (MP) sa hex grid ay crucial.
        // Hahanapin ito ng AI kapag kailangan nila ng map control o gusto nilang mapabilis ang extraction/looting.
        aiHints: {
            category: 'STAT',
            affects: [
                {
                    target: ['infantry'],
                    stat: 'movePoints',
                    amount: 1
                }
            ],
            value: 85, 
            useWhen: [
                'LOW_MP_ARMY',
                'EXPANDING',
                'TACTICAL_ADVANTAGE'
            ]
        }
    },

    'data_beta_v2': {
        id: 'data_beta_v2',
        name: 'Data Beta Patch v2',
        desc: 'Adds Boost Cache Beta module, granting +3 EVA to all infantry units.',
        factions: ['data'], 
        reqTech: ['data_beta_v1'],
        costData: 35, costTurn: 3, sx: 1, sy: 0,
        techTag: ['EVA_UP', 'INFANTRY_BOOST_EVA'], 
        excludes: [],
        grantModules: [
            { 
                targetRules: { unitTag: ['infantry'] }, 
                moduleId: 'mod_boost_cache_beta' 
            },
        ],
        // 🧠 AI HINTS: Pang-suporta sa survival ng mga fast-moving infantry na na-unlock sa beta_v1.
        aiHints: {
            category: 'STAT',
            affects: [
                {
                    target: ['infantry'],
                    stat: 'EVA',
                    amount: 3
                }
            ],
            value: 50,
            useWhen: [
                'LOW_EVA_ARMY',
                'DEFENSIVE'
            ]
        }
    },

    'data_v1': {
        id: 'data_v1',
        name: 'Data Architecture I',
        desc: 'Ina-unlock ang Tier 1 Data units. Nagbibigay +1 Move Point sa mga Scout.',
        factions: ['data'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 1, sy: 0,
        techTag: ['UNLOCK_TIER_1'], // 🚨 Target ito ng Swarmer!
        modifiers: [],
        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Infantry Gre_Architypes',
                        unitTags:['infantry', 'GRE_Architype']
                    },
                    {
                        role:'Line Artillery',
                        unitTags:['artillery', 'line']
                    },
                    {
                        role:'Jammer',
                        unitTags:['jammer']
                    }
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },
    'data_v2': {
        id: 'data_v2',
        name: 'Data Architecture II',
        desc: 'Advanced database access. Requires Data Arch I. (+10 BAT sa lahat ng Combat units)',
        factions: ['data'],
        reqTech: ['data_v1'], 
        costData: 5, costTurn: 1, sx: 2, sy: 0,
        techTag: ['UNLOCK_TIER_2'],
        modifiers: [],
        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Assault Ark',
                        unitTags:['warship', 'carrier', 'heavy_armor', 'ark']
                    },
                    {
                        role:'Supply Ark',
                        unitTags:['supply', 'heavy_armor', 'transport', 'ark']
                    },
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },

    // END DATA TECH

    // 🔴 VIRUS FAMILY TECHS
    'virus_v1': {
        id: 'virus_v1',
        name: 'Malware Spreader I',
        desc: 'Ina-unlock ang Tier 1 Virus units. +10 Evasion sa lahat ng VIO Corp units.',
        factions: ['virus'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 0, sy: 1,
        techTag: ['UNLOCK_TIER_1'], 
        modifiers: [],
        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Infantry',
                        unitTags:['infantry']
                    },
                    {
                        role:'Sniper',
                        unitTags:['sniper']
                    },
                    {
                        role:'Shield',
                        unitTags:['shield']
                    },
                    {
                        role:'Jammer',
                        unitTags:['jammer']
                    }
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },

    // 🔴 VIRUS FAMILY TECHS
    'virus_v2': {
        id: 'virus_v2',
        name: 'Malware Spreader II',
        desc: 'Ina-unlock ang Tier 2 Virus units.',
        factions: ['virus'], 
        reqTech: ['virus_v1'],
        costData: 5, costTurn: 1, sx: 1, sy: 1,
        techTag: ['UNIT_VIRUS', 'TECH_UNLOCK'], 
        modifiers: [],
        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Supply Ark',
                        unitTags:['ark', 'supply', 'transport']
                    },
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },

    //script

    'script_v1':{
        id:'script_v1',
        name:'Script Tier I',
        desc:'Unlocks first Script combat package.',
        factions:['script'],
        reqTech:[],
        costData:5,
        costTurn:1,
        sx:1,
        sy:2,

        techTag:[
            'UNLOCK_TIER_1',
            'TECH_UNLOCK'
        ],

        modifiers:[],

        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Line Artillery',
                        unitTags:['artillery','line']
                    },
                    {
                        role:'Shield Emitter',
                        unitTags:['shield','aura_emitter','line']
                    }
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },

    'script_stats_1': {
        id: 'script_stats_1',
        name: 'Script ver.1',
        desc: '+10 HP all infantry unit type',
        factions: ['script'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 1, sy: 2,
        techTag: ['HP_UP'], 
        modifiers: [{ targetRules: { unitTag: ['infantry'] }, stat: 'maxHP', value: 2 }],
        aiHints:{
            category:'STAT',

            affects:[
                {
                    target:['infantry'],
                    stat:'HP',
                    amount:2
                }
            ],

            value:35,

            useWhen:[
                'LOW_HP_ARMY',
                'DEFENSIVE'
            ]
        }
    },

    'script_link_1': {
        id: 'script_link_1',
        name: 'Script Link ver.1',
        desc: 'Nag-i-install ng Overclocked Actuators (+1 MP, +3 EVA) sa lahat ng infantry.',
        factions: ['script'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 1, sy: 2,
        techTag: ['MODULE_UPGRADE'], 
        
        // Lumang way (Raw stats):
        modifiers: [], 
        
        // 🚨 BAGONG WAY (Mag-a-attach ng Module):
        grantModules: [
            { 
                targetRules: { unitTag: ['shield'] }, // Sino ang bibigyan?
                moduleId: 'mod_script_link_lv1'                // Anong module ang ibibigay?
            },
            { 
                targetRules: { unitTag: ['infantry'] }, // Sino ang bibigyan?
                moduleId: 'mod_plug_link'                // Anong module ang ibibigay?
            },
        ]
    },

    'tech_relay_extender': {
        id: 'tech_relay_extender',
        name: 'Relay Signal Extender',
        desc: 'Kinakabitan ang lahat ng captured Relay Nodes ng Extend Link module para ipasa ang aura ng Script Link.',
        factions: ['script'], 
        reqTech: ['script_link_1'], // Kailangan muna nila yung script link
        costData: 10, costTurn: 1, sx: 1, sy: 2,
        techTag: ['MODULE_UPGRADE'], 
        
        grantModules: [
            { 
                // Sino ang bibigyan? (Lahat ng may typeRef na RELAY)
                targetRules: { typeRef: 'RELAY' }, 
                moduleId: 'mod_extend_link'
            }
        ],
        aiHints:{
            category:'INFRA',

            affects:[
                'RELAY'
            ],

            enables:[
                'AURA_CHAIN',
                'LONG_RANGE_SUPPORT'
            ],

            value:90,

            empireBonus:[
                'RELAY_NETWORK'
            ]
        }
    },

    'script_stats_2': {
        id: 'script_stats_2',
        name: 'Script ver.2',
        desc: 'Nag-i-install ng Overclocked Actuators (+1 MP, +3 EVA) sa lahat ng infantry.',
        factions: ['script'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 1, sy: 2,
        techTag: ['MODULE_UPGRADE'], 
        
        // Lumang way (Raw stats):
        modifiers: [], 
        
        // 🚨 BAGONG WAY (Mag-a-attach ng Module):
        grantModules: [
            { 
                targetRules: { unitTag: ['infantry'] }, // Sino ang bibigyan?
                moduleId: 'mod_long_leg'                // Anong module ang ibibigay?
            }
        ]
    },

    //BUG

    'bug_v1': {
        id: 'bug_v1',
        name: 'Beetle Snipe',
        desc: 'Ina-unlock ang Tier 1 Bug units.',
        factions: ['bug'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 1, sy: 0,
        techTag: ['UNLOCK_TIER_1'], // 🚨 Target ito ng Swarmer!
        modifiers: [],
        aiHints:{
            category:'UNLOCK',
            value:120,
            unlocks:{
                units:[
                    {
                        role:'Sniper',
                        unitTags:['sniper']
                    },
                ]
            },

            priority:{
                EARLY:100,
                MID:30,
                LATE:5
            }
        }
    },

    // =====================================================================
    // 🏗️ INFRASTRUCTURE & EMPIRE TECHS
    // =====================================================================
    'infra_v0': {
        id: 'infra_v0',
        name: 'Base Architecture',
        desc: 'Foundation protocol para sa mas malaking empire.',
        factions: ['ALL'], 
        reqTech: [],
        costData: 5, costTurn: 1, sx: 0, sy: 0, // I-adjust mo na lang sx/sy base sa sprite mo
        techTag: ['UNLOCK_INFRA'], 
        modifiers: [] 
    },
    'infra_v1': {
        id: 'infra_v1',
        name: 'Expansion Protocol I',
        desc: 'Nagbibigay ng +1 Maximum Program Hub limit sa mapa.',
        factions: ['ALL'],
        reqTech: ['infra_v0'], // 🚨 Kailangan muna ma-research ang Tier 0!
        costData: 5, costTurn: 1, sx: 0, sy: 0,
        techTag: ['MAX_HUB_UP'], // 🚨 Ipapabasa natin ito sa AI!
        modifiers: [], // Walang stat buff dahil global rule limit ang babaguhin natin
        aiHints:{

            category:'EMPIRE',

            value:110,

            empireBonus:[
                {
                    stat:'maxHub',
                    amount:1
                }
            ],

            useWhen:[
                'LOW_HUB_CAP',
                'EXPANDING'
            ]
        }
    }
};

// =========================================================================
// 🧠 TECH HELPER FUNCTIONS (Gatekeeper para sa Research Menu)
// =========================================================================

/**
 * 🏭 FUNCTION: getAvailableTechs
 * PARA SAAN: Kukunin nito lahat ng pwede mong i-research sa kasalukuyan. 
 * UPGRADED: Nagbabasa na ngayon ng "excludes" para sa mutually exclusive techs (Tech A vs Tech B).
 * 
 * 🎨 IMAGE GUIDE: Ang array na ibabalik nito ang gagamitin natin para i-render ang 
 * 'tech_icons_anim.png' (256x64 sprites) sa UI Menu ng player.
 */
function getAvailableTechs(playerId) {
    let player = gameState.playerSetup.find(p => p.id === playerId);
    
    // Console log para mabilis natin ma-trace kung nag-fail ang player data
    if (!player) {
        console.log(`[TECH ERROR] Walang player na nahanap para sa ID: ${playerId}`);
        return [];
    }

    let playerFaction = player.family ? player.family.id.toLowerCase() : 'data'; 
    let unlocked = player.unlockedTechs || [];
    let availableList = [];

    for (let key in TECH_LIB) {
        let tech = TECH_LIB[key];

        // 1. Wag nang isama kung na-research na[cite: 22]
        if (unlocked.includes(key)) continue;

        // 2. Faction Match Check[cite: 22]
        let factionMatch = tech.factions.includes('ALL') || tech.factions.includes(playerFaction);
        if (!factionMatch) continue;

        // 3. Prerequisite Check (Na-research na ba ang reqTech?)[cite: 22]
        let reqsMet = tech.reqTech.every(req => unlocked.includes(req));
        
        // 4. 🚨 NEW UPGRADE: Exclusivity Check (Ang kalaban ba nito ay na-research na?)
        let isExcluded = false;
        if (tech.excludes && tech.excludes.length > 0) {
            // Ang .some() ay iikot sa excludes list; magti-true ito kung isa sa mga listahan ay nasa 'unlocked' array na natin.
            isExcluded = tech.excludes.some(exTechId => unlocked.includes(exTechId));
        }
        
        // Kung pasok sa requirements at HINDI na-exclude, pasok sa available list!
        if (reqsMet && !isExcluded) {
            availableList.push(tech);
        } else if (reqsMet && isExcluded) {
            // Debugger log para makita natin live kung may na-block!
            console.log(`[TECH SYSTEM] 🔒 Na-block si ${tech.name} dahil pinili mo ang kabilang route.`);
        }
    }

    return availableList;
}

// =========================================================================
// 🛡️ UNIT & TOOL UNLOCK FILTER LOGIC (THE GATEKEEPER)
// =========================================================================
function getUnlockedUnits(playerFactionObj, researchedTechsArray) {
    const unlockedUnits = [];
    
    let rawFactionId = (typeof playerFactionObj === 'object' && playerFactionObj !== null) 
                      ? playerFactionObj.id : playerFactionObj;
    const factionId = (rawFactionId || '').toUpperCase();
    const techArray = researchedTechsArray || []; 
    
    console.log(`[CREATE MENU] 🔍 Scanning assets for Faction: ${factionId}.`);

    // ==========================================================
    // 🛠️ TEMPORARY FLATTEN PARA SA MABILIS NA SCANNING
    // ==========================================================
    let flatUnitDB = {};
    for (const category in UNIT_DB) {
        flatUnitDB = { ...flatUnitDB, ...UNIT_DB[category] };
    }

    const allAssets = { ...flatUnitDB, ...(typeof TOOL_LIB !== 'undefined' ? TOOL_LIB : {}) };

    for (const key in allAssets) {
        const asset = allAssets[key];
        
        const uCorp = (asset.corpType || '').toUpperCase();
        const uTarget = (asset.targetType || '').toUpperCase();
        const uFam = (asset.family || '').toUpperCase();

        const isMyFaction = (uCorp === factionId || uTarget === factionId || uFam === factionId || uFam === 'ALL' || uCorp === 'ALL');
        const isNeutral = (asset.isNeutralTech === true);

        if (!isMyFaction && !isNeutral) continue;

        if (asset.reqTech) {
            const reqArray = Array.isArray(asset.reqTech) ? asset.reqTech : [asset.reqTech];
            const reqsMet = reqArray.every(req => techArray.includes(req));
            if (!reqsMet) continue; 
        }
        
        unlockedUnits.push(asset);
    }
    
    console.log(`[CREATE MENU] 📋 Total Assets Loaded: ${unlockedUnits.length}`);
    return unlockedUnits;
}

// =========================================================================
// 💉 TECH MODIFIER INJECTION SYSTEM
// =========================================================================

/**
 * 🛠️ FUNCTION: applyTechModifiersToUnit
 * PARA SAAN: I-a-apply ang mga +Stats (Modifiers) at MODULES kapag BUMILI ng bagong unit!
 * PAANO I-EDIT: Kapag nag-add ka ng bagong stat (e.g. 'armor'), idagdag lang sa 'applyStats' function 
 *               para ma-sync bago i-render yung image.png sa battle grid.
 */
function applyTechModifiersToUnit(unitTemplate, playerId) {
    const player = gameState.playerSetup.find(p => p.id === playerId);
    if (!player) return unitTemplate;

    // 🗂️ Siguraduhing may modules array ang unit para hindi mag-error (Core Safety)
    if (!unitTemplate.modules) unitTemplate.modules = [];

    // =========================================================================
    // 🧬 1. APPLY FACTION PASSIVE BOOSTS FIRST!
    // =========================================================================
    // Ito ang maglalagay ng "Traits" bago pa man i-apply ang mga researched techs.
    if (player.family && typeof applyFamilyBoosts === 'function') {
        // Ang applyFamilyBoosts ay nasa grid_map.js at kailangan ng family ID string.
        applyFamilyBoosts(unitTemplate, player.family.id);
    }

    // =========================================================================
    // 🎯 HELPER 1: Match Checker (UPDATED)
    // =========================================================================
    const isTargetMatch = (rules, targetEntity) => {
        if (!rules) return true; 

        if (rules.unitTag) {
            if (!targetEntity.unitTag || !rules.unitTag.some(tag => targetEntity.unitTag.includes(tag))) return false;
        }
        if (rules.targetType && targetEntity.targetType !== rules.targetType) return false;
        if (rules.corpType && targetEntity.corpType !== rules.corpType) return false;
        if (rules.unitFunction && targetEntity.unitFunction !== rules.unitFunction) return false;
        
        // 🚨 FIXED: Binabasa na niya kung ang target ay isang structure gaya ng 'RELAY'!
        if (rules.typeRef && targetEntity.typeRef !== rules.typeRef) return false;

        return true;
    };

    // =========================================================================
    // 💉 HELPER 2: Stat Applier
    // =========================================================================
    const applyStats = (statName, value) => {
        if (unitTemplate[statName] !== undefined) {
            unitTemplate[statName] += value;
            
            // Safety Check: Sync ng Max sa Current
            if (statName === 'maxHP') unitTemplate.currentHP += value;
            if (statName === 'maxBAT') unitTemplate.currentBAT += value;
            if (statName === 'movePoints') unitTemplate.currentMovePoints += value;
        }
    };

    // 🔍 I-scan ang lahat ng Techs ng Player
    if (player.unlockedTechs) {
        player.unlockedTechs.forEach(techId => {
            let tech = typeof TECH_LIB !== 'undefined' ? TECH_LIB[techId] : null;
            if (!tech) return;

            // ----------------------------------------------------
            // ⚙️ A. LUMANG SYSTEM: RAW MODIFIERS
            // ----------------------------------------------------
            if (tech.modifiers && tech.modifiers.length > 0) {
                tech.modifiers.forEach(mod => {
                    // 🚨 FIX: Ipinasa na natin si 'unitTemplate' bilang 2nd parameter!
                    if (isTargetMatch(mod.targetRules, unitTemplate)) { 
                        applyStats(mod.stat, mod.value);
                    }
                });
            }

            // ----------------------------------------------------
            // 💽 B. BAGONG SYSTEM: MODULE ATTACHMENT
            // ----------------------------------------------------
            if (tech.grantModules && tech.grantModules.length > 0) {
                tech.grantModules.forEach(gMod => {
                    if (isTargetMatch(gMod.targetRules, unitTemplate)) { 
                        let modData = MODULE_LIB[gMod.moduleId]; 
                        
                        if (modData && !unitTemplate.modules.some(m => m.id === gMod.moduleId)) {
                            
                            // 🚨 THE FIX: I-clone at isaksak ang 'id' bago i-push
                            let clonedMod = JSON.parse(JSON.stringify(modData));
                            clonedMod.id = gMod.moduleId;
                            
                            unitTemplate.modules.push(clonedMod); 

                            for (let statKey in modData.stats) {
                                applyStats(statKey, modData.stats[statKey]);
                            }
                        }
                    }
                });
            }
        });
    }

    // =========================================================================
    // 🧹 2. MODULE SORTING SYSTEM (By prioLine)
    // PARA SAAN: Inaayos ang array bago i-return para consistent ang UI rendering.
    // =========================================================================
    if (unitTemplate.modules.length > 0) {
        unitTemplate.modules.sort((a, b) => {
            // 🚨 FIX: I-check kung object o string bago kunin ang ID para hindi mag-undefined
            let idA = (typeof a === 'object' && a.id) ? a.id : a;
            let idB = (typeof b === 'object' && b.id) ? b.id : b;

            let prioA = (typeof STATUS_ICON_MAP !== 'undefined' && STATUS_ICON_MAP[idA]) ? (STATUS_ICON_MAP[idA].prioLine || 99) : 99;
            let prioB = (typeof STATUS_ICON_MAP !== 'undefined' && STATUS_ICON_MAP[idB]) ? (STATUS_ICON_MAP[idB].prioLine || 99) : 99;
            
            return prioA - prioB;
        });
    }

    return unitTemplate;
}

/**
 * 🛠️ FUNCTION: applyTechToExistingUnits
 * PARA SAAN: Iikot sa mapa at i-u-upgrade ang mga buhay na units kapag natapos ang research!
 */
/**
 * 🛠️ Apply newly researched tech sa LAHAT ng existing units
 * - Raw modifiers
 * - Grant Modules
 * - Garrison units
 * - Deployed units
 */
function applyTechToExistingUnits(playerId, techId) {
    let tech = typeof TECH_LIB !== 'undefined' ? TECH_LIB[techId] : null;
    if (!tech) return;

    const upgradeUnit = (unit) => {
        if (!unit || unit.owner !== playerId) return;
        if (!unit.modules) unit.modules = [];

        const isTargetMatch = (rules) => {
            if (!rules) return true;

            if (rules.unitTag) {
                if (!unit.unitTag || !rules.unitTag.some(tag => unit.unitTag.includes(tag))) return false;
            }

            if (rules.targetType && unit.targetType !== rules.targetType) return false;
            if (rules.corpType && unit.corpType !== rules.corpType) return false;
            if (rules.unitFunction && unit.unitFunction !== rules.unitFunction) return false;
            
            // Kayang basahin ang typeRef ng Structure O KAYA NG TILE (gamit ang nodeData)
            let typeRef = unit.typeRef || (unit.nodeData ? unit.nodeData.typeRef : unit.type?.name);
            if (rules.typeRef && typeRef !== rules.typeRef) return false;

            return true;
        };

        const applyStat = (stat, value) => {
            // 💡 FIX: Idagdag ang stat kahit wala pa ito sa unit
            unit[stat] = (unit[stat] || 0) + value;

            switch (stat) {
                case "maxHP":
                    unit.currentHP = Math.min(unit.currentHP + value, unit.maxHP);
                    break;
                case "maxBAT":
                    unit.currentBAT = Math.min(unit.currentBAT + value, unit.maxBAT);
                    break;
                case "movePoints":
                case "currentMovePoints":
                    unit.currentMovePoints += value;
                    break;
                case "maxAmmo":
                    unit.currentAmmo = Math.min((unit.currentAmmo || 0) + value, unit.maxAmmo);
                    break;
            }
        };

        // =====================================================
        // OLD RAW MODIFIERS
        // =====================================================
        if (tech.modifiers) {
            tech.modifiers.forEach(mod => {
                if (isTargetMatch(mod.targetRules)) {
                    applyStat(mod.stat, mod.value);
                }
            });
        }

        // =====================================================
        // MODULE SYSTEM
        // =====================================================
        if (tech.grantModules) {
            tech.grantModules.forEach(gMod => {
                if (!isTargetMatch(gMod.targetRules)) return;

                let moduleData = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[gMod.moduleId] : null;
                if (!moduleData) return;

                if (unit.modules.some(m => m.id === gMod.moduleId)) return;

                // 🚨 THE FIX: I-clone at isaksak ang 'id' para mabasa ng drawing.js
                let clonedMod = JSON.parse(JSON.stringify(moduleData));
                clonedMod.id = gMod.moduleId;
                unit.modules.push(clonedMod);

                if (moduleData.stats) {
                    Object.entries(moduleData.stats).forEach(([stat, val]) => {
                        applyStat(stat, val);
                    });
                }
            });
        }
    };

    // =====================================================
    // GLOBAL GRID SCANNER
    // Para saan: Iikot sa buong hex grid para hanapin ang lahat ng pagmamay-ari 
    // ng player at i-inject ang bagong researched module.
    // =====================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            // 1. Upgrade lahat ng nakatayong units sa hex
            if (tile.units) {
                tile.units.forEach(upgradeUnit);
            }

            // 2. Upgrade ang structures, garrison, at PRODUCTION QUEUE
            if (tile.structure) {
                upgradeUnit(tile.structure);
                
                // Upgrade units na naka-tago sa garrison
                if (tile.structure.container) {
                    tile.structure.container.forEach(upgradeUnit);
                }

                // 🚨 THE FIX: I-upgrade din ang mga units na ginagawa pa lang sa queue!
                // Para paglabas nila next turn, updated na ang modules nila.
                if (tile.structure.productionQueue) {
                    tile.structure.productionQueue.forEach(job => {
                        // Siguraduhin na unit ito at hindi tech research job
                        if (job.unit && !job.isTech) {
                            upgradeUnit(job.unit);
                            console.log(`[SYS] 💉 Injected new module to queued unit: ${job.unit.name}`);
                        }
                    });
                }
            }

            // 3. Upgrade ang mismong tile (Kung RELAY at kung atin na)
            if (tile.owner && tile.owner !== 'NEUTRAL' && tile.type && tile.type.name === 'RELAY') {
                if (!tile.modules) tile.modules = [];
                upgradeUnit(tile);
            }
        }
    }

    // =====================================================
    // REFRESH AURA
    // =====================================================
    if (typeof updateMapAuras === "function") {
        updateMapAuras();
    }
}

// =========================================================================
// 🚩 CAPTURE RECOVERY SYSTEM (SOLO CODE)
// =========================================================================
const reapplyTechToCapturedStructure = (entity, newOwnerId) => {
    if (!entity) return;

    entity.modules = [];
    
    const player = gameState.playerSetup.find(p => p.id === newOwnerId);
    if (!player || !player.unlockedTechs) return; 

    let entityTypeRef = entity.typeRef || (entity.nodeData ? entity.nodeData.typeRef : entity.type?.name);

    player.unlockedTechs.forEach(techId => {
        const tech = typeof TECH_LIB !== 'undefined' ? TECH_LIB[techId] : null;
        if (tech && tech.grantModules) {
            tech.grantModules.forEach(gMod => {
                if (gMod.targetRules && gMod.targetRules.typeRef === entityTypeRef) {
                    
                    // 🚨 THE FIX: I-check kung nandun na, tapos isaksak as object with ID
                    if (!entity.modules.some(m => (m.id || m) === gMod.moduleId)) {
                        let moduleData = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[gMod.moduleId] : null;
                        if (moduleData) {
                            let clonedMod = JSON.parse(JSON.stringify(moduleData));
                            clonedMod.id = gMod.moduleId;
                            entity.modules.push(clonedMod);
                        }
                        console.log(`[RE-EQUIP] 🔧 ${gMod.moduleId} successfully re-installed to ${entityTypeRef}!`);
                    }
                }
            });
        }
    });
};

// =========================================================================
// 📡 AURA & DETECTOR SYSTEM ENGINE (RELAY RADAR PULL VERSION)
// =========================================================================
function updateMapAuras() {
    let allEntities = []; 

    // =====================================================
    // 1. COLLECT ALL UNITS + CAPTURED STRUCTURES + CAPTURED TILES
    // =====================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if (!tile) continue;

            if (tile.units) {
                tile.units.forEach(unit => {
                    unit.c = c; unit.r = r;
                    if (!unit.modules) unit.modules = [];
                    allEntities.push(unit);
                });
            }

            if (tile.structure && tile.structure.owner && tile.structure.owner !== 'NEUTRAL') {
                tile.structure.c = c; 
                tile.structure.r = r;
                if (!tile.structure.modules) tile.structure.modules = [];
                allEntities.push(tile.structure);
            }

            if (tile.owner && tile.owner !== 'NEUTRAL' && tile.type && tile.type.name === 'RELAY') {
                tile.c = c; 
                tile.r = r;
                tile.name = `RELAY_NODE_[${c},${r}]`; 
                if (!tile.modules) tile.modules = [];
                allEntities.push(tile); 
            }
        }
    }

    // =====================================================
    // 2. REMOVE OLD BUFFS
    // =====================================================
    allEntities.forEach(ent => {
        if (!ent.activeAuraBuffs) ent.activeAuraBuffs = {};
        Object.entries(ent.activeAuraBuffs).forEach(([stat, value]) => {
            if (ent[stat] !== undefined) ent[stat] -= value;
        });
        ent.activeAuraBuffs = {};
        delete ent.tempAuraEmitters;
        delete ent.tempAuraRange;
    });

    // =====================================================
    // 3. FIND PRIMARY EMITTERS (Base Units with Mod)
    // =====================================================
    let emitters = [];
    allEntities.forEach(ent => {
        if (!ent.modules.length) return;
        let found = ent.modules.some(modId => {
            let mod = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[modId] : null;
            return mod && mod.type === "AURA_EMITTER";
        });
        if (found) emitters.push(ent);
    });

    // =====================================================
    // 3.5 MESH NETWORK: CHAIN REACTION SYSTEM
    // =====================================================
    // 1. Kunin muna lahat ng Relays na walang kuryente
    let unpoweredRelays = allEntities.filter(ent => 
        ent.modules.some(modId => {
            let mod = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[modId] : null;
            return mod && mod.type === "AURA_RELAY";
        })
    );

    // 2. Chain Reaction Loop! (Iikot ito nang iikot hanggang wala nang bagong umiilaw)
    let newRelayPowered = true;
    
    while (newRelayPowered) {
        newRelayPowered = false; // I-reset kada loop
        
        // Pabalik na loop para pwede tayong mag-splice (magtanggal) ng item
        for (let i = unpoweredRelays.length - 1; i >= 0; i--) {
            let relay = unpoweredRelays[i];
            
            // Kunin ang data ng relay module
            let relayModId = relay.modules.find(modId => MODULE_LIB[modId] && MODULE_LIB[modId].type === "AURA_RELAY");
            let mod = MODULE_LIB[relayModId];
            let radarRange = mod.auraCheckRange || mod.auraRange || 4;
            
            // I-check kung may Emitter NA NASA LISTAHAN na umaabot dito
            let isPowered = emitters.some(emitter => {
                if (emitter.owner !== relay.owner) return false;
                
                let dist = getDistance(emitter.c, emitter.r, relay.c, relay.r);
                if (dist > radarRange) return false; // Kinapos sa radar
                
                // 🚨 BAGO: A. Check kung NORMAL Emitter (Unit) ang nagbibigay ng signal
                let hasNative = emitter.modules.some(eModId => {
                    let eMod = MODULE_LIB[eModId];
                    return eMod && eMod.type === 'AURA_EMITTER' && eMod.auraName === mod.detectsAura;
                });
                
                // 🚨 BAGO: B. Check kung TEMP Emitter (KAPWA RELAY) ang nagbibigay ng signal
                let hasTemp = emitter.tempAuraEmitters && emitter.tempAuraEmitters.includes(mod.detectsAura);
                
                if (hasNative || hasTemp) {
                    console.log(`[MESH LINK ✅] ${emitter.name} connected to ${relay.name} (Dist: ${dist})!`);
                    return true;
                }
                return false;
            });

            // Kapag nakasagap ng signal...
            if (isPowered) {
                relay.tempAuraEmitters = [mod.emitsAura]; 
                relay.tempAuraRange = mod.auraRange;
                
                // 🚨 MAGIC: Idagdag AGAD sa active Emitters para mabasa ng next Relay!
                emitters.push(relay); 
                
                // 🚨 MAGIC: Tanggalin sa listahan ng unpowered para hindi na ulitin
                unpoweredRelays.splice(i, 1); 
                
                // 🚨 MAGIC: Dahil may bagong umilaw, baka may kabilang relay na maabot nito. Ulitin ang loop!
                newRelayPowered = true; 
                
                console.log(`[AURA CHAIN] 📡 ${relay.name} is online! Extending ${mod.emitsAura} (Range: ${mod.auraRange})`);
            }
        }
    }

    // =====================================================
    // 4. APPLY RECEIVER BUFFS
    // =====================================================
    allEntities.forEach(receiver => {
        if (!receiver.modules.length) return;

        receiver.modules.forEach(modId => {
            let detector = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[modId] : null;
            if (!detector || detector.type !== "AURA_DETECTOR") return;

            let auraFound = false;

            emitters.forEach(emitter => {
                if (auraFound || emitter.owner !== receiver.owner) return;

                let dist = getDistance(emitter.c, emitter.r, receiver.c, receiver.r);

                // Normal Emitter Check
                emitter.modules.forEach(eModId => {
                    let eMod = typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[eModId] : null;
                    if (eMod && eMod.type === "AURA_EMITTER" && eMod.auraName === detector.detectsAura && dist <= eMod.auraRange) {
                        auraFound = true;
                    }
                });

                // Relay Extender Check
                if (emitter.tempAuraEmitters && emitter.tempAuraEmitters.includes(detector.detectsAura) && dist <= emitter.tempAuraRange) {
                    auraFound = true;
                }
            });

            if (auraFound && detector.bonusStats) {
                console.log(`[BUFF ACTIVE] 🟢 ${receiver.name} received ${detector.detectsAura} aura buff!`);
                Object.entries(detector.bonusStats).forEach(([stat, value]) => {
                    if (receiver[stat] === undefined) receiver[stat] = 0;
                    receiver.activeAuraBuffs[stat] = (receiver.activeAuraBuffs[stat] || 0) + value;
                    receiver[stat] += value;
                });
            }
        });
    });
}

// Helper injector
function _injectModifier(unit, modifiers) {
    modifiers.forEach(mod => {
        let isMatch = true;

        if (mod.targetRules.unitTag && (!unit.unitTag || !mod.targetRules.unitTag.some(tag => unit.unitTag.includes(tag)))) isMatch = false;
        if (mod.targetRules.targetType && unit.targetType !== mod.targetRules.targetType) isMatch = false;
        if (mod.targetRules.corpType && unit.corpType !== mod.targetRules.corpType) isMatch = false;
        if (mod.targetRules.unitFunction && unit.unitFunction !== mod.targetRules.unitFunction) isMatch = false;

        if (isMatch) {
            // Siguraduhing may number value bago dagdagan (Lalo na sa EVA/SCN na nag-uumpisa sa 0 minsan)
            if (unit[mod.stat] === undefined) unit[mod.stat] = 0;
            
            unit[mod.stat] += mod.value;
            
            // Safety fallback sa current stats kung Max ang tinaas
            if (mod.stat === 'maxHP') unit.currentHP += mod.value;
            if (mod.stat === 'maxBAT') unit.currentBAT += mod.value;
            if (mod.stat === 'movePoints') unit.currentMovePoints += mod.value;

            console.log(`[TECH UPGRADE] 💉 ${unit.name} received +${mod.value} ${mod.stat}`);
        }
    });
}

// ============================================================================
// 🧠 AI TECH KNOWLEDGE DATABASE
// One-time scan ng TECH_LIB
// ============================================================================

window.AI_TECH_KNOWLEDGE={};

function buildAITechKnowledge(){

    AI_TECH_KNOWLEDGE={};

    Object.values(TECH_LIB).forEach(tech=>{

        const info={

            id:tech.id,

            attack:0,
            defense:0,
            economy:0,
            mobility:0,
            support:0,
            vision:0,
            infrastructure:0,
            relay:0,

            unlockValue:0,
            moduleValue:0,
            empireValue:0,

            earlyGame:0,
            midGame:0,
            lateGame:0,

            totalScore:0,

            categories:new Set(),
            unlockTags:new Set(),
            moduleTargets:new Set(),

            tags:[...(tech.techTag||[])]

        };

        // ====================================================
        // TECH TAGS
        // ====================================================

        (tech.techTag||[]).forEach(tag=>{

            switch(true){

                case tag.includes("DMG"):
                    info.attack+=60;
                    info.categories.add("ATTACK");
                break;

                case tag.includes("BAT"):
                    info.attack+=40;
                break;

                case tag.includes("RANGE"):
                    info.attack+=35;
                break;

                case tag.includes("HP"):
                    info.defense+=55;
                    info.categories.add("DEFENSE");
                break;

                case tag.includes("DEF"):
                    info.defense+=45;
                break;

                case tag.includes("EVA"):
                    info.defense+=35;
                break;

                case tag.includes("MOVE"):
                case tag.includes("MP"):
                    info.mobility+=45;
                    info.categories.add("MOBILITY");
                break;

                case tag.includes("VR"):
                    info.vision+=40;
                break;

                case tag.includes("MAX_HUB"):
                    info.infrastructure+=120;
                    info.empireValue+=80;
                    info.categories.add("EMPIRE");
                break;

                case tag.includes("UNLOCK_INFRA"):
                    info.infrastructure+=90;
                    info.empireValue+=60;
                break;

                case tag.includes("SERVER"):
                    info.economy+=70;
                break;

                case tag.includes("UNLOCK_TIER"):
                case tag.includes("UNLOCKED_TIER"):

                    info.unlockValue+=140;
                    info.earlyGame+=100;
                    info.midGame+=40;

                break;

                case tag.includes("MODULE"):

                    info.moduleValue+=80;

                break;

            }

        });

        // ====================================================
        // RAW MODIFIERS
        // ====================================================

        (tech.modifiers||[]).forEach(mod=>{

            switch(mod.stat){

                case "maxHP":
                    info.defense+=mod.value*6;
                break;

                case "currentHP":
                    info.defense+=mod.value*2;
                break;

                case "maxBAT":
                    info.attack+=mod.value*2;
                break;

                case "movePoints":
                    info.mobility+=mod.value*25;
                break;

case "VisionRange":
                    info.vision+=mod.value*30;
                break;

                case "attackRange":
                    info.attack+=mod.value*28;
                break;

                case "EVA":
                    info.defense+=mod.value*6;
                break;

            }

            (mod.targetRules?.unitTag||[]).forEach(tag=>{
                info.unlockTags.add(tag);
            });

        });

        // ====================================================
        // MODULE ANALYSIS
        // ====================================================

        (tech.grantModules||[]).forEach(g=>{

            const mod=MODULE_LIB?.[g.moduleId];
            if(!mod) return;

            info.moduleValue+=60;

            if(g.targetRules?.unitTag){

                g.targetRules.unitTag.forEach(t=>{

                    info.moduleTargets.add(t);

                });

            }

            if(g.targetRules?.typeRef==="RELAY"){

                info.relay+=180;
                info.support+=60;
                info.empireValue+=80;

            }

            switch(mod.type){

                case "AURA_EMITTER":

                    info.support+=120;
                    info.attack+=20;

                break;

                case "AURA_DETECTOR":

                    info.support+=90;
                    info.vision+=50;

                break;

                case "AURA_RELAY":

                    info.relay+=160;
                    info.infrastructure+=70;

                break;

            }

            if(mod.stats){

                if(mod.stats.maxHP)
                    info.defense+=mod.stats.maxHP*2;

                if(mod.stats.maxBAT)
                    info.attack+=mod.stats.maxBAT;

                if(mod.stats.movePoints)
                    info.mobility+=mod.stats.movePoints*30;

                if(mod.stats.EVA)
                    info.defense+=mod.stats.EVA*6;

            }

        });

        // ====================================================
        // UNLOCKED UNITS
        // ====================================================

        (tech.unlockUnits||[]).forEach(unit=>{

            info.unlockValue+=120;

            (unit.unitTag||[]).forEach(tag=>{

                info.unlockTags.add(tag);

                switch(tag){

                    case "artillery":
                        info.attack+=80;
                    break;

                    case "shield":
                        info.defense+=80;
                    break;

                    case "support":
                        info.support+=70;
                    break;

                    case "scout":
                        info.mobility+=50;
                        info.vision+=40;
                    break;

                    case "engineer":
                        info.infrastructure+=60;
                    break;

                    case "aura_emitter":
                        info.support+=120;
                    break;

                }

            });

        });

        // ====================================================
        // EMPIRE EFFECTS
        // ====================================================

        if(tech.empireEffects){

            if(tech.empireEffects.maxProgramHub){

                info.infrastructure+=tech.empireEffects.maxProgramHub*150;
                info.empireValue+=tech.empireEffects.maxProgramHub*120;

            }

            if(tech.empireEffects.market){

                info.economy+=120;

            }

            if(tech.empireEffects.relayAura){

                info.relay+=160;
                info.support+=60;

            }

        }

        // ====================================================
        // AI HINTS
        // ====================================================

        if(tech.aiHints){

            info.attack+=tech.aiHints.attack||0;
            info.defense+=tech.aiHints.defense||0;
            info.mobility+=tech.aiHints.mobility||0;
            info.support+=tech.aiHints.support||0;
            info.economy+=tech.aiHints.economy||0;
            info.infrastructure+=tech.aiHints.infrastructure||0;
            info.relay+=tech.aiHints.relay||0;

        }

        // ====================================================
        // GAME PHASE ESTIMATE
        // ====================================================

        if(info.unlockValue>100)
            info.earlyGame+=80;

        if(info.attack>100)
            info.midGame+=60;

        if(info.infrastructure>120)
            info.lateGame+=50;

        // ====================================================
        // FINAL CACHE SCORE
        // ====================================================

        info.totalScore=
            info.attack+
            info.defense+
            info.economy+
            info.mobility+
            info.support+
            info.vision+
            info.infrastructure+
            info.relay+
            info.unlockValue+
            info.moduleValue+
            info.empireValue;

        info.categories=[...info.categories];
        info.unlockTags=[...info.unlockTags];
        info.moduleTargets=[...info.moduleTargets];

        AI_TECH_KNOWLEDGE[tech.id]=info;

    });

    console.log(
        `[AI KNOWLEDGE] Built ${Object.keys(AI_TECH_KNOWLEDGE).length} Tech Profiles`
    );

}



// =========================================================================
// 📜 TECH COMBO & BUILD ORDER LIBRARY
// PARA SAAN: Listahan ng mga Tech IDs na uunahin ng AI bago sila mag-isip nang kusa.
// =========================================================================
const TECH_COMBO_LIB = {
    // Strategy 1: Expand agad, tapos mag-Tier 1
    'COMBO_EXPANSION': [
        'tech_server_market',
        'infra_v0', 
        'infra_v1', 
        'data_v1'
    ],
    
    // Strategy 2: Rush Tier 2 agad bago mag-expand
    'COMBO_RUSH_TECH': [
        'data_v1',
        'tech_server_market',
        'data_v2', 
        'infra_v0'
    ],
    
    // Strategy 3: Pampakunat muna bago mag-expand
    'COMBO_TURTLE': [
        'infra_v0',
        'patch_v1', 
        'infra_v1',
        'tech_server_market'
    ],

    //script strat v1
    'COMBO_SCRIPT': [
        'tech_server_market',
        'infra_v0',
        'patch_v1',
        'script_stats_1', 
        'infra_v1',
        'script_stats_1'
    ],
};