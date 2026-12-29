// =========================================================================
// 📺 SCREEN & UI STATE MANAGER (TITLE SCREEN & MULTIPLE SAVES)
// File: js/screen.js
// =========================================================================

// Helper para hindi paulit-ulit ang drawing ng box
function drawSelectionBox(ctx, x, y, w, h) {
    ctx.fillStyle = '#ffaa00'; // Yellow highlight
    ctx.fillRect(x, y, w, h);
}

// =========================================================================
// 🌍 MAP SETUP LIBRARIES (LOBBY)
// =========================================================================
const MAP_SIZE_LIB = [
    { id: 'TINY', name: 'TINY (15x15)', cols: 15, rows: 15, players: 2, desc: 'Maliit na mapa. Mabilisang labanan at walang takasan. Max 2 Players.' },
    { id: 'SMALL', name: 'SMALL (25x20)', cols: 25, rows: 20, players: 3, desc: 'Sakto lang para sa skirmish. Max 3 Players.' },
    { id: 'STANDARD', name: 'STANDARD (35x25)', cols: 35, rows: 25, players: 4, desc: 'Ang standard na karanasan sa laro. Max 4 Players.' }
];

const MAP_SHAPE_LIB = [
    { id: 'ALL_LAND', name: 'ALL LAND', desc: 'Isang malaking tipak ng lupa. Walang dagat na haharang sa mga tangke.' },
    { id: 'STANDARD', name: 'STANDARD', desc: 'Neutral na pag-generate ng dagat at lupa.' },
    { id: 'HALF_EARTH', name: 'HALF EARTH', desc: 'Dalawang malaking kontinente na pinaghihiwalay ng dagat.' }
];

// =========================================================================
// 🎮 LOBBY CONFIG & PLAYER SETUP (screen.js)
// PHASE: Hybrid Object-Array Dictionary Fix & Multiplayer UI Readiness
// =========================================================================

// 🛠️ 1. CONST DICTIONARY: Para mabilis ma-reference sa code ng walang typo!
// Ito yung gagamitin ng system sa background.
const P_TYPES = { 
    HUMAN: 'HUMAN', 
    EASY: 'EASY', 
    NORMAL: 'NORMAL', 
    HARD: 'HARD', 
    OPEN: 'OPEN' 
};

// =========================================================================
// 🎨 LOBBY DICTIONARIES & SMART COLOR SELECTOR (screen.js)
// PHASE: String-Array Fix & Unique Color System
// =========================================================================

// 🚨 BAGO: Purong strings na lang para madaling i-drawing ng UI at hindi mag-object Object!
// Nandito na ang lahat ng AI difficulties na gusto mo.
const PLAYER_TYPE_LIB = [
    'HUMAN', 'EASY', 'NORMAL', 'HARD', 'EXPERT', 'HELL', 'OPEN'
];

// 🎨 BAGO: Dinagdagan ko ng konting kulay para mas marami pagpilian kung 8 players
const PLAYER_COLOR_LIB = [
    'RANDOM', 'BLUE', 'RED', 'GREEN', 'YELLOW', 'PURPLE', 'CYAN', 'ORANGE', 'PINK'
];

// 🛠️ SMART COLOR SELECTOR: Taga-check kung may nakakuha na ng kulay
const getAvailableColors = (currentSlotIndex) => {
    // Safety check: Kung wala pang laman ang lobby, ibigay lahat ng kulay
    if (!gameState.playerSetup) return PLAYER_COLOR_LIB;

    // 1. I-scan ang lahat ng players at kunin ang kulay nila
    let takenColors = gameState.playerSetup.map((slot, index) => {
        // Wag mong isali yung sarili mong slot (currentSlotIndex)
        // Wag mo rin i-block ang 'RANDOM' dahil pwede mag-random ang lahat
        if (index !== currentSlotIndex && slot.color !== 'RANDOM') {
            return slot.color;
        }
        return null;
    }).filter(c => c !== null); // Alisin ang mga null

    // 2. Ibalik lang ang mga kulay na HINDI pa nakukuha
    return PLAYER_COLOR_LIB.filter(c => c === 'RANDOM' || !takenColors.includes(c));
};

// =========================================================================
// 🛠️ SLOT GENERATOR FIX
// =========================================================================
const initPlayerSlots = (maxPlayers) => {
    console.log(`[LOBBY SETUP] Nagge-generate ng ${maxPlayers} player slots...`);
    let newSlots = [];

    for (let i = 0; i < maxPlayers; i++) {
        if (i === 0) {
            // 🚨 INDEX 0 = Ikaw to pre (P1). 
            newSlots.push({
                id: 'P1',                        
                type: P_TYPES.HUMAN,             // 🚨 Ginamit natin ang P_TYPES dictionary!
                factionId: 'DATA',               
                color: 'RANDOM',                 // Default Color
                team: 1                          
            });
        } else {
            // 🚨 MGA KALABAN (Kung standard skirmish) O KAYA OPEN SLOT para Multiplayer
            newSlots.push({
                id: `AI_${i}`,                   
                type: P_TYPES.EASY,              // 🚨 P_TYPES dictionary din ito
                factionId: 'VIRUS',              
                color: 'RANDOM',
                team: i + 1                      
            });
        }
    }
    
    console.log("[LOBBY SETUP] Slots Ready:", newSlots);
    return newSlots; 
};

/**
 * 🛠️ FUNCTION: finalizeLobbyAndStartGame
 * Kapag pinindot na ang "START GAME" o "LAUNCH" sa UI, dito tatawid.
 * Ito ang tulay natin papunta sa CORE code ng walang nasisira.
 */
/**
 * 🛠️ FUNCTION: finalizeLobbyAndStartGame
 * Kapag pinindot na ang "START GAME" o "LAUNCH" sa UI, dito tatawid.
 * Ito ang tulay natin papunta sa CORE code ng walang nasisira.
 */
const finalizeLobbyAndStartGame = (finalSlots) => {
    console.log("[SYSTEM] Nililipat ang Lobby Config sa Core GameState...");
    
    // 🚨 ADAPTATION SA CORE: Kunin lang natin ang mga 'id' at i-set sa turnOrder
    gameState.turnOrder = finalSlots.map(slot => slot.id);
    gameState.currentPlayer = gameState.turnOrder[0]; // I-set agad kay P1
    
    // I-save ang full objects 
    gameState.playerDataObj = finalSlots; 
    console.log(`[SYSTEM] Turn Order Naka-set sa: ${gameState.turnOrder}`);

    // =========================================================
    // ⏳ BAGO: I-TRIGGER ANG LOADING SCREEN BAGO ANG WORLD GEN!
    // =========================================================
    gameState.mode = 'LOADING_SCREEN'; 
    gameState.loadStep = 0;      
    gameState.loadProgress = 0;  
    gameState.loadTimer = 0;     
    
    // Mga TCG / Strategy inspired tips
    const TIPS_LIB = [
        "TIP: Assimilate Minor Factions for unique localized unit buffs.",
        "TIP: Establish Gihren-style Imperial Defenses to secure critical sectors.",
        "TIP: Planetfall terrain generation influences resource yields per grid.",
        "TIP: Build your deck of command tactics like a true TCG master."
    ];
    gameState.activeTip = TIPS_LIB[Math.floor(Math.random() * TIPS_LIB.length)];
};

// =========================================================================
// 👤 USER PROFILE HANDLER
// =========================================================================
async function fetchUserProfile() {
    const user = window.auth?.currentUser;
    if (!user) {
        console.log("[ACCOUNT] No user logged in.");
        return;
    }

    try {
        const userDocRef = window.doc(window.db, "users", user.uid);
        const docSnap = await window.getDoc(userDocRef);

        if (docSnap.exists()) {
            gameState.userProfile = docSnap.data();
            console.log("[ACCOUNT] User profile fetched:", gameState.userProfile);
        } else {
            console.log("[ACCOUNT] No such document! Creating a default profile.");
            const defaultProfile = {
                username: user.email.split('@')[0],
                email: user.email,
                wins: 0,
                losses: 0,
                battles: 0
            };
            await window.setDoc(userDocRef, defaultProfile);
            gameState.userProfile = defaultProfile;
        }
    } catch (error) {
        console.error("Error fetching user profile:", error);
    }
}

// ⚙️ CONST CONFIG
const TITLE_CFG = {
    // Initial state
    options: ['SINGLE PLAYER', 'MULTIPLAYER', 'LOAD GAME', 'ACCOUNT', 'EXIT'],
    loadActions: ['CONTINUE', 'DELETE', 'BACK'],
    saveFiles: [],
    loadIndex: 0,
    actionIndex: 0,
    bgmStarted: false
};

// 🚨 FUNCTION para i-update ang menu nang dynamic
function updateMenuOptions() {
    if (window.auth?.currentUser) {
        TITLE_CFG.options = ['SINGLE PLAYER', 'MULTIPLAYER', 'LOAD GAME', 'MY ACCOUNT', 'EXIT'];
    } else {
        TITLE_CFG.options = ['SINGLE PLAYER', 'MULTIPLAYER', 'LOAD GAME', 'ACCOUNT', 'EXIT'];
    }
}

// 🎮 State ng Lobby natin
const LOBBY_CFG = {
    page: 0,   // 0: Program Setup, 1: Map Setup, 2: Game Setup
    cursor: 1  // 0: Back Button, 1: Next/Start Button
};

/**
 * 🎨 RENDER: DRAW TITLE SCREEN & LOAD MENUS
 */
function renderTitleScreen() {
    if (!ctx || !canvas) return;

    // 1. DRAW BACKGROUND
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // =========================================================
    // 📺 MODE: MAIN TITLE SCREEN
    // =========================================================
    if (gameState.mode === 'TITLE_SCREEN') {
        
        // 1. I-draw ang Background Image (Stretched to fit canvas)
        if (titleBgImg.complete && titleBgImg.naturalWidth !== 0) {
            ctx.drawImage(titleBgImg, 0, 0, canvas.width, canvas.height);
        } else {
            // Fallback kulay kapag naglo-load pa yung image
            ctx.fillStyle = '#001122'; 
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // 3. I-draw ang Menu Options gamit ang 11x11 Font
        const startY = (canvas.height / 2) + 20; 
        const charW = 10; // 🚨 BAGO: Lapad ng 11x11 font para sa centering

        TITLE_CFG.options.forEach((opt, idx) => {
            // Dynamic X centering base sa haba ng text at 11px width
            let menuX = (canvas.width / 2) - ((opt.length * charW) / 2);
            
            // 🚨 In-adjust ang Y spacing (20 -> 26) para hindi magdikit-dikit ang malaking font
            let textY = startY + (idx * 26); 
            
            if (idx === gameState.titleIndex) {
                // Highlighter box (dynamic width na rin)
                ctx.fillStyle = '#ffaa00'; 
                ctx.fillRect(menuX - 4, textY - 2, (opt.length * charW) + 8, 15);
            }
            
            // 🚨 BAGO: Ipinasa ang 'true' sa isLarge parameter 
            // Syntax: drawCustomText(text, x, y, useYellowDigits, isSmall, isLarge)
            drawCustomText(opt, menuX, textY, false, false, true);
        });
    }
    // =========================================================
    // 👤 MODE: MY ACCOUNT DETAILS RENDER
    // Para saan: Render block para sa player profile at stats.
    // Note: DAPAT KAHILERA ITO NG TITLE_SCREEN (Hindi sa loob ng bracket niya).
    // =========================================================
    else if (gameState.mode === 'ACCOUNT_DETAILS') {
        let titleTxt = "--- MY ACCOUNT ---";
        drawCustomText(titleTxt, (canvas.width / 2) - ((titleTxt.length * 6) / 2), 40, true, true);

        // Fallback catch: Kung delay ang fetch, hindi magka-crash ang object
        const profile = gameState.userProfile || {};
        const username = profile.username || "NO_USERNAME";
        const wins = profile.wins || 0;
        const losses = profile.losses || 0;
        const battles = profile.battles || (wins + losses);

        const startY = 80;
        drawCustomText(`USERNAME: ${username}`, 40, startY, false, true);
        drawCustomText(`WINS: ${wins}`, 40, startY + 20, false, true);
        drawCustomText(`LOSSES: ${losses}`, 40, startY + 40, false, true);
        drawCustomText(`BATTLES: ${battles}`, 40, startY + 60, false, true);

        const accountOptions = ['CHANGE NAME', 'BACK', 'LOGOUT'];
        const btnStartY = startY + 100;

        // Loop array para sa tactile menu navigation
        accountOptions.forEach((opt, idx) => {
            let textY = btnStartY + (idx * 20);
            let cx = (canvas.width / 2) - ((opt.length * 6) / 2);

            // Highlight logic kapag nakatapat ang cursor
            if (idx === gameState.accountMenuIndex) {
                // Safety check: Iwas crash kung nagla-lag pa ang image source
                if (typeof selectionSprite !== 'undefined' && selectionSprite.complete) {
                    draw9Slice(ctx, selectionSprite, (canvas.width / 2) - 80, textY - 6, 160, 20, 4);
                }
            }
            drawCustomText(opt, cx, textY, idx === gameState.accountMenuIndex, true);
        });
    }
    // =========================================================
    // 📁 MODE: SELECT SAVE FILE (UPGRADED WITH FACTION COLORS!)
    // =========================================================
    else if (gameState.mode === 'TITLE_LOAD_SELECT') {
        drawCustomText("SELECT SAVE FILE", (canvas.width / 2) - 45, 10, true);

        const maxVisible = 8; // Ilang save files ang kasya sa screen
        const offset = TITLE_CFG.loadOffset || 0;

        for (let i = 0; i < maxVisible; i++) {
            const fileIndex = offset + i;
            if (fileIndex >= TITLE_CFG.saveFiles.length) break; // Wag mag-draw kung wala nang file

            const save = TITLE_CFG.saveFiles[fileIndex];
            const textY = 40 + (i * 34); // Ang Y position ay base sa visible index 'i'

            // Highlight ng file
            if (fileIndex === TITLE_CFG.loadIndex) {
                ctx.fillStyle = '#0044aa'; // Blue hover
                ctx.fillRect(20, textY - 2, canvas.width - 40, 30);
            }

            // 🎨 RENDER FACTION AVATAR SA SAVE SLOT
            if (typeof tintedUnitSprites !== 'undefined' && save.currentPlayer) {
                let activeSprite = tintedUnitSprites[save.currentPlayer] || unitSprite;
                if (activeSprite && activeSprite.complete) {
                    ctx.drawImage(
                        activeSprite,
                        0, 0, 32, 40, // Base default frame (sx:0, sy:0)
                        24, textY - 3, 20, 25 // Paliitin nang konti para kumasya sa UI
                    );
                }
            }

            // Draw Texts (Naka-adjust pa-kanan [X: 48] para di matakpan ang Avatar)
            drawCustomText(`SLOT ${fileIndex + 1}: ${save.label}`, 48, textY, true);
            drawCustomText(`${save.timestamp}`, 48, textY + 14, false);
        }

        drawCustomText("PRESS 'X' OR 'B' TO GO BACK", 20, canvas.height - 20, false);
    }
    // =========================================================
    // ⚙️ MODE: CONTINUE / DELETE / BACK
    // =========================================================
    else if (gameState.mode === 'TITLE_LOAD_ACTION') {
        // Idinodrawing natin ang Select screen sa background (blurred/darken out effect)
        ctx.globalAlpha = 0.5;
        drawCustomText("SELECT SAVE FILE", (canvas.width / 2) - 45, 10, true);
        ctx.globalAlpha = 1.0;

        // Draw Sub-Menu Panel sa gitna
        const panelW = 100;
        const panelH = 70;
        const panelX = (canvas.width / 2) - (panelW / 2);
        const panelY = (canvas.height / 2) - (panelH / 2);

        ctx.fillStyle = '#001144';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(panelX, panelY, panelW, panelH);

        drawCustomText("ACTION", panelX + 30, panelY + 10, true);
        ctx.beginPath(); ctx.moveTo(panelX, panelY + 22); ctx.lineTo(panelX + panelW, panelY + 22); ctx.stroke();

        TITLE_CFG.loadActions.forEach((opt, idx) => {
            let textY = panelY + 30 + (idx * 14);
            if (idx === TITLE_CFG.actionIndex) {
                // RED kung delete, ORANGE pag normal
                ctx.fillStyle = opt === 'DELETE' ? '#aa0000' : '#ffaa00'; 
                ctx.fillRect(panelX + 4, textY - 2, panelW - 8, 12);
            }
            drawCustomText(opt, panelX + 8, textY, false);
        });
    }

    //ACCOUNT
    else if (gameState.mode === 'ACCOUNT_MENU') {
        drawCustomText("--- ACCOUNT SYSTEM ---", (canvas.width / 2) - 60, 20, true);
        
        const user = window.auth.currentUser;
        if (user) {
            drawCustomText("STATUS: REGISTERED", 40, 60, true);
            drawCustomText(`UID: ${user.uid.substring(0, 10)}...`, 40, 80, false);
            drawCustomText("PRESS 'B' TO BACK", 40, canvas.height - 40, false);
        } else {
            drawCustomText("STATUS: NOT REGISTERED", 40, 60, true);
            drawCustomText("INPUT CREDENTIALS TO LOGIN", 40, 80, false);
            // Dito mo ilalagay yung input boxes (HTML Overlay)
        }
    }

    // =========================================================
    // 🎮 MODE: LOBBY SETUP (TITLE_LOBBY) - UPGRADED UI
    // =========================================================
    else if (gameState.mode === 'TITLE_LOBBY') {
        // Init state kung wala pa
        if (!gameState.lobbyArea) {
            gameState.lobbyArea = 'CONTENT'; 
            gameState.lobbyContentIndex = 0;
            gameState.lobbyPopup = 'NONE';
            gameState.popupIndex = 0;
            gameState.worldName = "BIT WORLD"; 
            gameState.selectedFamily = FAMILY_LIB.DATA;
            gameState.selectedPackage = FAMILY_LIB.DATA.packages[0];
            gameState.mapSizeIndex = 2;
            gameState.mapShapeIndex = 1;
        }

        // Title Header
        let titleTxt = "--- LOBBY SETUP ---";
        drawCustomText(titleTxt, (canvas.width / 2) - ((titleTxt.length * 6) / 2), 20, true, true);

        // 1. TABS (PGM, MAP, GAME)
        let tabs = ["PGM SETUP", "MAP SETUP", "GAME SETUP"];
        let tabWidth = 120;
        let tabY = 40;

        for (let i = 0; i < tabs.length; i++) {
            let startX = (canvas.width / 2) - (tabWidth * 1.5); 
            let centerX = startX + (i * tabWidth) + (tabWidth / 2);

            if (LOBBY_CFG.page === i) {
                // 🚨 BAGO: Gamit ng selectionSprite para sa active tab
                if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, centerX - 55, tabY - 2, 110, 20, 4);
            }
            // 🚨 TEXT CENTERING
            drawCustomText(tabs[i], centerX - ((tabs[i].length * 6) / 2), tabY + 4, false, true);
        }

        // =========================================================
        // 2. PAGE CONTENT (SPLIT SCREEN LOGIC)
        // =========================================================
        let leftX = 30;
        let rightX = canvas.width / 2;
        let panelW = (canvas.width / 2) - 20;

        // ---------------- PAGE 0: PGM SETUP ----------------
        if (LOBBY_CFG.page === 0) {
            drawCustomText("=== PROGRAM SELECTION ===", leftX, 70, true, true);
            
            let nameY = 90;
            if (!gameState.isJoining && gameState.lobbyArea === 'CONTENT' && gameState.lobbyContentIndex === 0 && gameState.lobbyPopup === 'NONE') {
                if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, leftX - 4, nameY - 4, 180, 16, 4);
            }
            drawCustomText(`WORLD: ${gameState.worldName}`, leftX, nameY, false, true);

            let factionY = 120;
            if (gameState.lobbyArea === 'CONTENT' && gameState.lobbyContentIndex === 1 && gameState.lobbyPopup === 'NONE') {
                if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, leftX - 4, factionY - 4, 180, 50, 4);
            }
            
            let sf = gameState.selectedFamily || FAMILY_LIB.DATA;
            let sp = gameState.selectedPackage;

            drawCustomText(`FACTION:`, leftX, factionY, true, true);
            drawCustomText(sf.name, leftX + 10, factionY + 12, false, true);
            drawCustomText(`PACKAGE:`, leftX, factionY + 28, true, true);
            drawCustomText(sp ? sp.name : "None", leftX + 10, factionY + 40, false, true);

            // RIGHT PANEL - 9SLICE UPGRADE
            if (panelUiSprite.complete) {
                draw9Slice(ctx, panelUiSprite, rightX, 70, panelW, 160, 4);
            } else {
                ctx.fillStyle = "#111122"; ctx.fillRect(rightX, 70, panelW, 160);
                ctx.strokeStyle = "#00ffff"; ctx.strokeRect(rightX, 70, panelW, 160);
            }

            drawCustomText("--- INFO ---", rightX + 10, 80, true, true);
            drawCustomText(sf.name, rightX + 10, 95, true, true);
            
            let words = sf.desc.split(' ');
            let line = ''; let lineY = 110;
            words.forEach(word => {
                if (line.length + word.length > 20) { drawCustomText(line, rightX + 10, lineY, false, true); line = ''; lineY += 10; }
                line += word + ' ';
            });
            drawCustomText(line, rightX + 10, lineY, false, true);

            lineY += 20; drawCustomText("STARTER UNITS:", rightX + 10, lineY, true, true);
            if (sp && sp.units) {
                sp.units.forEach((u, i) => drawCustomText(`- ${u}`, rightX + 10, lineY + 12 + (i * 10), false, true));
            }
        } 
        // ---------------- PAGE 1: MAP SETUP ----------------
        else if (LOBBY_CFG.page === 1) {
            drawCustomText("=== MAP CONFIGURATION ===", leftX, 70, true, true);

            let sizeY = 100;
            if (gameState.lobbyArea === 'CONTENT' && gameState.lobbyContentIndex === 0 && gameState.lobbyPopup === 'NONE') {
                if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, leftX - 4, sizeY - 4, 180, 30, 4);
            }
            drawCustomText(`MAP SIZE:`, leftX, sizeY, true, true);
            drawCustomText(MAP_SIZE_LIB[gameState.mapSizeIndex].name, leftX + 10, sizeY + 14, false, true);

            let shapeY = 145;
            if (gameState.lobbyArea === 'CONTENT' && gameState.lobbyContentIndex === 1 && gameState.lobbyPopup === 'NONE') {
                if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, leftX - 4, shapeY - 4, 180, 30, 4);
            }
            drawCustomText(`LAND SHAPE:`, leftX, shapeY, true, true);
            drawCustomText(MAP_SHAPE_LIB[gameState.mapShapeIndex].name, leftX + 10, shapeY + 14, false, true);

            // RIGHT PANEL
            if (panelUiSprite.complete) draw9Slice(ctx, panelUiSprite, rightX, 70, panelW, 160, 4);
            else { ctx.fillStyle = "#111122"; ctx.fillRect(rightX, 70, panelW, 160); }

            drawCustomText("--- INFO ---", rightX + 10, 80, true, true);
            
            let activeDesc = "";
            if (gameState.lobbyContentIndex === 0) {
                drawCustomText(MAP_SIZE_LIB[gameState.mapSizeIndex].name, rightX + 10, 95, true, true);
                activeDesc = MAP_SIZE_LIB[gameState.mapSizeIndex].desc;
                drawCustomText(`PLAYERS: ${MAP_SIZE_LIB[gameState.mapSizeIndex].players}`, rightX + 10, 115, true, true);
            } else {
                drawCustomText(MAP_SHAPE_LIB[gameState.mapShapeIndex].name, rightX + 10, 95, true, true);
                activeDesc = MAP_SHAPE_LIB[gameState.mapShapeIndex].desc;
                drawCustomText("TERRAIN GEN", rightX + 10, 115, true, true);
            }
            
            let words = activeDesc.split(' ');
            let line = ''; let lineY = 135;
            words.forEach(word => {
                if (line.length + word.length > 20) { drawCustomText(line, rightX + 10, lineY, false, true); line = ''; lineY += 10; }
                line += word + ' ';
            });
            drawCustomText(line, rightX + 10, lineY, false, true);
        }
        // ---------------- PAGE 2: GAME SETUP ----------------
        else if (LOBBY_CFG.page === 2) {
            drawCustomText("=== GAME SETUP ===", leftX, 70, true, true);
            
            let mapIndex = gameState.mapSizeIndex !== undefined ? gameState.mapSizeIndex : 0;
            let mapSizeData = MAP_SIZE_LIB[mapIndex] || MAP_SIZE_LIB[0];
            let activePlayers = mapSizeData.players;
            
            if (!gameState.playerSetup) gameState.playerSetup = [];

            for (let i = 0; i < activePlayers; i++) {
                let p = gameState.playerSetup[i] || { type: 'OPEN', color: 'RANDOM' }; 
                let slotY = 95 + (i * 20);
                
                if (gameState.lobbyArea === 'CONTENT' && gameState.lobbyContentIndex === i && gameState.lobbyPopup === 'NONE') {
                    if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, leftX - 4, slotY - 4, 180, 16, 4);
                }
                
                let displayType = gameState.isJoining && p.type === 'OPEN' ? "OPEN(A)" : p.type;
                drawCustomText(`P${i+1} [${displayType}] : ${p.color}`, leftX, slotY, false, true);
            }

            // RIGHT PANEL
            // RIGHT PANEL (FIXED)
            if (panelUiSprite.complete) draw9Slice(ctx, panelUiSprite, rightX, 70, panelW, 160, 4);
            else { ctx.fillStyle = "#111122"; ctx.fillRect(rightX, 70, panelW, 160); }

            drawCustomText("--- PLAYER INFO ---", rightX + 10, 80, true, true);

            // 🚨 FIX: Lagyan natin ng fallback object kung sakaling wala pang data sa index na 'to
            let focusP = gameState.playerSetup[gameState.lobbyContentIndex] || { type: 'OPEN', color: 'RANDOM' };

            drawCustomText(`SLOT: PLAYER ${gameState.lobbyContentIndex + 1}`, rightX + 10, 100, true, true);
            drawCustomText(`TYPE: ${focusP.type}`, rightX + 10, 115, false, true);
            drawCustomText(`COLOR: ${focusP.color}`, rightX + 10, 125, false, true);

            // 🚨 FIX: Siguraduhin din na hindi magka-crash kung undefined ang type
            if (focusP.type === 'P1') {
                drawCustomText("Controlled by Host.", rightX + 10, 145, false, true);
            } else if (focusP.type === 'OPEN') {
                drawCustomText("Waiting for network...", rightX + 10, 145, false, true);
            } else {
                drawCustomText("Controlled by AI System.", rightX + 10, 145, false, true);
            }
        }

        // =========================================================
        // 3. NAV BUTTONS (Back / Next / Ready / Start)
        // =========================================================
        let btnY = canvas.height - 30;
        
        let backActive = (gameState.lobbyArea === 'NAV' && LOBBY_CFG.cursor === 0 && gameState.lobbyPopup === 'NONE');
        if (backActive && selectionSprite.complete) draw9Slice(ctx, selectionSprite, 20, btnY - 4, 80, 16, 4);
        drawCustomText("< BACK", 40, btnY, false, true);

        let nextActive = (gameState.lobbyArea === 'NAV' && LOBBY_CFG.cursor === 1 && gameState.lobbyPopup === 'NONE');
        if (nextActive && selectionSprite.complete) draw9Slice(ctx, selectionSprite, canvas.width - 100, btnY - 4, 80, 16, 4);

        // 🚨 UPGRADED LOGIC: READY / CANCEL Toggle para sa Joiner
        let buttonText = "NEXT >";
        if (LOBBY_CFG.page === 2) { // Nasa dulo na ng setup (Game Setup)
            if (gameState.isHosting) {
                buttonText = "START"; // Host lang ang pwedeng mag-start
            } else if (gameState.isJoining) {
                // Kung naka-ready na, CANCEL ang lalabas. Kung hindi pa, READY.
                buttonText = gameState.isReady ? "CANCEL" : "READY"; 
            } else {
                buttonText = "START"; // Offline Skirmish
            }
        }
        
        // Isentro nang kaunti ang text depende sa haba
        drawCustomText(buttonText, canvas.width - 80, btnY, false, true);
        drawCustomText(buttonText, canvas.width - 80, btnY, false, true);

        // =========================================================
        // 🚨 4. DRAW POPUP PANELS (Upgraded!)
        // =========================================================
        if (gameState.lobbyPopup !== 'NONE') {
            ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            let popW = 220, popH = 200; 
            let popX = (canvas.width / 2) - (popW / 2);
            let popY = (canvas.height / 2) - (popH / 2);

            if (panelUiSprite.complete) draw9Slice(ctx, panelUiSprite, popX, popY, popW, popH, 4);

            let headerText = "SELECT OPTION";
            if (gameState.lobbyPopup === 'FACTION') headerText = "SELECT FAMILY";
            else if (gameState.lobbyPopup === 'PACKAGE') headerText = "SELECT PACKAGE";
            else if (gameState.lobbyPopup === 'MAP_SIZE') headerText = "SELECT MAP SIZE";
            else if (gameState.lobbyPopup === 'MAP_SHAPE') headerText = "SELECT SHAPE";
            else if (gameState.lobbyPopup === 'PLAYER_TYPE') headerText = "SELECT CONTROL";
            else if (gameState.lobbyPopup === 'PLAYER_COLOR') headerText = "SELECT COLOR";

            drawCustomText(headerText, (canvas.width / 2) - ((headerText.length * 6) / 2), popY + 12, true, true);

            let startListY = popY + 36;
            let options = [];

            if (gameState.lobbyPopup === 'FACTION') options = Object.values(FAMILY_LIB).map(f => f.name);
            else if (gameState.lobbyPopup === 'PACKAGE') options = gameState.tempFamily.packages.map(p => p.name);
            else if (gameState.lobbyPopup === 'MAP_SIZE') options = MAP_SIZE_LIB.map(m => m.name.split(' ')[0]);
            else if (gameState.lobbyPopup === 'MAP_SHAPE') options = MAP_SHAPE_LIB.map(m => m.name);
            else if (gameState.lobbyPopup === 'PLAYER_TYPE') {
                // 🚨 FIX: Pinaghiwalay ang Single Player at Multiplayer para hindi lumabas ang 'OPEN' sa Skirmish
                if (gameState.lobbyContentIndex === 0) {
                    options = ['HUMAN']; // Ang host ay laging HUMAN
                } else {
                    if (gameState.isHosting || gameState.isJoining) {
                        options = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN'); // Sa MP, pwedeng may 'OPEN'
                    } else {
                        options = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN' && t !== 'OPEN'); // Sa SP, puro AI lang
                    }
                }
            }
            else if (gameState.lobbyPopup === 'PLAYER_COLOR') options = getAvailableColors(gameState.lobbyContentIndex);

            if (options.length === 0) {
                drawCustomText("NO OPTIONS", popX + 20, startListY, false, true);
            } else {
                options.forEach((opt, i) => {
                    let listY = startListY + (i * 18);
                    if (gameState.popupIndex === i) { 
                        if (selectionSprite.complete) draw9Slice(ctx, selectionSprite, popX + 8, listY - 4, popW - 16, 16, 4);
                    } 
                    drawCustomText(opt, popX + 16, listY, false, true);
                });
            }
        }
    }

    // =========================================================
    // ⏳ MODE: LOADING SCREEN (Map Generation Interface)
    // =========================================================
    else if (gameState.mode === 'LOADING_SCREEN') {
        // 1. CLEAR BACKGROUND - Solid dark
        ctx.fillStyle = "#0a0a14";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. DRAW TIPS & TEXT
        drawCustomText("GENERATING PLANET SECTORS...", (canvas.width / 2) - 80, 50, true, true);
        drawCustomText(gameState.activeTip || "LOADING...", 20, canvas.height - 30, false, true);

        // 3. 📊 LOADING BAR SIZING & POSITIONING (1:1 NATIVE PIXEL SIZE)
        const spriteW = 58;  // Original pixel width
        const spriteH = 3;   // Original pixel height
        
        // Naka-center sa screen gamit ang native size
        const barX = (canvas.width / 2) - (spriteW / 2);
        const barY = (canvas.height / 2) - (spriteH / 2);

        // 4. DRAW EMPTY BAR BACKGROUND (Index 0)
        if (typeof loadingBarSprite !== 'undefined' && loadingBarSprite.complete) {
            // Walang multiplier, kung ano size ng sprite, yun ang ido-draw
            ctx.drawImage(loadingBarSprite, 0, 0, spriteW, spriteH, barX, barY, spriteW, spriteH);
        } else {
            ctx.strokeStyle = '#fff'; ctx.strokeRect(barX, barY, spriteW, spriteH);
        }

        // 5. DRAW FILL BAR (Nakadepende sa gameState.loadProgress)
        let cropW = Math.floor(spriteW * (gameState.loadProgress / 100)); 
        
        if (typeof loadingBarSprite !== 'undefined' && loadingBarSprite.complete && cropW > 0) {
            // Saktong crop at draw (Index 1)
            ctx.drawImage(loadingBarSprite, 0, 3, cropW, spriteH, barX, barY, cropW, spriteH);
        } else if (cropW > 0) {
             ctx.fillStyle = '#f00'; ctx.fillRect(barX, barY, cropW, spriteH); 
        }

        // 6. PROCESS WORLD GENERATION LOGIC (Chunking / Steps)
        gameState.loadTimer++;
        
        if (gameState.loadTimer > 15) { 
            gameState.loadTimer = 0; 
            
            switch (gameState.loadStep) {
                case 0:
                    console.log("[WORLD GEN] Phase 1: Preparing System...");
                    gameState.loadProgress = 30; 
                    gameState.loadStep++;
                    break;
                case 1:
                    console.log("[WORLD GEN] Phase 2: Generating World Data...");
                    if (typeof initializeNewGame === 'function') initializeNewGame();
                    gameState.loadProgress = 70; 
                    gameState.loadStep++;
                    break;
                case 2:
                    console.log("[WORLD GEN] Phase 3: Finishing Logic...");
                    gameState.loadProgress = 100; 
                    gameState.loadStep++;
                    break;
                case 3:
                    console.log("[SYSTEM] Generation Complete. Entering Tactical Map.");
                    gameState.mode = 'IDLE'; 
                    if (typeof playGameBGM === 'function') playGameBGM();
                    break;
            }
        }
    }

    // =========================================================
    // 🌐 MODE: MULTIPLAYER MENU (Upgraded)
    // =========================================================
    else if (gameState.mode === 'MP_MENU') {
        let titleTxt = "--- MULTIPLAYER ---";
        drawCustomText(titleTxt, (canvas.width / 2) - ((titleTxt.length * 6) / 2), 40, true, true);

        const mpOptions = ['MY GAMES', 'HOST NEW GAME', 'JOIN GAME', 'BACK TO MAIN'];
        const startY = 100;
        
        if (gameState.mpMenuIndex === undefined) gameState.mpMenuIndex = 0;

        mpOptions.forEach((opt, idx) => {
            let textY = startY + (idx * 30);
            let cx = (canvas.width / 2) - ((opt.length * 6) / 2); // Center X ng text

            if (idx === gameState.mpMenuIndex && selectionSprite.complete) {
                draw9Slice(ctx, selectionSprite, (canvas.width / 2) - 80, textY - 6, 160, 20, 4);
            }
            drawCustomText(opt, cx, textY, idx === gameState.mpMenuIndex, true);
        });
    }

    // =========================================================
    // 🌐 MODE: MY GAMES (FIXED UI & SLOT LOGIC)
    // =========================================================
    else if (gameState.mode === 'MP_MY_GAMES') {
        let titleTxt = "--- MY ACTIVE GAMES ---";
        drawCustomText(titleTxt, (canvas.width / 2) - ((titleTxt.length * 6) / 2), 20, true, true);

        let myGames = gameState.myGamesList || []; 
        let currentUid = window.auth.currentUser ? window.auth.currentUser.uid : null;

        // 🚨 SORTING LOGIC: Your Turn First
        let sortedGames = [...myGames].sort((a, b) => {
            let aMe = a.players.find(p => p.uid === currentUid)?.alias;
            let bMe = b.players.find(p => p.uid === currentUid)?.alias;
            
            let aIsMyTurn = (a.turn === aMe);
            let bIsMyTurn = (b.turn === bMe);
            
            return bIsMyTurn - aIsMyTurn; 
        });

        if (sortedGames.length === 0) {
            let emptyTxt = "NO ACTIVE GAMES FOUND.";
            drawCustomText(emptyTxt, (canvas.width / 2) - ((emptyTxt.length * 6) / 2), canvas.height / 2, false, true);
        } else {
            sortedGames.forEach((game, idx) => {
                let y = 60 + (idx * 30);
                
                if (idx === gameState.mpGameIndex && selectionSprite.complete) {
                    draw9Slice(ctx, selectionSprite, 20, y - 6, canvas.width - 40, 20, 4);
                }
                
                // Info check
                let myInfo = game.players.find(p => p.uid === currentUid);
                let myAlias = myInfo ? myInfo.alias : null;
                let isMyTurn = (game.turn === myAlias);
                
                // 🚨 FIX: Slot Counting (Gumamit ng MAP_SIZE_LIB para accurate)
                let players = game.players || [];
                let maxPlayers = MAP_SIZE_LIB[game.mapSize]?.players || players.length;
                let filledCount = players.filter(p => p.type !== 'OPEN' && p.type !== 'OPEN_SLOT').length;
                
                let statusText = "";
                let color = "#ffffff";

                if (game.status === 'MP_WAITING') {
                    statusText = `WAITING (${filledCount}/${maxPlayers})`;
                    color = "#ffaa00"; // Yellow
                } else {
                    if (isMyTurn) {
                        statusText = "YOUR TURN!";
                        color = "#00ff00"; // Green
                    } else {
                        // 🚨 FIX: Show Opponent Name
                        let turnPlayer = game.players.find(p => p.alias === game.turn);
                        let turnName = turnPlayer ? (turnPlayer.username || turnPlayer.alias) : game.turn;
                        
                        // Kung email ang lumalabas, linisin natin (i-split sa @)
                        if (turnName && turnName.includes('@')) turnName = turnName.split('@')[0];
                        
                        statusText = `Turn: ${turnName}`;
                        color = "#aaaaaa"; // Gray
                    }
                }

                ctx.fillStyle = color;
                drawCustomText(`${game.name || 'GAME'} | ${statusText}`, 30, y, false, true);
                ctx.fillStyle = "#ffffff";
            });
        }
        
        let backTxt = "[B] BACK";
        drawCustomText(backTxt, (canvas.width / 2) - ((backTxt.length * 6) / 2), canvas.height - 20, false, true);
    }

    // =========================================================
    // 🌐 MODE: JOIN BROWSER (Upgraded with Fixed Slots)
    // =========================================================
    else if (gameState.mode === 'MP_JOIN_BROWSER') {
        let titleTxt = "--- JOIN PUBLIC GAME ---";
        drawCustomText(titleTxt, (canvas.width / 2) - ((titleTxt.length * 6) / 2), 20, true, true);

        let lobbies = gameState.lobbyList || []; 

        if (lobbies.length === 0) {
            let emptyTxt = "NO PUBLIC GAMES AVAILABLE.";
            drawCustomText(emptyTxt, (canvas.width / 2) - ((emptyTxt.length * 6) / 2), canvas.height / 2, false, true);
        } else {
            lobbies.forEach((lobby, idx) => {
                let y = 60 + (idx * 30);
                if (idx === gameState.mpGameIndex && selectionSprite.complete) {
                    draw9Slice(ctx, selectionSprite, 20, y - 6, canvas.width - 40, 20, 4);
                }
                
                // 🚨 FIX 1: Bilangin lang ang mga slots na HINDI 'OPEN'
                let pCount = lobby.players ? lobby.players.filter(p => p.type !== 'OPEN').length : 1; 
                let maxP = MAP_SIZE_LIB[lobby.mapSize]?.players || 8;
                let slotStatus = `${pCount}/${maxP} SLOTS`;

                // Kung ang bilang ng totoong tao ay pantay o higit sa max, doon lang [FULL]
                if (pCount >= maxP) slotStatus = "[FULL]";

                drawCustomText(`${lobby.name} | ${slotStatus}`, 30, y, false, true);
            });
        }
        
        let backTxt = "[B] BACK";
        drawCustomText(backTxt, (canvas.width / 2) - ((backTxt.length * 6) / 2), canvas.height - 20, false, true);
    }
    // =========================================================
    // ⚠️ FALLBACK
    // =========================================================
    else {
        console.warn("Mode not rendered:", gameState.mode);
    }
}


/**
 * ⌨️ INPUT: TITLE SCREEN NAVIGATION (Upgraded for Sub-menus)
 */
function handleTitleInput(action, dir = null) {
    console.log(`[LOBBY DEBUG] Action received: ${action}, Dir: ${dir}, Mode: ${gameState.mode}`); // 🚨 I-ADD MO TO
    // 🎵 🚨 BROWSER POLICY FIX: I-play ang Title BGM sa unang pindot ng player!
    if (typeof playTitleBGM === 'function' && !TITLE_CFG.bgmStarted) {
        playTitleBGM();
        TITLE_CFG.bgmStarted = true; 
    }

    // 🔊 Universal Navigation Sound
    if (action === 'MOVE') {
        try { let sfx = new Audio('assets/sound/Blip2.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
    }

    // =========================================================
    // STATE 1: MAIN TITLE SCREEN
    // =========================================================
    if (gameState.mode === 'TITLE_SCREEN') {
        if (action === 'MOVE') {
            if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') {
                gameState.titleIndex--;
                if (gameState.titleIndex < 0) gameState.titleIndex = TITLE_CFG.options.length - 1;
            } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') {
                gameState.titleIndex++;
                if (gameState.titleIndex >= TITLE_CFG.options.length) gameState.titleIndex = 0;
            }
        } 
        else if (action === 'CONFIRM') {
            try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            let selected = TITLE_CFG.options[gameState.titleIndex];
            
            if (selected === 'SINGLE PLAYER') {
                // 🚨 BAGO: I-check kung puno na ang save slots
                const savedString = localStorage.getItem('bitsNaviSaves');
                const saveFiles = savedString ? JSON.parse(savedString) : [];
                
                // Kung 10 o higit pa ang save files, mag-alert at huwag ituloy
                if (saveFiles.length >= 10) {
                    alert("Save slots are full (10/10). Please delete a save file from the 'LOAD GAME' menu before starting a new game.");
                    try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                    return; // Pigilan ang pag-start ng bagong laro
                }

                resetGameSession();
                console.log("[SPEED] SINGLE PLAYER reset mode!");
                gameState.worldSeed = Date.now(); // 🚨 Generate seed para sa single player
                console.log(`[LOBBY] Generated world seed for single player: ${gameState.worldSeed}`);

                gameState.mode = 'TITLE_LOBBY';
                LOBBY_CFG.page = 0; 
                LOBBY_CFG.cursor = 1; 
            }
            else if (selected === 'MULTIPLAYER') { 
                gameState.mode = 'MP_MENU';
                gameState.mpMenuIndex = 0;
                console.log("[MP] Transitioning to MP Menu");
            }
            else if (selected === 'MY ACCOUNT') {
                // Fetch user data and go to the account details screen
                if (typeof fetchUserProfile === 'function') {
                    fetchUserProfile(); // This function will set the mode
                }
                gameState.mode = 'ACCOUNT_DETAILS';
                gameState.accountMenuIndex = 0; // For navigating the buttons on this screen
            }
            else if (selected === 'LOGOUT') {
                window.auth.signOut().then(() => {
                    alert("Logged out!");
                    gameState.myUserId = null; // Wipe the user ID
                    updateMenuOptions(); // I-refresh ang menu options para maging 'ACCOUNT' ulit
                });
            }
            else if (selected === 'ACCOUNT') {
                toggleAuthOverlay(true); // Open Login/Register UI
            }
            else if (selected === 'LOAD GAME') {
                const savedString = localStorage.getItem('bitsNaviSaves');
                if (savedString) {
                    TITLE_CFG.saveFiles = JSON.parse(savedString);
                    if (TITLE_CFG.saveFiles.length > 0) {
                        gameState.mode = 'TITLE_LOAD_SELECT';
                        TITLE_CFG.loadIndex = 0;
                        console.log(`[LOAD MENU] Found ${TITLE_CFG.saveFiles.length} files.`);
                        return;
                    }
                }
                console.log("[LOAD MENU] Walang naka-save na game!");
                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
            } 
            else if (selected === 'EXIT') {
                console.log("[TITLE SCREEN] Shutting down system...");
                
                if (typeof AndroidApp !== "undefined") {
                    AndroidApp.exitGame(); 
                } 
                else if (navigator.app && navigator.app.exitApp) {
                    navigator.app.exitApp();
                } 
                else {
                    window.close(); 
                }
            }
        }
    }

    // 🌐 MP_MENU Navigation
    else if (gameState.mode === 'MP_MENU') {
        if (action === 'MOVE') {
            if (['N', 'NW', 'NE'].includes(dir)) {
                gameState.mpMenuIndex = Math.max(0, gameState.mpMenuIndex - 1);
            } else if (['S', 'SW', 'SE'].includes(dir)) {
                gameState.mpMenuIndex = Math.min(3, gameState.mpMenuIndex + 1);
            }
        } 
        else if (action === 'CONFIRM') {
            let options = ['MY_GAMES', 'HOST', 'JOIN', 'BACK'];
            let selected = options[gameState.mpMenuIndex];
            
            if (selected === 'BACK') {
                gameState.mode = 'TITLE_SCREEN';
                //resetGameSession(); // 🚨 DAGDAG: Linis data pag pinili ang BACK
            }
            else if (selected === 'MY_GAMES') { 
                resetGameSession();
                console.log("[SPEED] MY GAMES reset mode!");

                gameState.mode = 'MP_MY_GAMES'; 
                gameState.mpGameIndex = 0; 
                getMyGames(); 
            }
            else if (selected === 'HOST') {
                resetGameSession();
                console.log("[SPEED] HOST reset mode!");
                gameState.worldSeed = Date.now(); // 🚨 Generate seed para sa bagong lobby
                console.log(`[LOBBY] Generated world seed for new host: ${gameState.worldSeed}`);

                gameState.mode = 'TITLE_LOBBY';
                gameState.isHosting = true;
                LOBBY_CFG.page = 0;
            }
            else if (selected === 'JOIN') { 
                resetGameSession();
                console.log("[SPEED] JOIN reset mode!");

                gameState.mode = 'MP_JOIN_BROWSER'; 
                gameState.mpGameIndex = 0; 
                refreshLobbies(); 
            }
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'TITLE_SCREEN';
            //resetGameSession(); // 🚨 Eto meron na, tama 'to!
        }
    }

    // 🌐 MP_MY_GAMES Navigation
    else if (gameState.mode === 'MP_MY_GAMES') {
        let myGames = gameState.myGamesList || [];
        let currentUid = window.auth.currentUser ? window.auth.currentUser.uid : null;

        // 🚨 FIX: I-SORT DIN NATIN DITO PARA TUGMA SA RENDER
        let sortedGames = [...myGames].sort((a, b) => {
            let aMe = a.players.find(p => p.uid === currentUid)?.alias;
            let bMe = b.players.find(p => p.uid === currentUid)?.alias;
            
            let aIsMyTurn = (a.turn === aMe);
            let bIsMyTurn = (b.turn === bMe);
            
            return bIsMyTurn - aIsMyTurn; 
        });

        if (action === 'MOVE') {
            if (['N', 'NW', 'NE'].includes(dir)) {
                gameState.mpGameIndex = Math.max(0, gameState.mpGameIndex - 1);
            } else if (['S', 'SW', 'SE'].includes(dir)) {
                // Gumamit tayo ng sortedGames para tama ang length ng listahan
                gameState.mpGameIndex = Math.min(Math.max(0, sortedGames.length - 1), gameState.mpGameIndex + 1);
            }
        }
        else if (action === 'CONFIRM') {
            if (sortedGames.length > 0) {
                try {
                    // 🚨 FIX: KUNIN ANG GAME MULA SA SORTED LIST, HINDI SA RAW LIST
                    let selectedGame = sortedGames[gameState.mpGameIndex];
                    
                    console.log(`[MP] Resuming game: ${selectedGame.id}`);

                    const maxPlayers = MAP_SIZE_LIB[selectedGame.mapSize]?.players || 2;
                    const activeSlots = selectedGame.players.slice(0, maxPlayers);
                    const hasOpenSlots = activeSlots.some(p => p && (p.type === "OPEN" || p.type === "OPEN_SLOT"));

                    if (selectedGame.status !== "PLAYING" && hasOpenSlots) {
                        console.log("[MP] Lobby still waiting for players.");
                        alert("Waiting for more players before the match starts.");
                        return;
                    }
                    
                    gameState.currentLobbyId = selectedGame.id;
                    
                    // Identity Restored
                    gameState.myPlayerId = localStorage.getItem('bit_identity_' + selectedGame.id) || 'P1';
                    
                    // Load Game Data
                    if (selectedGame.gameData && selectedGame.gameData !== "undefined") {
                        let remoteGameData = JSON.parse(selectedGame.gameData);
                        if (typeof resumeRemoteGame === 'function') {
                            resumeRemoteGame(remoteGameData);
                        }
                    } else {
                        loadLobbyGame(selectedGame);
                    }
                    
                    if (typeof initMultiplayerListener === 'function') {
                        initMultiplayerListener(selectedGame.id);
                    }

                } catch(e) {
                    console.error("[ERROR] Failed to load save file:", e);
                    alert("May error sa pag-load ng save file.");
                }
            }
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'MP_MENU';
        }
    }

    // 🌐 MP_JOIN_BROWSER Navigation
    else if (gameState.mode === 'MP_JOIN_BROWSER') {
        let lobbies = gameState.lobbyList || []; 
        
        if (action === 'MOVE') {
            if (['N', 'NW', 'NE'].includes(dir)) gameState.mpGameIndex = Math.max(0, gameState.mpGameIndex - 1);
            else if (['S', 'SW', 'SE'].includes(dir)) gameState.mpGameIndex = Math.min(Math.max(0, lobbies.length - 1), gameState.mpGameIndex + 1);
        }
        else if (action === 'CONFIRM') {
            if (lobbies.length > 0) {
                let selectedLobby = lobbies[gameState.mpGameIndex];
                
                gameState.pendingJoinLobby = selectedLobby; 
                gameState.mode = 'TITLE_LOBBY';
                gameState.isJoining = true;  
                gameState.isHosting = false;
                
                // 🚨 FIX 1: I-clear ang lumang identity galing sa past games
                // Para hindi natin ma-overwrite o mabura ang slot ni Host!
                gameState.myPlayerId = null; 
                
                gameState.playerSetup = JSON.parse(JSON.stringify(selectedLobby.players));
                gameState.worldName = selectedLobby.name;
                gameState.worldSeed = selectedLobby.worldSeed; // 🚨 Kunin ang seed mula sa host!
                console.log(`[LOBBY] 🤝 Nakakuha ng seed mula sa host: ${gameState.worldSeed}`);
                gameState.mapSizeIndex = selectedLobby.mapSize; 
                gameState.selectedFamily = FAMILY_LIB.DATA;
                gameState.selectedPackage = FAMILY_LIB.DATA.packages[0];
                
                LOBBY_CFG.page = 0; 
                gameState.lobbyArea = 'CONTENT';
                gameState.lobbyContentIndex = 1; 
                gameState.lobbyPopup = 'NONE';
            }
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'MP_MENU';
        }
    }
    // =========================================================
    // 🎮 STATE: MY ACCOUNT SCREEN INPUTS
    // =========================================================
    else if (gameState.mode === 'ACCOUNT_DETAILS') {
        const accountOptions = ['CHANGE NAME', 'BACK', 'LOGOUT'];
        
        if (action === 'MOVE') {
            if (['N', 'NW', 'NE'].includes(dir)) {
                gameState.accountMenuIndex = Math.max(0, gameState.accountMenuIndex - 1);
            } else if (['S', 'SW', 'SE'].includes(dir)) {
                gameState.accountMenuIndex = Math.min(accountOptions.length - 1, gameState.accountMenuIndex + 1);
            }
        }
        else if (action === 'CONFIRM') {
            let selected = accountOptions[gameState.accountMenuIndex];
            
            if (selected === 'CHANGE NAME') {
                if (typeof window.changeUsername === 'function') {
                    window.changeUsername();
                }
            } else if (selected === 'BACK') {
                gameState.mode = 'TITLE_SCREEN';
            } else if (selected === 'LOGOUT') {
                window.auth.signOut().then(() => {
                    alert("Logged out!");
                    gameState.myUserId = null;
                    gameState.userProfile = null;
                    updateMenuOptions();
                    gameState.mode = 'TITLE_SCREEN';
                });
            }
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'TITLE_SCREEN';
        }
    }

    // =========================================================
    // STATE 2: LOAD GAME (FILE SELECTOR)
    // =========================================================
    else if (gameState.mode === 'TITLE_LOAD_SELECT') {
        if (action === 'MOVE') {
            if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') {
                TITLE_CFG.loadIndex--;
                if (TITLE_CFG.loadIndex < 0) TITLE_CFG.loadIndex = TITLE_CFG.saveFiles.length - 1;
            } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') {
                TITLE_CFG.loadIndex++;
                if (TITLE_CFG.loadIndex >= TITLE_CFG.saveFiles.length) TITLE_CFG.loadIndex = 0;
            }
        }
        else if (action === 'CONFIRM') {
            try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            gameState.mode = 'TITLE_LOAD_ACTION';
            TITLE_CFG.actionIndex = 0; // Reset pabalik sa CONTINUE
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'TITLE_SCREEN';
            //resetGameSession();
        }
    }
    // =========================================================
    // STATE 3: SUB-MENU (CONTINUE / DELETE / BACK)
    // =========================================================
    else if (gameState.mode === 'TITLE_LOAD_ACTION') {
        if (action === 'MOVE') {
            if (dir === 'NE' || dir === 'NW' || dir === 'W' || dir === 'N') {
                TITLE_CFG.actionIndex--;
                if (TITLE_CFG.actionIndex < 0) TITLE_CFG.actionIndex = TITLE_CFG.loadActions.length - 1;
            } else if (dir === 'SW' || dir === 'SE' || dir === 'E' || dir === 'S') {
                TITLE_CFG.actionIndex++;
                if (TITLE_CFG.actionIndex >= TITLE_CFG.loadActions.length) TITLE_CFG.actionIndex = 0;
            }
        }
        else if (action === 'CONFIRM') {
            try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
            let selectedAction = TITLE_CFG.loadActions[TITLE_CFG.actionIndex];

            if (selectedAction === 'CONTINUE') {
                // EXECTUE THE FILE!
                executeLoadFile(TITLE_CFG.saveFiles[TITLE_CFG.loadIndex]);
            } 
            else if (selectedAction === 'DELETE') {
                // DELETE LOGIC!
                console.log(`[LOAD MENU] Deleting SLOT ${TITLE_CFG.loadIndex + 1}...`);
                TITLE_CFG.saveFiles.splice(TITLE_CFG.loadIndex, 1);
                
                // I-save ang natirang listahan pabalik sa LocalStorage
                localStorage.setItem('bitsNaviSaves', JSON.stringify(TITLE_CFG.saveFiles));
                
                // Kung naubos na yung files, balik sa Title Screen
                if (TITLE_CFG.saveFiles.length === 0) {
                    gameState.mode = 'TITLE_SCREEN';
                    //resetGameSession();
                } else {
                    // Kung may natira pa, balik sa File Selector menu
                    gameState.mode = 'TITLE_LOAD_SELECT';
                    TITLE_CFG.loadIndex = 0; 
                }
            } 
            else if (selectedAction === 'BACK') {
                gameState.mode = 'TITLE_LOAD_SELECT';
            }
        }
        else if (action === 'CANCEL') {
            gameState.mode = 'TITLE_LOAD_SELECT';
        }
    }
    // =========================================================
    // 🎮 STATE 4: LOBBY SETUP SCREEN NAVIGATION
    // PHASE: Syncing with P_TYPES and ID Separation
    // =========================================================
    else if (gameState.mode === 'TITLE_LOBBY') { 
        
        // 🚨 INITIALIZE 8 PLAYER SLOTS KUNG WALA PA
        if (!gameState.playerSetup) {
            gameState.playerSetup = [];

            for (let i = 0; i < 8; i++) {
                // 🛠️ GUIDE: Pinaghiwalay natin ang 'id' (pangalan sa map/system) at 'type' (Sino magko-control: HUMAN ba o AI?)
                if (i === 0) {
                    // 🚨 INDEX 0 = Ikaw to pre (P1 - Host)
                    gameState.playerSetup.push({
                        id: 'P1',                        // Ito ang babasahin ng turnOrder at map engine
                        type: P_TYPES.HUMAN,             // 🚨 Ginamit natin ang P_TYPES.HUMAN ('HUMAN')
                        color: 'RANDOM',
                        family: FAMILY_LIB.DATA,         // Ginamit ang iyong FAMILY_LIB
                        package: FAMILY_LIB.DATA.packages[0]
                    });
                } else {
                    // 🚨 MGA KALABAN O OPEN SLOTS SA MULTIPLAYER
                    gameState.playerSetup.push({
                        id: `AI_${i}`,                   // Unique identifier: AI_1, AI_2, AI_3...
                        type: P_TYPES.OPEN,              // 🚨 Default sa OPEN slot, pwedeng palitan sa UI ng EASY o NORMAL
                        color: 'RANDOM',
                        family: FAMILY_LIB.VIRUS,        // Default natin as VIRUS family
                        package: null                    // Pwede mong lagyan ng default logic soon
                    });
                }
            }

            console.log("[SPY] Default lobby initialized naka-sync na sa P_TYPES:", gameState.playerSetup);
        }

        // ==========================================
        // 1. POPUP NAVIGATION (Nasa loob ng listahan)
        // PHASE: Synchronized Smart Limits & Types
        // ==========================================
        if (gameState.lobbyPopup !== 'NONE') {
            let maxIdx = 0;
            if (gameState.lobbyPopup === 'FACTION') maxIdx = Object.keys(FAMILY_LIB).length - 1;
            if (gameState.lobbyPopup === 'PACKAGE') maxIdx = gameState.tempFamily.packages.length - 1;
            if (gameState.lobbyPopup === 'MAP_SIZE') maxIdx = MAP_SIZE_LIB.length - 1;
            if (gameState.lobbyPopup === 'MAP_SHAPE') maxIdx = MAP_SHAPE_LIB.length - 1;
            
            // 🚨 BAGO: POPUP LIMITS PARA SA PLAYER TYPES (String Array based)
            if (gameState.lobbyPopup === 'PLAYER_TYPE') {
                let isSlotZero = (gameState.lobbyContentIndex === 0);
                
                // 🚨 FIX: I-sync ang logic sa RENDER para parehas ang bilang ng options
                let allowedTypes;
                if (isSlotZero) {
                    allowedTypes = ['HUMAN'];
                } else {
                    if (gameState.isHosting || gameState.isJoining) {
                        allowedTypes = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN');
                    } else {
                        allowedTypes = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN' && t !== 'OPEN');
                    }
                }
                maxIdx = allowedTypes.length - 1;
            }
            
            // 🚨 BAGO: UNIQUE COLORS LIMIT
            if (gameState.lobbyPopup === 'PLAYER_COLOR') {
                // Bilangin kung ilan ang natirang kulay na pwede pagpilian
                maxIdx = getAvailableColors(gameState.lobbyContentIndex).length - 1;
            }

            if (action === 'MOVE') {
                if (maxIdx >= 0) {
                    if (['N', 'NW', 'NE'].includes(dir)) gameState.popupIndex = Math.max(0, gameState.popupIndex - 1);
                    if (['S', 'SW', 'SE'].includes(dir)) gameState.popupIndex = Math.min(maxIdx, gameState.popupIndex + 1);
                }
            } 
            else if (action === 'CONFIRM') {
                try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                
                if (gameState.lobbyPopup === 'FACTION') {
                    gameState.tempFamily = Object.values(FAMILY_LIB)[gameState.popupIndex];
                    gameState.lobbyPopup = 'PACKAGE'; 
                    gameState.popupIndex = 0; 
                } 
                else if (gameState.lobbyPopup === 'PACKAGE') {
                    if (maxIdx >= 0) {
                        gameState.selectedFamily = gameState.tempFamily;
                        gameState.selectedPackage = gameState.tempFamily.packages[gameState.popupIndex];
                        gameState.lobbyPopup = 'NONE'; 
                    } else {
                        gameState.lobbyPopup = 'FACTION';
                        gameState.popupIndex = 0;
                    }
                }
                else if (gameState.lobbyPopup === 'MAP_SIZE') {
                    gameState.mapSizeIndex = gameState.popupIndex;
                    gameState.lobbyPopup = 'NONE';
                    
                    // 🚨 RESET PLAYER SETUP INDEX KUNG BUMABA ANG LIMIT NG MAPA
                    let newMaxPlayers = MAP_SIZE_LIB[gameState.mapSizeIndex].players;
                    if (gameState.lobbyContentIndex >= newMaxPlayers) {
                        gameState.lobbyContentIndex = newMaxPlayers - 1;
                    }
                }
                else if (gameState.lobbyPopup === 'MAP_SHAPE') {
                    gameState.mapShapeIndex = gameState.popupIndex;
                    gameState.lobbyPopup = 'NONE';
                }
                // 🚨 BAGO: CHAINED POPUP PARA SA GAME SETUP (Syncing selected Type)
                else if (gameState.lobbyPopup === 'PLAYER_TYPE') {
                    let isSlotZero = (gameState.lobbyContentIndex === 0);
                    
                    // 🚨 FIX: I-sync din dito para tama ang makuha sa array
                    let allowedTypes;
                    if (isSlotZero) {
                        allowedTypes = ['HUMAN'];
                    } else {
                        if (gameState.isHosting || gameState.isJoining) {
                            allowedTypes = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN');
                        } else {
                            allowedTypes = PLAYER_TYPE_LIB.filter(t => t !== 'HUMAN' && t !== 'OPEN');
                        }
                    }

                    let selectedType = allowedTypes[gameState.popupIndex];

                    console.log(`[SPY][PLAYER_TYPE] Slot=${gameState.lobbyContentIndex} PopupIndex=${gameState.popupIndex} Selected=${selectedType}`);

                    if (selectedType) {
                        gameState.playerSetup[gameState.lobbyContentIndex].type = selectedType;
                    } else {
                        console.error(`[SPY][PLAYER_TYPE] INVALID TYPE! popupIndex=${gameState.popupIndex}`);
                        return;
                    }

                    gameState.lobbyPopup = 'PLAYER_COLOR';
                    gameState.popupIndex = 0;
                }
                // 🚨 BAGO: DYNAMIC COLOR SELECTION (Safe Version)
                else if (gameState.lobbyPopup === 'PLAYER_COLOR') {
                    let available = getAvailableColors(gameState.lobbyContentIndex);
                    
                    // SAFETY CHECK: Kung wala pang object sa index na 'to, gawan natin ng bago
                    if (!gameState.playerSetup[gameState.lobbyContentIndex]) {
                        gameState.playerSetup[gameState.lobbyContentIndex] = { type: 'OPEN', color: 'RANDOM' };
                    }
                    
                    // Ngayon safe na nating i-set ang color
                    gameState.playerSetup[gameState.lobbyContentIndex].color = available[gameState.popupIndex];
                    gameState.lobbyPopup = 'NONE';
                }
            } 
            else if (action === 'CANCEL') {
                if (gameState.lobbyPopup === 'PACKAGE') {
                    gameState.lobbyPopup = 'FACTION'; 
                    gameState.popupIndex = 0;
                } else if (gameState.lobbyPopup === 'PLAYER_COLOR') {
                    gameState.lobbyPopup = 'PLAYER_TYPE'; // Balik sa Type
                    gameState.popupIndex = 0;
                } else {
                    gameState.lobbyPopup = 'NONE'; 
                }
            }
        }
        // ==========================================
        // 2. MAIN SCREEN NAVIGATION (Wala sa Popup)
        // ==========================================
        else {
            if (action === 'MOVE') {
                let maxContent = 0;
                if (LOBBY_CFG.page === 0) maxContent = 1; 
                if (LOBBY_CFG.page === 1) maxContent = 1; 
                if (LOBBY_CFG.page === 2) maxContent = MAP_SIZE_LIB[gameState.mapSizeIndex].players - 1; 

                if (gameState.lobbyArea === 'CONTENT') {
                    if (['S', 'SW', 'SE'].includes(dir)) {
                        if (gameState.lobbyContentIndex < maxContent) {
                            gameState.lobbyContentIndex++; 
                        } else {
                            gameState.lobbyArea = 'NAV'; 
                            LOBBY_CFG.cursor = 1; 
                        }
                    } else if (['N', 'NW', 'NE'].includes(dir)) {
                        // 🚨 Limitahan ang pag-akyat. Kung Joiner sa Page 0, hanggang Index 1 lang.
                        let minIndex = (gameState.isJoining && LOBBY_CFG.page === 0) ? 1 : 0;
                        if (gameState.lobbyContentIndex > minIndex) gameState.lobbyContentIndex--; 
                    }
                }
                else if (gameState.lobbyArea === 'NAV') {
                    if (['N', 'NW', 'NE'].includes(dir)) {
                        gameState.lobbyArea = 'CONTENT';
                        gameState.lobbyContentIndex = maxContent; // Pag-akyat, sa pinakababa mapupunta
                    }
                    if (['W', 'NW', 'SW'].includes(dir)) LOBBY_CFG.cursor = 0;
                    if (['E', 'NE', 'SE'].includes(dir)) LOBBY_CFG.cursor = 1;
                }
            }
            else if (action === 'CONFIRM') {
                try { let sfx = new Audio('assets/sound/Blip6.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                
                // POPUP TRIGGERS SA CONTENT AREA
                if (gameState.lobbyArea === 'CONTENT') {
                    if (LOBBY_CFG.page === 0) {
                        if (gameState.lobbyContentIndex === 0) {
                            // 🚨 LOCK: Host lang ang pwedeng mag-rename
                            if (!gameState.isJoining) {
                                let newName = prompt("Rename your world:", gameState.worldName || "BIT WORLD");
                                if (newName) gameState.worldName = newName.toUpperCase().substring(0, 15);
                            }
                        } else {
                            // Parehas pwedeng pumili ng Faction
                            gameState.lobbyPopup = 'FACTION';
                        }
                    } 
                    else if (LOBBY_CFG.page === 1) {
                        if (!gameState.isJoining) gameState.lobbyPopup = (gameState.lobbyContentIndex === 0) ? 'MAP_SIZE' : 'MAP_SHAPE';
                    } 
                    else if (LOBBY_CFG.page === 2) {
                        let focusP = gameState.playerSetup[gameState.lobbyContentIndex];

                        if (!focusP) {
                            focusP = {
                                type: 'OPEN',
                                color: 'RANDOM'
                            };
                        }

                        if (!gameState.isJoining) {
                            gameState.lobbyPopup = 'PLAYER_TYPE';
                        } else {
                            // 🚨 JOINER: SLOT CLAIMING LOGIC
                            if (focusP.type === 'OPEN') {
                                let myClaimedSlot = `P${gameState.lobbyContentIndex + 1}`;
                                
                                // 🚨 Strict Unclaiming (Hindi buburahin si Host)
                                if (gameState.myPlayerId && gameState.myPlayerId.startsWith('P')) {
                                    let oldIdx = parseInt(gameState.myPlayerId.replace('P', '')) - 1;
                                    if (oldIdx >= 0 && oldIdx < gameState.playerSetup.length && gameState.playerSetup[oldIdx].type === gameState.myPlayerId) {
                                        gameState.playerSetup[oldIdx].type = 'OPEN';
                                    }
                                }

                                focusP.type = myClaimedSlot;
                                gameState.myPlayerId = myClaimedSlot;
                                
                                // Save identity locally
                                if (gameState.pendingJoinLobby && gameState.pendingJoinLobby.id) {
                                    localStorage.setItem('bit_identity_' + gameState.pendingJoinLobby.id, myClaimedSlot);
                                }
                                
                                gameState.lobbyPopup = 'PLAYER_COLOR';
                                
                            } else if (focusP.type === gameState.myPlayerId) {
                                gameState.lobbyPopup = 'PLAYER_COLOR';
                            } else {
                                try { let errSfx = new Audio('assets/sound/Blip4.ogg'); errSfx.volume = 0.5; errSfx.play(); } catch(e){}
                                return; 
                            }
                        }
                    }
                    gameState.popupIndex = 0;
                }
                
                // NAVIGATION BUTTONS SA BABA
                else if (gameState.lobbyArea === 'NAV') {
                    if (LOBBY_CFG.cursor === 0) { // BACK
                        if (LOBBY_CFG.page > 0) {
                            // 🚨 Kung Joiner ka at nasa Page 2, talon pabalik sa Page 0 (Skip Map Setup)
                            if (gameState.isJoining && LOBBY_CFG.page === 2) {
                                LOBBY_CFG.page = 0;
                            } else {
                                LOBBY_CFG.page--; 
                            }
                            gameState.lobbyArea = 'CONTENT'; 
                            gameState.lobbyContentIndex = 0; 
                        } else {
                            // 🚪 EXITING THE LOBBY COMPLETELY
                            gameState.mode = gameState.isJoining ? 'MP_JOIN_BROWSER' : 'TITLE_SCREEN'; 
                            gameState.isJoining = false; 
                            
                            // 🚨 ETO NA YUNG TAGALINIS!
                            //resetGameSession(); 
                        }
                    } 
                    else if (LOBBY_CFG.cursor === 1) { // NEXT/START/READY/CREATE
                        if (LOBBY_CFG.page < 2) {
                            if (gameState.isJoining && LOBBY_CFG.page === 0) LOBBY_CFG.page = 2;
                            else LOBBY_CFG.page++; 
                            gameState.lobbyArea = 'NAV';
                        } else {
                            // 🚨 1. JOINER LOGIC (READY / CANCEL TOGGLE)
                            if (gameState.isJoining) {
                                if (!gameState.isReady) {
                                    gameState.isReady = true;
                                    (async () => {
                                        let currentLobby = gameState.pendingJoinLobby;
                                        gameState.currentLobbyId = currentLobby.id; 
                                        
                                        // 🟢 Mag-claim ng slot sa Firebase
                                        await joinLobby(currentLobby.id, currentLobby);
                                        console.log("[MP] 🟢 Joiner is READY! Waiting for lobby to fill...");
                                    })();
                                } else {
                                    // 🔴 CANCEL READY
                                    gameState.isReady = false;
                                    console.log("[MP] 🔴 Joiner CANCELED ready state!");
                                }
                            }
                            // 🚨 2. HOST LOGIC (CREATE & AUTO-START PREP)
                            else if (gameState.isHosting) {
                                (async () => {
                                    console.log("[MP] Saving to Firestore...");
                                    await createHostedLobby(); 
                                    gameState.isHosting = false; 
                                    
                                    // 🟢 Pagka-create, deretso sa MY GAMES. 
                                    gameState.mode = 'MP_MY_GAMES';
                                })();
                            } 
                            // 🚨 3. OFFLINE SKIRMISH LOGIC
                            else {
                                console.log("[START] Transitioning to Loading Screen...");
                                gameState.currentLobbyId = null; 
                                gameState.myPlayerId = 'P1';     
                                gameState.isOffline = true;

                                // ❌ TINANGGAL NATIN YUNG initializeNewGame() DITO!
                                // Sa halip, ipapasa natin sa LOADING SCREEN ang pag-generate.
                                gameState.mode = 'LOADING_SCREEN'; 
                                gameState.loadStep = 0;
                                gameState.loadProgress = 0;
                                gameState.loadTimer = 0;

                                // Random tips para sa loading screen
                                const TIPS_LIB = [
                                    "TIP: Gamitin ang mga HUB para mag-produce ng units.",
                                    "TIP: Ang DOTEXE facility ay para sa tech research.",
                                    "TIP: I-secure ang mga relay para lumawak ang paningin.",
                                    "TIP: Piliin nang mabuti ang kulay ng faction mo!"
                                ];
                                gameState.activeTip = TIPS_LIB[Math.floor(Math.random() * TIPS_LIB.length)];
                            }
                        }
                    }
                }
            }
            else if (action === 'CANCEL') {
                gameState.mode = 'TITLE_SCREEN';
                //resetGameSession();
            }
        }
    }
}

// =========================================================================
// 🔐 AUTHENTICATION LISTENERS & REGISTRATION
// Para saan: Humahawak sa pag-login, pag-register, at state ng user.
// =========================================================================

function attachAuthListeners() {
    console.log("[SPY] Attaching listeners...");
    const regBtn = document.getElementById('btn-auth-register');
    const loginBtn = document.getElementById('btn-auth-login');

    if (regBtn) {
        // Tinanggal ang lumang listener para iwas duplicate bago mag-add ng bago
        regBtn.replaceWith(regBtn.cloneNode(true));
        document.getElementById('btn-auth-register').addEventListener('click', async () => {
            const email = document.getElementById('auth-email').value;
            const pass = document.getElementById('auth-password').value;
            console.log("[SPY] Register clicked!");
            await registerUser(email, pass);
        });
    }
    if (loginBtn) {
        loginBtn.replaceWith(loginBtn.cloneNode(true));
        document.getElementById('btn-auth-login').addEventListener('click', async () => {
            const email = document.getElementById('auth-email').value;
            const pass = document.getElementById('auth-password').value;
            console.log("[SPY] Login clicked!");
            await loginUser(email, pass);
        });
    }
}

// =========================================================================
// 📡 FIREBASE READY CHECKER & AUTH STATE
// Para saan: Taga-monitor kung nag-login o nag-logout ang player.
// =========================================================================
window.addEventListener('firebase-ready', () => {
    console.log("[SPY] Firebase is ready, setting up Auth State...");

    window.onAuthStateChanged(window.auth, (user) => {
        if (user) {
            console.log("[AUTH] User is logged in:", user.email);
            gameState.isLoggedIn = true;
            gameState.myUserId = user.uid;
        } else {
            console.log("[AUTH] User is logged out");
            gameState.isLoggedIn = false;
            gameState.myUserId = null;
        }
        
        // 🚨 FIX: Imbes na hardcoded array, gagamitin natin ang function 
        // para laging tama ang menu ('MY ACCOUNT' pag logged in).
        if (typeof updateMenuOptions === 'function') {
            updateMenuOptions();
        }
    });
});

// 🚨 FIX: Eto lang ang mag-a-attach ng DOM listeners para walang duplicate.
if (window.isFirebaseReady) {
    attachAuthListeners();
} else {
    window.addEventListener('firebase-ready', attachAuthListeners);
}

// =========================================================================
// 📝 REGISTER ACCOUNT
// Para saan: Gumagawa ng bagong account at nagse-set ng default profile sa DB.
// =========================================================================
async function registerUser(email, password) {
    if (!email || !password) {
        alert("Lagyan mo email at password pre!");
        return;
    }

    try {
        const userCredential = await window.createUserWithEmailAndPassword(window.auth, email, password);
        
        // Save profile sa Firestore
        await window.setDoc(window.doc(window.db, "users", userCredential.user.uid), {
            username: email.split('@')[0],
            email: email,
            money: 1000,
            wins: 0,
            losses: 0,
            battles: 0, // 🚨 FIX: Idinagdag para tugma sa Account Details screen
            ownedDLCs: []
        });

        alert("Account Created successfully!");
        toggleAuthOverlay(false);
        gameState.mode = 'TITLE_SCREEN';

    } catch (error) {
        console.log("[SPY] Error Code:", error.code);

        if (error.code === 'auth/email-already-in-use') {
            alert("Email na 'to pre, gamit na gamit na! Try mo ibang email.");
        } 
        else if (error.code === 'auth/invalid-email') {
            alert("Invalid email format pre, paki-check.");
        }
        else if (error.code === 'auth/weak-password') {
            alert("Mahina 'yung password pre, habaan mo pa (at least 6 characters).");
        }
        else {
            alert("Register Error: " + error.message);
        }
    }
}

// =========================================================================
// 🔑 LOGIN ACCOUNT
// Para saan: Nagla-log in sa existing user at bumabalik sa Title Screen.
// =========================================================================
async function loginUser(email, password) {
    try {
        const userCredential = await window.signInWithEmailAndPassword(window.auth, email, password);
        console.log("[AUTH] Login Success:", userCredential.user.uid);
        gameState.myUserId = userCredential.user.uid; 
        
        toggleAuthOverlay(false);
        gameState.mode = 'TITLE_SCREEN';
    } catch (error) {
        console.error("[AUTH] Login Error:", error.message);
        alert("Login Failed: " + error.message);
    }
}

// =========================================================================
// 🔙 BACK BUTTON HTML OVERLAY
// Para saan: UI cancel button para sa login screen iframe/overlay.
// =========================================================================
const authBackBtn = document.getElementById('btn-auth-back');
if (authBackBtn) {
    // Clone and replace para iwas duplicate event listener
    authBackBtn.replaceWith(authBackBtn.cloneNode(true));
    document.getElementById('btn-auth-back').addEventListener('click', () => {
        toggleAuthOverlay(false); 
        gameState.mode = 'TITLE_SCREEN'; 
        console.log("[UI] Returning to Title Screen...");
    });
}

// =========================================================================
// 💾 MULTIPLE SAVE & LOAD SYSTEM ENGINES (UPGRADED WITH REPLACER FIX)
// =========================================================================

function saveGame() {

    // =====================================================
    // SESSION ID - Gumagawa ng unique ID per playthrough
    // =====================================================
    if (!gameState.sessionId) {
        gameState.sessionId =
            "SESSION_" +
            Date.now() +
            "_" +
            Math.random().toString(36).substring(2, 8);
    }

    // =====================================================
    // LOAD EXISTING SAVES - Kinukuha ang lumang saves bago patungan
    // =====================================================
    let saveArray = [];
    try {
        saveArray = JSON.parse(
            localStorage.getItem("bitsNaviSaves")
        ) || [];
    } catch {
        saveArray = [];
    }

    // =====================================================
    // BUILD UNIQUE DISPLAY NAME
    // =====================================================
    let baseName = gameState.worldName || "BIT WORLD";
    let displayName = baseName;

    const existingSameName = saveArray.filter(
        s =>
            s.sessionId !== gameState.sessionId &&
            s.baseName === baseName
    );

    if (existingSameName.length > 0) {
        displayName = `${baseName} (${existingSameName.length})`;
    }

    // =====================================================
    // SAVE PACKAGE - (CORE UNTOUCHED) Kinukuha lahat ng state
    // =====================================================
    const savePackage = {
        // Metadata
        sessionId: gameState.sessionId,
        baseName,
        displayName,
        timestamp: Date.now(),
        saveDate: new Date().toLocaleString(),

        // World
        worldName: gameState.worldName,
        mapSizeIndex: gameState.mapSizeIndex,
        mapShapeIndex: gameState.mapShapeIndex,

        // Turn System
        currentPlayer: gameState.currentPlayer,
        turnIndex: gameState.turnIndex,
        turnOrder: structuredClone(gameState.turnOrder || []),
        gameTurn: gameState.gameTurn || 1,
        cursorC: gameState.cursorC,
        cursorR: gameState.cursorR,

        // Players & Economy
        playerSetup: structuredClone(gameState.playerSetup || []),
        bits: structuredClone(gameState.playerBits || {}),
        data: structuredClone(gameState.playerData || {}),
        aiBank: structuredClone(gameState.aiBank || {}), // Safe para sa AI behaviors natin
        aiWorldMemory: structuredClone(window.AI_WORLD_MEMORY || {}),
        

        // Vision & Camera
        visionMap: structuredClone(gameState.visionMap || {}),
        camX: gameState.camX || 0,
        camY: gameState.camY || 0,

        // World Data
        map: structuredClone(mapData),

        // Multiplayer
        currentLobbyId: gameState.currentLobbyId || null,
        myPlayerId: gameState.myPlayerId || null,

        // UI Label
        label: `${displayName} | TURN ${gameState.gameTurn || 1}`
    };

    // =====================================================
    // OVERWRITE EXISTING SESSION
    // =====================================================
    const existingIndex = saveArray.findIndex(
        s => s.sessionId === gameState.sessionId
    );

    if (existingIndex >= 0) {
        saveArray[existingIndex] = savePackage;
        console.log(`[SAVE] ♻️ Overwriting Session: ${gameState.sessionId}`);
    } else {
        saveArray.push(savePackage);
        console.log(`[SAVE] 💾 New Save Created: ${displayName}`);
    }

    // =====================================================
    // WRITE TO STORAGE (UPGRADED FIX: JSON REPLACER)
    // =====================================================
    try {
        const saveString = JSON.stringify(saveArray, (key, value) => {
            
            // 🛡️ REPLACER BLOCK: Dito natin sinasala ang mga bawal i-save (Circular/Objects)
            // 🚨 BAGO: Dinagdag natin ang lahat ng parts ng LNK system para hindi mag-loop at mag-crash!
            const circularKeys=[
            'anchorUnit',
            'rootAnchor',
            'linkChildren',
            'networkParent',
            'linkLeader',
            'linkFollowers',
            //'escortTarget',
            //'escortFollowers',
            'commander',
            'leader',
            'target',
            '_calcDone',
            'commandState',
            'formationCache',
            'temporaryPath',
            //'cachedMoveZone'
            ];

            if (circularKeys.includes(key)) {
                return undefined; // Wag isama ang object references na ito
            }
            
            // Filter para sa images (Kung napasama ang HTML image element sa data natin)
            if (value instanceof HTMLElement || value instanceof Image) {
                console.log(`[SAVE SYSTEM] ⚠️ Image object detected at key: ${key}. Filtering out.`);
                return undefined;
            }

            return value;
        });

        localStorage.setItem("bitsNaviSaves", saveString);
        console.log(`[SAVE SYSTEM] ✅ Saved: ${displayName}`);

        try {
            let sfx = new Audio("assets/sound/install-up.ogg");
            sfx.volume = 0.6;
            sfx.play();
        } catch (e) {
            console.log("[SAVE SYSTEM] 🔇 SFX bypass. Missing file or audio blocked.");
        }

    } catch (error) {
        console.error("[SAVE SYSTEM] ❌ CRITICAL SAVE ERROR!", error);
    }
}

function executeLoadFile(savePackage) {
    console.log("[SAVE SYSTEM] 📂 Loading Save:", savePackage.displayName || savePackage.worldName || "Unknown Save");

    // =====================================================
    // 1. RESTORE CORE WORLD DATA
    // =====================================================
    mapData = savePackage.map || [];
    
    // 🚨 GRID FIX: I-sync ang global GRID_CFG sa size ng na-load na mapa!
    // Kung hindi ito gagawin, ika-cut ng renderer at camera engine yung kanang part ng mapa!
    if (mapData.length > 0 && typeof GRID_CFG !== 'undefined') {
        GRID_CFG.TOTAL_ROWS = mapData.length;
        GRID_CFG.TOTAL_COLS = mapData[0].length;
        console.log(`[LOAD] 🗺️ Grid Resized to: ${GRID_CFG.TOTAL_COLS}x${GRID_CFG.TOTAL_ROWS}`);
    }
    
    // 🚨 DATA FIX: Gawing 0 imbes na {} para hindi maging [object Object]
    gameState.playerBits=
        structuredClone(
            savePackage.bits||{}
        );

    gameState.playerData=
        structuredClone(
            savePackage.data||{}
        );

    console.log(
    "[LOAD SPY] Bits:",
    gameState.playerBits
    );

    console.log(
    "[LOAD SPY] Data:",
    gameState.playerData
    );

    console.log(
    "[LOAD SPY] Current Player:",
    gameState.currentPlayer
    );
    
    gameState.currentPlayer = savePackage.currentPlayer || "P1";
    gameState.turnIndex = savePackage.turnIndex || 0;
    gameState.gameTurn = savePackage.gameTurn || 1;
    gameState.camX = savePackage.camX || 0;
    gameState.camY = savePackage.camY || 0;
    gameState.aiBank = savePackage.aiBank || {};
    gameState.visionMap = savePackage.visionMap || {};
    // =====================================================
    // 🤖 AI GPS MEMORY
    // =====================================================
    window.AI_WORLD_MEMORY=structuredClone(
        savePackage.aiWorldMemory||{}
    );

    // =====================================================
    // 2. RESTORE NEW SAVE SYSTEM FIELDS
    // =====================================================
    gameState.sessionId = savePackage.sessionId || null;
    gameState.worldName = savePackage.worldName || "BIT WORLD";
    gameState.mapSizeIndex = savePackage.mapSizeIndex ?? 0;
    gameState.mapShapeIndex = savePackage.mapShapeIndex ?? 1;
    gameState.playerSetup = structuredClone(savePackage.playerSetup || []);
    gameState.turnOrder = structuredClone(savePackage.turnOrder || []);

    // =====================================================
    // MULTIPLAYER DATA
    // =====================================================
    gameState.currentLobbyId = savePackage.currentLobbyId || null;
    gameState.myPlayerId = savePackage.myPlayerId || null;

    console.log("[LOAD] Lobby:", gameState.currentLobbyId);
    console.log("[LOAD] Identity:", gameState.myPlayerId);

    // =====================================================
    // FORCE SINGLE PLAYER LOAD SAFETY
    // =====================================================
    if (!savePackage.currentLobbyId) {
        gameState.currentLobbyId = null;
        
        // 🚨 FOW FIX: Imbes na i-null, ibigay sa kanya ang unang ID sa turnOrder
        gameState.myPlayerId = savePackage.turnOrder ? savePackage.turnOrder[0] : 'P1';

        console.log(`[LOAD] 🔒 Single Player Save Loaded. Identity restored to: ${gameState.myPlayerId}`);
    } else {
        gameState.myPlayerId = savePackage.myPlayerId || null;
        console.log("[LOAD] Multiplayer Identity:", gameState.myPlayerId);
    }

    gameState.cursorC = savePackage.cursorC || 0;
    gameState.cursorR = savePackage.cursorR || 0;

    console.log("[LOAD] Session:", gameState.sessionId);
    console.log("[LOAD] World:", gameState.worldName);
    console.log("[LOAD] Turn Order:", gameState.turnOrder);
    console.log("[LOAD] Current Player:", gameState.currentPlayer);

    // =====================================================
    // 3. REPAIR / MIGRATION PASS
    // =====================================================
    for (let r = 0; r < mapData.length; r++) {
        for (let c = 0; c < mapData[r].length; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;

            if (tile.type && tile.type.name && typeof T_TYPE !== "undefined" && T_TYPE[tile.type.name]) {
                tile.type = T_TYPE[tile.type.name];
            }

            if (!tile.units) tile.units = [];

            tile.units.forEach(u => {
                if (u.cargoSlot !== undefined && !u.cargo) u.cargo = [];
                if (!u.unitTag) u.unitTag = [];
                if (!u.combatBuffs) u.combatBuffs = {};
                if (u.turnLoaded === undefined) u.turnLoaded = -1;
                if (u.isJammer === undefined) u.isJammer = false;
                if (u.jammerStats === undefined) u.jammerStats = null;
                if (u.isJammer && !u.jammerStats) u.jammerStats = { jammingRange: 4 };
                if (u.connectSlot === undefined) u.connectSlot = 0;
                if(
                    u.owner &&
                    u.owner.startsWith("AI_")
                ){

                    if(!window.AI_WORLD_MEMORY[u.owner]){

                        window.AI_WORLD_MEMORY[u.owner]={

                            discovered:{},
                            terrain:{},
                            structures:{},
                            danger:{},
                            lastSeenEnemy:{},
                            lastSeenTurn:{},
                            unexplored:{}

                        };

                    }

                }
            });

            if (tile.structure) {
                if (!tile.structure.container) tile.structure.container = [];
                if (!tile.structure.productionQueue) tile.structure.productionQueue = [];
            }
        }
    }

    // =====================================================
    // 4. RESET TRANSIENT DATA
    // =====================================================
    gameState.aiProgress = 0;
    gameState.selectedUnits = [];
    gameState.moveZone = null;
    gameState.attackZone = [];
    gameState.supplyZone = [];
    gameState.buildZone = [];
    gameState.deployZone = [];
    gameState.inspectUnits = [];
    gameState.hoveredTile = null;
    gameState.pendingAction = null;

    // =====================================================
    // 5. CLEAR ACTIVE ANIMATIONS
    // =====================================================
    if (typeof activeMapAnimations !== "undefined") activeMapAnimations = [];
    if (typeof activeAnim !== "undefined") activeAnim = null;

    // =====================================================
    // 🔗 REBUILD AI LINK NETWORK
    // =====================================================
    if(typeof buildAnchorGraph==="function"){

        let rebuilt={};

        for(let r=0;r<mapData.length;r++){

            for(let c=0;c<mapData[r].length;c++){

                let tile=mapData[r][c];

                if(!tile||!tile.units) continue;

                tile.units.forEach(u=>{

                    if(
                        u.owner &&
                        u.owner.startsWith("AI_") &&
                        !rebuilt[u.owner]
                    ){

                        buildAnchorGraph(u.owner);
                        rebuilt[u.owner]=true;

                    }

                });

            }

        }

    }

    // =====================================================
    // 6. REBUILD VISION
    // =====================================================
    if (typeof updateAllVision === "function") updateAllVision();

    // =====================================================
    // 7. CAMERA REFRESH
    // =====================================================
    if (typeof updateCamera === "function") updateCamera();

    // =====================================================
    // 8. FINALIZE (WITH TINT RE-GENERATION)
    // =====================================================
    
    // 🚨 TINT FIX 2: TAWAGIN DIN ANG TINT GENERATOR SA LOCAL SAVES!
    if (typeof generateTintedSprites === 'function') {
        generateTintedSprites();
    }

    console.log(`[SAVE SYSTEM] 💾 Load complete. Resumed at TURN ${gameState.gameTurn}`);
    console.log(`[SAVE SYSTEM] 👤 Current Player: ${gameState.currentPlayer}`);
    console.log(`[SAVE SYSTEM] 🌍 World: ${gameState.worldName}`);

    gameState.mode = "IDLE";

    if (typeof playGameBGM === "function") playGameBGM();
}


// =========================================================================
// 🐞 BUG HUNTER v2.2 (ANDROID WEBVIEW OPTIMIZED + STATE DUMP)
// =========================================================================

const IGNORED_ERRORS = [
    'favicon', '404', 'network', 
    'no supported source was found', // Audio format issue
    'play() failed',                 // Android Auto-play policy (Harmless)
    'resizeobserver loop limit',     // Common CSS render warning
    'securityerror'                  // WebView storage limits
];

function initBugTracker() {
    const bugDiv = document.createElement('div');
    bugDiv.id = 'bug-tracker-overlay';
    bugDiv.style.cssText = `
        display:none; position:fixed; top:0; left:0; width:100%; height:100%;
        background:rgba(20,0,0,0.98); color:#ff5555; padding:20px;
        z-index:999999; overflow-y:auto; font-family:monospace; font-size:12px;
    `;

    bugDiv.innerHTML = `
        <h2 style="color:#ff3333; margin-top:0">⚠️ GAME CRITICAL ERROR</h2>
        <p style="color:#ccc">Screenshot this and send to Tropa.</p>
        <hr>
        <pre id="bug-tracker-text" style="white-space:pre-wrap; word-break:break-all;"></pre>
        <button id="bug-close-btn" style="width:100%; padding:15px; background:#330000; color:#ff3333; border:1px solid #ff3333; cursor:pointer; font-weight:bold;">
            RELOAD ENGINE
        </button>
    `;
    document.body.appendChild(bugDiv);

    document.getElementById('bug-close-btn').addEventListener('click', () => location.reload());

    // 1. Interceptor for Console
    const originalConsoleError = console.error;
    console.error = function(...args) {
        originalConsoleError.apply(console, args);
        let msg = args.map(a => (a instanceof Error ? a.stack : String(a))).join(' ');
        if (!isIgnored(msg)) showBugTracker(`🚨 CONSOLE ERROR:\n${msg}`);
    };

    // 2. Global JS Error Catcher
    window.onerror = function(msg, url, line, col, error) {
        if (isIgnored(msg)) return false;
        
        let report = `💥 CRASH DETECTED\n📄 FILE: ${extractFileName(url)}\n📍 LINE: ${line}:${col}\n📝 MSG: ${msg}\n\n🔍 STACK:\n${cleanStack(error?.stack)}`;
        showBugTracker(report);
        return false;
    };

    // 3. Promise Rejection
    window.addEventListener('unhandledrejection', (event) => {
        let reason = event.reason;
        let text = reason?.stack || reason?.message || String(reason);
        if (isIgnored(text)) return;

        let fileInfo = extractJsFromStack(text);
        let report = `⚠️ PROMISE REJECTED\n📄 FILE: ${fileInfo.file}\n📍 LINE: ${fileInfo.line}:${fileInfo.col}\n📝 MSG: ${reason?.message || String(reason)}\n\n🔍 STACK:\n${cleanStack(text)}`;
        showBugTracker(report);
    });
}

function isIgnored(text) {
    return IGNORED_ERRORS.some(err => String(text).toLowerCase().includes(err));
}

function extractFileName(url) {
    return url ? url.substring(url.lastIndexOf('/') + 1) : 'Unknown';
}

function extractJsFromStack(stack) {
    const match = stack?.match(/([^\/]+\.(?:js|html)):(\d+):(\d+)/i);
    return match ? { file: match[1], line: match[2], col: match[3] } : { file: '?', line: '?', col: '?' };
}

function cleanStack(stack) {
    return stack ? stack.split('\n').filter(l => !l.includes('node_modules')).slice(0, 8).join('\n') : 'No stack';
}

function showBugTracker(details) {
    const overlay = document.getElementById('bug-tracker-overlay');
    const text = document.getElementById('bug-tracker-text');
    if (!overlay || !text) return;

    // 🚨 STATE DUMP: Dito natin idadagdag ang kasalukuyang status ng laro
    let stateDump = "--- GAME STATE DUMP ---\n";
    if (typeof gameState !== 'undefined') {
        stateDump += `Mode: ${gameState.mode}\n`;
        stateDump += `Turn: ${gameState.gameTurn || 0}\n`;
        stateDump += `Cursor: [${gameState.cursorC}, ${gameState.cursorR}]\n`;
        stateDump += `Active Player: ${gameState.currentPlayer}\n`;
    } else {
        stateDump += "gameState is undefined (System not initialized)";
    }

    text.textContent = `${details}\n\n${stateDump}`;
    overlay.style.display = 'block';
}

window.addEventListener('DOMContentLoaded', initBugTracker);

// Palitan ang lumang getMyGames()
async function getMyGames() {

    const user = window.auth?.currentUser;

    if (!user) {
        console.warn("[MP] No logged in user.");
        return [];
    }

    try {

        const q = window.query(
            window.collection(window.db, "games")
        );

        const querySnapshot =
            await window.getDocs(q);

        let games = [];

        querySnapshot.forEach((docSnap) => {

            const game = {
                id: docSnap.id,
                ...docSnap.data()
            };

            const amIParticipant =
                game.players?.some(
                    p => p?.uid === user.uid
                );

            const amIHost =
                game.host === user.uid;

            if (amIParticipant || amIHost) {
                games.push(game);
            }
        });

        gameState.myGamesList = games;

        console.log(
            "[MP] Found my games:",
            games.length
        );

        return games;

    } catch (e) {

        console.error(
            "[ERROR] Failed to fetch my games:",
            e
        );

        return [];
    }
}

// 1. PANG BROWSE (Para makita ang lobbies na pwedeng salihan)
async function refreshPublicLobbies() {
    console.log("[MP] Refreshing public lobbies for BROWSER...");
    try {
        // Query: Hanapin lahat ng WAITING games, kahit sino ang host
        const q = window.query(
            window.collection(window.db, "games"),
            window.where("status", "==", "MP_WAITING")
        );
        
        const querySnapshot = await window.getDocs(q);
        let lobbies = [];
        querySnapshot.forEach((doc) => {
            lobbies.push({ id: doc.id, ...doc.data() });
        });
        
        // I-save sa state para sa JOIN SCREEN
        gameState.lobbyList = lobbies; 
        console.log("[MP] Found public lobbies:", lobbies.length);
    } catch (e) {
        console.error("[ERROR] Failed to fetch public lobbies:", e);
    }
}

// 2. PANG "MY GAMES" (Para makita lang yung mga games na ikaw ay kasali)
async function refreshMyGames() {

    const user = window.auth?.currentUser;

    if (!user) {
        console.warn("[MP] No logged in user.");
        return;
    }

    console.log("[MP] Refreshing my active games...");

    try {

        const q = window.query(
            window.collection(window.db, "games")
        );

        const querySnapshot =
            await window.getDocs(q);

        let games = [];

        querySnapshot.forEach((docSnap) => {

            const game = {
                id: docSnap.id,
                ...docSnap.data()
            };

            const amIParticipant =
                game.players?.some(
                    p => p?.uid === user.uid
                );

            const amIHost =
                game.host === user.uid;

            if (amIParticipant || amIHost) {
                games.push(game);
            }
        });

        gameState.myGamesList = games;

        console.log(
            "[MP] My games count:",
            games.length
        );

    } catch (e) {

        console.error(
            "[ERROR] Failed to fetch my games:",
            e
        );
    }
}

// Import natin yung kailangan sa taas ng screen.js
// Import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

async function createHostedLobby() {
    const user = window.auth?.currentUser;

    if (!user) {
        alert("Pre, kailangan mo munang mag-login para maka-host!");
        return;
    }

    console.log("[MP] Saving lobby to Firestore...");
    console.log("[MP] Host UID:", user.uid);

    // =====================================================
    // BUILD PLAYER LIST
    // =====================================================
    let lobbyPlayers = structuredClone(gameState.playerSetup || []);

    // 🚨 FIX 1: Kunin ang pinili sa UI, kung wala, saka lang mag-default.
    let hostFamily = gameState.selectedFamily || FAMILY_LIB.DATA;
    let hostPackage = gameState.selectedPackage || FAMILY_LIB.DATA.packages[0];

    if (!Array.isArray(lobbyPlayers) || lobbyPlayers.length === 0) {
        lobbyPlayers = [
            { 
                id: "P1", 
                type: "HUMAN", 
                difficulty: "HUMAN", 
                color: "RANDOM", 
                family: hostFamily,   // 👈 Gamitin ang variable
                package: hostPackage  // 👈 Gamitin ang variable
            },
            { id: "P2", type: "OPEN" }
        ];
    }

    // Host slot initialization
    lobbyPlayers[0] = {
        ...lobbyPlayers[0],
        id: "P1",
        alias: "P1", 
        uid: user.uid,
        username: user.displayName || user.email || "Host",
        type: "HUMAN",
        difficulty: "HUMAN",
        family: hostFamily,   // 👈 Siguraduhin ding nasa host slot ito!
        package: hostPackage  // 👈 Siguraduhin ding nasa host slot ito!
    };

    // =====================================================
    // CREATE LOBBY OBJECT
    // =====================================================
    const newLobby = {
        name: gameState.worldName || "UNNAMED WORLD",
        turn: "P1",
        worldSeed: gameState.worldSeed, // 🚨 ISAMA ANG SEED SA FIRESTORE
        host: user.uid,
        mapSize: gameState.mapSizeIndex,
        mapShape: gameState.mapShapeIndex,
        players: lobbyPlayers,
        status: "MP_WAITING",
        createdBy: user.uid,
        timestamp: new Date().toISOString()
    };

    try {
        const docRef = await window.addDoc(
            window.collection(window.db, "games"),
            newLobby
        );

        console.log("[MP] Lobby successfully created! ID:", docRef.id);

        gameState.currentLobbyId = docRef.id;
        gameState.myPlayerId = "P1";

        localStorage.setItem("bit_identity_" + docRef.id, "P1");
        localStorage.setItem("bit_uid_" + docRef.id, user.uid);

        return docRef.id;
    } catch (e) {
        console.error("[ERROR] Failed to save lobby:", e);
        alert("Hindi maka-connect sa Cloud. Check internet.");
    }
}

function getAvailableLobbies() {
    let allGames = getMyGames(); // Ginamit natin yung previous function
    return allGames.filter(game => game.status === 'MP_WAITING');
}

async function joinLobby(lobbyId, lobbyData) {

    const user = window.auth.currentUser;

    if (!user) {
        alert("Login muna pre!");
        return;
    }

    try {

        console.log("[JOIN] Joining Lobby:", lobbyId);

        // =====================================================
        // FIND SLOT
        // =====================================================

        let myIdx = lobbyData.players.findIndex(
            p => p.uid === user.uid
        );

        if (myIdx === -1) {
            myIdx = lobbyData.players.findIndex(
                p => p.type === "OPEN"
            );
        }

        if (myIdx === -1) {
            alert("Lobby is already full!");
            return;
        }

        gameState.myPlayerId = `P${myIdx + 1}`;

        console.log(
            `[JOIN] Assigned Slot ${myIdx} -> ${gameState.myPlayerId}`
        );

        // =====================================================
        // LOCAL CONFIG
        // =====================================================

        const localPlayerConfig =
            gameState.playerSetup?.[myIdx] || {};

        // =====================================================
        // CLAIM SLOT
        // =====================================================

        lobbyData.players[myIdx] = {

            ...lobbyData.players[myIdx],

            id: gameState.myPlayerId,
            uid: user.uid,

            username:
                user.displayName ||
                user.email ||
                `Player ${myIdx + 1}`,

            alias: gameState.myPlayerId,

            type: "HUMAN",
            difficulty: "HUMAN",

            family:
                localPlayerConfig.family ||
                gameState.selectedFamily ||
                FAMILY_LIB.DATA,

            package:
                localPlayerConfig.package ||
                gameState.selectedPackage ||
                FAMILY_LIB.DATA.packages[0],

            color:
                localPlayerConfig.color ||
                gameState.selectedColor ||
                "RANDOM"
        };

        // =====================================================
        // CALCULATE STATUS
        // =====================================================

        const maxPlayers =
            MAP_SIZE_LIB?.[lobbyData.mapSize]?.players || 2;

        const activeSlots =
            lobbyData.players
                .slice(0, maxPlayers)
                .filter(
                    p =>
                        p &&
                        p.type !== "OPEN" &&
                        p.type !== "OPEN_SLOT"
                );

        const isFull =
            activeSlots.length >= maxPlayers;

        const newStatus =
            isFull
                ? "PLAYING"
                : "MP_WAITING";

        console.log(
            `[JOIN] Players: ${activeSlots.length}/${maxPlayers}`
        );

        // =====================================================
        // FIRESTORE UPDATE
        // =====================================================

        const lobbyRef =
            window.doc(
                window.db,
                "games",
                lobbyId
            );

        await window.updateDoc(
            lobbyRef,
            {
                players: lobbyData.players,
                status: newStatus
            }
        );

        console.log(
            "[JOIN] Firebase updated successfully."
        );

        // =====================================================
        // LOCAL SYNC
        // =====================================================

        gameState.playerSetup =
            structuredClone(
                lobbyData.players
            );

        gameState.currentLobbyId =
            lobbyId;

        localStorage.setItem(
            "bit_identity_" + lobbyId,
            gameState.myPlayerId
        );

        // =====================================================
        // START LISTENER (UPGRADED W/ SPY LOG)
        // =====================================================

        if (typeof initMultiplayerListener === "function") {
            console.log("🕵️‍♂️ [SPY LOG - JOIN]: Tinatawag ang initMultiplayerListener...");
            
            // I-check natin kung may umiiral na listener para hindi magpatong-patong
            if (window.activeLobbyListener) {
                console.warn("🚨 [WARNING]: May active listener na! Baka ito ang nagpapadoble ng replay!");
            }
            
            initMultiplayerListener(lobbyId);
        }

        // =====================================================
        // FULL LOBBY
        // =====================================================

        if (isFull) {

            console.log(
                `[JOIN] 🔥 Lobby Full (${activeSlots.length}/${maxPlayers})`
            );

            loadLobbyGame({
                ...lobbyData,
                status: "PLAYING"
            });

            return;
        }

        // =====================================================
        // WAITING
        // =====================================================

        console.log(
            `[JOIN] Waiting for more players...`
        );

        gameState.mode =
            "MP_MY_GAMES";

    } catch (e) {

        console.error(
            "[JOIN ERROR]:",
            e
        );

        alert(
            "Nagka-error sa pagsali, pre!"
        );
    }
}

function loadLobbyGame(lobby) {
    // =====================================================
    // MP WAITING PROTECTION
    // =====================================================

    const maxPlayers =
        MAP_SIZE_LIB[lobby.mapSize]?.players || 2;

    const activeSlots =
        lobby.players.slice(0, maxPlayers);

    const hasOpenSlots =
        activeSlots.some(
            p =>
                p &&
                (
                    p.type === "OPEN" ||
                    p.type === "OPEN_SLOT"
                )
        );

    if (
        lobby.status !== "PLAYING" &&
        hasOpenSlots
    ) {

        console.warn(
            "[MP] Load blocked. Lobby not full."
        );

        return;
    }
    console.log("[MP] Loading game world:", lobby.name);

    gameState.worldName = lobby.name;
    gameState.worldSeed = lobby.worldSeed;
    gameState.mapSizeIndex = lobby.mapSize;
    gameState.mapShapeIndex = lobby.mapShape ?? 0;

    gameState.isHosting = false;

    // =====================================================
    // SINGLEPLAYER SAVE ISOLATION
    // =====================================================

    gameState.sessionId = null;

    console.log(
        "[MP] ♻️ Single Player session detached."
    );

    // =====================================================
    // CLEAN PLAYER LIST
    // =====================================================

    gameState.playerSetup = lobby.players.filter(p => {
        return p.type !== 'OPEN' && p.id;
    });

    gameState.turnOrder = gameState.playerSetup.map(p => p.id);

    console.log("[MP] Valid Players loaded:", gameState.playerSetup);
    console.log("[MP] Clean Turn Order:", gameState.turnOrder);

    // =====================================================
    // SAFETY DEFAULTS
    // =====================================================

    gameState.playerSetup.forEach(p => {
        if (!p.family) p.family = FAMILY_LIB.DATA;
        if (!p.package) p.package = FAMILY_LIB.DATA.packages[0];
    });

    // =====================================================
    // IMPORTANT: PRIORITY TURN SOURCE (FIXED)
    // =====================================================

    // 🔥 ORDER OF TRUTH:
    // 1. remote save (resume)
    // 2. lobby.turn (multiplayer host sync)
    // 3. fallback turnOrder[0]

    gameState.currentPlayer =
        lobby.turn ||
        lobby.currentPlayer ||
        gameState.turnOrder[0];

    // =====================================================
    // WORLD INIT (SAFE)
    // =====================================================

    if (typeof initializeNewGame === 'function') {
        initializeNewGame();
    }

    // =====================================================
    // FORCE LOCK AFTER INIT (CRITICAL FIX)
    // =====================================================

    const isMyTurn =
        gameState.currentPlayer === gameState.myPlayerId;

    gameState.mode = isMyTurn ? 'IDLE' : 'MP_WAITING';

    console.log(
        `[MP] Turn State → Current=${gameState.currentPlayer} | Me=${gameState.myPlayerId} | Mode=${gameState.mode}`
    );

    if (typeof playGameBGM === 'function') {
        playGameBGM();
    }
}

async function refreshLobbies() {
    console.log("[MP] Refreshing public lobbies from Cloud...");

    try {

        // =====================================================
        // KUNIN LAHAT NG WAITING LOBBIES
        // =====================================================

        const q = window.query(
            window.collection(window.db, "games"),
            window.where("status", "==", "MP_WAITING")
        );

        const querySnapshot = await window.getDocs(q);

        let lobbies = [];

        querySnapshot.forEach((doc) => {

            const data = doc.data();

            // Safety
            if (!data) return;

            lobbies.push({
                id: doc.id,
                ...data
            });
        });

        // =====================================================
        // OPTIONAL: ITAGO ANG SARILI MONG LOBBY
        // =====================================================

        const currentUser = window.auth.currentUser;

        if (currentUser) {

            lobbies = lobbies.filter(lobby => {

                // Kung host ka ng lobby na ito, wag ipakita sa Join List
                return lobby.host !== currentUser.uid;

            });
        }

        gameState.lobbyList = lobbies;

        console.log(
            `[MP] Public Lobbies Found: ${gameState.lobbyList.length}`
        );

    } catch (e) {

        console.error(
            "[ERROR] Failed to fetch public lobbies:",
            e
        );

        gameState.lobbyList = [];
    }
}

// =========================================================================
// ☁️ CLOUD SYNC SYSTEM (UPDATED FOR INDIVIDUAL WALLETS)
// =========================================================================
async function syncTurnToCloud() {
    if (!gameState.currentLobbyId) return;
    
    console.log("[MP] ☁️ Uploading Turn Data (INCLUDING HISTORY & AI MEMORY)...");
    
    // 🚨 FIX: I-SYNC ANG BULSA SA BANKO BAGO I-UPLOAD!
    if (!gameState.aiBank) gameState.aiBank = {};
    if (!gameState.aiBank[gameState.myPlayerId]) {
        gameState.aiBank[gameState.myPlayerId] = { bits: 1000, data: 0 };
    }
    gameState.aiBank[gameState.myPlayerId].bits = gameState.playerBits || 0;
    gameState.aiBank[gameState.myPlayerId].data = gameState.playerData || 0;

    const savePackage = {
        map: mapData,
        bits: gameState.playerBits || 0, 
        data: gameState.playerData || 0, 
        currentPlayer: gameState.currentPlayer, 
        turnIndex: gameState.turnIndex,
        gameTurn: gameState.gameTurn || 1,
        
        aiBank: gameState.aiBank, 
        // 🚨 BAGO: IPASA ANG AI MEMORY SA CLOUD!
        aiWorldMemory: structuredClone(window.AI_WORLD_MEMORY || {}), 
        
        visionMap: gameState.visionMap,
        turnOrder: gameState.turnOrder,
        playerSetup: gameState.playerSetup,
        history: gameState.history || [], 
        globalCloudMarket: gameState.globalCloudMarket || [],
        timestamp: new Date().toISOString()
    };

    console.log("[DEBUG] 📦 SINE-SEND NA PAYLOAD:", savePackage);

    try {
        const lobbyRef = window.doc(window.db, "games", gameState.currentLobbyId);
        
        // =========================================================================
        // 🛡️ REPLACER BLOCK PARA SA CLOUD UPLOAD (ANTI-CRASH)
        // Kailangan natin ito dito para hindi mag-crash ang JSON.stringify sa Multiplayer!
        // =========================================================================
        const mpReplacer = (key, value) => {
            const circularKeys = [
                'anchorUnit', 'rootAnchor', 'linkChildren', 'networkParent', 
                'linkLeader', 'linkFollowers', '_calcDone', 
                'commandState', 'formationCache', 'temporaryPath', 'cachedMoveZone'
            ];
            if (circularKeys.includes(key)) return undefined; 
            if (value instanceof HTMLElement || value instanceof Image) return undefined;
            return value;
        };

        // 🚨 APPLIED ANG REPLACER SA PAG-STRINGIFY NG CLOUD PAYLOAD
        await window.updateDoc(lobbyRef, {
            turn: gameState.currentPlayer, 
            gameData: JSON.stringify(savePackage, mpReplacer) 
        });
        
        console.log("[MP] ✅ Turn + History + AI Memory successfully passed to Cloud!");
        gameState.history = []; // CRITICAL CLEANUP
        
    } catch (error) {
        console.error("[MP] ❌ Failed to upload turn:", error);
    }
}

// =========================================================================
// 🧹 NUCLEAR CLEANUP (PANG-IWAS GLITCH)
// =========================================================================
function forceClearState() {
    console.log("[MP] 🧹 Cleaning State to prevent glitch...");
    gameState.playerSetup = [];
    gameState.turnOrder = [];
    gameState.visionMap = null; 
    
    // I-clear ang global mapData kung nag-e-exist
    if (typeof mapData !== 'undefined') {
        mapData = []; 
    }
    
    // Kung may cache ka ng units, linisin din dito
    if (typeof clearUnitCache === 'function') {
        clearUnitCache(); 
    }
}

// Ilagay mo ito sa labas ng function para ma-track natin
let unsubscribeMP = null; 

function initMultiplayerListener(lobbyId) {
    console.log("[MP] 📡 Listening for remote turns...");

    // Patayin muna ang lumang listener
    if (unsubscribeMP) {
        unsubscribeMP();
    }

    // Gumawa ng bagong listener
    unsubscribeMP = window.onSnapshot(
        window.doc(window.db, "games", lobbyId),
        async (doc) => {

            const data = doc.data();
            if (!data) return;

            // =====================================================
            // 🚨 GAME OVER LISTENER (KICK FROM LOBBY)
            // =====================================================
            if (data.status === 'FINISHED' && data.winner !== gameState.myPlayerId) {
                console.log(`%c[GAME OVER] WINNER DECLARED: ${data.winner}. YOU LOSE!`, "color: red; font-size: 20px; font-weight: bold;");
                
                // Prevent this from running multiple times
                if (gameState.mode === 'TITLE_SCREEN') return;

                gameState.mode = 'GAME_OVER_LOSE'; // Lock controls

                const userId = gameState.myUserId;
                if (userId && gameState.userProfile) {
                    gameState.userProfile.losses = (gameState.userProfile.losses || 0) + 1;
                    gameState.userProfile.battles = (gameState.userProfile.battles || 0) + 1;
                    
                    try {
                        const userDocRef = window.doc(window.db, "users", userId);
                        await window.updateDoc(userDocRef, {
                            losses: gameState.userProfile.losses,
                            battles: gameState.userProfile.battles
                        });
                        console.log("[STATS] Remote loss recorded.");
                    } catch (e) {
                        console.error("[STATS ERROR] Failed to save remote loss stats:", e);
                    }
                }

                alert(`GAME OVER! ${data.winner} has won the match.`);
                
                // Unsubscribe from listener to prevent further updates
                if (unsubscribeMP) { unsubscribeMP(); unsubscribeMP = null; }

                // Go back to main menu and clean up
                gameState.mode = 'TITLE_SCREEN';
                if (typeof resetGameSession === 'function') resetGameSession();
                return; // Stop further processing
            }
            // =====================================================
            // AUTO START GAME (SAFE VERSION)
            // =====================================================

            if (gameState.currentLobbyId === doc.id) {

                const maxPlayers = MAP_SIZE_LIB[data.mapSize]?.players || 8;
                const activeSlots = data.players.slice(0, maxPlayers);
                const stillHasOpen = activeSlots.some(p => p.type === 'OPEN');

                // 🚨 ANG FIX: Idinagdag natin ang `!data.gameData`
                // Ibig sabihin, mag-a-auto-start LANG ng bagong mapa kung WALA PANG na-upload na turn data!
                if (!stillHasOpen && data.status === 'PLAYING' && !data.gameData) {

                    const lobbyModes = ['TITLE_LOBBY', 'MP_LOBBY', 'MP_WAITING'];

                    if (lobbyModes.includes(gameState.mode)) {
                        console.log("🔥 LOBBY FULL! FRESH START PARA KAY " + gameState.myPlayerId);
                        gameState.playerSetup = data.players;
                        loadLobbyGame(data);
                        return;
                    }
                }
            }

            // =====================================================
            // REMOTE TURN DETECTION (DITO DAPAT PAPASOK PAG ONGOING NA)
            // =====================================================

            // Resume game lang kung naghihintay ka sa MP screen
            if (
                data.turn === gameState.myPlayerId &&
                gameState.mode === 'MP_WAITING'
            ) {

                console.log("🔥 YOUR TURN NA PRE! Resetting state before load...");

                // Linisin muna ang lumang data bago i-parse ang bago
                if (typeof forceClearState === 'function') forceClearState();

                const remoteGameData = JSON.parse(data.gameData);
                
                if (typeof resumeRemoteGame === 'function') {
                    resumeRemoteGame(remoteGameData);
                }
            }

            // Kapag nasa title screen, my games, o ibang menu
            // wag pilitin buksan ang match.
            else if (data.turn === gameState.myPlayerId) {
                console.log(
                    `[MP] Turn available for ${gameState.myPlayerId}, ` +
                    `pero nasa mode ka na '${gameState.mode}'. ` +
                    `Hindi auto-oopen ang match.`
                );
            }
        }
    );
}

// =========================================================================
// 🔄 MULTIPLAYER GAME RESUME LOGIC (WALLET & MEMORY FIX)
// =========================================================================
function resumeRemoteGame(remoteData) {
    console.log("[MP] Resuming remote game state...");
    
    forceClearState();

    mapData = remoteData.map;
    for(let r=0; r<GRID_CFG.TOTAL_ROWS; r++) {
        for(let c=0; c<GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r]?.[c];
            if(tile && tile.type && tile.type.name) {
                if (typeof T_TYPE !== 'undefined' && T_TYPE[tile.type.name]) {
                    tile.type = T_TYPE[tile.type.name];
                }
            }
        }
    }
    
    // Grid fix para hindi ma-cut ang screen
    if (mapData.length > 0 && typeof GRID_CFG !== 'undefined') {
        GRID_CFG.TOTAL_ROWS = mapData.length;
        GRID_CFG.TOTAL_COLS = mapData[0].length;
    }

    if (remoteData.turnOrder) {
        gameState.turnOrder = structuredClone(remoteData.turnOrder);
    }

    if (remoteData.playerSetup) {
        gameState.playerSetup = structuredClone(remoteData.playerSetup);
        if (typeof generateTintedSprites === 'function') generateTintedSprites();
    }

    gameState.currentPlayer = remoteData.currentPlayer || 'P1';
    gameState.turnIndex = remoteData.turnIndex || 0;
    gameState.gameTurn = remoteData.gameTurn || 1;
    
    // ==============================================================
    // 🧠 FIX: RESTORE AI EMPIRE MEMORY MULA SA CLOUD
    // ==============================================================
    window.AI_WORLD_MEMORY = structuredClone(remoteData.aiWorldMemory || {});

    // ==============================================================
    // 🚨 FIX: INDIVIDUAL BANK WITHDRAWAL LOGIC
    // ==============================================================
    if (remoteData.aiBank) {
        gameState.aiBank = structuredClone(remoteData.aiBank);
        
        if (gameState.aiBank[gameState.myPlayerId]) {
            gameState.playerBits = gameState.aiBank[gameState.myPlayerId].bits || 1000;
            gameState.playerData = gameState.aiBank[gameState.myPlayerId].data || 0; 
            console.log(`[MP] 💰 Wallet Restored: ${gameState.playerBits} BITS, ${gameState.playerData} DATA`);
        } else {
            gameState.playerBits = 1000; 
            gameState.playerData = 0; 
        }
    } else {
        gameState.playerBits = typeof remoteData.bits === 'number' ? remoteData.bits : 1000;
        gameState.playerData = typeof remoteData.data === 'number' ? remoteData.data : 0;
    }
    
    // ==============================================================
    // 🚨 VISION MAP FIX (NO ISOLATION)
    // Kinukuha na natin ang BUONG vision map object para hindi mag-reset ang FoW.
    // ==============================================================
    if (remoteData.visionMap) {
        gameState.visionMap = structuredClone(remoteData.visionMap);
    } else {
        gameState.visionMap = null; 
    }

    // =====================================================
    // 🔗 FIX: REBUILD AI LINK NETWORK SA MULTIPLAYER
    // Kailangan din nilang mag-konekta ulit pagkatapos ma-load sa kabilang phone/PC!
    // =====================================================
    if(typeof buildAnchorGraph === "function"){
        let rebuilt = {};
        for(let r=0; r<mapData.length; r++){
            for(let c=0; c<mapData[r].length; c++){
                let tile = mapData[r][c];
                if(!tile || !tile.units) continue;
                tile.units.forEach(u => {
                    if(u.owner && u.owner.startsWith("AI_") && !rebuilt[u.owner]){
                        buildAnchorGraph(u.owner);
                        rebuilt[u.owner] = true;
                    }
                });
            }
        }
    }
    
    // ==============================================================
    // TURN LOCK & REPLAY TRIGGER
    // ==============================================================
    if (gameState.currentLobbyId && gameState.currentPlayer !== gameState.myPlayerId) {
        gameState.mode = "MP_WAITING";
    } else {
        if (remoteData.history && remoteData.history.length > 0) {
            gameState.opponentLogs = remoteData.history; 
            gameState.replayChoice = 0; 
            
            if (typeof prepareReplayStage === 'function') {
                prepareReplayStage(remoteData.history);
            }
            
            gameState.mode = 'REPLAY_PROMPT'; 
            console.log("[DEBUG] Mode set to REPLAY_PROMPT");
        } else {
            gameState.mode = 'IDLE'; 
        }
    }

    if (typeof updateAllVision === 'function') updateAllVision();
    if (typeof playGameBGM === 'function') playGameBGM();
    
    console.log("[MP] ✅ Game successfully resumed from Cloud!");
}

// 1. HELPER: Maghihintay hanggang matapos ang animation ng unit
async function waitForAnimation() {
    return new Promise(resolve => {
        const check = setInterval(() => {
            if (activeAnim === null) {
                clearInterval(check);
                resolve();
            }
        }, 100);
    });
}

// 2. HELPER: Hanapin ang unit object sa mapData gamit ang pangalan (para ma-animate natin)
// 🚨 OVERWRITE MO ITO SA SCREEN.JS
function findUnitsOnMap(names, ownerId) {
    let foundUnits = [];
    
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (tile && tile.units) {
                tile.units.forEach(u => {
                    // 🚨 FIX: I-check din ang owner para hindi nakawin ang unit mo!
                    if (names.includes(u.name) && u.owner === ownerId) {
                        foundUnits.push(u);
                    }
                });
            }
        }
    }
    
    // Safety check: Kung may dalawang unit ang kalaban na parehas ang pangalan, 
    // kukunin lang natin yung tamang bilang na kailangan para sa animation.
    return foundUnits.slice(0, names.length); 
}



function prepareReplayStage(logs) {
    gameState.replayGhosts = []; 
    if (!logs) return;

    // 🚨 AUTO-CLEANER: Hanapin at burahin ang mga redundant DEPLOY logs!
    let cleanLogs = [];
    for (let i = 0; i < logs.length; i++) {
        let action = logs[i];
        
        if (action.type === 'DEPLOY' && i + 1 < logs.length) {
            let nextAction = logs[i+1];
            if (nextAction.type === 'MOVE' && (nextAction.timestamp - action.timestamp) < 50) {
                console.log("[REPLAY] 🧹 Cleaned up redundant double log.");
                continue; 
            }
        }
        cleanLogs.push(action);
    }

    // 🚨 REVERSE LOOP
    for(let i=cleanLogs.length-1;i>=0;i--){
        let action=cleanLogs[i];

        // 🚨 RESURRECTION PROTOCOL (GHOST ROLEPLAY RULE)
        if (action.type === 'ATTACK') {
            
            // 1. ITAGO ANG MGA REAL UNITS SA MGA TILES NA NAG-AAWAY
            let atkTile = mapData[action.data.atkR]?.[action.data.atkC];
            if (atkTile && atkTile.units) atkTile.units.forEach(u => u.replayVisualHidden = true);

            let defTile = mapData[action.data.defR]?.[action.data.defC];
            if (defTile && defTile.units) defTile.units.forEach(u => u.replayVisualHidden = true);

            // 2. I-SPAWN ANG GHOSTS NG MGA ATTACKERS
            if (action.data.attackerGhosts) {
                action.data.attackerGhosts.forEach(ghostData => {
                    // 🚨 FIX: Gamitin ang `uid` para safe sa duplicate names/ids!
                    let alreadyAlive = gameState.replayGhosts.find(g => g.uid === ghostData.uid);
                    
                    if (!alreadyAlive) {
                        let ghostClone = JSON.parse(JSON.stringify(ghostData));
                        ghostClone.c = action.data.atkC;
                        ghostClone.r = action.data.atkR;
                        ghostClone.isGhost = true;
                        ghostClone.isDead = false;
                        ghostClone.isDying = false;
                        gameState.replayGhosts.push(ghostClone);
                    }
                });
            }

            // 3. I-SPAWN ANG GHOSTS NG MGA DEFENDERS
            if (action.data.defenderGhosts) {
                action.data.defenderGhosts.forEach(ghostData => {
                    // 🚨 FIX: Gamitin ang `uid`!
                    let alreadyAlive = gameState.replayGhosts.find(g => g.uid === ghostData.uid);
                    
                    if (!alreadyAlive) {
                        let ghostClone = JSON.parse(JSON.stringify(ghostData));
                        ghostClone.c = action.data.defC;
                        ghostClone.r = action.data.defR;
                        ghostClone.isGhost = true;
                        ghostClone.isDead = false;
                        ghostClone.isDying = false;
                        gameState.replayGhosts.push(ghostClone);
                    }
                });
            }

            // 4. I-SPAWN ANG GHOST NG STRUCTURE KUNG NASIRA
            if (action.data.structDestroyed && action.data.structureGhost) {
                let defTile = mapData[action.data.defR]?.[action.data.defC];
                // I-spawn lang kung wala pang structure sa tile (para iwas-overwrite)
                if (defTile && !defTile.structure) {
                    let ghostStruct = JSON.parse(JSON.stringify(action.data.structureGhost));
                    ghostStruct.isGhost = true; // I-tag as ghost para sa cleanup
                    defTile.structure = ghostStruct;
                    console.log(`[REPLAY PREP] 🏗️ Resurrected ghost structure: ${ghostStruct.name}`);
                }
            }
        }
        // 🚨 BULLETPROOF MOVE & DEPLOY REVERSAL
        // 🚨 BULLETPROOF MOVE & DEPLOY REVERSAL
        else if ((action.type === 'MOVE' || action.type === 'DEPLOY') && (action.data.unitIds || action.data.unitNames)) {
            
            let startC = action.data.from ? action.data.from.c : action.data.c;
            let startR = action.data.from ? action.data.from.r : action.data.r;
            
            let destC = action.data.to ? action.data.to.c : (action.data.path ? action.data.path[action.data.path.length - 1].c : action.data.c);
            let destR = action.data.to ? action.data.to.r : (action.data.path ? action.data.path[action.data.path.length - 1].r : action.data.r);
            
            let expectedOwner = action.player; 

            let destTile = mapData[destR]?.[destC];
            let targets = action.data.unitIds || action.data.unitNames;
            let useId = !!action.data.unitIds;

            targets.forEach(targetVal => {
                let existingGhost = gameState.replayGhosts.find(g => 
                    // 🚨 FIX: Pinalitan ng g.uid imbes na g.id
                    (useId ? g.uid === targetVal : (g.name === targetVal && g.owner === expectedOwner)) && g.c === destC && g.r === destR
                );
                
                if (existingGhost) {
                    existingGhost.c = startC;
                    existingGhost.r = startR;
                } 
                else if (destTile) {
                    let realUnit = null;
                    
                    if (destTile.units) {
                        // 🚨 FIX: Pinalitan ng u.uid
                        realUnit = destTile.units.find(u => (useId ? u.uid === targetVal : (u.name === targetVal && u.owner === expectedOwner)) && !u.replayVisualHidden);
                    }
                    
                    if (!realUnit && destTile.structure) {
                        if (destTile.structure.container) {
                            realUnit = destTile.structure.container.find(u => (useId ? u.uid === targetVal : (u.name === targetVal && u.owner === expectedOwner)) && !u.replayVisualHidden);
                        }
                        if (!realUnit && destTile.structure.cargo) {
                            realUnit = destTile.structure.cargo.find(u => (useId ? u.uid === targetVal : (u.name === targetVal && u.owner === expectedOwner)) && !u.replayVisualHidden);
                        }
                    }
                    
                    if (realUnit) {
                        realUnit.replayVisualHidden = true; 
                        
                        let ghostClone = JSON.parse(JSON.stringify(realUnit));
                        ghostClone.c = startC;
                        ghostClone.r = startR;
                        ghostClone.isGhost = true;
                        if (action.data.boardingInfo) {
                            ghostClone.replayBoarded = true;
                            ghostClone.replayBoardedInfo = JSON.parse(JSON.stringify(action.data.boardingInfo));
                        }
                        
                        gameState.replayGhosts.push(ghostClone);
                    }
                }
            });
        }
        // 🚨 TIME REVERSAL: ARRANGE
        else if (action.type === 'ARRANGE') {

            let destC = action.data.c;
            let destR = action.data.r;

            let destTile = mapData[destR]?.[destC];
            if (!destTile) continue;

            // ----------------------------------------------------
            // Ensure bawat unit sa stack ay may ghost ONLY ONCE
            // ----------------------------------------------------

            for (const id of action.data.oldOrderIds || []) {

                let existingGhost =
                    gameState.replayGhosts.find(g => g.id === id);

                if (existingGhost)
                    continue;

                let real =
                    destTile.units?.find(u => u.id === id);

                if (!real)
                    continue;

                real.replayVisualHidden = true;

                let clone = structuredClone(real);

                clone.c = destC;
                clone.r = destR;
                clone.isGhost = true;

                gameState.replayGhosts.push(clone);
            }

            // ----------------------------------------------------
            // Restore original stack order
            // ----------------------------------------------------

            let otherGhosts =
                gameState.replayGhosts.filter(g =>
                    g.c !== destC || g.r !== destR
                );

            let hexGhosts =
                gameState.replayGhosts.filter(g =>
                    g.c === destC && g.r === destR
                );

            hexGhosts.sort((a, b) => {

                return action.data.oldOrderIds.indexOf(a.id)
                    - action.data.oldOrderIds.indexOf(b.id);

            });

            gameState.replayGhosts = [
                ...otherGhosts,
                ...hexGhosts
            ];
        }
        // 🚨 TIME REVERSAL: CONNECT

        else if (action.type === 'CONNECT') {

            let destC = action.data.c;
            let destR = action.data.r;

            let destTile = mapData[destR]?.[destC];
            if (!destTile) continue;

            //-------------------------------------------------
            // MAIN UNIT
            //-------------------------------------------------

            let mainGhost =
                gameState.replayGhosts.find(g =>
                    g.id === action.data.mainId
                );

            if (!mainGhost) {

                let realMain =
                    destTile.units?.find(u =>
                        u.id === action.data.mainId
                    );

                if (realMain) {

                    realMain.replayVisualHidden = true;

                    let clone = structuredClone(realMain);

                    clone.c = destC;
                    clone.r = destR;
                    clone.isGhost = true;

                    gameState.replayGhosts.push(clone);
                }
            }

            //-------------------------------------------------
            // SUB UNIT
            //-------------------------------------------------

            let subGhost =
                gameState.replayGhosts.find(g =>
                    g.id === action.data.subId
                );

            if (!subGhost && action.data.subGhost) {

                let clone =
                    structuredClone(action.data.subGhost);

                clone.c = destC;
                clone.r = destR;
                clone.isGhost = true;

                gameState.replayGhosts.push(clone);
            }
        }
        else if (action.type === 'BUILD') {
            let tile = mapData[action.data.r]?.[action.data.c];
            if (tile && tile.structure) tile.structure.replayVisualHidden = true; 
        }
        else if (action.type === 'CAPTURE') {
            let tile = mapData[action.data.r]?.[action.data.c];
            if (tile && tile.replayFinalOwner === undefined) {
                tile.replayFinalOwner = tile.owner;
                tile.replayFinalMarker = tile.marker;
                tile.owner = action.data.oldOwner || 'NEUTRAL';
                tile.marker = null;
            }
        }
    }
}

function cleanupReplayStage() {
    gameState.replayGhosts = []; 
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r] && mapData[r][c];
            if (tile) {
                if (tile.units) tile.units.forEach(u => {
                    delete u.replayVisualHidden;
                    delete u.replayBoarded;
                    delete u.replayBoardedInfo;
                });
                
                // 🚨 GARRISON & CONTAINER CLEANUP FIX! (Lilinisin na lahat ng arrays)
                if (tile.structure) {
                    delete tile.structure.replayVisualHidden;
                    delete tile.structure.isGhost;
                    
                    if (tile.structure.container) {
                        tile.structure.container.forEach(u => {
                            delete u.replayVisualHidden;
                            delete u.replayBoarded;
                            delete u.replayBoardedInfo;
                        });
                    }
                    if (tile.structure.currentGarrison) {
                        tile.structure.currentGarrison.forEach(u => {
                            delete u.replayVisualHidden;
                            delete u.replayBoarded;
                            delete u.replayBoardedInfo;
                        });
                    }
                    if (tile.structure.cargo) { 
                        tile.structure.cargo.forEach(u => {
                            delete u.replayVisualHidden;
                            delete u.replayBoarded;
                            delete u.replayBoardedInfo;
                        });
                    }
                }

                if (tile.replayFinalOwner !== undefined) {
                    tile.owner = tile.replayFinalOwner;
                    tile.marker = tile.replayFinalMarker;
                    delete tile.replayFinalOwner;
                    delete tile.replayFinalMarker;
                }
            }
        }
    }
    if (typeof updateAllVision === 'function') updateAllVision(true);
}

// =========================================================================
// 🎬 ANG BAGONG PLAY REPLAY (SYNCHRONIZED SA STAGE)
// =========================================================================
async function playReplay(logs) {
    if (!logs || logs.length === 0) {
        cleanupReplayStage();
        gameState.mode = 'IDLE';
        return;
    }
    
    console.log(`[REPLAY] Nag-pe-play ng ${logs.length} actions (CINEMATIC MODE)...`);
    gameState.mode = 'ANIMATING'; 

    for (let action of logs) {
       // =================================================================
        // 🚶‍♂️ MOVE & DEPLOY (ID-BASED SOUL TRACKING)
        // =================================================================
        if (action.type === 'MOVE' || action.type === 'DEPLOY') {
            let animatingGhosts = [];
            let expectedOwner = action.player; 

            let startC = action.data.from ? action.data.from.c : action.data.c;
            let startR = action.data.from ? action.data.from.r : action.data.r;
            let destC = action.data.to ? action.data.to.c : (action.data.path ? action.data.path[action.data.path.length - 1].c : action.data.c);
            let destR = action.data.to ? action.data.to.r : (action.data.path ? action.data.path[action.data.path.length - 1].r : action.data.r);

            let pathToUse = action.data.path || [ {c: startC, r: startR}, {c: destC, r: destR} ];

            let targets = action.data.unitIds || action.data.unitNames;
            let useId = !!action.data.unitIds;

            for (let targetVal of targets) {
                let idx = gameState.replayGhosts.findIndex(g => 
                    // 🚨 FIX: Pinalitan ng g.uid imbes na g.id
                    (useId ? g.uid === targetVal : (g.name === targetVal && g.owner === expectedOwner)) && 
                    g.c === startC && 
                    g.r === startR
                );
                
                if (idx !== -1) {
                    animatingGhosts.push(gameState.replayGhosts.splice(idx, 1)[0]); 
                }
            }

            if (animatingGhosts.length > 0) {
                if (action.type === 'DEPLOY') {
                    // 🚨 CLEANUP: Tinanggal na natin ang Protocol animation dito. Tunog na lang!
                    try { let deploySfx = new Audio('assets/sound/install-up.ogg'); deploySfx.volume = 0.5; deploySfx.play(); } catch(e){}
                    await new Promise(r => setTimeout(r, 200)); 
                }

                await startUnitAnimation(pathToUse, animatingGhosts, startC, startR, true); 

                let destTile = mapData[destR]?.[destC];
                let existingMapCount = (destTile && destTile.units) ? destTile.units.filter(u => !u.replayVisualHidden).length : 0;
                let existingGhostCount = gameState.replayGhosts.filter(g => g.c === destC && g.r === destR).length;
                
                if ((existingMapCount + existingGhostCount) > 0) {
                    try { let mergeSfx = new Audio('assets/sound/Blip2.ogg'); mergeSfx.volume = 0.5; mergeSfx.play(); } catch(e){}
                    await new Promise(r => setTimeout(r, 200)); 
                }

                animatingGhosts.forEach(g => {
                    g.c = destC;
                    g.r = destR;
                    if (action.data.boardingInfo) {
                        g.replayBoarded = true;
                        g.replayBoardedInfo = JSON.parse(JSON.stringify(action.data.boardingInfo));
                    }
                    gameState.replayGhosts.push(g);
                });

                if (typeof updateAllVision === 'function') updateAllVision(true);
            }
            await new Promise(r => setTimeout(r, 150));
        }
        // =================================================================
        // ⚔️ ATTACK (DETAILED CINEMATIC COMBAT) - WITH SPY LOGS
        // =================================================================
        else if (action.type === 'ATTACK') {
            console.log(`[REPLAY] ⚔️ Attack Sequence: ${action.data.attackerNames.join(', ')} vs ${action.data.defenderNames.join(', ')}`);
            
            // 🕵️‍♂️ SPY LOGS: I-buhos lahat ng data sa console para makita natin ang laman
            console.log("🕵️‍♂️ [SPY LOG] RAW ACTION DATA:", JSON.parse(JSON.stringify(action.data)));
            
            let atkCount = action.data.attackerGhosts ? action.data.attackerGhosts.length : 0;
            let defCount = action.data.defenderGhosts ? action.data.defenderGhosts.length : 0;
            console.log(`🕵️‍♂️ [SPY LOG] Ghost Count -> Attackers: ${atkCount} | Defenders: ${defCount}`);

            // 🕵️‍♂️ DUPLICATE SCANNER
            if (action.data.defenderGhosts?.length) {
                const uids = action.data.defenderGhosts
                    .map(g => g.uid)
                    .filter(uid => uid !== undefined && uid !== null);

                if (uids.length) {
                    const duplicate = uids.filter((uid, i) => uids.indexOf(uid) !== i);

                    if (duplicate.length) {
                        console.warn("[SPY] Duplicate defender UID(s):", [...new Set(duplicate)]);
                    } else {
                        console.log("[SPY] Defender UIDs OK");
                    }
                } else {
                    console.log("[SPY] Defender ghosts have no uid (legacy replay log)");
                }
            }

            if (action.data.attackerGhosts?.length) {
                const uids = action.data.attackerGhosts
                    .map(g => g.uid)
                    .filter(uid => uid !== undefined && uid !== null);

                if (uids.length) {
                    const duplicate = uids.filter((uid, i) => uids.indexOf(uid) !== i);

                    if (duplicate.length) {
                        console.warn("[SPY] Duplicate attacker UID(s):", [...new Set(duplicate)]);
                    } else {
                        console.log("[SPY] Attacker UIDs OK");
                    }
                } else {
                    console.log("[SPY] Attacker ghosts have no uid (legacy replay log)");
                }
            }
            
            // 🚨 BAGO: ABILITY SCANNER
            let atkGhost = gameState.replayGhosts.find(g => g.c === action.data.atkC && g.r === action.data.atkR);
            let atkReal = mapData[action.data.atkR]?.[action.data.atkC]?.units?.find(u => !u.replayVisualHidden);
            let attackerHasAbility = (atkGhost && atkGhost.coreAbility) || (atkReal && atkReal.coreAbility);

            let defGhost = gameState.replayGhosts.find(g => g.c === action.data.defC && g.r === action.data.defR);
            let defReal = mapData[action.data.defR]?.[action.data.defC]?.units?.find(u => !u.replayVisualHidden);
            let defenderHasAbility = (defGhost && defGhost.coreAbility) || (defReal && defReal.coreAbility);

            // 🚨 ABILITY CHECK PARA SA ATTACKER
            if (attackerHasAbility) {
                await playMapAnimation(action.data.atkC, action.data.atkR, 'PROTOCOL');
                await new Promise(r => setTimeout(r, 200));
            }

            // Normal Attack Shot
            await playMapAnimation(action.data.atkC, action.data.atkR, 'SHOOT');
            try { let sfx = new Audio('assets/sound/shoot4.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
            await new Promise(r => setTimeout(r, 150));

            let simulatedPackets = (action.data.attackerNames && action.data.attackerNames.length > 0) 
                                    ? action.data.attackerNames.length 
                                    : 1; 

            let hitSequence = action.data.hitSequence || [];

            for (let i = 0; i < simulatedPackets; i++) {
                let fxType = hitSequence[i] || 'EXPLOSION';
                await playMapAnimation(action.data.defC, action.data.defR, fxType);
                await new Promise(r => setTimeout(r, 150)); 
            }
            await new Promise(r => setTimeout(r, 200));

            // ========================================================
            // 💀 RESOLUTION: DEFENDER DEATHS
            // ========================================================
            if (['DEFENDER_KILLED', 'MUTUAL_KILL'].includes(action.data.outcome)) {
                console.log(`[REPLAY] 💀 Playing death animation for Defenders...`);
                
                if (action.data.defenderGhosts) {
                    // 🚨 FIX: UID na ang basehan natin!
                    let deadUids = action.data.defenderGhosts.filter(g => g.diedInCombat).map(g => g.uid);
                    
                    gameState.replayGhosts.forEach(g => {
                        if (g.c === action.data.defC && g.r === action.data.defR && deadUids.includes(g.uid)) {
                            g.isDying = true; 
                        }
                    });
                }

                // Structure death logic
                let defTile = mapData[action.data.defR]?.[action.data.defC];
                if (defTile && defTile.structure && action.data.structDestroyed) {
                    defTile.structure.isDying = true;
                }

                await playMapAnimation(action.data.defC, action.data.defR, 'DELETE');
                await new Promise(r => setTimeout(r, 300)); 

                if (action.data.defenderGhosts) {
                    let deadUids = action.data.defenderGhosts.filter(g => g.diedInCombat).map(g => g.uid);
                    gameState.replayGhosts = gameState.replayGhosts.filter(g => 
                        !(g.c === action.data.defC && g.r === action.data.defR && deadUids.includes(g.uid))
                    );
                }

                // Structure ghost removal
                if (defTile && defTile.structure && defTile.structure.isGhost && action.data.structDestroyed) {
                    defTile.structure = null;
                }


                if (typeof updateAllVision === 'function') updateAllVision(true);
            }

            // ========================================================
            // 🛡️ COUNTER ATTACK SEQUENCE
            // ========================================================
            let counterSequence = action.data.counterSequence || [];
            
            if (counterSequence.length > 0) {
                console.log(`[REPLAY] 🛡️ Firewall Breached! Counter-attack Initiated.`);
                
                if (defenderHasAbility) {
                    await playMapAnimation(action.data.defC, action.data.defR, 'PROTOCOL');
                    await new Promise(r => setTimeout(r, 200));
                }

                await playMapAnimation(action.data.defC, action.data.defR, 'SHOOT');
                try { let sfx = new Audio('assets/sound/shoot4.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
                await new Promise(r => setTimeout(r, 150));

                for (let fx of counterSequence) {
                    await playMapAnimation(action.data.atkC, action.data.atkR, fx);
                    await new Promise(r => setTimeout(r, 100));
                }
                await new Promise(r => setTimeout(r, 200));
            }

            // ========================================================
            // 💀 RESOLUTION: ATTACKER DEATHS
            // ========================================================
            if (['ATTACKER_KILLED', 'MUTUAL_KILL'].includes(action.data.outcome)) {
                console.log(`[REPLAY] 💀 Playing death animation for Attackers...`);
                
                if (action.data.attackerGhosts) {
                    // 🚨 FIX: UID na ang basehan natin!
                    let deadUids = action.data.attackerGhosts.filter(g => g.diedInCombat).map(g => g.uid);
                    
                    gameState.replayGhosts.forEach(g => {
                        if (g.c === action.data.atkC && g.r === action.data.atkR && deadUids.includes(g.uid)) {
                            g.isDying = true; 
                        }
                    });
                }

                await playMapAnimation(action.data.atkC, action.data.atkR, 'DELETE');
                await new Promise(r => setTimeout(r, 300)); 

                if (action.data.attackerGhosts) {
                    let deadUids = action.data.attackerGhosts.filter(g => g.diedInCombat).map(g => g.uid);
                    gameState.replayGhosts = gameState.replayGhosts.filter(g => 
                        !(g.c === action.data.atkC && g.r === action.data.atkR && deadUids.includes(g.uid))
                    );
                }

                if (typeof updateAllVision === 'function') updateAllVision(true);
            }

            await new Promise(r => setTimeout(r, 400));
        }
        else if (action.type === 'BUILD') {
            console.log(`[REPLAY] 🏗️ Nag-build ng structure.`);
            let tile = mapData[action.data.r]?.[action.data.c];
            if (tile && tile.structure) {
                tile.structure.replayVisualHidden = false; 
                try { let sfx = new Audio('assets/sound/build.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
                await playMapAnimation(action.data.c, action.data.r, 'PROTOCOL'); 
            }
            await new Promise(r => setTimeout(r, 500)); 
        }
        else if (action.type === 'CAPTURE') {
            console.log(`[REPLAY] 🚩 Capturing relay...`);
            
            await playMapAnimation(action.data.c, action.data.r, 'PROTOCOL');
            try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
            await new Promise(r => setTimeout(r, 200));

            let tile = mapData[action.data.r]?.[action.data.c];
            if (tile && tile.replayFinalOwner !== undefined) {
                tile.owner = tile.replayFinalOwner;
                tile.marker = tile.replayFinalMarker;
            }
            await new Promise(r => setTimeout(r, 400));
        }
        else if (action.type === 'SUPPLY') {
            console.log(`[REPLAY] 🔋 Supply Action by ${action.data.supplierName} to [${action.data.targetC}, ${action.data.targetR}]`);
            await playMapAnimation(action.data.targetC, action.data.targetR, 'PROTOCOL');
            try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.8; sfx.play(); } catch(e){}
            await new Promise(r => setTimeout(r, 400));
        }
        else if (action.type === 'CONNECT') {
            console.log(`[REPLAY] 🔗 Connect Fusion at ${action.data.c}, ${action.data.r}`);
            if (typeof executeConnectAnimation === 'function') {
                await executeConnectAnimation(action.data.c, action.data.r, action.data.mainId, action.data.subId, true);
            }
            await new Promise(r => setTimeout(r, 200)); 
        }
        else if (action.type === 'ARRANGE') {
            console.log(`[REPLAY] 🔀 Arranging stack (Card Shuffle) at ${action.data.c}, ${action.data.r}`);
            if (typeof executeArrangeAnimation === 'function') {
                await executeArrangeAnimation(action.data.c, action.data.r, action.data.oldFrontId, action.data.newFrontId, action.data.newOrderIds, true);
            }
            await new Promise(r => setTimeout(r, 200)); 
        }
    }

    // =================================================================
    // 🎭 STAGE 3: SAFETY UNHIDE & CLEANUP
    // =================================================================
    cleanupReplayStage();
    gameState.mode = 'IDLE';
    console.log("[REPLAY] Tapos na ang lahat ng history actions.");
}

//for reset state

// =====================================================
// NUCLEAR RESET SYSTEM (ACCOUNT-SAFE)
// =====================================================
function resetGameSession() {
    console.log("--- ☢️ NUCLEAR RESET: Cleaning Match Data Only ---");

    // 1. Patayin ang Firebase Listener
    if (typeof unsubscribeMP === 'function' && unsubscribeMP !== null) {
        unsubscribeMP();
        unsubscribeMP = null;
    }

    // 🛑 KEEP: Huwag burahin ang myUserId! Ito ang account mo.
    // gameState.myUserId = gameState.myUserId; 

    // 🛑 WIPEOUT: Burahin ang Session/Match Data
    gameState.currentLobbyId = null;
    gameState.myPlayerId = null; 

    gameState.isHosting = false;
    gameState.isJoining = false;
    gameState.isReady = false;
    gameState.isOffline = false;
    gameState.sessionId = null;

    gameState.selectedFamily = null;
    gameState.selectedPackage = null;
    gameState.selectedColor = null;

    delete gameState.loadedSave;
    delete gameState.pendingSave;

    // Reset Map configs
    gameState.worldName = "BIT WORLD"; 
    gameState.mapSizeIndex = 2;
    gameState.mapShapeIndex = 1;

    // Reset Lobby UI state
    gameState.lobbyContentIndex = 0;
    gameState.lobbyPopup = 'NONE';
    gameState.popupIndex = 0;

    // Default Slot Setup (Reset to Open)
    gameState.playerSetup = [
        { id: 'P1', type: 'HUMAN', color: 'BLUE' },
        { id: 'OPEN', type: 'OPEN', color: 'RANDOM' },
        { id: 'OPEN', type: 'OPEN', color: 'RANDOM' }, 
        { id: 'OPEN', type: 'OPEN', color: 'RANDOM' }  
    ];

    // Reset Game Mechanics Data
    gameState.turnOrder = [];
    gameState.visionMap = {};
    gameState.currentPlayer = null;
    gameState.turnIndex = 0;
    gameState.gameTurn = 1;
    
    // 🚨 BAGO: WIPEOUT ANG BANKO AT WALLET!
    gameState.playerBits = 1000;
    gameState.playerData = 0;
    gameState.aiBank = {};

    if (typeof mapData !== 'undefined') mapData = [];
    if (typeof globalSpawnData !== 'undefined') globalSpawnData = [];

    // Cleanup Tints (Important para iwas memory leak)
    if (typeof tintedUnitSprites !== 'undefined') {
        Object.keys(tintedUnitSprites).forEach(k => delete tintedUnitSprites[k]);
    }

    console.log("--- ✅ MATCH DATA FRESH: Account profile preserved! ---");
}

// Ilagay mo ito sa screen.js
function logAction(type, data) {
    const entry = {
        type: type,
        data: data,
        turn: gameState.gameTurn,
        player: gameState.currentPlayer,
        timestamp: Date.now()
    };
    gameState.history.push(entry);
    console.log(`[LOG] Action added to history: ${type}`, entry);
}

// Auth Handler (Firebase)
const authOverlay = document.getElementById('auth-overlay');
const emailInput = document.getElementById('auth-email');
const passInput = document.getElementById('auth-password');

// Show/Hide Function
function toggleAuthOverlay(show) {
    if (show) authOverlay.classList.remove('hidden');
    else authOverlay.classList.add('hidden');
}

// Logic para sa Buttons
document.getElementById('btn-auth-login').addEventListener('click', async () => {
    try {
        const cred = await window.auth.signInWithEmailAndPassword(window.auth, emailInput.value, passInput.value);
        document.getElementById('auth-status').innerText = "Logged In!";
        gameState.myUserId = cred.user.uid;
        setTimeout(() => toggleAuthOverlay(false), 1000);
    } catch(e) { document.getElementById('auth-status').innerText = e.message; }
});

document.getElementById('btn-auth-register').addEventListener('click', async () => {
    try {
        await window.auth.createUserWithEmailAndPassword(window.auth, emailInput.value, passInput.value);
        document.getElementById('auth-status').innerText = "Registered!";
    } catch(e) { document.getElementById('auth-status').innerText = e.message; }
});

document.getElementById('btn-auth-back').addEventListener('click', () => toggleAuthOverlay(false));

// =========================================================================
// 📚 BITNAVI FAMILY & PACKAGE LIBRARY
// =========================================================================
const FAMILY_LIB = {
    DATA: {
        id: 'DATA',
        name: 'DATA FAMILY',
        desc: 'Balanced protocols focusing on utility and steady offense. Good for beginners.',
        coreTool: 'data_core_seeder', 
        // 🚨 BAGO: Faction Passives!
        boosts: { EVA: 2, maxBAT: 5 }, 
        packages: [
            { id: 'data_pkg_1', name: 'Assault Pack', units: ['1x Infantry', '1x Scout', '1x Jammer'], spawnList: ['AAF', 'AAB', 'AAE'], desc: 'Basic aggressive frontline setup.' },
            { id: 'data_pkg_2', name: 'Siege Pack', units: ['1x Infantry', '1x Scout', '1x Artillery'], spawnList: ['AAF', 'AAB', 'wpn_node_virus_cannon'], desc: 'Long-range bombardment setup.' },
            { id: 'data_pkg_3', name: 'Rush Pack', units: ['2x Infantry', '1x Scout'], spawnList: ['AAF', 'AAB', 'AAF'], desc: 'Cheap unit rush frontline.' }
        ]
    },
    VIRUS: {
        id: 'VIRUS', 
        name: 'VIRUS FAMILY', 
        desc: '[LOCKED] Aggressive replication and sabotage. Relies on swarm tactics.', 
        coreTool: 'virus_core_seeder', 
        // 🚨 BAGO: Faction Passives!
        boosts: { DTC: 1, SCN: 1, scanRange: 1 },
        packages: [
            { id: 'virus_pkg_1', name: 'wall Pack', units: ['1x Infantry', '2x Shield'], spawnList: ['AAH', 'AAH', 'AAG'], desc: 'Basic aggressive frontline setup.' },
            { id: 'virus_pkg_2', name: 'Eye Pack', units: ['1x Infantry', '2x Shield'], spawnList: ['AAH', 'AAI', 'AAG'], desc: 'Basic aggressive frontline setup.' }
        ]
    },
    SCRIPT: {
        id: 'SCRIPT', 
        name: 'SCRIPT FAMILY', 
        desc: '[LOCKED] Utility and map control. High mobility.', 
        coreTool: 'AAQ', 
        // 🚨 BAGO: Faction Passives!
        boosts: { DTC: 2, EVA: 1 },
        packages: [
            { id: 'script_pkg_1', name: 'balance Pack', units: ['2x Infantry', '1x scout'], spawnList: ['AAO', 'AAO', 'AAP'], desc: 'Basic aggressive frontline setup.' }
        ]
    },
    FIREWALL: {
        id: 'FIREWALL', name: 'FIREWALL FAMILY', desc: '[LOCKED] Heavy defense and area denial. Very durable.', 
        coreTool: null, 
        boosts: {}, // Placeholder
        packages: []
    },
    BUG: {
        id: 'BUG', name: 'BUG FAMILY', desc: '[LOCKED] Unpredictable and chaotic.', 
        coreTool: 'bug-seed-01', 
        // 🚨 BAGO: Faction Passives!
        boosts: { EVA: 3 },
        packages: [
            { id: 'bug_pkg_1', name: 'Standard Pack', units: ['3x Infantry'], spawnList: ['bug-a', 'bug-a', 'bug-a'], desc: 'Basic aggressive frontline setup.' }
        ]
    },
    DAEMON: {
        id: 'DAEMON', name: 'DAEMON FAMILY', desc: '[LOCKED] Background processes and silent executions.', 
        coreTool: null, 
        boosts: {}, // Placeholder
        packages: []
    },
    CLOUD: {
        id: 'CLOUD', name: 'CLOUD MERCENARIES', desc: 'Independent contractors.', 
        coreTool: null, 
        boosts: {}, // Placeholder (Kadalasan ang Cloud ay walang faction boost kasi mercs sila)
        packages: []
    }
};
