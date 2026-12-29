
// =========================================================================
// 🕹️ INPUT CONTROLLER HUB (CLEAN VERSION - NO HTML MENUS)
// =========================================================================

function moveCursor(dir) {
    // 🚨 GLOBAL LOCK: Bawal gumalaw ang cursor kapag may battle/animation sequence
    if (gameState.mode === 'ANIMATING') {
        // console.log("[LOCK] Nag-a-animate pa, bawal gumalaw!");
        return;
    }

    // 🚨 TITLE & MULTIPLAYER SCREEN NAVIGATION (FIXED)
    // Dinagdagan natin ng OR (||) condition para isama ang lahat ng MP modes
    if (
        (gameState.mode.startsWith('TITLE') && gameState.mode !== 'TITLE_LOAD_SELECT') || 
        gameState.mode.startsWith('MP')
    ) {
        if (typeof handleTitleInput === 'function') {
            handleTitleInput('MOVE', dir);
        }
        return; // Important: Dito humihinto ang execution para hindi na siya mag-run ng map logic
    }

    // 🔊 [SOUND INTEGRATION] - Tutunog to mapa-Keyboard (PC) o D-Pad Button (Mobile) man ang pinindot!
    if (typeof playUISound !== 'undefined' && typeof UI_SFX !== 'undefined') {
        playUISound(UI_SFX.SELECT);
        console.log(`[UI] Selection moved to direction: ${dir}`);
    }

    // 🎬 REPLAY MENU TOGGLE
    if (gameState.mode === 'REPLAY_PROMPT') {
        // Toggle: 0 (Watch) <-> 1 (Skip)
        if (['N', 'NE', 'NW', 'S', 'SE', 'SW', 'E', 'W'].includes(dir)) {
            gameState.replayChoice = gameState.replayChoice === 0 ? 1 : 0;
            console.log(`[UI] Selection moved to: ${gameState.replayChoice === 0 ? 'WATCH' : 'SKIP'}`);
        }
        return; // Hinto agad, wag na gumalaw ang map cursor
    }

    // =========================================================================
    // 👤 ACCOUNT MENU NAVIGATION
    // Para saan: Pag-navigate ng cursor sa loob ng "MY ACCOUNT" screen.
    // Index: 0 = CHANGE NAME, 1 = BACK, 2 = LOGOUT
    // =========================================================================
    if (gameState.mode === 'ACCOUNT_DETAILS') {
        // Initialization check para sigurado
        if (gameState.accountMenuIndex === undefined) gameState.accountMenuIndex = 0;
        
        const maxOpt = 3; 
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.accountMenuIndex--;
            if (gameState.accountMenuIndex < 0) gameState.accountMenuIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.accountMenuIndex++;
            if (gameState.accountMenuIndex >= maxOpt) gameState.accountMenuIndex = 0;
        }
        return; 
    }

    // 🚨 1. MENU NAVIGATION (KALIWA VS KANAN PANEL)
    if (gameState.mode === 'MENU') {
        if (dir === 'E' && gameState.menuFocus === 'ACTION' && !gameState.isEnemyInspection) {
            gameState.menuFocus = 'UNIT_LIST';
            return;
        }
        if (dir === 'W' && gameState.menuFocus === 'UNIT_LIST') {
            gameState.menuFocus = 'ACTION';
            return;
        }

        if (gameState.menuFocus === 'ACTION') {
            if (dir === 'NE' || dir === 'NW' || dir === 'W') { 
                gameState.menuIndex--;
                if (gameState.menuIndex < 0) gameState.menuIndex = gameState.menuOptions.length - 1;
            } else if (dir === 'SW' || dir === 'SE' || dir === 'E') { 
                gameState.menuIndex++;
                if (gameState.menuIndex >= gameState.menuOptions.length) gameState.menuIndex = 0;
            }
        } 
        // 🚨 2. UNIT LIST NAVIGATION (Pag pinili yung listahan sa kanan)
        if (gameState.menuFocus === 'UNIT_LIST') {
            let targetTile = mapData[gameState.cursorR][gameState.cursorC];
            if (!targetTile || !targetTile.units || targetTile.units.length === 0) return;

            let maxIndex = targetTile.units.length - 1;
            
            // 🚨 CARRIER MAX INDEX CHECK
            if (targetTile.units[0].cargoSlot !== undefined) {
                let cCount = targetTile.units[0].cargo ? targetTile.units[0].cargo.length : 0;
                maxIndex = cCount; // Warship (0) + Cargo (1 to N)
            }

            // 🚨 FIX: Sinalo na natin lahat ng posibleng 'UP' at 'DOWN' directions
            if (['N', 'NW', 'NE'].includes(dir)) {
                gameState.unitIndex = Math.max(0, gameState.unitIndex - 1);
            }
            if (['S', 'SW', 'SE'].includes(dir)) {
                gameState.unitIndex = Math.min(maxIndex, gameState.unitIndex + 1);
            }
            return;
        }
        return; 
    }

    // 🚨 1.5 STRUCTURE MENU NAVIGATION
    if (gameState.mode === 'STRUCTURE_MENU') {
        const maxOpt = gameState.structOptions.length;
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.structMenuIndex--;
            if (gameState.structMenuIndex < 0) gameState.structMenuIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.structMenuIndex++;
            if (gameState.structMenuIndex >= maxOpt) gameState.structMenuIndex = 0;
        }
        return; 
    }

    if (gameState.mode && gameState.mode.startsWith('STRUCT_ORG')) {
            if (gameState.mode === 'STRUCT_ORG_ACTION') {
                if (['N', 'NW', 'NE'].includes(dir)) gameState.orgActionIndex = Math.max(0, gameState.orgActionIndex - 1);
                if (['S', 'SW', 'SE'].includes(dir)) gameState.orgActionIndex = Math.min(2, gameState.orgActionIndex + 1);
            } else {
                let orgList = getOrgList(gameState.selectedStructure);
                let maxIdx = orgList.length - 1;
                if (['N', 'NW', 'NE'].includes(dir)) gameState.orgIndex = Math.max(0, gameState.orgIndex - 1);
                if (['S', 'SW', 'SE'].includes(dir)) gameState.orgIndex = Math.min(maxIdx, gameState.orgIndex + 1);
            }
            return;
        }

    // 🚨 1.6 STRUCTURE CREATE FILTER NAVIGATION
    if (gameState.mode === 'STRUCT_CREATE_FILTER') {
        const maxOpt = gameState.createFilterOptions.length;
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.createFilterIndex--;
            if (gameState.createFilterIndex < 0) gameState.createFilterIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.createFilterIndex++;
            if (gameState.createFilterIndex >= maxOpt) gameState.createFilterIndex = 0;
        }
        return; 
    }

    // 🚨 1.7 STRUCTURE CREATE UNIT LIST NAVIGATION
    if (gameState.mode === 'STRUCT_CREATE_LIST') {
        const maxOpt = gameState.createUnitList.length;
        if (maxOpt === 0) return; // Walang pipiliin
        
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.createUnitIndex--;
            if (gameState.createUnitIndex < 0) gameState.createUnitIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.createUnitIndex++;
            if (gameState.createUnitIndex >= maxOpt) gameState.createUnitIndex = 0;
        }
        return; 
    }

    // =========================================================================
    // 🚨 [BAGONG BLOCK] CONTROL.JS: moveCursor -> CONTAINER & DOTEXE NAVIGATION
    // =========================================================================
    if (gameState.mode === 'STRUCT_CONTAINER') {
        const maxOpt = gameState.selectedStructure.container ? gameState.selectedStructure.container.length : 0;
        if (maxOpt === 0) return; // Walang laman ang garrison
        
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.containerIndex--;
            if (gameState.containerIndex < 0) gameState.containerIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.containerIndex++;
            if (gameState.containerIndex >= maxOpt) gameState.containerIndex = 0;
        }
        return; 
    }

    if (gameState.mode === 'STRUCT_DOTEXE') {
        // Placeholder navigation (Kahit empty ngayon, at least ready na pag may data na tayo)
        const maxOpt = gameState.dotexeList ? gameState.dotexeList.length : 0;
        if (maxOpt === 0) return;
        
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.dotexeIndex--;
            if (gameState.dotexeIndex < 0) gameState.dotexeIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.dotexeIndex++;
            if (gameState.dotexeIndex >= maxOpt) gameState.dotexeIndex = 0;
        }
        return; 
    }

    // =========================================================================
    // ☁️ [BAGO] NAVIGATION PARA SA CLOUD MARKET
    // =========================================================================
    if (gameState.mode === 'STRUCT_CLOUD_MRKT') {
        const maxOpt = gameState.cloudMrktList ? gameState.cloudMrktList.length : 0;
        
        // DEBUG LOG para masilip mo sa F12 kung pumapasok ba talaga dito
        console.log(`[DEBUG] moveCursor -> CLOUD_MRKT, Direction: ${dir}, List Length: ${maxOpt}`);
        
        if (maxOpt === 0) return; // Walang bibilhin
        
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.cloudMrktIndex--;
            if (gameState.cloudMrktIndex < 0) gameState.cloudMrktIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.cloudMrktIndex++;
            if (gameState.cloudMrktIndex >= maxOpt) gameState.cloudMrktIndex = 0;
        }
        return; 
    }

    // 🚨 1.8 SYSTEM MENU NAVIGATION (END TURN / SAVE / QUIT)
    if (gameState.mode === 'END_TURN') {
        const maxOpt = 4; // Apat na options na tayo
        if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') { 
            gameState.endTurnIndex--;
            if (gameState.endTurnIndex < 0) gameState.endTurnIndex = maxOpt - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') { 
            gameState.endTurnIndex++;
            if (gameState.endTurnIndex >= maxOpt) gameState.endTurnIndex = 0;
        }
        return; 
    }
    
    // 🚨 2. ARRANGE MENU NAVIGATION
    if (gameState.mode === 'ARRANGING') {
        const maxOptions = gameState.arrangeUnits.length;
        if (dir === 'NE' || dir === 'NW' || dir === 'W') { 
            gameState.menuIndex--;
            if (gameState.menuIndex < 0) gameState.menuIndex = maxOptions - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E') { 
            gameState.menuIndex++;
            if (gameState.menuIndex >= maxOptions) gameState.menuIndex = 0;
        }
        return; 
    }

    // 🚨 2.5 CONNECT & STATUS MENU NAVIGATION (Sa Right Panel)
    if (gameState.mode === 'CONNECT_SELECT_MAIN' || gameState.mode === 'CONNECT_SELECT_SUB' || gameState.mode === 'STATUS_SELECT') {
        const tile = mapData[gameState.cursorR]?.[gameState.cursorC];
        const maxUnits = tile ? tile.units.length : 1;
        if (dir === 'NE' || dir === 'NW' || dir === 'W') { 
            gameState.unitIndex--;
            if (gameState.unitIndex < 0) gameState.unitIndex = maxUnits - 1;
        } else if (dir === 'SW' || dir === 'SE' || dir === 'E') { 
            gameState.unitIndex++;
            if (gameState.unitIndex >= maxUnits) gameState.unitIndex = 0;
        }
        return; 
    }

    if (gameState.mode === 'SYSTEM_CONFIRM') {
        if (['N', 'NW', 'NE', 'W'].includes(dir)) {
            gameState.systemConfirmIndex = 0; // YES
        } else if (['S', 'SW', 'SE', 'E'].includes(dir)) {
            gameState.systemConfirmIndex = 1; // NO
        }
        return;
    }

    // =========================================================================
    // 🕹️ LOAD MENU NAVIGATION (SA LOOB NG CONTROL.JS MO)
    // Para saan: Ina-adjust ang offset kapag sumagad na ang cursor sa ilalim 
    // o ibabaw para mag-scroll ang listahan.
    // =========================================================================
    if (gameState.mode === 'TITLE_LOAD_SELECT') {
        const totalFiles = TITLE_CFG.saveFiles.length;
        const maxVisible = 8; // Itugma sa 8 items na kasya sa screen

        // Initialize offset kung wala pa
        if (TITLE_CFG.loadOffset === undefined) TITLE_CFG.loadOffset = 0;

        if (dir === 'N' || dir === 'NW' || dir === 'NE') {
            TITLE_CFG.loadIndex--;
            if (TITLE_CFG.loadIndex < 0) {
                TITLE_CFG.loadIndex = 0;
            }
            // Mag-scroll pataas kung lumagpas na sa view
            if (TITLE_CFG.loadIndex < TITLE_CFG.loadOffset) {
                TITLE_CFG.loadOffset = TITLE_CFG.loadIndex;
            }
        } else if (dir === 'S' || dir === 'SW' || dir === 'SE') {
            TITLE_CFG.loadIndex++;
            if (TITLE_CFG.loadIndex >= totalFiles) {
                TITLE_CFG.loadIndex = totalFiles - 1;
            }
            // Mag-scroll pababa kung lumagpas na sa maximum visible items
            if (TITLE_CFG.loadIndex >= TITLE_CFG.loadOffset + maxVisible) {
                TITLE_CFG.loadOffset = TITLE_CFG.loadIndex - maxVisible + 1;
            }
        }
        return;
    }

    // STATUS VIEW module grid: 15 icons per row. Left/right stay inside a row;
    // up/down move to the same column in the adjacent row when it exists.
    if (gameState.mode === 'STATUS_VIEW') {
        const modules = gameState.viewStatusUnit?.modules || [];
        if (!modules.length) return;

        const columns = 15;
        let nextIndex = gameState.statusModuleIndex || 0;
        const column = nextIndex % columns;

        if (['W', 'NW', 'SW'].includes(dir)) {
            if (column > 0) nextIndex--;
        } else if (['E', 'NE', 'SE'].includes(dir)) {
            if (column < columns - 1 && nextIndex + 1 < modules.length) nextIndex++;
        } else if (dir === 'N') {
            if (nextIndex - columns >= 0) nextIndex -= columns;
        } else if (dir === 'S') {
            const downIndex = nextIndex + columns;
            if (downIndex < modules.length) nextIndex = downIndex;
        }

        gameState.statusModuleIndex = nextIndex;
        return;
    }

    // 🚨 3. ALLOW CAMERA & CURSOR MOVEMENT SA MAPA
    const allowedMapModes = ['IDLE', 'TARGETING', 'ENEMY_TURN', 'INSPECT', 'ATTACK_TARGETING', 'BUILD_TARGETING', 'DEPLOY_TARGETING', 'SUPPLY_TARGETING'];
    
    if (allowedMapModes.includes(gameState.mode)) {
        
        // 🛠️ HELPER: Compute coordinates base sa Hex Direction
        const getNextHex = (direction) => {
            let c = gameState.cursorC;
            let r = gameState.cursorR;
            const isEven = (r % 2 === 0);
            switch(direction) {
                case 'W':  c -= 1; break;
                case 'E':  c += 1; break;
                case 'NE': c = isEven ? c : c + 1; r -= 1; break; 
                case 'NW': c = isEven ? c - 1 : c; r -= 1; break; 
                case 'SW': c = isEven ? c - 1 : c; r += 1; break; 
                case 'SE': c = isEven ? c : c + 1; r += 1; break; 
            }
            return { c, r };
        };

        // 🛠️ HELPER: I-check kung valid tapakan ang tile (General Movement)
        const isTileValid = (c, r) => {
            // 1. Boundary Check: Siguraduhin na nasa loob ng grid
            if (c < 0 || c >= GRID_CFG.TOTAL_COLS || r < 0 || r >= GRID_CFG.TOTAL_ROWS) {
                return false;
            }

            const targetTile = mapData[r]?.[c];
            
            // 2. Void Check: Bawal sa labas ng mapa o sa VOID tiles
            if (!targetTile || targetTile.type === T_TYPE.VOID || (targetTile.base && targetTile.base.id === 'VOID')) {
                return false;
            }

            // 🚨 FIX: Inalis na natin ang mode-based restriction (BUILD/DEPLOY).
            // Ang movement ay dapat laging allowed sa kahit anong non-VOID tile.
            // Ang validation kung "valid target" ang tile ay gagawin na natin sa pressA().
            
            return true; 
        };

        // Kuhanin ang initial target na gusto ng player
        let target = getNextHex(dir);
        let valid = isTileValid(target.c, target.r);

        // =====================================================================
        // 🚨 AUTO-SLIDE / DEFLECTION LOGIC (Yung naisip mong rule pre!)
        // =====================================================================
        if (!valid) {
            if (dir === 'NE') {
                // Pag block ang UP (NE), subukan ang kabilang upper side (NW)
                let fallback = getNextHex('NW');
                if (isTileValid(fallback.c, fallback.r)) {
                    target = fallback;
                    valid = true;
                    console.log("[CURSOR] NE blocked, nag-slide papuntang NW!");
                }
            } else if (dir === 'SW') {
                // Pag block ang DOWN (SW), subukan ang kabilang lower side (SE)
                let fallback = getNextHex('SE');
                if (isTileValid(fallback.c, fallback.r)) {
                    target = fallback;
                    valid = true;
                    console.log("[CURSOR] SW blocked, nag-slide papuntang SE!");
                }
            }
        }

        // =====================================================================
        // 🚨 APPLY MOVEMENT KUNG VALID NA
        // =====================================================================
        if (valid) {
            gameState.cursorC = target.c;
            gameState.cursorR = target.r;
        } else {
            console.log("[CURSOR] 🛑 Movement blocked! Walang mahanap na valid tile.");
        }
    }
}

// =========================================================================
// 🗔 CANVAS MENU STATE LOGIC
// =========================================================================

// Trackers para sa bagong ARRANGE menu
gameState.arrangeUnits = []; 
gameState.selectedSwapIndex = -1; 
// Mga trackers para sa CREATE Menu
gameState.createFilterOptions = ['COMBAT', 'WEAPON', 'TOOL'];
gameState.createFilterIndex = 0;
gameState.createUnitList = []; // Dito pupunta yung mga na-filter na units
gameState.createUnitIndex = 0;

// =========================================================================
// 🗔 CANVAS MENU STATE LOGIC
// =========================================================================

function openActionMenu(unitsList) {
    gameState.mode = 'MENU';
    gameState.isEnemyInspection = false;
    gameState.menuFocus = 'ACTION'; 
    gameState.menuIndex = 0;
    gameState.unitIndex = 0;
    gameState.menuOptions = [];

    let currentPlayer = gameState.currentPlayer;

    // 🚨 BAGONG CHECKER PARA SA SUPPLY
    let canSupply = unitsList.some(u => u.canSupply && u.supplyPoints > 0 && u.currentAP > 0);

    // Check kung may AP at Ammo para sa ATTACK
    let canAttack = unitsList.some(u => {
        if (u.currentAP <= 0) return false;
        let activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
        return activeWpn && activeWpn.currentAmmo > 0;
    });
    
    // 🚨 FIX: Check para sa CONNECT (Sinisiguro na sayo yung unit!)
    let canConnect = unitsList.some(u => u.owner === currentPlayer && u.unitFunction === 'combat' && u.connectSlot > 0);
    let hasEquip = unitsList.some(u => u.owner === currentPlayer && (u.unitFunction === 'weapon' || u.unitFunction === 'tool'));

    // 🚨 BAGONG CHECKER PARA SA BUILD
    // Titingnan kung ang squad ay may unit na naka-connect sa Tool na may structurePayload
    let canBuild = unitsList.some(u => u.toolConnect && u.toolConnect.structurePayload && u.currentAP > 0);

    if (unitsList.length > 1) {
        gameState.menuOptions.push({ id: 'MOVE_ALL', label: 'MOVE ALL', data: unitsList });
        gameState.menuOptions.push({ id: 'ARRANGE', label: 'ARRANGE', data: unitsList });
    } else {
        gameState.menuOptions.push({ id: 'MOVE_ALL', label: 'MOVE', data: unitsList });
    }
    
    // 🚨 ILABAS ANG BUILD BUTTON KUNG MAY TOOL FUNCTION
    if (canBuild) {
        gameState.menuOptions.push({ id: 'BUILD', label: 'BUILD', data: unitsList });
    }

    // 🚨 ILABAS ANG CONNECT KUNG MAY COMBAT AT WEAPON/TOOL SA TILE
    if (canConnect && hasEquip) {
        gameState.menuOptions.push({ id: 'CONNECT', label: 'CONNECT', data: unitsList });
    }

    // 🚨 BAGONG CHECKER PARA SA CAPTURE
    let canCapture = unitsList.some(u => u.canCapture && u.currentAP > 0);
    let targetTileMenu = mapData[gameState.cursorR]?.[gameState.cursorC];
    
    // Lalabas lang ang CAPTURE kung nasa Relay siya at hindi pa sakanya!
    if (canCapture && targetTileMenu && targetTileMenu.type.name === 'RELAY' && targetTileMenu.owner !== currentPlayer) {
        gameState.menuOptions.push({ id: 'CAPTURE', label: 'CAPTURE', data: unitsList });
    }
    
    if (canAttack) {
        gameState.menuOptions.push({ id: 'ATTACK', label: 'ATTACK', data: unitsList });
    }

    if (canSupply) {
        gameState.menuOptions.push({ id: 'SUPPLY', label: 'SUPPLY', data: unitsList });
    }
    
    gameState.menuOptions.push({ id: 'STATUS', label: 'STATUS', data: unitsList });
    gameState.menuOptions.push({ id: 'CANCEL', label: 'CANCEL', data: null });
}

// Visible enemy units use the regular split-menu UI, but never receive
// command actions. STATUS is the only available interaction.
function openEnemyInspectionMenu(unitsList) {
    gameState.mode = 'MENU';
    gameState.isEnemyInspection = true;
    gameState.menuFocus = 'ACTION';
    gameState.menuIndex = 0;
    gameState.unitIndex = 0;
    gameState.menuOptions = [
        { id: 'STATUS', label: 'STATUS', data: unitsList },
        { id: 'CANCEL', label: 'CANCEL', data: null }
    ];
}

function executeMenuAction(option) {
    if (option.id === 'CANCEL') {
        pressB();
    } 
    else if (option.id === 'SUPPLY') {
        console.log("--- 🔋 SYSTEM: TARGETING SUPPLY LOCATION! ---");
        gameState.selectedUnits = option.data; 
        
        // Tatawagin natin ang bagong setup function natin
        setupTargetingModeForSupply();
    }
    else if (option.id === 'MOVE_ALL') {
        gameState.selectedUnits = option.data; 
        setupTargetingMode();
    } 
    else if (option.id === 'ARRANGE') {
        gameState.mode = 'ARRANGING';
        gameState.menuIndex = 0;
        gameState.arrangeUnits = option.data; 
        gameState.selectedSwapIndex = -1; 
    }
    else if (option.id === 'ATTACK') {
        console.log("--- ⚔️ SYSTEM: ATTACK MODE INITIATED ---");
        
        // 🚨 HETO ANG KULANG KANINA PRE! (Ipasa ang unit data bago mag-setup)
        gameState.selectedUnits = option.data; 
        
        setupTargetingModeForAttack(); 
    }
    else if (option.id === 'STATUS') {
        gameState.mode = 'STATUS_SELECT'; // Mode para pumili sa right panel
        gameState.menuFocus = 'UNIT_LIST';
        gameState.unitIndex = 0;
    }
    else if (option.id === 'CAPTURE') {
        console.log("--- 🚩 SYSTEM: CAPTURING RELAY TILE! ---");
        let targetTileCap = mapData[gameState.cursorR][gameState.cursorC];
        
        let capturer = option.data.find(u => u.canCapture && u.currentAP > 0);
        if(capturer) {
            let ownerId = gameState.currentPlayer;
            if (ownerId === 'HUMAN' || ownerId === null) ownerId = 'P1'; 

            // 🚨 BAGO: KUNIN ANG LUMANG KULAY (OLD OWNER) BAGO BAGUHIN
            let oldOwner = targetTileCap.owner;

            // 🚨 BAGO: I-LOG ANG CAPTURE PARA SA REPLAY!
            if (typeof logAction === 'function') {
                logAction('CAPTURE', {
                    c: gameState.cursorC,
                    r: gameState.cursorR,
                    capturerName: capturer.name,
                    oldOwner: oldOwner,
                    newOwner: ownerId
                });
            }

            // 1. Update Tile Ownership
            targetTileCap.owner = ownerId; 
            
            // 🚨 BAGO: Burahin at i-re-equip ang mismong TILE!
            targetTileCap.modules = []; 
            reapplyTechToCapturedStructure(targetTileCap, ownerId);
            
            console.log(`[CAPTURE] 📡 Relay secured by Player! Enemy signal wiped out.`);

            // 2. Update Marker
            if (typeof AI_MARKERS !== 'undefined') {
                targetTileCap.marker = AI_MARKERS[ownerId] || AI_MARKERS['P1'];
            }

            // 2. Update Marker
            if (typeof AI_MARKERS !== 'undefined') {
                targetTileCap.marker = AI_MARKERS[ownerId] || AI_MARKERS['P1'];
            }

            capturer.currentAP -= 1; 
            try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
            console.log(`[CAPTURE] ${capturer.name} captured relay! Tile owner: ${targetTileCap.owner}`);
            
            // =========================================================
            // 🚨 BAGO: REFRESH AURA ENGINE
            // =========================================================
            // I-update agad ang aura para mag-recalculate ang signal coverage!
            if (typeof updateMapAuras === 'function') {
                updateMapAuras();
            }

            if (typeof drawMap === 'function') drawMap();
        }
        
        gameState.mode = 'IDLE';
        gameState.selectedUnits = [];
    }
    else if (option.id === 'BUILD') {
        console.log("--- 🏗️ SYSTEM: TARGETING BUILD LOCATION! ---");
        
        gameState.selectedUnits = option.data; 

        gameState.mode = 'BUILD_TARGETING';
        gameState.startC = gameState.cursorC;
        gameState.startR = gameState.cursorR;
        gameState.buildZone = []; 
        gameState.invalidBuildZone = []; // 🚨 Listahan ng mga bawal na tiles!

        // Bawal na mag-build sa mismong sentro (tinatayuan ng unit)!
        gameState.invalidBuildZone.push({ c: gameState.startC, r: gameState.startR });

        // ==============================================================================
        // 🚨 1. I-HIGHLIGHT ANG 7-HEX TERRITORY SA PALIGID NG LAHAT NG PROGRAM HUBS
        // ==============================================================================
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r]?.[c];
                
                // Kung may nakatayong garrison/hub dito
                if (tile && tile.structure && tile.structure.isGarrison) {
                    
                    let radius = 6; 
                    for (let hr = -radius; hr <= radius; hr++) {
                        for (let hc = -radius; hc <= radius; hc++) {
                            let tr = r + hr;
                            let tc = c + hc;
                            
                            if (tr >= 0 && tr < GRID_CFG.TOTAL_ROWS && tc >= 0 && tc < GRID_CFG.TOTAL_COLS) {
                                if (typeof getDistance === 'function' && getDistance(c, r, tc, tr) < 7) {
                                    if (!gameState.invalidBuildZone.some(t => t.c === tc && t.r === tr)) {
                                        gameState.invalidBuildZone.push({ c: tc, r: tr });
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // ==============================================================================
        // 🚨 2. BAGO: KILALANIN KUNG ANONG FACTION ANG GAMIT NG PLAYER
        // ==============================================================================
        let currentPlayerObj = gameState.playerSetup.find(p => p.id === gameState.currentPlayer);
        let isBugFamily = currentPlayerObj && currentPlayerObj.family && currentPlayerObj.family.id === 'BUG';

        // ==============================================================================
        // 🚨 3. SETUP TARGET NEIGHBORS (Pagsala kung valid o bawal)
        // ==============================================================================
        let neighbors = getNeighbors(gameState.startC, gameState.startR);
        neighbors.forEach(n => {
            let targetTile = mapData[n.r]?.[n.c];
            
            if (targetTile) {
                let isRelayTile = targetTile.type === T_TYPE.RELAY || (targetTile.type && targetTile.type.name === 'RELAY');

                // ❌ RULE A: Bawal kung may nakatayo na o Relay tile ito
                if (targetTile.structure || isRelayTile) return; 

                // ❌ RULE B: TERRAIN RULES (BUG vs NORMAL)
                if (isBugFamily) {
                    // BUG FACTON: Bawal kung HINDI FOREST
                    if (targetTile.type !== T_TYPE.FOREST) return;
                } else {
                    // NORMAL FACTION: Bawal sa Void, Sea, Mountain, at Forest
                    if (targetTile.type === T_TYPE.VOID || 
                        targetTile.type === T_TYPE.SEA || 
                        targetTile.type === T_TYPE.MOUNTAIN || 
                        targetTile.type === T_TYPE.FOREST) {
                        return;
                    }
                }

                // ❌ RULE C: Bawal kung nasagasaan ng 7-hex aura ng ibang hub
                if (gameState.invalidBuildZone.some(t => t.c === n.c && t.r === n.r)) return;

                // ✅ KUNG LUSOT SA LAHAT, GAWING GREEN ZONE (Valid!)
                gameState.buildZone.push({ c: n.c, r: n.r });
            }
        });

        console.log(`[BUILD] Valid Green Zones: ${gameState.buildZone.length} | Invalid Orange Zones: ${gameState.invalidBuildZone.length}.`);
    }
    else if (option.id === 'CONNECT') {
        gameState.mode = 'CONNECT_SELECT_MAIN'; // Lilipat sa Select Main mode
        gameState.unitIndex = 0;
        gameState.connectMainIndex = -1; // Reset natin yung hawak nating unit index
    }
    else if (option.id === 'MOVE_SINGLE') {
        gameState.selectedUnits = [option.data]; 
        setupTargetingMode();
    }
}

/**
 * 🖱️ INPUT HANDLER: Selection Logic
 */
function handleUnitSelection(row, col) {
    if (gameState.mode !== 'IDLE' || gameState.currentPlayer !== gameState.myPlayerId) return;

    const tile = mapData[row] ? mapData[row][col] : null;
    if (!tile || !tile.units || tile.units.length === 0) return;

    // Kunin ang top unit
    const selectedUnit = tile.units[0];
    
    // 🚨 Check kung akin ba ang unit bago i-select
    if (selectedUnit.owner !== gameState.myPlayerId) {
        console.log("[INPUT] Hindi mo unit ito!");
        return;
    }

    gameState.selectedUnits = [selectedUnit];
    gameState.cursorC = col;
    gameState.cursorR = row;
    
    console.log(`[INPUT] Unit Selected: ${selectedUnit.name}`);
    
    // Dito mo i-trigger ang range visualization kung meron ka
    // setupTargetingMode(); 
}

// =========================================================================
// 🔋 TARGETING MODE SETUP PARA SA SUPPLY SHARING
// =========================================================================
function setupTargetingModeForSupply() {
    gameState.mode = 'SUPPLY_TARGETING';
    gameState.startC = gameState.cursorC;
    gameState.startR = gameState.cursorR;
    gameState.supplyZone = []; 

    let supplier = gameState.selectedUnits.find(u => u.canSupply && u.supplyPoints > 0 && u.currentAP > 0);
    if (!supplier) return;

    // Kunin ang mga katabing tiles (Range 1)
    let neighbors = getNeighbors(gameState.startC, gameState.startR);
    
    neighbors.forEach(n => {
        let targetTile = mapData[n.r]?.[n.c];
        if (!targetTile) return;

        let isValidTarget = false;

        // 🚨 RULE 1: Check kung may Structure/Warship na kulang sa SP
        if (targetTile.structure && targetTile.structure.owner === gameState.currentPlayer) {
            if (targetTile.structure.supplyPoints !== undefined && targetTile.structure.supplyPoints < targetTile.structure.maxSupplyPoints) {
                isValidTarget = true;
            }
        }

        // 🚨 RULE 2: Check kung may Kakampi sa tile na kulang sa SP, BAT, o Ammo
        if (targetTile.units && targetTile.units.length > 0) {
            targetTile.units.forEach(u => {
                if (u.owner !== gameState.currentPlayer) return; // Kakampi lang!

                // A. Kailangan ng SP (Isa ring warship/supply unit)
                if (u.supplyPoints !== undefined && u.supplyPoints < u.maxSupplyPoints) {
                    isValidTarget = true;
                }
                
                // B. Normal Combat Unit: Kailangan ng Battery o Ammo
                if (u.unitFunction === 'combat') {
                    let needsBat = u.currentBAT < u.maxBAT;
                    let activeWpn = u.weaponConnect ? (u.weaponConnect.weapon || u.weaponConnect.weaponPayload) : u.weapon;
                    
                    // Kung walang activeWpn string man o object, hanapin ang default
                    let resolvedWpn = activeWpn;
                    if (typeof activeWpn === 'string' && typeof WEAPON_LIB !== 'undefined') resolvedWpn = WEAPON_LIB[activeWpn];

                    let needsAmmo = resolvedWpn && resolvedWpn.maxAmmo !== undefined && resolvedWpn.currentAmmo < resolvedWpn.maxAmmo;
                    
                    if (needsBat || needsAmmo) isValidTarget = true;
                }
            });
        }

        if (isValidTarget) {
            gameState.supplyZone.push({ c: n.c, r: n.r });
        }
    });

    console.log(`[SUPPLY] Nakahanap ng ${gameState.supplyZone.length} valid targets sa paligid.`);
    
    if (gameState.supplyZone.length === 0) {
        console.log("[SUPPLY] Walang kakampi na nangangailangan ng supply sa paligid.");
        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
        gameState.mode = 'IDLE'; // Cancel if walang mapasa-han
        gameState.selectedUnits = [];
    }
}

// =========================================================================
// 🎯 TARGETING MODE SETUP (UPGRADED SQUAD & SOLO RANGE FIX)
// =========================================================================

function setupTargetingMode() {
    // PARA SAAN: Nag-sesetup ng pag-galaw bago tawagin ang A* Pathfinding.
    gameState.mode = 'TARGETING';
    gameState.startC = gameState.cursorC;
    gameState.startR = gameState.cursorR;
    
    // 🛠️ UPGRADE: Imbis na buong tile data ang ipasa, ipapasa na natin kung ano yung SPECIFIC 
    // na nasa gameState.selectedUnits. (Kung solo move, 1 lang laman nito; kung all, buong squad).
    let hardcoreRange = 0;
    if (gameState.selectedUnits && gameState.selectedUnits.length > 0) {
        hardcoreRange = getSquadMovementRange(gameState.selectedUnits);
    }

    // 🚨 3. CANCEL KUNG WALANG RANGE
    if (hardcoreRange === 0) {
        console.log("[MOVE] Hindi na makakagalaw. 0 MP/BAT na ang selected unit/squad.");
        gameState.mode = 'IDLE';
        return;
    }

    console.log(`[TARGETING] Setup kumpleto! Max Move Zone limit: ${hardcoreRange} tiles.`);

    // 🚨 4. IPASA ANG HARDCORE RANGE SA MOVE ZONE GENERATOR
    gameState.moveZone = calculateValidMoveZone(gameState.startC, gameState.startR, hardcoreRange, gameState.selectedUnits);
}

function setupTargetingModeForAttack() {
    gameState.mode = 'ATTACK_TARGETING';
    gameState.startC = gameState.cursorC;
    gameState.startR = gameState.cursorR;

    // 🚨 UPGRADED: IPAPASA NA NATIN ANG BUONG SQUAD IMBIS NA [0] LANG!
    if (typeof getAttackableTiles === 'function') {
        gameState.attackZone = getAttackableTiles(gameState.startC, gameState.startR, gameState.selectedUnits);
    } else {
        gameState.attackZone = [];
    }

    console.log(`[TARGETING] Attack Range Activated! Nakahanap ng ${gameState.attackZone.length} attackable tiles.`);
}

// =========================================================================
// 🚨 [PALITAN ITO] CONTROL.JS: openStructureMenu
// =========================================================================
function openStructureMenu(structure) {
    gameState.mode = 'STRUCTURE_MENU';
    gameState.structMenuIndex = 0;
    gameState.selectedStructure = structure;
    
    // 🛡️ TCG CORE: Siguraduhing may Arrays ang Base para sa paggawa ng unit (Max 5 rules)
    if (!gameState.selectedStructure.productionQueue) gameState.selectedStructure.productionQueue = [];
    if (!gameState.selectedStructure.container) gameState.selectedStructure.container = [];

    // 🚨 BASE MENU OPTIONS
    gameState.structOptions = [
        { id: 'HUB', label: 'HUB' },
        { id: 'ORG', label: 'ORG' },
        { id: 'CREATE', label: 'CREATE' },
        { id: 'DOTEXE', label: 'dotEXE' },
        { id: 'CONTAINER', label: 'CONTAINER' }
    ];

    // ==========================================================
    // 🚨 TECH CHECKER: Lalabas lang ang CLOUD MRKT kung na-research na
    // ==========================================================
    let menuOwner = gameState.currentPlayer;
    if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(menuOwner)) {
        menuOwner = gameState.myPlayerId || 'P1'; 
    }
    
    // 🚨 ANG FIX: Hahanapin natin si Player sa setup, at kukunin ang 'unlockedTechs' niya!
    let pObj = gameState.playerSetup.find(p => p.id === menuOwner);
    let playerTechs = (pObj && pObj.unlockedTechs) ? pObj.unlockedTechs : [];

    // Titingnan na niya ngayon sa tamang array kung nandun si 'tech_server_market'
    if (playerTechs.includes('tech_server_market')) {
        gameState.structOptions.push({ id: 'CLOUD_MRKT', label: 'CLOUD MRKT' });
        console.log(`[STRUCTURE] Cloud Market is unlocked and accessible!`);
    }

    // Isama ang EXIT sa pinakadulo palagi
    gameState.structOptions.push({ id: 'EXIT', label: 'EXIT' });
    
    console.log(`[STRUCTURE] Binuksan ang control panel para sa ${structure.name}`);
}

// =========================================================================
// 🔘 ACTION BUTTONS (A & B) LOGIC - UPGRADED TO SWITCH STATEMENT
// =========================================================================

function pressA() {
    if (typeof playUISound !== 'undefined') playUISound(UI_SFX.CONFIRM);
    console.log("[UI] Confirm button (A) pressed.");
    // =========================================================================
    // 🚨 GLOBAL LOCKS: BAWAL PUMINDOT NG 'A' BUTTON KAPAG:
    // =========================================================================
    if (gameState.mode === 'ANIMATING') {
        console.log("[LOCK] ⚔️ May ongoing battle sequence! Naka-disable muna ang A button.");
        return; 
    }
    if (
        gameState.mode === 'ENEMY_TURN' ||
        gameState.mode === 'MP_WAITING'
    ) {
        console.log(`[LOCK] Turn locked. Current Mode = ${gameState.mode}`);
        return;
    }

    // Gagamit tayo ng Switch para mas mabilis hanapin at hindi mahaba ang if-else chains.
    switch (gameState.mode) {
        case 'ACCOUNT_DETAILS':
            if (gameState.accountMenuIndex === 0) {
                // CHANGE NAME
                console.log("[ACCOUNT] Change Name selected.");
                triggerNameChangeUI(); 
            } 
            else if (gameState.accountMenuIndex === 1) {
                // BACK
                console.log("[ACCOUNT] Back selected. Returning to Title.");
                gameState.mode = 'TITLE_SCREEN';
                gameState.accountMenuIndex = 0; // Reset
            }
            else if (gameState.accountMenuIndex === 2) {
                // LOGOUT
                console.log("[ACCOUNT] Logout selected.");
                if (window.auth) {
                    window.auth.signOut().then(() => {
                        console.log("Logged out successfully.");
                        gameState.isLoggedIn = false;
                        gameState.myUserId = null;
                        if (typeof updateMenuOptions === 'function') updateMenuOptions();
                        gameState.mode = 'TITLE_SCREEN';
                    });
                }
            }
            break;
        case 'TITLE_SCREEN':
        case 'TITLE_LOAD_SELECT':
        case 'TITLE_LOAD_ACTION':
        case 'TITLE_LOBBY':
        case 'MP_MENU':          // <--- DITO ANG FIX
        case 'MP_MY_GAMES':      // <--- DITO ANG FIX
        case 'MP_JOIN_BROWSER':    
            if (typeof handleTitleInput === 'function') handleTitleInput('CONFIRM');
            break;
        
        case 'REPLAY_PROMPT':
            if (gameState.replayChoice === 0) {
                console.log("[SYSTEM] Replay initiated by player!");
                // Note: Ang pag-set ng 'ANIMATING' ay naka-handle na sa loob ng playReplay
                if (typeof playReplay === 'function') {
                    // I-pass mo yung opponentLogs na galing sa remoteData
                    playReplay(gameState.opponentLogs); 
                }
            } else {
                console.log("[SYSTEM] Replay skipped.");
                
                // 🚨 STAGE CLEANUP: Ilitaw ang totoong data kasi nai-skip ang replay!
                if (typeof cleanupReplayStage === 'function') cleanupReplayStage();
                
                gameState.mode = 'IDLE'; 
                gameState.opponentLogs = []; // Linisin ang memory!
            }
            break;

        case 'IDLE':
            const tile = mapData[gameState.cursorR]?.[gameState.cursorC];
            
            let currentVision = 2;
            // Support both the per-player vision map and the flattened map used by
            // some multiplayer snapshots. Enemy STATUS is allowed only at vision 2.
            const viewerId = gameState.myPlayerId || gameState.currentPlayer || 'HUMAN';
            const visionMap = gameState.visionMap?.[viewerId] || gameState.visionMap;
            if (visionMap?.[gameState.cursorR] && !window.DEV_GOD_MODE) {
                currentVision = visionMap[gameState.cursorR][gameState.cursorC] ?? 0;
            }

            // PRIORITY 1: Check kung may nakatayong UNIT
            if (tile && tile.units && tile.units.length > 0) {
                
                // 🚨 FIX: I-check kung kalaban (Hindi kaparehas ng Identity mo)
                if (tile.units[0].owner !== gameState.myPlayerId) {
                    
                    // 🚨 FOG OF WAR ANTI-CHEAT 🚨
                    // Only allow inspection if vision is 2 (Fully visible) OR if the tile is a radar Ping (meaning they were scanned)
                    let isPinged = false;
                    let myRadarId = gameState.myPlayerId || 'HUMAN';
                    if (gameState.radarPings && gameState.radarPings[myRadarId]) {
                        isPinged = gameState.radarPings[myRadarId].some(ping => ping.c === gameState.cursorC && ping.r === gameState.cursorR);
                    }

                    if (currentVision < 2 && !window.DEV_GOD_MODE) {
                        console.log("[LOCK] 🌫️ Nakatago sa fog ang unit na ito. Hindi mo ma-inspect!");
                        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                        return; 
                    }

                    console.log(`\n--- 🕵️ SPY REPORT: TARGET ACQUIRED ---`);
                    console.log(`➔ MAIN: [${tile.units[0].name}] | HP: ${tile.units[0].currentHP} | BAT: ${tile.units[0].currentBAT}`);
                    
                    let inspectList = [];
                    
                    if (tile.units[0].cargoSlot !== undefined) {
                        inspectList.push(tile.units[0]);
                        
                        let cargoCount = tile.units[0].cargo ? tile.units[0].cargo.length : 0;
                        console.log(`➔ CAPACITY: 📦 ${cargoCount} / ${tile.units[0].cargoSlot}`);
                        
                        if (cargoCount > 0) {
                            tile.units[0].cargo.forEach(c => {
                                inspectList.push(c);
                                console.log(`   ↳ PASSENGER: ${c.name} (Func: ${c.unitFunction.toUpperCase()})`);
                            });
                        }
                    } else {
                        inspectList = [...tile.units];
                        inspectList.forEach(u => console.log(`➔ SQUAD MEM: ${u.name}`));
                    }
                    
                    // Same action-menu/status UI as friendly units, but with
                    // STATUS and CANCEL only (defined in openEnemyInspectionMenu).
                    openEnemyInspectionMenu(tile.units);
                    return; 
                }

                // KUNG KAKAMPI: Open Normal Action Menu
                console.log("[MENU] Player Squad na-detect. Binubuksan ang Action Menu.");
                openActionMenu(tile.units);
            }
            // PRIORITY 2: Check kung may STRUCTURE
            else if (tile && tile.structure) {
                // 🚨 FIX: I-check ang Structure Owner kung ikaw (myPlayerId)
                if (tile.structure.owner === gameState.myPlayerId || tile.structure.owner === gameState.currentPlayer) {
                    openStructureMenu(tile.structure);
                } else {
                    console.log("[INSPECT] Hindi sa'yo ang structure na ito!");
                }
            }
            break;

        case 'MENU':

            // 🚨 DEPLOYMENT LOGIC (Pag pinili mo yung unit sa kanan)
            if (gameState.menuFocus === 'UNIT_LIST') {
                // Enemy inspection never allows selecting a unit for movement.
                if (gameState.isEnemyInspection) {
                    gameState.menuFocus = 'ACTION';
                    return;
                }
                let targetTile = mapData[gameState.cursorR][gameState.cursorC];
                let topUnit = targetTile.units[0];
                let selectedUnit = null;

                // 🚨 KUNIN ANG TAMA NA UNIT (WARSHIP MAN O CARGO)
                if (topUnit && topUnit.cargoSlot !== undefined) {
                    if (gameState.unitIndex === 0) selectedUnit = topUnit;
                    else selectedUnit = topUnit.cargo[gameState.unitIndex - 1]; // -1 kasi index 0 ang Warship
                } else {
                    selectedUnit = targetTile.units[gameState.unitIndex];
                }

                if (!selectedUnit) return;

                // Rest checks (Bawal ilabas kung kaloload lang o pagod)
                if (selectedUnit.currentMovePoints <= 0) {
                    console.log("[ERROR] Wala nang Move Points ang unit na ito!"); return;
                }
                if (selectedUnit.restState) {
                    console.log("[ERROR] Nagpapahinga pa ito sa loob! (Wait for next turn)"); return;
                }

                // 🚀 INITIATE SOLO MOVE / DEPLOYMENT
                gameState.selectedUnits = [selectedUnit]; 
                let range = getSquadMovementRange(gameState.selectedUnits);
                
                if (range > 0) {
                    let zoneData = calculateValidMoveZone(gameState.cursorC, gameState.cursorR, range, gameState.selectedUnits);
                    gameState.moveZone = zoneData;
                    gameState.mode = 'TARGETING';
                    gameState.startC = gameState.cursorC;
                    gameState.startR = gameState.cursorR;
                    
                    try { let uiSfx = new Audio('assets/sound/Blip2.ogg'); uiSfx.volume = 0.5; uiSfx.play(); } catch(e){}
                }
                return;
            }

            // -------------------------------------------------------------------------
            // Dito papasok ang Contextual Navigation.
            // 🖼️ UI GUIDE: Dito pwede i-trigger ang pag-slide ng 'menu_bg.png' sa screen.
            // -------------------------------------------------------------------------
            if (gameState.menuFocus === 'ACTION') {
                const selectedOption = gameState.menuOptions[gameState.menuIndex];
                console.log(`[ACTION MENU] In-execute ang command: ${selectedOption.id}`);
                executeMenuAction(selectedOption);
            } 
            else if (gameState.menuFocus === 'UNIT_LIST') {
                const tileList = mapData[gameState.cursorR]?.[gameState.cursorC];
                if (tileList && tileList.units[gameState.unitIndex]) {
                    console.log(`[SOLO MOVE] Setup targeting para kay: ${tileList.units[gameState.unitIndex].name}`);
                    gameState.selectedUnits = [tileList.units[gameState.unitIndex]];
                    setupTargetingMode();
                } else {
                    console.error("[ERROR] Walang makitang unit sa array data para i-move!");
                }
            }
            break;

        case 'STRUCTURE_MENU':
            const selectedStructOpt = gameState.structOptions[gameState.structMenuIndex];
            console.log(`[STRUCTURE MENU] Pinili ang command: ${selectedStructOpt.id}`);
            
            // 🚨 STATE TRANSITIONS PARA SA MGA STRUCTURE PANELS
            if (selectedStructOpt.id === 'EXIT') {
                gameState.mode = 'IDLE';
            } else if (selectedStructOpt.id === 'HUB') {
                gameState.mode = 'STRUCT_HUB';
            } else if (selectedStructOpt.id === 'ORG') {
                gameState.mode = 'STRUCT_ORG';
                gameState.orgIndex = 0;
            } else if (selectedStructOpt.id === 'CREATE') {
                gameState.mode = 'STRUCT_CREATE_FILTER';
            } else if (selectedStructOpt.id === 'DOTEXE') {
                gameState.mode = 'STRUCT_DOTEXE';
                gameState.dotexeIndex = 0;
                
                let menuOwner = gameState.currentPlayer;
                if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(menuOwner)) {
                    menuOwner = gameState.myPlayerId || 'P1'; 
                }
                
                gameState.dotexeList = getAvailableTechs(menuOwner);
                console.log(`[DOTEXE] Loaded ${gameState.dotexeList.length} protocols.`);
            } else if (selectedStructOpt.id === 'CONTAINER') {
                gameState.mode = 'STRUCT_CONTAINER';
                gameState.containerIndex = 0;
            } 
            // 🚨 BAGO: ANG CLOUD MARKET SYSTEM STATE
            else if (selectedStructOpt.id === 'CLOUD_MRKT') {
                gameState.mode = 'STRUCT_CLOUD_MRKT';
                gameState.cloudMrktIndex = 0;
                
                // Tatawagin natin mamaya yung logic na nagre-refresh at kumukuha ng stock
                if (typeof getCloudMarketStock === 'function') {
                    gameState.cloudMrktList = getCloudMarketStock();
                    console.log(`[CLOUD MRKT] Loaded ${gameState.cloudMrktList.length} units from the market.`);
                } else {
                    // Fallback kung hindi pa nagagawa yung function
                    gameState.cloudMrktList = []; 
                    console.log("[CLOUD MRKT] System not yet initialized.");
                }
            }
            break;

        case 'STRUCT_CLOUD_MRKT': {
            const marketItem = gameState.cloudMrktList[gameState.cloudMrktIndex];
            const activeStruct = gameState.selectedStructure;

            if (!marketItem || marketItem.stock <= 0) {
                console.log("[MARKET] ❌ Out of stock!");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                break;
            }

            // 1. 🚨 QUEUE CAPACITY CHECK (Max 5 slots)
            const unitJobsCount = activeStruct.productionQueue.filter(job => !job.isTech).length;
            if (unitJobsCount >= 5) {
                console.log("[MARKET] ❌ Puno na ang Production Queue!");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                break;
            }

            // 2. 💰 ECONOMY CHECK
            if (gameState.playerBits >= marketItem.currentPrice) {
                // Kaltasan ang banko
                gameState.playerBits -= marketItem.currentPrice;
                marketItem.stock -= 1;

                // 3. 🚨 IDENTITY RESOLVER
                let resolvedOwner = gameState.currentPlayer;
                if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(resolvedOwner)) {
                    resolvedOwner = gameState.myPlayerId || 'P1'; 
                }

                let newUnit = JSON.parse(JSON.stringify(marketItem.unit));
                newUnit.owner = resolvedOwner; 
                newUnit.turnCost = 1; 

                // =================================================================
                // 🧬 4. FACTION BOOST INJECTION (BAGO!)
                // =================================================================
                let pObj = gameState.playerSetup.find(p => p.id === resolvedOwner);
                let playerFaction = (pObj && pObj.family) ? pObj.family.id : null;
                
                if (typeof applyFamilyBoosts === 'function' && playerFaction) {
                    newUnit = applyFamilyBoosts(newUnit, playerFaction);
                }

                // =================================================================
                // 🔧 5. TECH MODIFIER INJECTION 
                // =================================================================
                if (typeof applyTechModifiersToUnit === 'function') {
                    newUnit = applyTechModifiersToUnit(newUnit, resolvedOwner);
                }

                // 6. Pila sa Pábrika
                activeStruct.productionQueue.push({
                    unit: newUnit,
                    isTech: false,
                    turnsLeft: 1
                });

                console.log(`[MARKET] ✅ Purchased ${newUnit.name} for ${marketItem.currentPrice} BITS! Faction: ${playerFaction || 'NONE'}`);
                try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            } else {
                console.log("[MARKET] ❌ Kulang ang BITS!");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
            }
            break;
        }
           
        case 'STRUCT_DOTEXE':
            if (gameState.dotexeList && gameState.dotexeList.length > 0) {
                const selectedTech = gameState.dotexeList[gameState.dotexeIndex];
                const activeStruct = gameState.selectedStructure;

                // 🚨 RULE 1: Check kung may laman na ang dedicated research slot
                const isAlreadyResearching = activeStruct.researchJob != null;
                
                if (isAlreadyResearching) {
                    console.log("[ERROR] Isang Protocol lang ang pwedeng i-research kada Program Hub!");
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                }
                // 🚨 RULE 2: DATA CURRENCY CHECK
                else if (gameState.playerData >= selectedTech.costData) {
                    
                    // 1. KALTASAN ANG DATA (Bawasan ang player data)
                    gameState.playerData -= selectedTech.costData;
                    
                    // 2. ILAGAY SA DEDICATED RESEARCH SLOT
                    activeStruct.researchJob = {
                        isTech: true,
                        techId: selectedTech.id,
                        unit: selectedTech,
                        turnsLeft: selectedTech.costTurn
                    };

                    console.log(`[DOTEXE] Pumasok sa research slot ang tech: ${selectedTech.name}. DATA left: ${gameState.playerData}`);
                    try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                    
                    // I-refresh ang listahan kasi baka nabili na niya o hindi na available
                    let menuOwner = gameState.currentPlayer;
                    if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(menuOwner)) menuOwner = gameState.myPlayerId || 'P1'; 
                    gameState.dotexeList = getAvailableTechs(menuOwner);
                    
                } else {
                    console.log("[ERROR] Kulang ang DATA para sa Protocol na ito!");
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                }
            }
            break;
        case 'STRUCT_CONTAINER':
            const container = gameState.selectedStructure.container;
            if (container && container.length > 0) {
                gameState.deployUnitIndex = gameState.containerIndex;
                const unitToDeploy = container[gameState.deployUnitIndex];
                
                // =====================================================================
                // 🚨 BAGONG RULE: CHECK KUNG NAKA-REST STATE
                // =====================================================================
                if (unitToDeploy.restState) {
                    console.log(`[ERROR] 🛑 Hindi pwede i-deploy! Si ${unitToDeploy.name} ay naka-rest state pa.`);
                    
                    // 🎵 AUDIO: Play Error Sound (Optional)
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                    return; // I-cancel ang proseso! Wag ituloy sa DEPLOY_TARGETING.
                }

                gameState.deployingUnit = unitToDeploy;
                
                console.log(`[CONTAINER] Preparing to deploy: ${unitToDeploy.name} (Size: ${unitToDeploy.size || 'S'})`);
                
                gameState.mode = 'DEPLOY_TARGETING';
                
                // 🚨 FIX: Ibinalik natin sa cursorC at cursorR!
                gameState.startC = gameState.cursorC; 
                gameState.startR = gameState.cursorR; 
                gameState.deployZone = [];
                
                // Kalkulahin ang move range gamit ang na-fix na coordinates!
                const tempMP = unitToDeploy.movePoints;
                const moveData = calculateValidMoveZone(gameState.startC, gameState.startR, tempMP, [unitToDeploy]);
                gameState.moveData = moveData; 

                // =========================================================================
                // 🚨 FIX: I-update ang loop para maging compatible sa Object/Integer keys
                // =========================================================================
                if (moveData && moveData.visited) {
                    const WIDTH = GRID_CFG.TOTAL_COLS; // Importante ito para sa math!

                    // Gamitin ang Object.entries para maging array na pwedeng i-forEach
                    Object.entries(moveData.visited).forEach(([key, cost]) => {
                        
                        // 🚨 FIX: I-convert ang integer key pabalik sa c at r
                        let k = Number(key);
                        let r = Math.floor(k / WIDTH);
                        let c = k % WIDTH;

                        // Skip kung start tile
                        if (c === gameState.startC && r === gameState.startR) return;

                        const targetTile = mapData[r]?.[c];
                        const canFit = canUnitFitInTile(targetTile, unitToDeploy.size || 'S');

                        if (targetTile && canFit) {
                            gameState.deployZone.push({ c: c, r: r, cost: cost });
                        }
                    });
                }
                console.log(`[DEPLOY DEBUG] Total valid tiles found: ${gameState.deployZone.length}`);

                if (gameState.deployZone.length === 0) {
                    console.log("[ERROR] Walang kasya na tile sa paligid!");
                    gameState.mode = 'STRUCT_CONTAINER';
                }
            } else {
                console.log("[ERROR] Walang laman ang container!");
            }
            break;

        case 'DEPLOY_TARGETING':
            // 1. Hanapin sa deployZone (gamit string key para iwas reference issue)
            const validDeploy = gameState.deployZone.find(t => t.c === gameState.cursorC && t.r === gameState.cursorR);
            
            if (validDeploy) {
                const targetTile = mapData[gameState.cursorR]?.[gameState.cursorC];
                const unitToDeploy = gameState.deployingUnit;

                // 🚨 FINAL OCCUPANCY CHECK: Ito ang guard mo para hindi mag-overflow
                if (!canUnitFitInTile(targetTile, unitToDeploy.size || 'S')) {
                    console.log("[ERROR] Puno na ang tile na yan! Hindi kasya ang unit.");
                    return;
                }

                // Hugutin ang unit sa container
                const finalUnit = gameState.selectedStructure.container.splice(gameState.deployUnitIndex, 1)[0];
                
                // FIX OWNERSHIP:
                finalUnit.owner = gameState.currentPlayer; 
                delete finalUnit.replayVisualHidden;
                
                // 🚨 CRITICAL UID FIX: Bigyan ng UID ang bagong deploy na unit!
                if (!finalUnit.uid) finalUnit.uid = "UID_" + Math.random().toString(36).substr(2, 9);
                
                // 🚨 Para hindi mag-conflict sa WIDTH sa taas (scope issue), ginawa nating WIDTH_D
                const WIDTH_D = GRID_CFG.TOTAL_COLS; 
                const targetKey_D = (gameState.cursorR * WIDTH_D) + gameState.cursorC;

                if (gameState.moveData && gameState.moveData.visited[targetKey_D] !== undefined) {
                    const batCost = gameState.moveData.visited[targetKey_D];
                    
                    finalUnit.currentBAT -= batCost;
                    if (finalUnit.currentBAT < 0) finalUnit.currentBAT = 0;
                    
                    console.log(`[🔋 BATTERY] Nabawasan ng ${batCost} BAT.`);
                }
                finalUnit.currentMovePoints = 0; // Commited na sa tile
                
                // Ilapag sa base (Temporary para mag-start ang walk)
                const baseTile = mapData[gameState.startR][gameState.startC];
                if (!baseTile.units) baseTile.units = [];
                baseTile.units.push(finalUnit);
                
                // ANIMATE WALK OUT (Gamit ang cached path)
                const path = reconstructPath(gameState.moveData.cameFrom, gameState.cursorC, gameState.cursorR, gameState.startC, gameState.startR);
                
                if (typeof logAction === 'function') {
                    logAction('DEPLOY', {
                        c: gameState.cursorC, 
                        r: gameState.cursorR,
                        from: { c: gameState.startC, r: gameState.startR }, 
                        path: path, 
                        unitIds: [finalUnit.uid], // 👈 FIX: Gamitin ang UID ni finalUnit!
                        unitNames: [finalUnit.name] // 👈 FIX: Ginamit din ang finalUnit.name!
                    });
                }

                // isReplay = false, skipLog = true!
                startUnitAnimation(path, [finalUnit], gameState.startC, gameState.startR, false, true);
                
                // 🚨 BAGO: Hintayin matapos ang animation bago mag-cleanup at mag-update ng Vision
                const waitDeployAnim = () => new Promise(resolve => {
                    let check = setInterval(() => {
                        if (activeAnim === null) {
                            clearInterval(check);
                            resolve();
                        }
                    }, 100);
                });

                waitDeployAnim().then(() => {
                    gameState.mode = 'IDLE';
                    gameState.deployZone = [];
                    gameState.deployingUnit = null;
                    gameState.moveData = null; 
                    gameState.startC = -1; 
                    gameState.startR = -1;
                    
                    updateAllVision(); // Refresh Fog of War
                    // 🚨 DITO ISINGIT PRE!
                    // Pagka-deploy na pagka-deploy, recalculate agad ng Aura Buffs
                    if (typeof updateMapAuras === 'function') {
                        updateMapAuras();
                    }
                });
                
            } else {
                // Debug: Bakit hindi valid?
                console.log(`[ERROR] Tile [${gameState.cursorC}, ${gameState.cursorR}] is not in deployZone!`);
                console.log("Current deployZone:", gameState.deployZone);
            }
            break;

        case 'ARRANGING':
            if (gameState.selectedSwapIndex === -1) {
                console.log(`[ARRANGE] Hinawakan ang unit sa index: ${gameState.menuIndex}`);
                gameState.selectedSwapIndex = gameState.menuIndex;
            } else {
                console.log(`[ARRANGE] Nag-swap ang Index ${gameState.selectedSwapIndex} at Index ${gameState.menuIndex}`);
                let idx1 = gameState.selectedSwapIndex;
                let idx2 = gameState.menuIndex;
                
                // 🚨 1. KUNIN ANG LUMANG ORDER AT IDs (Kaluluwa Tracker!)
                let oldOrderIds = [...gameState.arrangeUnits].map(u => u.id);
                let oldUnitId = gameState.arrangeUnits[idx1].id;
                let newUnitId = gameState.arrangeUnits[idx2].id;
                
                // 🚨 2. GAWIN ANG LOKAL NA SWAP
                let temp = gameState.arrangeUnits[idx1];
                gameState.arrangeUnits[idx1] = gameState.arrangeUnits[idx2];
                gameState.arrangeUnits[idx2] = temp;
                
                // 🚨 3. KUNIN ANG BAGONG ORDER
                let newOrderIds = [...gameState.arrangeUnits].map(u => u.id);
                
                // 🚨 4. I-LOG SA CLOUD GAMIT ANG EXACT IDs!
                if (typeof logAction === 'function') {
                    logAction('ARRANGE', {
                        c: gameState.cursorC,
                        r: gameState.cursorR,
                        oldFrontId: oldUnitId,     // Sino ang orihinal
                        newFrontId: newUnitId,     // Sino ang pumalit
                        oldOrderIds: oldOrderIds,  // Hitsura bago mag-swap
                        newOrderIds: newOrderIds   // Hitsura pagkatapos mag-swap
                    });
                }
                
                gameState.selectedSwapIndex = -1; 

                // 🚨 5. I-LOCK ANG UI AT I-PLAY ANG CARD SHUFFLE ANIMATION!
                let prevMode = gameState.mode; // I-save kung anong menu ka (ARRANGING)
                gameState.mode = 'ANIMATING';
                
                if (typeof executeArrangeAnimation === 'function') {
                    executeArrangeAnimation(gameState.cursorC, gameState.cursorR, oldUnitId, newUnitId, newOrderIds, false)
                    .then(() => {
                        gameState.mode = prevMode; // Ibalik ang control sa player
                        console.log("[ARRANGE] Card Shuffle complete!");
                    });
                } else {
                    gameState.mode = prevMode; // Fallback kung wala yung animation
                }
            }
            break;

        case 'TARGETING':
            const WIDTH = GRID_CFG.TOTAL_COLS;
            // 🚨 FIX: Use the same math (r * WIDTH + c) as in AStarPath.js
            const targetKey = (gameState.cursorR * WIDTH) + gameState.cursorC;

            // 🚨 FIX: Use Object access ([key] !== undefined) instead of .has()
            if (gameState.moveZone && gameState.moveZone.visited[targetKey] !== undefined) {
                
                // 🚨 FIX: Pass the new integer-based keys to reconstructPath
                const path = reconstructPath(
                    gameState.moveZone.cameFrom, 
                    gameState.cursorC, gameState.cursorR, 
                    gameState.startC, gameState.startR
                );

                if (path.length > 0) {
                    console.log("[TARGETING] Valid tile. S-start ang unit animation...");
                    
                    // 🚨 FIX: Access the value directly using brackets
                    const batCost = gameState.moveZone.visited[targetKey];
                    
                    gameState.selectedUnits.forEach(u => {
                        u.currentBAT -= batCost;
                        if (u.currentBAT < 0) u.currentBAT = 0;
                        u.currentMovePoints = 0; 
                    });
                    
                    startUnitAnimation(path, gameState.selectedUnits, gameState.startC, gameState.startR);

                    const waitAnim = () => new Promise(resolve => {
                        let check = setInterval(() => {
                            if (activeAnim === null) {
                                clearInterval(check);
                                resolve();
                            }
                        }, 100);
                    });

                    waitAnim().then(() => {
                        // 🚨 ITO ANG MISSING PIECE KAYA KA NA-STUCK!
                        gameState.mode = 'IDLE'; 
                        
                        // Clean up natin para sure
                        gameState.selectedUnits = []; 
                        gameState.moveZone = null;
                        
                        updateAllVision(); // I-refresh ang mata pagkarating sa pwesto!
                        // 🚨 DITO NATIN ILALAGAY ANG AURA UPDATE!
                        // Pagkatapos ng move animation at vision update,
                        // kailangan i-recalculate kung nakakuha ba siya ng buff
                        // o kung may na-buffan ba siyang kasama.
                        if (typeof updateMapAuras === 'function') {
                            updateMapAuras();
                        }
                    });

                } else {
                    console.log("[TARGETING] Cancel movement, path length ay 0.");
                    gameState.mode = 'IDLE';
                }
            } else {
                console.log("[TARGETING] Error: Out of bounds o labas sa Move Zone!");
            }
            break;

        case 'END_TURN':

            // 🚨 SAFETY CHECK
            if (
                gameState.currentPlayer !== gameState.myPlayerId &&
                gameState.currentLobbyId
            ) {
                console.log("[LOCK] Hindi mo turn pre.");
                return;
            }

            if (gameState.endTurnIndex === 0) {
                gameState.systemConfirmAction = 'END_TURN';
                gameState.systemConfirmIndex = 1; // Default to NO to prevent accidental turn end.
                gameState.mode = 'SYSTEM_CONFIRM';
            }
            else if (gameState.endTurnIndex === 1) {
                // 🚨 MULTIPLAYER BLOCKER: Bawal mag-save pag online
                if (gameState.currentLobbyId) {
                    try { 
                        let errSfx = new Audio('assets/sound/Blip4.ogg'); 
                        errSfx.volume = 0.5; 
                        errSfx.play(); 
                    } catch(e){}
                    console.log("[SYSTEM] Bawal mag-save sa Multiplayer!");
                    return; // Pigilan ang pag-execute ng save
                } else {
                    // 💾 SAVE GAME (For Single Player only)
                    gameState.systemConfirmAction = 'SAVE_GAME';
                    gameState.systemConfirmIndex = 1;
                    gameState.mode = 'SYSTEM_CONFIRM';
                }
            }
            else if (gameState.endTurnIndex === 2) {
                // 🚪 QUIT GAME (Balik Main Menu)
                gameState.systemConfirmAction = 'QUIT_GAME';
                gameState.systemConfirmIndex = 1;
                gameState.mode = 'SYSTEM_CONFIRM';
                //resetGameSession();
            } 
            else if (gameState.endTurnIndex === 3) {
                // ❌ CANCEL
                console.log("[SYSTEM] Kinansela ang System Menu.");
                gameState.mode = 'IDLE';
            }
            break;

        case 'ATTACK_TARGETING':
            // -------------------------------------------------------------------------
            // Gihren's Greed style attacking. Checking range and AP.
            // -------------------------------------------------------------------------
            // 🚨 SAFETY GUARD: (gameState.attackZone || []) para hindi mag-crash kahit undefined!
            const isInRange = (gameState.attackZone || []).some(t => t.c === gameState.cursorC && t.r === gameState.cursorR);

            if (!isInRange) {
                console.log("[ERROR] Out of Range! Hindi aabot ang baril diyan.");
                return;
            }

            const targetTileAtk = mapData[gameState.cursorR]?.[gameState.cursorC];

            const hasEnemyUnit = targetTileAtk && targetTileAtk.units && targetTileAtk.units.some(u => u.owner !== gameState.currentPlayer && u.owner !== 'NEUTRAL' && u.owner !== 'DEAD' && !u.replayVisualHidden);
            const hasEnemyStructure = targetTileAtk && targetTileAtk.structure && targetTileAtk.structure.owner !== gameState.currentPlayer && targetTileAtk.structure.owner !== 'NEUTRAL' && targetTileAtk.structure.currentHP > 0 && !targetTileAtk.structure.replayVisualHidden;
            const isFriendlyUnit = targetTileAtk && targetTileAtk.units && targetTileAtk.units.length > 0 && targetTileAtk.units[0].owner === gameState.currentPlayer;
            const isFriendlyStructure = targetTileAtk && targetTileAtk.structure && targetTileAtk.structure.owner === gameState.currentPlayer;

            // Kapag may KALABAN, unit o AOE trigger, execute ang attack!
            // Para sa AOE Weapons, pwedeng target command ang valid tile at hahayaan natin si executeAttack mamahala 
            // kung tatama sa unit(s) kapag na-resolve na ang buong splash area!
            
            // Hanapin natin kung may weapon yung tumitira na may AOE!
            let executingUnit = gameState.selectedUnits[0];
            let activeWpnAtk = executingUnit.weaponConnect ? (executingUnit.weaponConnect.weapon || executingUnit.weaponConnect.weaponPayload) : executingUnit.weapon;
            if (typeof activeWpnAtk === 'string' && typeof WEAPON_LIB !== 'undefined') {
                activeWpnAtk = WEAPON_LIB[activeWpnAtk];
            }
            
            let isAoeShot = (activeWpnAtk && activeWpnAtk.aoeRange > 0);

            if (hasEnemyUnit || hasEnemyStructure || isAoeShot) {
                console.log(`[COMBAT] Initiating Attack Squad! Target locked.`);
                
                if (typeof executeAttack === 'function') {
                    
                    // 🚨 CRITICAL FIX: BIGYAN NG UNIQUE ID (uid) ANG MGA UNITS KUNG WALA PA!
                    // Ito ang solusyon para hindi magkamukha ang dalawang INFANTRY sa Replay Engine!
                    if (targetTileAtk.units) {
                        targetTileAtk.units.forEach(u => { if (!u.uid) u.uid = "UID_" + Math.random().toString(36).substr(2, 9); });
                    }
                    gameState.selectedUnits.forEach(u => { if (!u.uid) u.uid = "UID_" + Math.random().toString(36).substr(2, 9); });

                    // ====================================================================
                    // 1. FULL DEEP CLONE PARA HINDI MA-MODIFY NG BATTLE ANG SNAPSHOT!
                    // 🚨 UPGRADED FIX: Dinagdagan natin ng AI Objectives at Containers ang ignore list!
                    // ====================================================================
                    const battleCloneReplacer = (key, value) => {
                        const circularKeys = [
                            // Formation / Parent-Child Links
                            'anchorUnit', 'rootAnchor', 'linkChildren', 'networkParent', 
                            'linkLeader', 'linkFollowers', '_calcDone', 'commandState',
                            
                            // 🚨 BAGO: AI AI Objectives, Targets, at Transports/Structures!
                            'assignedObjective', 'target', 'container', 'cargo', 'weaponConnect'
                        ];
                        if (circularKeys.includes(key)) return undefined;
                        if (value instanceof HTMLElement || value instanceof Image) return undefined;
                        return value;
                    };

                    let preAttackDefenders = targetTileAtk.units ? targetTileAtk.units.map(u => JSON.parse(JSON.stringify(u, battleCloneReplacer))) : [];
                    let preAttackStructure = targetTileAtk.structure ? JSON.parse(JSON.stringify(targetTileAtk.structure, battleCloneReplacer)) : null;
                    let preAttackAttackers = gameState.selectedUnits.map(u => JSON.parse(JSON.stringify(u, battleCloneReplacer)));

                    gameState.mode = 'ANIMATING';
                    
                    executeAttack(gameState.selectedUnits, targetTileAtk, gameState.startC, gameState.startR, gameState.cursorC, gameState.cursorR)
                    .then(() => { 
                        
                        let defNames = preAttackDefenders.length > 0 ? preAttackDefenders.map(u => u.name) : (preAttackStructure ? [preAttackStructure.name || 'Structure'] : ['Unknown Target']);

                        // ALAMIN KUNG MAY NAMATAY BA TALAGA (HP-AWARE)
                        let defendersBefore = preAttackDefenders.length;
                        let defendersAfter = (targetTileAtk.units || []).filter(u => !u.isDead && u.currentHP > 0).length;
                        let defenderDied = defendersAfter < defendersBefore;

                        let attackersBefore = preAttackAttackers.length;
                        let attackersAfter = gameState.selectedUnits.filter(u => !u.isDead && u.currentHP > 0).length;
                        let attackerDied = attackersAfter < attackersBefore;

                        let structDestroyed = (preAttackStructure && !targetTileAtk.structure);
                        
                        let finalOutcome = 'DAMAGED';
                        if (defenderDied || structDestroyed) finalOutcome = 'DEFENDER_KILLED';
                        if (attackerDied) finalOutcome = 'ATTACKER_KILLED';
                        if ((defenderDied || structDestroyed) && attackerDied) finalOutcome = 'MUTUAL_KILL';

                        // 🚨 4. TAGGING (Sino exactly ang naging bangkay?)
                        let defenderGhosts = preAttackDefenders.map(pre => {
                            // 🚨 FIX: GAMITIN ANG `uid` IMBES NA `id` PARA EXACT MATCH!
                            let post = (targetTileAtk.units || []).find(u => u.uid === pre.uid);
                            if (!post || post.isDead || post.currentHP <= 0) pre.diedInCombat = true; 
                            return pre;
                        });

                        let attackerGhosts = preAttackAttackers.map(pre => {
                            // 🚨 FIX: GAMITIN ANG `uid` IMBES NA `id`!
                            let post = gameState.selectedUnits.find(u => u.uid === pre.uid);
                            if (!post || post.isDead || post.currentHP <= 0) pre.diedInCombat = true; 
                            return pre;
                        });

                        // 5. I-LOG ANG ACTION PARA SA REPLAY
                        if (typeof logAction === 'function') {
                            logAction('ATTACK', {
                                atkC: gameState.startC, atkR: gameState.startR,
                                defC: gameState.cursorC, defR: gameState.cursorR,
                                attackerNames: attackerGhosts.map(u => u.name),
                                defenderNames: defNames, 
                                defenderGhosts: defenderGhosts, 
                                attackerGhosts: attackerGhosts, 
                                structureGhost: preAttackStructure,
                                structDestroyed: structDestroyed,
                                outcome: finalOutcome,
                                hitSequence: gameState.tempHitSeq || [],
                                counterSequence: gameState.tempCounterSeq || []
                            });
                        }
                        
                        // RESET
                        gameState.tempDefBlocks = 0;
                        gameState.tempAtkBlocks = 0;
                        gameState.selectedUnits.forEach(u => u.currentAP -= 1);
                        gameState.mode = 'IDLE';
                        gameState.selectedUnits = [];
                        gameState.attackZone = []; 
                        console.log(`[COMBAT] Battle sequence tapos na! Outcome: ${finalOutcome}. Balik sa IDLE.`);
                    });
                } else {
                    console.error("[ERROR] Wala yung executeAttack function!");
                }
            } 
            else if (isFriendlyUnit || isFriendlyStructure) {
                console.log("[ERROR] Kakampi 'yan! Hindi mo pwedeng barilin ang sarili mong base o unit.");
            } 
            else {
                console.log("[ERROR] Walang kalaban sa tile na 'yan.");
            }
            break;

        case 'BUILD_TARGETING': {
            const isValidBuildTile = gameState.buildZone.some(t => t.c === gameState.cursorC && t.r === gameState.cursorR);
            const isInvalidTile = gameState.invalidBuildZone && gameState.invalidBuildZone.some(t => t.c === gameState.cursorC && t.r === gameState.cursorR);
            
            // 🚨 FIX: I-define ulit ang isCenterTile
            const isCenterTile = (gameState.cursorC === gameState.startC && gameState.cursorR === gameState.startR);
            
            if (isInvalidTile) {
                console.log("[ERROR] ❌ Bawal mag-build diyan! Masyadong malapit sa kabilang Program Hub (Minimum 7 hexes).");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                break; // I-cancel at wag ituloy
            }

            if (isValidBuildTile) {
                if (isCenterTile) {
                    console.log("[ERROR] ❌ Bawal mag-build sa mismong tinatayuan! Pili ka sa mga katabing Green tiles.");
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                    break; 
                }

                const targetTileBld = mapData[gameState.cursorR]?.[gameState.cursorC];
                const builderUnit = gameState.selectedUnits.find(u => u.toolConnect && u.toolConnect.structurePayload);

                if (builderUnit && targetTileBld && !targetTileBld.structure) {
                    
                    // =========================================================
                    // 🚨 FACTION AT TERRAIN RULES CHECKER
                    // =========================================================
                    let currentPlayerObj = gameState.playerSetup.find(p => p.id === gameState.currentPlayer);
                    let isBugFamily = currentPlayerObj && currentPlayerObj.family && currentPlayerObj.family.id === 'BUG';
                    let isRelayTile = targetTileBld.type === T_TYPE.RELAY || (targetTileBld.type && targetTileBld.type.name === 'RELAY');

                    // RULE 1: BAWAL SA RELAY KAHIT SINO KA PA
                    if (isRelayTile) {
                        console.log("[ERROR] ❌ Bawal mag-build sa ibabaw ng Data Relay!");
                        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                        break;
                    }

                    // RULE 2: TERRAIN RULE (BUG vs NORMAL)
                    if (isBugFamily && targetTileBld.type !== T_TYPE.FOREST) {
                        console.log("[ERROR] ❌ Ang Bug Faction ay pwede lang mag-tayo ng Hub sa Forest/Hidden tiles!");
                        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                        break;
                    } else if (!isBugFamily && targetTileBld.type === T_TYPE.FOREST) {
                        console.log("[ERROR] ❌ Bawal mag-build ang faction mo sa loob ng gubat!");
                        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                        break;
                    }
                    // =========================================================

                    let playerHubs = 0;
                    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
                        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                            let t = mapData[r][c];
                            if (t && t.structure && t.structure.owner === gameState.currentPlayer && t.structure.isGarrison) {
                                playerHubs++;
                            }
                        }
                    }

                    // DYNAMIC MAX HUBS BASED ON TECH
                    let maxHubs = 1; // Base limit
                    
                    // Check sa "box" kung may Expansion Protocol na siya!
                    if (currentPlayerObj && currentPlayerObj.unlockedTechs && currentPlayerObj.unlockedTechs.includes('infra_v1')) {
                        maxHubs += 1; // Magiging 2 na ang limit!
                    }

                    if (playerHubs >= maxHubs) {
                        console.log(`[ERROR] ❌ Reached Maximum Program Hubs (${playerHubs}/${maxHubs}). Unlock it in Research Tech!`);
                        try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
                        
                        gameState.mode = 'IDLE';
                        gameState.selectedUnits = [];
                        gameState.buildZone = [];
                        gameState.invalidBuildZone = [];
                        break; 
                    }

                    const structId = builderUnit.toolConnect.structurePayload[0];
                    const structTemplate = typeof STRUCTURE_LIB !== 'undefined' ? STRUCTURE_LIB[structId] : null;

                    if (structTemplate) {
                        // LOG ACTION PARA SA REPLAY
                        if (typeof logAction === 'function') {
                            logAction('BUILD', {
                                builderName: builderUnit.name,
                                c: gameState.cursorC,
                                r: gameState.cursorR
                            });
                        }

                        // BUILD EXECUTION
                        let newStructure = JSON.parse(JSON.stringify(structTemplate));
                        newStructure.owner = builderUnit.owner;
                        targetTileBld.structure = newStructure;

                        console.log(`[BUILD] ${newStructure.name} successfully deployed at [${gameState.cursorC}, ${gameState.cursorR}]!`);
                        console.log(`[CONSUME] ${builderUnit.toolConnect.name} integrated into structure.`);
                        
                        try {
                            let buildSfx = new Audio('assets/sound/build.ogg');
                            buildSfx.volume = 0.8;
                            buildSfx.play();
                        } catch (e) {
                            console.log("[AUDIO ERROR] Hindi ma-play ang build sound:", e);
                        }
                        
                        // I-CONSUME ANG TOOL AT IBALIK ANG SLOT
                        if (builderUnit.connectSlot !== undefined) builderUnit.connectSlot += 1;
                        builderUnit.toolConnect = null; 
                        
                        // BAWASAN NG AP
                        builderUnit.currentAP -= 1;
                        
                        gameState.mode = 'IDLE';
                        gameState.selectedUnits = [];
                        gameState.buildZone = [];
                        gameState.invalidBuildZone = []; // Linisin na rin ito
                    } else {
                        console.error(`[ERROR] Structure ID '${structId}' not found in STRUCTURE_LIB!`);
                    }
                }
            } else {
                console.log("[ERROR] Hindi pwede mag-build diyan! Pili ka sa mga highlighted tiles.");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.6; errSfx.play(); } catch(e){}
            }
            break;
        }

        case 'CONNECT_SELECT_MAIN':
            // -------------------------------------------------------------------------
            // Pagpili ng Main Unit para mag-equip ng Weapon/Tool.
            // -------------------------------------------------------------------------
            const tileMain = mapData[gameState.cursorR]?.[gameState.cursorC];
            const selectedMainUnit = tileMain.units[gameState.unitIndex];
            
            if (selectedMainUnit && selectedMainUnit.unitFunction === 'combat') {
                if (selectedMainUnit.connectSlot > 0) {
                    console.log(`[CONNECT] Napili ang Main Unit: ${selectedMainUnit.name}`);
                    gameState.connectMainIndex = gameState.unitIndex;
                    gameState.mode = 'CONNECT_SELECT_SUB'; 
                    gameState.unitIndex = 0; 
                } else {
                    console.log("[ERROR] Wala nang bakanteng connect slot ang unit na ito!");
                }
            } else {
                console.log("[ERROR] Hindi ito Combat unit! Bawal ito maging main.");
            }
            break;

        case 'CONNECT_SELECT_SUB':
            const tileSub = mapData[gameState.cursorR]?.[gameState.cursorC];
            const subUnit = tileSub.units[gameState.unitIndex];
            
            if (subUnit && (subUnit.unitFunction === 'weapon' || subUnit.unitFunction === 'tool')) {
                const mainUnit = tileSub.units[gameState.connectMainIndex];
                console.log(`[CONNECT] PERMANENT MERGE SUCCESS: ${mainUnit.name} equipped with ${subUnit.name}`);
                
                // 🚨 KOPYAHIN ANG KATAWAN NI SUB-UNIT (Para may ma-animate sa Replay)
                let subUnitGhost = structuredClone(subUnit);

                // 🚨 BAGO: I-LOG ANG CONNECT GAMIT ANG IDs!
                if (typeof logAction === 'function') {
                    logAction('CONNECT', {
                        c: gameState.cursorC,
                        r: gameState.cursorR,
                        mainId: mainUnit.id,        // ID ng matitira
                        subId: subUnit.id,          // ID ng mawawala
                        subGhost: subUnitGhost      // Katawan ng mawawala
                    });
                }
                
                // ==========================================================
                // 🚨 BAGO: WEAPON COMBINE UNPACKER (String to Object)
                // ==========================================================
                // Convert natin agad yung string name para magkalaman ng MaxAmmo, Damage, etc.
                if (subUnit.unitFunction === 'weapon') {
                    let comboWpn = subUnit.weaponCombine || subUnit.weaponPayload;
                    if (typeof comboWpn === 'string' && typeof WEAPON_LIB !== 'undefined') {
                        if (WEAPON_LIB[comboWpn]) {
                            // Deep copy para magka-sariling ammo counter ang unit na 'to
                            subUnit.weaponPayload = JSON.parse(JSON.stringify(WEAPON_LIB[comboWpn]));
                            console.log(`[CONNECT] 🔫 Unpacked COMBINE WEAPON: ${subUnit.weaponPayload.name}`);
                        }
                    }
                }

                // I-LOCK ANG UI AT MAG-ANIMATE!
                let prevMode = 'IDLE'; 
                gameState.mode = 'ANIMATING';
                gameState.connectMainIndex = -1;
                gameState.selectedUnits = [];
                gameState.unitIndex = 0;

                // TAWAGIN ANG FUSION ANIMATION (Nasa drawing.js)
                if (typeof executeConnectAnimation === 'function') {
                    executeConnectAnimation(gameState.cursorC, gameState.cursorR, mainUnit.id, subUnit.id, false)
                    .then(() => {
                        // 🚨 RESOLUTION LOGIC 
                        if (subUnit.unitFunction === 'weapon') {
                            mainUnit.weaponConnect = subUnit;
                        } else {
                            mainUnit.toolConnect = subUnit;
                        }
                        
                        mainUnit.connectSlot -= 1;
                        
                        // Burahin sa Map Data kasi tapos na ang animation
                        let actualIdx = tileSub.units.findIndex(u => u.id === subUnit.id);
                        if(actualIdx !== -1) tileSub.units.splice(actualIdx, 1);
                        
                        gameState.mode = prevMode; // Ibalik ang control sa IDLE
                    });
                } else {
                    // Fallback
                    if (subUnit.unitFunction === 'weapon') mainUnit.weaponConnect = subUnit;
                    else mainUnit.toolConnect = subUnit;
                    mainUnit.connectSlot -= 1;
                    tileSub.units.splice(gameState.unitIndex, 1);
                    gameState.mode = prevMode;
                }
            } else {
                console.log("[ERROR] Pili ka ng Weapon o Tool node!");
            }
            break;

        case 'STATUS_SELECT':
            // -------------------------------------------------------------------------
            // Pag-open ng full stats view ng unit.
            // 🖼️ UI GUIDE: Tatawagin dito ang function para i-render ang 'stat_board.png' at text.
            // -------------------------------------------------------------------------
            const tileStat = mapData[gameState.cursorR]?.[gameState.cursorC];
            if (tileStat && tileStat.units[gameState.unitIndex]) {
                gameState.viewStatusUnit = tileStat.units[gameState.unitIndex];
                gameState.statusModuleIndex = 0;
                gameState.viewStatusModule = null;
                gameState.mode = 'STATUS_VIEW';
                console.log(`[STATUS] Binuksan ang stat sheet ni ${gameState.viewStatusUnit.name}`);
            }
            break;

        case 'SYSTEM_CONFIRM':
            if (gameState.systemConfirmIndex !== 0) {
                gameState.systemConfirmAction = null;
                gameState.mode = 'END_TURN';
                break;
            }

            if (gameState.systemConfirmAction === 'END_TURN') {
                console.log("[TURN SYSTEM] End turn confirmed. Tumatawag ng endCurrentTurn()...");
                gameState.systemConfirmAction = null;
                if (typeof endCurrentTurn === 'function') endCurrentTurn();
            } else if (gameState.systemConfirmAction === 'SAVE_GAME') {
                console.log("[SYSTEM] Save game confirmed.");
                gameState.systemConfirmAction = null;
                if (typeof saveGame === 'function') saveGame();
                gameState.mode = 'IDLE';
            } else if (gameState.systemConfirmAction === 'QUIT_GAME') {
                console.log("[SYSTEM] Quit game confirmed.");
                gameState.systemConfirmAction = null;
                gameState.mode = 'TITLE_SCREEN';
            }
            break;

        case 'STATUS_VIEW': {
            const modules = gameState.viewStatusUnit?.modules || [];
            const selectedModule = modules[gameState.statusModuleIndex];
            if (!selectedModule) return;

            const moduleId = typeof selectedModule === 'object' ? selectedModule.id : selectedModule;
            gameState.viewStatusModule = typeof selectedModule === 'object'
                ? selectedModule
                : (typeof MODULE_LIB !== 'undefined' ? MODULE_LIB[moduleId] : null);

            if (gameState.viewStatusModule) {
                gameState.mode = 'STATUS_MODULE_INFO';
                console.log(`[STATUS] Module info opened: ${gameState.viewStatusModule.name || moduleId}`);
            }
            break;
        }

        case 'STRUCT_CREATE_FILTER':
            const selectedFilter = gameState.createFilterOptions[gameState.createFilterIndex].toLowerCase();
            console.log(`[CREATE] Filtering units by: ${selectedFilter}`);
            
            // I-clear muna natin ang listahan bago lagyan ng bago
            gameState.createUnitList = [];
            
            // =====================================================================
            // 🚨 BAGO: ANG SMART HYBRID GATEKEEPER
            // =====================================================================

            // Alamin kung sinong player ang nagbubukas ng menu (Human/P1 man yan)
            let menuOwner = gameState.currentPlayer;
            if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(menuOwner)) {
                menuOwner = gameState.myPlayerId || 'P1'; 
            }

            // 1. Hanapin ang mismong Object ng Player para makuha ang Faction at Techs niya
            let playerObj = gameState.playerSetup.find(p => p.id === menuOwner);
            
            if (playerObj) {
                // 2. TAWAGIN ANG BAGONG FUNCTION NATIN (Ito yung may X-Ray Debugger!)
                const allUnlockedItems = getUnlockedUnits(playerObj.family, playerObj.unlockedTechs);

                console.log(`[CREATE-SPY] Total Allowed Blueprints for ${menuOwner}:`, allUnlockedItems.length);

                // 3. Salain base sa button na kinlick mo sa menu (e.g. 'combat' o 'tool')
                allUnlockedItems.forEach(template => {
                    if (template.unitFunction === selectedFilter) {
                        // Pasok! Idagdag sa listahan na ida-draw sa screen!
                        gameState.createUnitList.push(template);
                    }
                });
            }

            // =====================================================================
            // 🔄 UI REDIRECT
            // =====================================================================
            if (gameState.createUnitList.length > 0) {
                // Kung may laman, pumunta sa List Selection UI
                gameState.mode = 'STRUCT_CREATE_LIST';
                gameState.createUnitIndex = 0;
            } else {
                // Kung walang nahanap (baka naka-lock pa sa tech tree!)
                console.log(`[ERROR] Walang available unit para sa kategoryang '${selectedFilter}'. Baka naka-lock sa Tech?`);
                // 🎵 Play error sound
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
            }
            break;
            
        case 'STRUCT_CREATE_LIST':
            // 🚨 TCG SYSTEM: Pag-add ng unit sa Production Queue (Max 5 Slots para sa Units)
            const template = gameState.createUnitList[gameState.createUnitIndex];
            const activeStruct = gameState.selectedStructure;
            
            console.log(`[SPY-CREATE] ========================================`);
            console.log(`[SPY-CREATE] Pinindot ang unit: ${template.name}`);
            
            // 🚨 FIX: Bilangin lang ang UNITS! Hindi na isasama ang isTech sa count.
            const unitJobsCount = activeStruct.productionQueue.length;
            if (unitJobsCount < 5) {
                let unitToBuild = JSON.parse(JSON.stringify(template));
                
                // 🚨 FALLBACK PROTECTIONS
                unitToBuild.bitCost = unitToBuild.bitCost || 150; 
                unitToBuild.turnCost = unitToBuild.turnCost || 2; 

                // =====================================================================
                // 💰 ECONOMY CHECK LOGIC
                // =====================================================================
                if (gameState.playerBits >= unitToBuild.bitCost) {
                    
                    // 1. KALTASAN ANG BANKO! 💸
                    gameState.playerBits -= unitToBuild.bitCost;
                    
                    // Update aiBank
                    if (!gameState.aiBank) gameState.aiBank = {};
                    if (!gameState.aiBank[gameState.myPlayerId]) gameState.aiBank[gameState.myPlayerId] = { bits: 1000 };
                    gameState.aiBank[gameState.myPlayerId].bits = gameState.playerBits;

                    console.log(`[ECONOMY] Binayaran ng ${unitToBuild.bitCost} BITS. BITS left: ${gameState.playerBits}`);

                    // 🚨 IDENTITY RESOLVER
                    let resolvedOwner = gameState.currentPlayer;
                    if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(resolvedOwner)) {
                        resolvedOwner = gameState.myPlayerId || 'P1'; 
                    }
                    unitToBuild.owner = resolvedOwner;

                    // =================================================================
                    // 🧬 1. FACTION BOOST INJECTION (BAGO!)
                    // =================================================================
                    let pObj = gameState.playerSetup.find(p => p.id === resolvedOwner);
                    let playerFaction = (pObj && pObj.family) ? pObj.family.id : null;
                    
                    if (typeof applyFamilyBoosts === 'function' && playerFaction) {
                        unitToBuild = applyFamilyBoosts(unitToBuild, playerFaction);
                    }

                    // =================================================================
                    // 🔧 2. TECH MODIFIER INJECTION 
                    // =================================================================
                    if (typeof applyTechModifiersToUnit === 'function') {
                        unitToBuild = applyTechModifiersToUnit(unitToBuild, resolvedOwner);
                    }
                    
                    console.log(`[SPY-IDENTITY] Unit ${unitToBuild.name} finalized with Owner: ${unitToBuild.owner} | Faction: ${playerFaction || 'NONE'}`);

                    // 🚨 WEAPON INJECTION
                    let wpnRef = unitToBuild.weapon || unitToBuild.defaultWeapon;
                    if (typeof wpnRef === 'string') {
                        if (typeof WEAPON_LIB !== 'undefined' && WEAPON_LIB[wpnRef]) {
                            unitToBuild.weapon = JSON.parse(JSON.stringify(WEAPON_LIB[wpnRef]));
                        } else {
                            unitToBuild.weapon = { attackRange: 1, name: "Base Wpn", damage: 1, hitCount: 1, currentAmmo: 99, maxAmmo: 99 };
                        }
                    }
                    
                    console.log(`[SPY-PRODUCTION] Unit ${unitToBuild.name} queued successfully.`);
                    
                    // 2. I-push sa Queue Array
                    activeStruct.productionQueue.push({
                        unit: unitToBuild,
                        turnsLeft: unitToBuild.turnCost
                    });

                    // 3. Drop Animation
                    if (typeof triggerQueueDropAnimation === 'function') {
                        triggerQueueDropAnimation(unitToBuild, activeStruct.productionQueue.length - 1);
                    }

                    // 4. Balik Filter
                    gameState.mode = 'STRUCT_CREATE_FILTER'; 
                    
                } else {
                    // 🛑 INSUFFICIENT FUNDS HARANG
                    console.log(`[SPY-ERROR] Kulang BITS! Kailangan ${unitToBuild.bitCost}, meron lang ${gameState.playerBits}`);
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                }
            } else {
                console.log("[SPY-ERROR] Puno na ang Production Queue!");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
            }
            console.log(`[SPY-CREATE] ========================================`);
            break;

        case 'STRUCT_ORG': { // 🚨 Nilagyan natin ng bracket { para magkaroon ng sariling scope
            let oList = getOrgList(gameState.selectedStructure);
            if (oList.length === 0) return;
            
            let orgItem = oList[gameState.orgIndex]; // 🚨 Iniba natin ang pangalan
            
            if (orgItem.type === 'cargo') {
                let parentCargo = orgItem.parent.cargo;
                parentCargo.splice(parentCargo.indexOf(orgItem.unit), 1); 
                gameState.selectedStructure.container.push(orgItem.unit);
                console.log(`[ORG] Unloaded ${orgItem.unit.name} back to Hub Container.`);
            } else {
                gameState.mode = 'STRUCT_ORG_ACTION';
                gameState.orgActionIndex = 0;
            }
            break;
        }

        case 'STRUCT_ORG_ACTION':
            let actList = getOrgList(gameState.selectedStructure);
            let mainItem = actList[gameState.orgIndex];
            
            if (gameState.orgActionIndex === 0) { // CONNECT

                // 🚨 HARD GUARD: Bawal kung 0 slots
                if (mainItem.unit.connectSlot <= 0) {
                    console.log(`[ERROR] 🛑 Bawal mag-connect! ${mainItem.unit.name} has 0 slots available.`);
                    // Optional: Tunog ng error
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                    return; // EXIT agad, wag na ituloy ang transition
                }

                gameState.mode = 'STRUCT_ORG_CONNECT_SUB';
                gameState.orgMainUnit = mainItem.unit;
                console.log("[ORG] Select weapon/tool to connect.");
            } 
            else if (gameState.orgActionIndex === 1) { // LOAD IN
                if (mainItem.unit.cargoSlot !== undefined) {
                    console.log("[ERROR] Bawal isakay ang Warship sa isa pang Warship!");
                } else {
                    gameState.mode = 'STRUCT_ORG_LOAD_TARGET';
                    gameState.orgLoadUnit = mainItem.unit;
                    console.log("[ORG] Select target Warship.");
                }
            } 
            else if (gameState.orgActionIndex === 2) { // CANCEL
                gameState.mode = 'STRUCT_ORG';
            }
            try { let sfx = new Audio('assets/sound/Blip2.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            break;

        case 'STRUCT_ORG_CONNECT_SUB':
            let cList = getOrgList(gameState.selectedStructure);
            let subItem = cList[gameState.orgIndex];
            
            if (subItem.type === 'cargo') return; // Bawal i-connect yung mga nakasakay na
            if (subItem.unit === gameState.orgMainUnit) return; 
            if (subItem.unit.unitFunction === 'combat') return; 
            
            // EXECUTE CONNECT!
            if (subItem.unit.unitFunction === 'weapon') gameState.orgMainUnit.weaponConnect = subItem.unit;
            if (subItem.unit.unitFunction === 'tool') gameState.orgMainUnit.toolConnect = subItem.unit;
            
            // Tanggalin ang kinabit sa container
            let cont = gameState.selectedStructure.container;
            cont.splice(cont.indexOf(subItem.unit), 1);
            
            console.log(`[ORG] Connected ${subItem.unit.name} to ${gameState.orgMainUnit.name}!`);
            gameState.mode = 'STRUCT_ORG';
            gameState.orgIndex = 0;
            try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            break;

        case 'STRUCT_ORG_LOAD_TARGET':
            let lList = getOrgList(gameState.selectedStructure);
            let targetCarrierItem = lList[gameState.orgIndex];
            
            if (targetCarrierItem.type === 'cargo') return; 
            if (targetCarrierItem.unit === gameState.orgLoadUnit) return; 
            if (targetCarrierItem.unit.cargoSlot === undefined) return; 
            
            let carrier = targetCarrierItem.unit;
            if (!carrier.cargo) carrier.cargo = [];
            
            if (carrier.cargo.length < carrier.cargoSlot) {
                // EXECUTE LOAD IN!
                carrier.cargo.push(gameState.orgLoadUnit);
                
                let cCont = gameState.selectedStructure.container;
                cCont.splice(cCont.indexOf(gameState.orgLoadUnit), 1); // Tanggalin sa main list
                
                console.log(`[ORG] Loaded ${gameState.orgLoadUnit.name} into ${carrier.name}!`);
                gameState.mode = 'STRUCT_ORG';
                gameState.orgIndex = 0;
                try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            } else {
                console.log("[ORG] Puno na ang Warship!");
            }
            break;
        case 'SUPPLY_TARGETING':
            const isValidSupplyTile = gameState.supplyZone.some(t => t.c === gameState.cursorC && t.r === gameState.cursorR);
            
            if (isValidSupplyTile) {
                const targetTileSup = mapData[gameState.cursorR]?.[gameState.cursorC];
                const supplier = gameState.selectedUnits.find(u => u.canSupply && u.supplyPoints > 0);
                
                if (!supplier) break;

                let suppliedSomething = false;

                // 🛠️ HELPER: Function na gagawa ng Math (1 SP = 1 SP/BAT/Ammo)
                const transferSupply = (target) => {
                    if (supplier.supplyPoints <= 0) return;

                    // 1. Pasa ng SP to SP (e.g., papasa sa Warship o ibang Logistics)
                    if (target.supplyPoints !== undefined && target.supplyPoints < target.maxSupplyPoints) {
                        let missingSP = target.maxSupplyPoints - target.supplyPoints;
                        let transferAmt = Math.min(missingSP, supplier.supplyPoints);
                        target.supplyPoints += transferAmt;
                        supplier.supplyPoints -= transferAmt;
                        suppliedSomething = true;
                        console.log(`[SUPPLY] Na-transferan ng +${transferAmt} SP si ${target.name}.`);
                    }

                    // 2. Pasa ng Battery at Ammo (Sa combat units)
                    if (target.unitFunction === 'combat') {
                        // A. Battery
                        if (target.currentBAT < target.maxBAT && supplier.supplyPoints > 0) {
                            let missingBat = target.maxBAT - target.currentBAT;
                            let transferBat = Math.min(missingBat, supplier.supplyPoints);
                            target.currentBAT += transferBat;
                            supplier.supplyPoints -= transferBat;
                            suppliedSomething = true;
                            console.log(`[SUPPLY] Na-recharge ng +${transferBat} BAT si ${target.name}.`);
                        }
                        
                        // B. Ammo
                        let activeWpn = target.weaponConnect ? (target.weaponConnect.weapon || target.weaponConnect.weaponPayload) : (target.weapon || target.defaultWeapon);
                        let resolvedWpn = activeWpn;
                        if (typeof activeWpn === 'string' && typeof WEAPON_LIB !== 'undefined') resolvedWpn = WEAPON_LIB[activeWpn];

                        if (resolvedWpn && resolvedWpn.maxAmmo !== undefined && resolvedWpn.currentAmmo < resolvedWpn.maxAmmo && supplier.supplyPoints > 0) {
                            let missingAmmo = resolvedWpn.maxAmmo - resolvedWpn.currentAmmo;
                            let transferAmmo = Math.min(missingAmmo, supplier.supplyPoints);
                            resolvedWpn.currentAmmo += transferAmmo;
                            supplier.supplyPoints -= transferAmmo;
                            suppliedSomething = true;
                            console.log(`[SUPPLY] Na-reload ng +${transferAmmo} Ammo si ${target.name}.`);
                        }
                    }
                };

                // I-apply ang supply transfer sa mga nasa tile
                if (targetTileSup.structure && targetTileSup.structure.owner === gameState.currentPlayer) {
                    transferSupply(targetTileSup.structure);
                }
                if (targetTileSup.units && targetTileSup.units.length > 0) {
                    targetTileSup.units.forEach(u => {
                        if (u.owner === gameState.currentPlayer) transferSupply(u);
                    });
                }

                // Kung may naganap na transfer, i-charge ng AP ang supplier at isara.
                if (suppliedSomething) {
                    supplier.currentAP -= 1;
                    console.log(`[SUPPLY] Mission Accomplished! Natitirang SP ni ${supplier.name}: ${supplier.supplyPoints}`);
                    
                    // 🚨 LOG ACTION: SUPPLY
                    if (typeof logAction === 'function') {
                        logAction('SUPPLY', {
                            supplierName: supplier.name,
                            targetC: gameState.cursorC,
                            targetR: gameState.cursorR
                        });
                    }
                    
                    try { let uiSfx = new Audio('assets/sound/install-up.ogg'); uiSfx.volume = 0.8; uiSfx.play(); } catch(e){}
                    
                    gameState.mode = 'IDLE';
                    gameState.selectedUnits = [];
                    gameState.supplyZone = [];
                } else {
                    console.log("[SUPPLY] Puno na lahat ng stats nila. Walang nangyaring transfer.");
                }
                
            } else {
                console.log("[ERROR] Hindi valid na supply target iyan.");
            }
            break;
    }
}

function pressB() {
    if (typeof playUISound !== 'undefined') playUISound(UI_SFX.CANCEL);
    console.log("[UI] Cancel button (B) pressed.");
    // =========================================================================
    // 🚨 GLOBAL LOCKS: BAWAL PUMINDOT NG 'B' BUTTON KAPAG:
    // =========================================================================
    if (gameState.mode === 'ANIMATING') {
        return; 
    }
    if (gameState.mode === 'ENEMY_TURN') {
        return; 
    }
    if (['STRUCT_ORG_ACTION', 'STRUCT_ORG_CONNECT_SUB', 'STRUCT_ORG_LOAD_TARGET'].includes(gameState.mode)) {
        gameState.mode = 'STRUCT_ORG';
        return;
    }
    if (gameState.mode === 'STRUCT_ORG') {
        gameState.mode = 'STRUCTURE_MENU';
        return;
    }

    // Gagamit din tayo ng Switch dito sa Cancel button para mas malinis tignan!
    switch (gameState.mode) {
        // 🚨 BAGO: Dito makakatakas yung player kapag turn ng kalaban
        case 'MP_WAITING':
            console.log("[CANCEL] Umuwi sa Main Menu galing sa Rest Screen.");
            gameState.mode = 'TITLE_SCREEN'; // Pwedeng 'MP_MENU' kung gusto mo
            //resetGameSession();
            break;

        case 'ACCOUNT_DETAILS':
            console.log("[CANCEL] Umuwi sa Title Menu galing sa Account Details.");
            gameState.mode = 'TITLE_SCREEN';
            gameState.accountMenuIndex = 0;
            break;
        case 'TITLE_SCREEN':
        case 'TITLE_LOAD_SELECT':
        case 'TITLE_LOAD_ACTION':
        case 'TITLE_LOBBY': 
        case 'MP_MENU':          
        case 'MP_MY_GAMES':      
        case 'MP_JOIN_BROWSER':
            if (typeof handleTitleInput === 'function') handleTitleInput('CANCEL');
            break;
        
        case 'MENU':
            if (gameState.menuFocus === 'UNIT_LIST') {
                console.log("[CANCEL] Bumalik ang focus mula Right Panel papuntang Left Panel.");
                gameState.menuFocus = 'ACTION';
            } else {
                console.log("[CANCEL] Sinarado ang Action Menu. Balik sa IDLE.");
                gameState.mode = 'IDLE';
                gameState.isEnemyInspection = false;
                gameState.selectedUnits = [];
            }
            break;

        case 'TARGETING':
            console.log("[CANCEL] Kinansela ang pag-move ng unit. Balik sa IDLE.");
            gameState.mode = 'IDLE';
            gameState.selectedUnits = [];
            break;

        case 'ATTACK_TARGETING':
            console.log("[CANCEL] Kinansela ang pag-atake. Balik sa IDLE.");
            gameState.mode = 'IDLE';
            gameState.selectedUnits = [];
            break;

        case 'INSPECT':
            console.log("[CANCEL] Sinarado ang Enemy Information Panel.");
            gameState.mode = 'IDLE';
            gameState.inspectUnits = [];
            break;

        case 'ARRANGING':
            if (gameState.selectedSwapIndex !== -1) {
                console.log("[CANCEL] Binitawan ang hawak na unit sa Arranging Mode.");
                gameState.selectedSwapIndex = -1;
            } else {
                console.log("[CANCEL] Lumabas sa Arranging Mode. Balik sa Main Menu.");
                openActionMenu(gameState.arrangeUnits);
            }
            break;

        case 'IDLE':
            console.log("[MENU] Binuksan ang End Turn Menu.");
            gameState.mode = 'END_TURN';
            gameState.endTurnIndex = 0; 
            break;

        case 'END_TURN':
            console.log("[CANCEL] Sinarado ang End Turn Menu.");
            gameState.mode = 'IDLE';
            break;

        case 'CONNECT_SELECT_MAIN':
            console.log("[CANCEL] Kinansela ang pag-pili ng main unit.");
            openActionMenu(mapData[gameState.cursorR]?.[gameState.cursorC].units);
            break;

        case 'CONNECT_SELECT_SUB':
            console.log("[CANCEL] Kinansela ang pag-pili ng sub unit. Balik sa Main selection.");
            gameState.mode = 'CONNECT_SELECT_MAIN';
            gameState.connectMainIndex = -1; 
            break;

        case 'STATUS_SELECT':
            console.log("[CANCEL] Kinansela ang STATUS selection. Balik sa ACTION menu.");
            gameState.mode = 'MENU';
            gameState.menuFocus = 'ACTION';
            break;

        case 'STATUS_VIEW':
            console.log("[CANCEL] Sinarado ang STATUS screen.");
            gameState.mode = 'MENU';
            gameState.menuFocus = 'ACTION';
            break;

        case 'STATUS_MODULE_INFO':
            console.log("[CANCEL] Bumalik sa STATUS screen mula sa module info.");
            gameState.mode = 'STATUS_VIEW';
            gameState.viewStatusModule = null;
            break;

        case 'SYSTEM_CONFIRM':
            console.log("[CANCEL] Kinansela ang system confirmation.");
            gameState.systemConfirmAction = null;
            gameState.mode = 'END_TURN';
            break;

        case 'BUILD_TARGETING':
            console.log("[CANCEL] Kinansela ang pag-deploy ng structure. Balik sa IDLE.");
            gameState.mode = 'IDLE';
            gameState.selectedUnits = [];
            gameState.buildZone = [];
            break;

        case 'STRUCTURE_MENU':
            console.log("[CANCEL] Sinarado ang Structure Menu.");
            gameState.mode = 'IDLE';
            break;

        case 'STRUCT_HUB':
        case 'STRUCT_CREATE_FILTER':
        case 'STRUCT_DOTEXE':
        case 'STRUCT_CONTAINER':
            console.log("[CANCEL] Sinarado ang panel. Balik sa Structure Menu.");
            gameState.mode = 'STRUCTURE_MENU'; // Babalik lang siya sa Upper Left menu
            break;
        case 'STRUCT_CLOUD_MRKT':   // ☁️ DITO PAPASOK YUNG CANCEL MO!
            console.log(`[CANCEL] Lumabas sa ${gameState.mode}. Balik sa Structure Menu.`);
            gameState.mode = 'STRUCTURE_MENU'; 
            // Optional play sound: if (typeof playUISound !== 'undefined') playUISound(UI_SFX.CANCEL);
            break;

        case 'STRUCT_CREATE_LIST':
            console.log("[CANCEL] Balik sa Filter Menu.");
            gameState.mode = 'STRUCT_CREATE_FILTER';
            break;

        case 'DEPLOY_TARGETING':
            console.log("[CANCEL] Kinansela ang pag-deploy. Balik sa Container.");
            gameState.mode = 'STRUCT_CONTAINER';
            gameState.deployZone = [];
            gameState.deployingUnit = null;
            gameState.moveData = null; // Clean up the pathfinder cache
            
            // 🚨 BUG FIX: Gamitin ang startC at startR imbes na selectedStructure.c!
            // Safe ito kasi na-save natin ang location ng Base sa startC bago tayo mag-deploy.
            if (gameState.startC !== undefined && gameState.startC !== -1) {
                gameState.cursorC = gameState.startC;
                gameState.cursorR = gameState.startR;
            }
            break;

        case 'SUPPLY_TARGETING':
            console.log("[CANCEL] Kinansela ang pag-supply. Balik sa IDLE.");
            gameState.mode = 'IDLE';
            gameState.selectedUnits = [];
            gameState.supplyZone = [];
            break;
        case 'REPLAY_PROMPT':
            console.log("[CANCEL] Replay skipped via B button.");
            
            // 🚨 STAGE CLEANUP: Ilitaw ang totoong data kasi kinansel ang replay!
            if (typeof cleanupReplayStage === 'function') cleanupReplayStage();
            
            gameState.mode = 'IDLE';
            gameState.opponentLogs = [];
            break;
    }
}

// =========================================================================
// ⌨️ EVENT LISTENERS (UPGRADED WITH HOLD-TO-REPEAT)
// =========================================================================

// Object to hold our interval timers and key states
let keyHoldTimers = {};
let keyStates = {};
const REPEAT_DELAY = 120; // milliseconds between each "press"

// Function to start repeating an action
function startRepeating(action, actionId) {
    // Clear any existing timer for this action to prevent multiple intervals
    if (keyHoldTimers[actionId]) {
        clearInterval(keyHoldTimers[actionId]);
    }
    // Execute the action once immediately
    action();
    // Then set an interval to repeat it
    keyHoldTimers[actionId] = setInterval(action, REPEAT_DELAY);
}

// Function to stop repeating an action
function stopRepeating(actionId) {
    if (keyHoldTimers[actionId]) {
        clearInterval(keyHoldTimers[actionId]);
        keyHoldTimers[actionId] = null;
    }
}

// Map keys to their corresponding actions
const keyActionMap = {
    'arrowup': { action: () => moveCursor('NE'), directional: true },
    'arrowdown': { action: () => moveCursor('SW'), directional: true },
    'arrowleft': { action: () => moveCursor('W'), directional: true },
    'arrowright': { action: () => moveCursor('E'), directional: true },
    'z': { action: pressA, directional: false },
    'x': { action: pressB, directional: false }
};

// New Keyboard Listeners
window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    const mapping = keyActionMap[key];

    if (!mapping) return; // Ignore keys not in our map

    // Prevent default browser behavior for arrow keys (scrolling)
    if (mapping.directional) {
        e.preventDefault();
    }

    // If key is already down (being held), do nothing.
    if (keyStates[key]) return;
    
    keyStates[key] = true;

    if (mapping.directional) {
        startRepeating(mapping.action, key);
    } else {
        // For non-directional keys, just fire once.
        mapping.action();
    }
});

window.addEventListener("keyup", (e) => {
    const key = e.key.toLowerCase();
    const mapping = keyActionMap[key];

    if (!mapping) return;

    keyStates[key] = false;

    if (mapping.directional) {
        stopRepeating(key);
    }
});

// New DOMContentLoaded listener for on-screen buttons
window.addEventListener('DOMContentLoaded', () => {
    
    const bindHoldableBtn = (id, actionFunc, actionId) => {
        const btn = document.getElementById(id);
        if(btn) {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            const startAction = (e) => {
                e.preventDefault();
                startRepeating(actionFunc, actionId);
            };

            const stopAction = () => {
                stopRepeating(actionId);
            };

            newBtn.addEventListener('pointerdown', startAction);
            newBtn.addEventListener('pointerup', stopAction);
            newBtn.addEventListener('pointerleave', stopAction); // Stop if finger slides off
            newBtn.addEventListener('contextmenu', (e) => e.preventDefault()); // Prevent right-click menu on hold
        }
    };
    
    const bindSimpleBtn = (id, func) => {
        const btn = document.getElementById(id);
        if(btn) {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            newBtn.addEventListener('pointerdown', (e) => { 
                e.preventDefault();
                func(); 
            });
        }
    };

    // Bind directional buttons with hold-to-repeat
    bindHoldableBtn('btn-up', () => moveCursor('NE'), 'btn-up');
    bindHoldableBtn('btn-down', () => moveCursor('SW'), 'btn-down');
    bindHoldableBtn('btn-left', () => moveCursor('W'), 'btn-left');
    bindHoldableBtn('btn-right', () => moveCursor('E'), 'btn-right');

    // Bind action buttons for single press
    bindSimpleBtn('btn-a', pressA);
    bindSimpleBtn('btn-b', pressB);
});

// =====================================================================
// 🔍 HEX TILE CLICK DEBUGGER (Pointy-Top Accurate)
// PARA SAAN: Kinukuha ang tamang hex coordinate base sa offset at camera, 
// saka ipapakita ang raw data (units, corpses, reservations).
// =====================================================================
window.addEventListener('mousedown', function(e) {
    if (e.target.id !== 'gameCanvas') return;

    let rect = e.target.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    let mouseY = e.clientY - rect.top;

    // 1. I-apply ang Scale at Camera Offsets ng system
    let worldX = (mouseX / GRID_CFG.SCALE) + gameState.camX;
    let worldY = (mouseY / GRID_CFG.SCALE) + gameState.camY;

    // 2. Hanapin ang pinakamalapit na hex center gamit ang distance formula
    let closestTile = null;
    let minDistance = Infinity;
    let targetR = -1;
    let targetC = -1;

    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let isEven = (r % 2 === 0);
            
            // Computations ng hex center coordinates
            let hexCenterX = (c * GRID_CFG.TILE_SIZE) + (isEven ? 0 : GRID_CFG.HALF_TILE) + GRID_CFG.HALF_TILE;
            let hexCenterY = (r * GRID_CFG.HEX_Y_STEP) + GRID_CFG.HALF_TILE; 

            // Distance Formula (a^2 + b^2 = c^2)
            let dx = worldX - hexCenterX;
            let dy = worldY - hexCenterY;
            let distance = Math.sqrt((dx * dx) + (dy * dy));

            if (distance < minDistance) {
                minDistance = distance;
                targetR = r;
                targetC = c;
            }
        }
    }

    // 3. I-log ang data ng nahanap na Tile
    if (minDistance <= GRID_CFG.HALF_TILE) { 
        if (mapData[targetR] && mapData[targetR][targetC]) {
            let tile = mapData[targetR][targetC];
            
            console.log(`%c[HEX DEBUG] R:${targetR} C:${targetC}`, 'color: #00ffff; font-weight: bold; background: #222; padding: 2px 5px;');
            console.log(`➔ Type:`, tile.type ? tile.type.name : "None");
            console.log(`➔ Structure:`, tile.structure ? tile.structure.name : "None");
            
            // Check Units at Corpses
            if (tile.units && tile.units.length > 0) {
                console.log(`➔ Units Present (${tile.units.length}):`, tile.units);
                tile.units.forEach((u, i) => {
                    let status = (u.isDead || u.currentHP <= 0 || u.isCorpse) ? "💀 DEAD/CORPSE" : "🟢 ALIVE";
                    console.log(`   [${i}] ${u.name} (Owner: ${u.owner}) - ${status} | HP: ${u.currentHP}`);
                });
            } else {
                console.log(`➔ Units: None`);
            }

            // Check Reservations (Phase 6.6 Sync)
            if (tile.reservations && tile.reservations.length > 0) {
                console.log(`➔ 🎟️ Reservations (${tile.reservations.length}):`, tile.reservations);
            }

            console.log(`➔ Raw Tile Object:`, tile);
            console.log(`---------------------------------------------------`);
        }
    }
});

// =====================================================================
// AUDIO CONFIGURATION (CONST STYLE)
// =====================================================================
// Dito nakalista ang mga tunog para mabilis i-edit. Kung may bagong .ogg file, idagdag lang dito.
const UI_SFX = {
    CONFIRM: 'assets/sound/Blip6.ogg',
    CANCEL: 'assets/sound/Blip4.ogg',
    SELECT: 'assets/sound/Blip2.ogg'
};

// =====================================================================
// AUDIO HELPER FUNCTION
// =====================================================================
// Gamitin ito imbes na manu-manong mag-type ng new Audio sa bawat button press.
const playUISound = (soundPath) => {
    try {
        let audio = new Audio(soundPath);
        // Guide: Pwede mong baguhin ang 0.5 kung gusto mong mas mahina o mas malakas (0.0 to 1.0)
        audio.volume = 0.5; 
        audio.play();
    } catch (e) {
        // Para madaling mahanap kung may missing file o browser policy issue
        console.log(`[AUDIO ERROR] Hindi ma-play ang sound sa path: ${soundPath}`, e);
    }
};

// =========================================================================
// 🔤 CHANGE NAME UI HANDLER (FIREBASE INTEGRATED W/ LOADING STATE)
// Para saan: Naglalabas ng HTML input para sa pagpapalit ng pangalan.
// May loading state para i-lock ang UI habang nagve-verify sa server.
// =========================================================================
function triggerNameChangeUI() {
    let container = document.getElementById('name-change-container');
    
    // Kung wala pa, i-create ang UI sa DOM
    if (!container) {
        container = document.createElement('div');
        container.id = 'name-change-container';
        container.style.position = 'absolute';
        container.style.top = '50%';
        container.style.left = '50%';
        container.style.transform = 'translate(-50%, -50%)';
        container.style.backgroundColor = 'rgba(0, 17, 34, 0.95)';
        container.style.border = '2px solid #00ffff';
        container.style.padding = '20px';
        container.style.textAlign = 'center';
        container.style.zIndex = '1000';
        
        const title = document.createElement('div');
        title.innerText = "ENTER NEW NAME:";
        title.style.color = '#fff';
        title.style.fontFamily = 'monospace';
        title.style.marginBottom = '10px';
        
        const input = document.createElement('input');
        input.id = 'new-name-input';
        input.type = 'text';
        input.maxLength = 12;
        input.style.width = '80%';
        input.style.padding = '5px';
        input.style.marginBottom = '15px';
        input.style.textTransform = 'uppercase';
        
        const btnOk = document.createElement('button');
        btnOk.innerText = 'OK';
        btnOk.style.marginRight = '10px';
        
        const btnCancel = document.createElement('button');
        btnCancel.innerText = 'CANCEL';

        btnOk.onclick = async () => {
            const newName = input.value.trim().toLowerCase();
            
            if (newName.length < 3) {
                alert("Minimum 3 characters ang kailangan pre.");
                return;
            }
            
            const userId = gameState.myUserId; 
            if (!userId) {
                alert("Walang active user session. Mag-relogin ka muna pre.");
                console.error("[ACCOUNT ERROR] Walang UID sa gameState.myUserId.");
                return;
            }

            // 🚨 LOADING STATE: I-lock ang UI para iwas double click/cancel
            input.disabled = true;
            btnOk.disabled = true;
            btnCancel.disabled = true;
            btnOk.innerText = 'VERIFYING...';
            
            console.log(`[ACCOUNT] Verifying name: ${newName} for UID: ${userId}...`);
            
            try {
                // 1. FIREBASE DUPLICATE CHECKER
                const usersRef = window.collection(window.db, "users");
                const q = window.query(usersRef, window.where("username", "==", newName));
                const querySnapshot = await window.getDocs(q);
                
                if (!querySnapshot.empty) {
                    alert("Hindi pwede ang name na yan pre, may nauna na!");
                    // 🚨 RESET UI: Ibalik sa normal kung fail
                    input.disabled = false;
                    btnOk.disabled = false;
                    btnCancel.disabled = false;
                    btnOk.innerText = 'OK';
                    return;
                } 
                
                // 2. FIREBASE UPDATE DOCUMENT
                console.log(`[ACCOUNT] Walang duplicate. Ina-update ang document: users/${userId}`);
                const userDocRef = window.doc(window.db, "users", userId);
                
                await window.updateDoc(userDocRef, {
                    username: newName
                });
                
                // 3. LOCAL STATE UPDATE (Papasok lang dito kapag SUCCESS ang await)
                if (gameState.userProfile) {
                    gameState.userProfile.username = newName;
                }
                
                console.log(`[ACCOUNT] Name successfully changed to ${newName} on Server!`);
                try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
                
                // 4. CLEANUP & CLOSE UI
                container.style.display = 'none';
                input.value = '';
                input.disabled = false;
                btnOk.disabled = false;
                btnCancel.disabled = false;
                btnOk.innerText = 'OK';

            } catch (error) {
                console.error("[ACCOUNT ERROR] Firebase verification/update error:", error);
                alert("May problema sa pag-connect sa server pre. Silipin ang logs.");
                
                // 🚨 RESET UI KUNG NAGKA-ERROR SA SERVER
                input.disabled = false;
                btnOk.disabled = false;
                btnCancel.disabled = false;
                btnOk.innerText = 'OK';
            }
        };
        
        btnCancel.onclick = () => {
            container.style.display = 'none';
            input.value = '';
        };
        
        container.appendChild(title);
        container.appendChild(input);
        container.appendChild(btnOk);
        container.appendChild(btnCancel);
        document.body.appendChild(container);
    }
    
    // Ipakita at i-focus agad ang input para umangat ang mobile keyboard
    container.style.display = 'block';
    setTimeout(() => document.getElementById('new-name-input').focus(), 50); 
}