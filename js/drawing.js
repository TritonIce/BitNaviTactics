// =========================================================================
// 🎨 GRAPHICS ENGINE, CANVAS LOOPS, AT CUSTOM BITMAP FONT SYSTEM
// =========================================================================

let canvas;
let ctx;

const tileset = new Image();
tileset.src = 'assets/sprites/32x32-off-grid-digital.png'; 

const unitSprite = new Image();
unitSprite.src = 'assets/sprites/bitNavi.png';

// ==========================================
// 🖼️ UI SPRITE ASSETS
// ==========================================
// Guide: Siguraduhing nasa 'assets/sprites/' ang loading_bar1.png
const loadingBarSprite = new Image();
loadingBarSprite.src = 'assets/sprites/loading_bar1.png';

// Debugger para malaman natin agad kung missing ang file
loadingBarSprite.onload = () => console.log('[ASSET LOADED] loading_bar1.png ready.');
loadingBarSprite.onerror = () => console.log('[ERROR] Missing asset: assets/sprites/loading_bar1.png');

// =========================================================================
// 🎨 DYNAMIC FACTION TINTING SYSTEM (LINKED TO LOBBY REFACTOR)
// =========================================================================

// 1. UNIVERSAL PALETTE DICTIONARY: Dito nakasalin ang mga string names mula sa lobby patungong RGB numbers.
// Ang mga kulay na ito ay pinili upang maging malinis at madaling makita sa retro canvas.
const COLOR_PALETTE = {
    'BLUE':   { r: 0,   g: 164, b: 255 },
    'RED':    { r: 255, g: 61,  b: 61  },
    'GREEN':  { r: 92,  g: 174, b: 46  },
    'YELLOW': { r: 213, g: 194, b: 86  },
    'PURPLE': { r: 157, g: 78,  b: 221 },
    'CYAN':   { r: 0,   g: 220, b: 220 },
    'ORANGE': { r: 247, g: 127, b: 0   },
    'PINK':   { r: 255, g: 112, b: 166 }
};

// Dito natin ise-save ang mga natapos nang pinturahan na CANVASES para mabilis i-render ng game loop!
const tintedUnitSprites = {};
const tintedTilesets = {};

/**
 * 🔄 DYNAMIC TINT GENERATOR
 * Tinatawag ito tuwing magsisimula ang laro (World Generation Phase).
 * Binabasa nito ang gameState.playerSetup upang i-tint ang mga units at structures base sa kulay na pinili sa lobby.
 */
const generateTintedSprites = () => {
    console.log("--- 🎨 SYSTEM: Dynamic Tint Generation based on Lobby Selection ---");

    // =====================================================
    // CACHE CLEANUP
    // =====================================================

    Object.keys(tintedUnitSprites).forEach(
        k => delete tintedUnitSprites[k]
    );

    Object.keys(tintedTilesets).forEach(
        k => delete tintedTilesets[k]
    );

    console.log(
        "[TINT] ♻️ Previous tint cache cleared."
    );
    
    if (!gameState || !gameState.playerSetup) {
        console.warn("[TINT SYSTEM] ⚠️ Walang nakitang gameState.playerSetup! I-skip muna ang tinting.");
        return;
    }

    // Array upang subaybayan ang mga kulay na nagamit na (Para sa pag-resolve ng 'RANDOM')
    let assignedColors = [];

    // Loop direkta sa mga totoong players na sinala na ng iyong world generator
    gameState.playerSetup.forEach((player) => {
        let chosenColor = player.color ? player.color.toUpperCase() : 'RANDOM';
        const factionId = player.id; // Halimbawa: 'P1', 'P2', 'AI_1'

        // 🎲 SMART RANDOM RESOLVER: Kung ang kulay ay RANDOM, magbigay ng hindi pa nagagamit na kulay!
        if (chosenColor === 'RANDOM') {
            const availableColors = Object.keys(COLOR_PALETTE).filter(c => !assignedColors.includes(c));
            if (availableColors.length > 0) {
                chosenColor = availableColors[0]; // Kunin ang unang bakanteng kulay
            } else {
                chosenColor = 'BLUE'; // Fallback kapag ubos na ang kulay
            }
        }

        // I-lock ang kulay na ito para hindi na maitakda sa kasunod na player
        assignedColors.push(chosenColor);
        
        // I-save ang pinal na kulay pabalik sa player object para magamit ng iba pang tracking scripts kung kailangan
        player.resolvedColorName = chosenColor;

        // Kunin ang kaukulang RGB parameters mula sa ating Palette Dictionary
        const targetRGB = COLOR_PALETTE[chosenColor] || COLOR_PALETTE['BLUE'];

        console.log(`[TINT] Player ${factionId} resolved to color: ${chosenColor} (RGB: ${targetRGB.r}, ${targetRGB.g}, ${targetRGB.b})`);

        // ==========================================
        // 🪖 PASS 1: TINT PARA SA UNITS
        // ==========================================
        const fCanvas = document.createElement('canvas');
        const fCtx = fCanvas.getContext('2d'); 
        fCanvas.width = unitSprite.width; 
        fCanvas.height = unitSprite.height;
        fCtx.drawImage(unitSprite, 0, 0);

        try {
            const imgData = fCtx.getImageData(0, 0, fCanvas.width, fCanvas.height);
            const data = imgData.data;

            for (let i = 0; i < data.length; i += 4) {
                let r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
                if (a === 0) continue; 
                
                // Detection macro para sa Magenta pixels (#FF00FF base mask)
                const isMagenta = (r > g + 40) && (b > g + 40) && (Math.abs(r - b) < 50);
                if (isMagenta) {
                    const lightness = Math.max(r, b) / 255; 
                    data[i]     = Math.min(255, targetRGB.r * lightness);
                    data[i+1]   = Math.min(255, targetRGB.g * lightness);
                    data[i+2]   = Math.min(255, targetRGB.b * lightness);
                }
            }
            fCtx.putImageData(imgData, 0, 0);
            tintedUnitSprites[factionId] = fCanvas; // Ang key na gagamitin ay ang mismong Player ID ('P1', 'P2')
            console.log(`   ✅ [TINT SUCCESS] Unit -> ${factionId}`);
            
        } catch(e) {
            console.error(`   ❌ [TINT ERROR] Unit -> ${factionId}`, e);
            tintedUnitSprites[factionId] = fCanvas; 
        }

        // ==========================================
        // 🏢 PASS 2: TINT PARA SA TILESET (Structures & Relays)
        // ==========================================
        const tCanvas = document.createElement('canvas');
        const tCtx = tCanvas.getContext('2d'); 
        tCanvas.width = tileset.width; 
        tCanvas.height = tileset.height;
        tCtx.drawImage(tileset, 0, 0);

        try {
            const tImgData = tCtx.getImageData(0, 0, tCanvas.width, tCanvas.height);
            const tData = tImgData.data;

            for (let i = 0; i < tData.length; i += 4) {
                let r = tData[i], g = tData[i+1], b = tData[i+2], a = tData[i+3];
                if (a === 0) continue; 
                
                const isMagenta = (r > g + 40) && (b > g + 40) && (Math.abs(r - b) < 50);
                if (isMagenta) {
                    const lightness = Math.max(r, b) / 255; 
                    tData[i]     = Math.min(255, targetRGB.r * lightness);
                    tData[i+1]   = Math.min(255, targetRGB.g * lightness);
                    tData[i+2]   = Math.min(255, targetRGB.b * lightness);
                }
            }
            tCtx.putImageData(tImgData, 0, 0);
            tintedTilesets[factionId] = tCanvas; // Naka-map din sa Player ID
            console.log(`   ✅ [TINT SUCCESS] Tileset -> ${factionId}`);
            
        } catch(e) {
            console.error(`   ❌ [TINT ERROR] Tileset -> ${factionId}`, e);
            tintedTilesets[factionId] = tCanvas;
        }
    });
};


const fontSprite = new Image();
fontSprite.src = 'assets/sprites/digit_6x10.png';

const fontSpriteSmall = new Image();
fontSpriteSmall.src = 'assets/sprites/6x8_font.png';

const fontSpriteLarge = new Image();
fontSpriteLarge.src = 'assets/sprites/11x11_font.png';

const panelUiSprite = new Image();
panelUiSprite.src = 'assets/sprites/panel_ui.png';

const selectionSprite = new Image();
selectionSprite.src = 'assets/sprites/selection.png';

const tileUiSprite = new Image();
tileUiSprite.src = 'assets/sprites/tile_ui.png'; 

const cursorSprite = new Image();
cursorSprite.src = 'assets/sprites/cursor_40x40.png'; 

const techSprite = new Image();
techSprite.src = 'assets/sprites/tech_tree.png';

// ==========================================
// 🖼️ STATUS EFFECT ICONS
// ==========================================
const statusIconsSprite = new Image();
statusIconsSprite.src = 'assets/icon/unit_icon.png'; // Tama na itong file name mo

const ICON_SIZE = 8; // 👈 Pinalitan natin ng 8 dahil 8x8 na ang size per icon

const STATUS_ICON_MAP = {
    // 🚨 BAGO: MGA ICONS PARA SA FACTION PASSIVES
    'mod_data_boost':   { sx: 0, sy: 0, prioLine: 1 }, // 3rd icon
    'mod_virus_boost':  { sx: 1, sy: 0, prioLine: 1 }, // 4th icon
    'mod_script_boost': { sx: 2, sy: 0, prioLine: 1 }, // 5th icon
    'mod_bug_boost':    { sx: 3, sy: 0, prioLine: 1 },  // 6th icon

    //unit roles
    'mod_class_infantry':  { sx: 0, sy: 1, prioLine: 2 },
    'mod_class_scout':     { sx: 1, sy: 1, prioLine: 2 },
    'mod_class_shield':    { sx: 2, sy: 1, prioLine: 2 },
    'mod_class_artillery': { sx: 3, sy: 1, prioLine: 2 },
    'mod_class_jammer':    { sx: 4, sy: 1, prioLine: 2 },
    'mod_class_sniper':    { sx: 5, sy: 1, prioLine: 2 },

    //upgrades
    'mod_long_leg':         { sx: 4, sy: 0, prioLine: 5 },
    'mod_thick_layer':      { sx: 5, sy: 0, prioLine: 5 },
    'mod_code_v2':          { sx: 6, sy: 0, prioLine: 5 },
    'mod_script_link_lv1':  { sx: 7, sy: 0, prioLine: 5 },
    'mod_script_link_lv2':  { sx: 8, sy: 0, prioLine: 5 },
    'mod_plug_link':        { sx: 9, sy: 0, prioLine: 5 },
    'mod_extend_link':      { sx: 10, sy: 0, prioLine: 5 },
    'mod_boost_cache_alpha': { sx: 0, sy: 2, prioLine: 5 },
    'mod_boost_byts_alpha': { sx: 1, sy: 2, prioLine: 5 },
    'mod_boost_upload_beta': { sx: 2, sy: 2, prioLine: 5 },
    'mod_boost_cache_beta': { sx: 3, sy: 2, prioLine: 5 },

    //debuff
    'mod_waller_exe':        { sx: 11, sy: 0, prioLine: 9 }, // 1st icon (Kukunin yung unang 8x8)
    'mod_glitch_speed':      { sx: 12, sy: 0, prioLine: 9 },  // 2nd icon (Kukunin yung pangalawang 8x8)
    'mod_disable_leg':       { sx: 13, sy: 0, prioLine: 9 },
    'mod_disable_arm':       { sx: 14, sy: 0, prioLine: 9 },
    'mod_vision_degrade_v1': { sx: 15, sy: 0, prioLine: 9 },
    'mod_bug_size':          { sx: 16, sy: 0, prioLine: 9 },
    'mod_bug_dmg':           { sx: 17, sy: 0, prioLine: 9 },
    'mod_static_error':      { sx: 18, sy: 0, prioLine: 9 },

};

// ==========================================
// 🖼️ ASSET LOADING (drawing.js)
// ==========================================
const weaponNamesSprite = new Image();
weaponNamesSprite.src = 'assets/sprites/weapon_names.png';

const statusViewPanel = new Image();
statusViewPanel.src = 'assets/sprites/status_view.png';

const titleBgImg = new Image();
// Siguraduhin na tama ang folder path mo dito pre. 
// Kung nasa loob ng 'assets/img', ganito dapat:
titleBgImg.src = 'assets/sprites/TITLE_BG.png';

// ==========================================
// 🖼️ ASSET LOADING (LOBBY BG)
// ==========================================
const panelBgSprite = new Image();
panelBgSprite.src = 'assets/sprites/panel_BG.png';

const FONT_CFG = { charW: 6, charH: 10, cols: 10 };
const FONT_SMALL_CFG = { charW: 6, charH: 8 };
const FONT_LARGE_CFG = { charW: 10, charH: 11 };
const UNIT_DRAW_W = 32;
const UNIT_DRAW_H = 48;

const ANIM_CFG = {
    EXPLOSION: { startX: 0, startY: 3, frames: 3, speed: 5, sound: 'assets/sound/Hit7.ogg' }, 
    DELETE:    { startX: 3, startY: 3, frames: 3, speed: 8, sound: 'assets/sound/Random.ogg' },
    PROTOCOL:  { startX: 7, startY: 3, frames: 3, speed: 8, sound: 'assets/sound/install-up.ogg' },
    SHOOT:     { startX: 0, startY: 4, frames: 3, speed: 5, sound: 'assets/sound/shoot4.ogg' },
    JAM:       { startX: 3, startY: 4, frames: 3, speed: 5}, //Jam effect
    BLOCK:     { startX: 6, startY: 4, frames: 3, speed: 5}, //Block effect
};

let activeMapAnimations = []; 

function playMapAnimation(c, r, animType) {
    let cfg = ANIM_CFG[animType];
    if (cfg && cfg.sound) {
        try {
            let sfx = new Audio(cfg.sound);
            sfx.volume = 0.6; 
            sfx.play();
        } catch (error) {}
    }

    return new Promise((resolve) => {
        activeMapAnimations.push({
            c: c,
            r: r,
            type: animType,
            frame: 0,
            tick: 0,
            resolve: resolve 
        });
    });
}

const HILITE_CFG = {
    ATTACK: { sx: 1, sy: 2 }, 
    MOVE:   { sx: 2, sy: 2 }, 
    BUILD:  { sx: 3, sy: 2 },
    SUPPLY:  { sx: 4, sy: 2 },    
};
const FONT_MAP = {};

const FONT_ROWS_BLUEPRINT = [
    "0123456789", 
    "0123456789", 
    "ABCDEFGHIJ", 
    "KLMNOPQRST", 
    "UVWXYZ!?.,", 
    ":;'\"()[]{}", 
    "<>/\\|_-+=*", 
    "&%$#@^~`  "  
];

for (let r = 2; r < FONT_ROWS_BLUEPRINT.length; r++) {
    for (let c = 0; c < FONT_ROWS_BLUEPRINT[r].length; c++) {
        const char = FONT_ROWS_BLUEPRINT[r][c];
        FONT_MAP[char] = { sx: c, sy: r };
        FONT_MAP[char.toLowerCase()] = { sx: c, sy: r }; 
    }
}

// =========================================================================
// 🔤 CUSTOM TEXT RENDERER
// PARA SAAN: Gumuguhit ng text sa canvas gamit ang custom spritesheet fonts.
// UPDATED: May suporta na para sa isLarge (11x11) parameter.
// =========================================================================
function drawCustomText(text, x, y, useYellowDigits = false, isSmall = false, isLarge = false) {
    // 🚨 SETUP: Default values ay nakatono sa regular font
    let activeSprite = fontSprite;
    let activeWidth = FONT_CFG.charW;
    let activeHeight = FONT_CFG.charH;

    // 🚨 OVERRIDE: Papalitan ang default kapag tinawag ang isLarge o isSmall
    if (isLarge) {
        activeSprite = fontSpriteLarge;
        activeWidth = FONT_LARGE_CFG.charW;
        activeHeight = FONT_LARGE_CFG.charH;
    } else if (isSmall) {
        activeSprite = fontSpriteSmall;
        activeWidth = FONT_SMALL_CFG.charW;
        activeHeight = FONT_SMALL_CFG.charH;
    }

    if (!activeSprite.complete || !ctx) return;
    
    let currentX = x;
    const strText = String(text);

    for (let i = 0; i < strText.length; i++) {
        const char = strText[i];
        let sx = 0, sy = 0;

        if (char >= '0' && char <= '9') {
            sx = parseInt(char);
            sy = useYellowDigits ? 1 : 0; 
        } else if (char === ' ') {
            currentX += activeWidth; // 🚨 FIX: Gumagamit na ng dynamic width para sa space
            continue;
        } else if (FONT_MAP[char]) {
            sx = FONT_MAP[char].sx;
            sy = FONT_MAP[char].sy;
        } else {
            sx = 9; sy = 7; 
        }

        ctx.drawImage(
            activeSprite,
            sx * activeWidth, sy * activeHeight, // 🚨 FIX: Gumagamit na ng dynamic dimensions sa pag-crop
            activeWidth, activeHeight,
            currentX, y,
            activeWidth, activeHeight
        );
        currentX += activeWidth; // 🚨 FIX: Gumagamit na ng dynamic width sa pag-usad ng susunod na letter
    }
}

function draw9Slice(ctx, img, x, y, w, h, cut = 4) {
    if (!img.complete || img.width === 0) return;
    const iw = img.width, ih = img.height;
    
    ctx.drawImage(img, 0, 0, cut, cut, x, y, cut, cut); 
    ctx.drawImage(img, iw - cut, 0, cut, cut, x + w - cut, y, cut, cut); 
    ctx.drawImage(img, 0, ih - cut, cut, cut, x, y + h - cut, cut, cut); 
    ctx.drawImage(img, iw - cut, ih - cut, cut, cut, x + w - cut, y + h - cut, cut, cut); 
    
    ctx.drawImage(img, cut, 0, iw - (cut * 2), cut, x + cut, y, w - (cut * 2), cut); 
    ctx.drawImage(img, cut, ih - cut, iw - (cut * 2), cut, x + cut, y + h - cut, w - (cut * 2), cut); 
    ctx.drawImage(img, 0, cut, cut, ih - (cut * 2), x, y + cut, cut, h - (cut * 2)); 
    ctx.drawImage(img, iw - cut, cut, cut, ih - (cut * 2), x + w - cut, y + cut, cut, h - (cut * 2)); 
    
    ctx.drawImage(img, cut, cut, iw - (cut * 2), ih - (cut * 2), x + cut, y + cut, w - (cut * 2), h - (cut * 2));
}

// =========================================================================
// 🗃️ [BAGONG HELPER] ORGANIZE LIST FORMATTER
// Nag-o-organize ng Array kung saan sinusundan ng Cargo ang mismong Warship.
// =========================================================================
const getOrgList = (struct) => {
    let list = [];
    if (!struct || !struct.container) return list;
    
    struct.container.forEach(u => {
        list.push({ type: 'main', unit: u, parent: null }); // Normal na unit o Warship
        
        // Kung Warship siya at may laman ang tiyan, i-lista sa ilalim niya
        if (u.cargoSlot !== undefined && u.cargo) {
            u.cargo.forEach(c => {
                list.push({ type: 'cargo', unit: c, parent: u }); // Cargo unit
            });
        }
    });
    return list;
};

function initDrawingEngine() {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return; 
    
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // 🚨 BAGO: Dito lang tayo mag-i-init ng loop. 
    // Wag na tawagin ang generateWorld() dito.
    gameLoop();
}

// =========================================================================
// 🚀 ASSET LOADER & ENGINE INITIALIZER (TROPA'S PROMISE FIX)
// =========================================================================
window.addEventListener('load', () => {
    console.log("--- ⏳ SYSTEM: Loading Assets via Promise All ---");

    // Helper function para sure na loaded at na-decode na ang image
    const loadImg = (img) => {
        return new Promise((resolve, reject) => {
            if (img.complete && img.naturalWidth !== 0) {
                resolve();
            } else {
                img.onload = () => resolve();
                img.onerror = () => reject(`❌ Failed to load image: ${img.src}`);
            }
        });
    };

    // Siguraduhing lahat ng importanteng sprites ay ready na
    Promise.all([
        loadImg(tileset),
        loadImg(unitSprite),
        loadImg(fontSprite),
        loadImg(panelUiSprite),
        loadImg(tileUiSprite),
        loadImg(weaponNamesSprite),
        loadImg(statusViewPanel)
    ]).then(() => {
        // 🚨 DEBUG LOG NG TROPA: Dito natin malalaman kung 0x0 ba talaga sa mobile
        console.log(`✅ ASSETS READY! Unit: ${unitSprite.width}x${unitSprite.height} | Tileset: ${tileset.width}x${tileset.height}`);
        
        generateTintedSprites(); // Ngayon sure na tayo na may kulayan na!
        initDrawingEngine();     // Start the game loop
    }).catch((err) => {
        console.error(err);
    });
});

// 🚨 [BAGONG SYSTEM] Periodic Jammer Animation (Defensive Programming)
function checkJammerAnimations() {
    // 1. GUARD CLAUSE: Skip agad kung nasa Title/Lobby screen para hindi mag-crash
    if (!gameState.mode || gameState.mode.startsWith('TITLE_')) {
        return;
    }

    // 2. GUARD CLAUSE: Skip kung hindi pa ready ang mapData
    if (typeof mapData === 'undefined' || mapData.length === 0) {
        return;
    }

    // 3. Timer Initialization
    if (typeof gameState.lastJamTime === 'undefined') {
        gameState.lastJamTime = Date.now();
    }

    // Check kung lumipas na ang 5 seconds
    if (Date.now() - gameState.lastJamTime >= 5000) {
        
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            // Safety: Check kung valid ang row
            if (!mapData[r]) continue; 

            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r][c];
                
                // 🚨 SAFETY CHECK: 
                // Siguraduhin na exist ang tile, units array, at may laman ang units bago i-access ang [0]
                if (tile && Array.isArray(tile.units) && tile.units.length > 0) {
                    
                    // Gamitin ang isUnderJamming na safe na ngayon dahil sigurado tayong may unit
                    if (typeof isUnderJamming === 'function' && isUnderJamming(c, r, tile.units[0].owner)) {
                        playMapAnimation(c, r, 'JAM');
                    }
                }
            }
        }
        
        // Reset ang timer
        gameState.lastJamTime = Date.now();
    }
}

function gameLoop() {
    checkJammerAnimations(); 

    // ✅ FIX: Dinagdag ang 'ACCOUNT_DETAILS' para basahin niya ang Account render block mo
    if (
        gameState.mode.startsWith('TITLE') || 
        (gameState.mode.startsWith('MP') && gameState.mode !== 'MP_WAITING') ||
        gameState.mode === 'LOADING_SCREEN' || 
        gameState.mode === 'ACCOUNT_MENU' ||
        gameState.mode === 'ACCOUNT_DETAILS' // 🚨 DITO ANG KULANG PRE
    ) {
        renderTitleScreen(); 
    } 
    // Kung IDLE, Battle modes, o MP_WAITING, Map Rendering
    else {
        updateCamera(); 
        renderMap();
    }
    
    requestAnimationFrame(gameLoop); 
}

function updateCamera() {
    if (!canvas) return;
    const cursorIsOdd = (gameState.cursorR % 2 !== 0);
    const rowOffset = cursorIsOdd ? GRID_CFG.DRAW_HALF : 0;

    let targetCamX = (gameState.cursorC * GRID_CFG.DRAW_SIZE) + rowOffset + (GRID_CFG.DRAW_SIZE / 2) - (canvas.width / 2);
    let targetCamY = (gameState.cursorR * GRID_CFG.DRAW_Y_STEP) + (GRID_CFG.DRAW_SIZE / 2) - (canvas.height / 2);

    const maxCamX = (GRID_CFG.TOTAL_COLS * GRID_CFG.DRAW_SIZE) + GRID_CFG.DRAW_HALF - canvas.width;
    const maxCamY = (GRID_CFG.TOTAL_ROWS * GRID_CFG.DRAW_Y_STEP) + (GRID_CFG.DRAW_SIZE - GRID_CFG.DRAW_Y_STEP) - canvas.height;

    gameState.camX = Math.max(0, Math.min(targetCamX, maxCamX));
    gameState.camY = Math.max(0, Math.min(targetCamY, maxCamY));
}

let activeAnim = null; 
let activeUiAnimation = null;


// 🚨 SA DRAWING.JS (Hanapin ang startUnitAnimation)
function getBoardingOutcome(units, targetTile, targetC, targetR) {
    if (!Array.isArray(units) || units.length !== 1 || !targetTile) return null;

    const unit = units[0];
    if (!unit || !unit.owner) return null;

    if (targetTile.structure && targetTile.structure.owner === unit.owner && targetTile.structure.isGarrison) {
        const maxSlots = targetTile.structure.garrisonSlots || 5;
        if (!targetTile.structure.container) targetTile.structure.container = [];
        if (targetTile.structure.container.length < maxSlots) {
            return { type: 'GARRISON', c: targetC, r: targetR };
        }
    }

    const carrier = targetTile.units?.find(u => u.cargoSlot !== undefined && u.owner === unit.owner && u !== unit);
    if (carrier) {
        if (!carrier.cargo) carrier.cargo = [];
        if (carrier.cargo.length < carrier.cargoSlot) {
            return { type: 'CARGO', carrierId: carrier.id || carrier.uid || null, c: targetC, r: targetR };
        }
    }

    return null;
}

function startUnitAnimation(path, units, startC, startR, isReplay = false, skipLog = false) {
    return new Promise((resolveAnim) => {
        console.log("🎬 ANIMATION STARTING (VISUAL ONLY):", path);
        const movingOwner = units[0]?.owner; // Assuming units array is uniform ownership

        // 🚨 FOG OF WAR BUMP LOGIC (Pre-processor ng anim array)
        // Dadaan sa loop to check kung may invisible unit yung path!
        let truncatedPath = [...path]; // Create shallow copy for splicing
        let bumped = false;
        
        // Skip index 0 lang kapag kaprehas siya ng start (tulad ng lumang index adjuster mo dito)
        let firstCheckIndex = (path.length > 1 && path[0].c === startC && path[0].r === startR) ? 1 : 0;
        
        for (let i = firstCheckIndex; i < path.length; i++) {
            let p = path[i];
            
            // Replay bypass - wag truncation kung nanunuod lang ng replay para hindi masira yung script sa cloud
            if(isReplay) continue; 
            
            // Only check bump condition if hindi naman natin pag-aari ito!
            let tile = mapData[p.r]?.[p.c];
            if (tile && tile.units && tile.units.length > 0) {
                const hasEnemy = tile.units.some(u => u.owner !== movingOwner);
                
                // Kapag umapak sa hindi natin kilala/na sa kalaban na unit
                if (hasEnemy) {
                    let myId = gameState.myPlayerId || 'HUMAN';
                    if (gameState.visionMap && gameState.visionMap[myId]) {
                        
                        // Check mo kung invisible ba sa nakaraan kaya umapak (shrouded or FOG)
                        // BUMP Logic triggers! Truncate the array exactly sa index (means he wont step precisely ON the enemy)
                        truncatedPath = path.slice(0, i); // Up to the tile BEFORE the enemy!
                        bumped = true;
                        
                        // Show cloud label 'BUMP!' using cloudTextList tool
                        if(typeof cloudTextList !== 'undefined') {
                            let endPointC = truncatedPath[truncatedPath.length-1]?.c || startC;
                            let endPointR = truncatedPath[truncatedPath.length-1]?.r || startR;
                            let endGhostX = (endPointC * GRID_CFG.DRAW_SIZE) + ((endPointR % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0);
                            let endGhostY = (endPointR * GRID_CFG.DRAW_Y_STEP) - 20; 
                            cloudTextList.push({
                                text: "BUMP!", x: endGhostX, y: endGhostY, 
                                startTicks: ticker, ticksActive: 0, life: 60, col: "#FF2222"
                            });
                        }
                        
                        console.log(`💥 BUMP! Hidden enemy logic triggered at R${p.r},C${p.c}. Path truncated.`);
                        break; // Stop assessing array
                    }
                }
            }
        }
        
        if (truncatedPath.length === 0) {
            // Literal na nasa likod niya yung kalaban! Force sa start location and end it.
            truncatedPath = [{c: startC, r: startR}];
        }
        path = truncatedPath; // Palitan na yung final logic Array

        // 🚨 FIX: Wag mag-log ng MOVE kung sinabing skipLog (Gagamitin natin to sa DEPLOY)
        if (!isReplay && !skipLog && typeof logAction === 'function') {
            
            // 🚨 CRITICAL UID FIX: Siguraduhing may UID ang mga naglalakad para hindi malito ang Replay!
            units.forEach(u => { if (!u.uid) u.uid = "UID_" + Math.random().toString(36).substr(2, 9); });

            const endPoint = path[path.length - 1] || { c: startC, r: startR };
            const endTile = mapData[endPoint.r]?.[endPoint.c];
            const boardingInfo = getBoardingOutcome(units, endTile, endPoint.c, endPoint.r);

            logAction('MOVE', {
                unitNames: units.map(u => u.name),
                unitIds: units.map(u => u.uid), // 👈 FIX: Gamitin ang UID, hindi yung generic id!
                from: { c: startC, r: startR },
                to: endPoint,
                path: path,
                boardingInfo: boardingInfo
            });
        }

        gameState.mode = 'ANIMATING'; 
        gameState.moveZone = null;  
        
        try {
            let moveSfx = new Audio('assets/sound/move_action1.ogg');
            moveSfx.volume = 0.6; 
            moveSfx.play();
        } catch (e) {}

        if (!isReplay) {
            const startTile = mapData[startR][startC];
            if (startTile.units) {
                startTile.units = startTile.units.filter(u => !units.includes(u));
                startTile.units.forEach(u => {
                    if (u.cargo) u.cargo = u.cargo.filter(cu => !units.includes(cu));
                });
            }
        }

        // 🚨 FIX SA BITIN NA LAKAD (Stop at adjacent bug)
        // Kung yung unang node ng path ay yung mismong kinatatayuan niya, i-skip natin!
        let firstIndex = 0;
        if (path.length > 1 && path[0].c === startC && path[0].r === startR) {
            firstIndex = 1;
        }

        activeAnim = {
            units: units, 
            path: path,
            step: firstIndex, // 👈 FIX: Dati 0 ito kaya nauubos ang array nang maaga!
            progress: 0, 
            currC: startC,
            currR: startR,
            nextC: path[firstIndex].c, // 👈 FIX: Idirekta agad sa susunod na hex
            nextR: path[firstIndex].r,
            isReplay: isReplay,
            resolve: resolveAnim 
        };
    });
}

// 🚨 BAGO: CARD SHUFFLE ANIMATION ENGINE (BULLETPROOF)
async function executeArrangeAnimation(c, r, oldFrontId, newFrontId, newOrderIds, isReplay = false) {
    let unitsToAnimate = [];
    
    if (isReplay) {
        let hexGhosts = gameState.replayGhosts.filter(g => g.c === c && g.r === r);
        let u1 = hexGhosts.find(g => g.id === oldFrontId);
        let u2 = hexGhosts.find(g => g.id === newFrontId);
        
        // 🚨 FALLBACK: Kung biglang walang nahanap na ghost, kunin sa mapData!
        if (!u1 || !u2) {
            console.warn(`[ARRANGE] ⚠️ Ghost missing! Fallback to real units...`);
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                if (!u1) u1 = tile.units.find(u => u.id === oldFrontId);
                if (!u2) u2 = tile.units.find(u => u.id === newFrontId);
            }
        }
        unitsToAnimate = [u1, u2];
    } else {
        let tile = mapData[r]?.[c];
        if (tile && tile.units) {
            unitsToAnimate = [tile.units.find(u => u.id === oldFrontId), tile.units.find(u => u.id === newFrontId)];
        }
    }

    if (unitsToAnimate.length === 2 && unitsToAnimate[0] && unitsToAnimate[1]) {
        let oldFront = unitsToAnimate[0];
        let newFront = unitsToAnimate[1];

        try { let sfx = new Audio('assets/sound/move_action1.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}

        // 1. SLIDE APART (Old sa Kaliwa, New sa Kanan)
        for (let i = 0; i <= 10; i++) {
            oldFront.swapOffsetX = -(i * 1.5);
            newFront.swapOffsetX = (i * 1.5);
            await new Promise(resolve => setTimeout(resolve, 15));
        }

        // 2. SWITCH ORDER SA SYSTEM
        if (isReplay) {
            let otherGhosts = gameState.replayGhosts.filter(g => g.c !== c || g.r !== r);
            let hexGhosts = gameState.replayGhosts.filter(g => g.c === c && g.r === r);
            
            // 🚨 SAFE SORT: Handle errors kung sakaling kulang sa index
            hexGhosts.sort((a, b) => {
                let idxA = newOrderIds.indexOf(a.id);
                let idxB = newOrderIds.indexOf(b.id);
                if (idxA === -1) idxA = 999;
                if (idxB === -1) idxB = 999;
                return idxA - idxB;
            });
            gameState.replayGhosts = [...otherGhosts, ...hexGhosts];
        } else {
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                tile.units.sort((a, b) => {
                    let idxA = newOrderIds.indexOf(a.id);
                    let idxB = newOrderIds.indexOf(b.id);
                    if (idxA === -1) idxA = 999;
                    if (idxB === -1) idxB = 999;
                    return idxA - idxB;
                });
            }
        }

        // 3. SLIDE TOGETHER (Babalik sa Gitna)
        for (let i = 10; i >= 0; i--) {
            oldFront.swapOffsetX = -(i * 1.5);
            newFront.swapOffsetX = (i * 1.5);
            await new Promise(resolve => setTimeout(resolve, 15));
        }

        delete oldFront.swapOffsetX;
        delete newFront.swapOffsetX;
    } else {
        // 🚨 ERROR TRAP: Para makita natin kung bakit nag-fail imbes na manahimik!
        console.error(`[ARRANGE] ❌ Failed to animate! Units found:`, unitsToAnimate);
    }
}

// 🚨 BAGO: CONNECT / FUSION ANIMATION ENGINE
async function executeConnectAnimation(c, r, mainId, subId, isReplay = false) {
    let unitsToAnimate = [];
    
    if (isReplay) {
        let hexGhosts = gameState.replayGhosts.filter(g => g.c === c && g.r === r);
        let u1 = hexGhosts.find(g => g.id === mainId);
        let u2 = hexGhosts.find(g => g.id === subId);
        
        if (!u1 || !u2) {
            console.warn(`[CONNECT] ⚠️ Ghost missing! Fallback to real units...`);
            let tile = mapData[r]?.[c];
            if (tile && tile.units) {
                if (!u1) u1 = tile.units.find(u => u.id === mainId);
                if (!u2) u2 = tile.units.find(u => u.id === subId);
            }
        }
        unitsToAnimate = [u1, u2];
    } else {
        let tile = mapData[r]?.[c];
        if (tile && tile.units) {
            unitsToAnimate = [tile.units.find(u => u.id === mainId), tile.units.find(u => u.id === subId)];
        }
    }

    if (unitsToAnimate.length === 2 && unitsToAnimate[0] && unitsToAnimate[1]) {
        let mainUnit = unitsToAnimate[0];
        let subUnit = unitsToAnimate[1]; // Ito yung madedelete

        // 1. SET INITIAL POSITIONS (Main sa Kaliwa, Sub sa Kanan, magkalayo na agad!)
        mainUnit.connectOffsetX = -20;
        subUnit.connectOffsetX = 20;

        // 2. SLIDE TOGETHER (Sasalpok sa gitna!)
        try { let sfx = new Audio('assets/sound/move_action1.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
        for (let i = 20; i >= 0; i -= 2) {
            mainUnit.connectOffsetX = -i;
            subUnit.connectOffsetX = i;
            await new Promise(resolve => setTimeout(resolve, 20));
        }

        // 3. FUSION FLASH! (Mabilis na pag-puti ng sprites)
        try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.6; sfx.play(); } catch(e){}
        for (let i = 0; i <= 10; i++) {
            mainUnit.fusionFlash = i / 10; 
            subUnit.fusionFlash = i / 10;
            await new Promise(resolve => setTimeout(resolve, 15));
        }

        // 4. RESOLUTION (Burahin ang Sub sa array, Iwan ang Main)
        delete mainUnit.connectOffsetX;
        delete mainUnit.fusionFlash;

        if (isReplay) {
            // 🚨 FIX: Isang beses lang buburahin ang kaluluwa gamit ang splice! (Hindi filter!)
            let ghostIdx = gameState.replayGhosts.findIndex(g => g.id === subId);
            if (ghostIdx !== -1) {
                gameState.replayGhosts.splice(ghostIdx, 1);
            }
        } 
        
        // 🚨 TANDAAN: Tinanggal na natin dito yung `else { ... tile.units.filter ... }`
        // Dahil ginagawa na ng `control.js` ang totoong mapData deletion sa loob ng `.then()`!

        // 5. COOL DOWN (I-fade back yung Main Unit pabalik sa normal na kulay)
        for (let i = 10; i >= 0; i--) {
            mainUnit.fusionFlash = i / 10;
            await new Promise(resolve => setTimeout(resolve, 15));
        }
        delete mainUnit.fusionFlash;

    } else {
        console.error(`[CONNECT] ❌ Failed to animate! Units found:`, unitsToAnimate);
    }
}

function triggerQueueDropAnimation(unit, slotIndex) {
    const margin = 8;
    const startX = (canvas.width / 2) + 50; 
    const startY = margin * 2 + 20;         

    const qW = 216; 
    const qX = (canvas.width / 2) - (qW / 2);
    const qY = 24; 
    
    const slotW = 36;
    const pad = 6;
    const targetX = qX + pad + (slotIndex * (slotW + pad));
    const targetY = qY + pad;

    activeUiAnimation = {
        unit: unit,
        x: startX,
        y: startY,
        targetX: targetX,
        targetY: targetY,
        progress: 0
    };
    
    try {
        let sfx = new Audio('assets/sound/install-up.ogg'); 
        sfx.volume = 0.5; sfx.play();
    } catch(e) {}
}

// ==========================================================
    // MODULE: SPRITE RENDER HELPER (Pang Corpses at Static Entities)
    // Ilagay ito SA TAAS ng renderMap() function para mabasa agad ng system.
    // ==========================================================
    const drawUnitSprite = (ctx, entity, drawX, drawY) => {
        // Kung walang laman ang entity o wala pa yung image.png natin, cancel agad.
        if (!entity || !unitSprite.complete) {
            console.log('[RENDER WARN] Nawawala ang entity o hindi pa loaded ang unitSprite.');
            return; 
        }

        // Alamin ang kulay ng faction (tulad ng system natin sa Gihren's Ambition)
        let activeUnitSprite = tintedUnitSprites[entity.owner] || unitSprite;
        let uFacing = entity.facing !== undefined ? entity.facing : 1;
        
        // Positioning: I-adjust ang Y para nakatayo ng maayos sa tile
        let finalX = drawX;
        let finalY = drawY - 16; 

        ctx.save(); // I-save ang current state ng canvas
        
        // Kung Corpse (patay na) ang idodraw, lagyan natin ng cool effect!
        if (entity.isDead || entity.isCorpse) {
            // Gagawin nating medyo madilim at black/white para mukhang patay
            ctx.filter = 'grayscale(100%) brightness(60%)'; 
        }

        // DRAW LOGIC: Depende kung saan nakaharap (1 = Right, -1 = Left)
        if (uFacing === -1) {
            // Kung nakaharap sa kaliwa, i-flip ang canvas
            ctx.translate(finalX + (UNIT_DRAW_W / 2), finalY + (UNIT_DRAW_H / 2));
            ctx.scale(-1, 1);
            ctx.drawImage(
                activeUnitSprite, 
                entity.sx * UNIT_DRAW_W, entity.sy * UNIT_DRAW_H, // Source X & Y mula sa sprite sheet
                UNIT_DRAW_W, UNIT_DRAW_H, // Source Width & Height
                -UNIT_DRAW_W / 2, -UNIT_DRAW_H / 2, // Destination X & Y (adjusted dahil sa translate)
                UNIT_DRAW_W, UNIT_DRAW_H // Destination Width & Height
            );
        } else {
            // Normal draw
            ctx.drawImage(
                activeUnitSprite, 
                entity.sx * UNIT_DRAW_W, entity.sy * UNIT_DRAW_H, 
                UNIT_DRAW_W, UNIT_DRAW_H, 
                finalX, finalY, 
                UNIT_DRAW_W, UNIT_DRAW_H
            );
        }
        
        ctx.restore(); // I-reset ang canvas pabalik sa normal para di maapektuhan ang iba
    };

function renderMap() {
    // 🚨 DEBUG: Sino ang nagpapalit ng mode?
    if (gameState.mode === 'REPLAY_PROMPT') {
        console.log("[RENDER] REPLAY_PROMPT detected, drawing UI...");
    }
    if (!ctx || !canvas) return;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!mapData || mapData.length === 0) return;

    // ==========================================================
    // ⚙️ ANIMATION MATH & LOGIC RESOLUTION
    // ==========================================================
    if (activeAnim) {
        // I-calculate ang facing direction agad habang nag-a-animate
        let startPixelX = (activeAnim.currC * GRID_CFG.DRAW_SIZE) + ((activeAnim.currR % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0);
        let endPixelX = (activeAnim.nextC * GRID_CFG.DRAW_SIZE) + ((activeAnim.nextR % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0);
        
        if (endPixelX < startPixelX) activeAnim.units[0].facing = -1; // Harap sa Kaliwa
        else if (endPixelX > startPixelX) activeAnim.units[0].facing = 1; // Harap sa Kanan

        activeAnim.progress += 0.1;
        
        if (activeAnim.progress >= 1) {
            activeAnim.currC = activeAnim.nextC;
            activeAnim.currR = activeAnim.nextR;
            activeAnim.step++;
            activeAnim.progress = 0;
            
            // Kung may natitira pang steps
            if (activeAnim.step < activeAnim.path.length) {
                activeAnim.nextC = activeAnim.path[activeAnim.step].c;
                activeAnim.nextR = activeAnim.path[activeAnim.step].r;
            } 
            // Kung NAKARATING NA SA DULO
            else {
                const endTile = mapData[activeAnim.currR][activeAnim.currC];
                
                // 🚨 GUARD: GAWIN LANG ITO KUNG HINDI REPLAY!
                if (!activeAnim.isReplay) {
                    activeAnim.units.forEach(u => {
                        u.currentMovePoints -= activeAnim.path.length;
                        
                        if (endTile.structure && endTile.structure.isGarrison) {
                            if (!endTile.structure.container) endTile.structure.container = [];
                        }

                        let carrier = endTile.units ? endTile.units.find(unit => unit.cargoSlot !== undefined && unit.owner === u.owner && unit !== u) : null;

                        // A. Pumasok sa Program Hub
                        if (endTile.structure && endTile.structure.owner === u.owner && endTile.structure.isGarrison && activeAnim.units.length === 1) {
                            let maxSlots = endTile.structure.garrisonSlots || 5; 
                            if (endTile.structure.container.length < maxSlots) {
                                u.restState = true; 
                                endTile.structure.container.push(u); 
                                try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                            } else {
                                if (!endTile.units) endTile.units = [];
                                endTile.units.push(u); 
                            }
                        } 
                        // B. Pumasok sa Warship Cargo
                        else if (carrier && activeAnim.units.length === 1) {
                            if (!carrier.cargo) carrier.cargo = []; 
                            
                            if (carrier.cargo.length < carrier.cargoSlot) {
                                u.restState = true; 
                                carrier.cargo.push(u); 
                                try { let sfx = new Audio('assets/sound/install-up.ogg'); sfx.volume = 0.5; sfx.play(); } catch(e){}
                            } else {
                                if (!endTile.units) endTile.units = [];
                                endTile.units.push(u); 
                            }
                        } 
                        // C. Normal na pagtayo sa tile
                        else {
                            if (!endTile.units) endTile.units = [];
                            endTile.units.push(u);
                        }
                    });
                } else {
                    console.log("🎬 REPLAY FINISHED MOVE: Sprite only, data untouched.");
                }

                if (activeAnim.resolve) activeAnim.resolve();

                activeAnim = null; // PATAYIN ANG ANIMATION

                if (typeof updateAllVision === 'function') updateAllVision(); // UPDATE FOG AFTER WALKING!

                // 🚨 MATALINONG CHECK: Alamin kung AI ba ang current player base sa Type
                let currentSlot = gameState.playerSetup[gameState.turnIndex];
                let isAI = (currentSlot && currentSlot.type !== 'HUMAN' && currentSlot.type !== 'OPEN');

                // Ibalik ang control (Bawal ibalik sa IDLE kung nasa loob ka ng Replay)
                if (gameState.mode !== 'REPLAY_PROMPT') {
                    if (isAI) {
                        gameState.mode = 'ENEMY_TURN';
                    } else {
                        // Safety: baka ang IDLE ay maka-interrupt sa playReplay loop
                        // Ang playReplay() sa screen.js ang mag-se-set ng IDLE pagkatapos ng lahat.
                    }
                }
            }
        }
    }

    // ==========================================================
    // 🌫️ INITIALIZE FOG OF WAR SA START NG GAME
    // ==========================================================
    if (!gameState.visionMap && typeof updateAllVision === 'function') {
        updateAllVision(); // 🚨 Magkaka-fog na agad sa frame 1!
    }

    // ==========================================================
    // MAIN DRAWING LOOP (Ito yung i-update mo sa loob ng renderMap)
    // ==========================================================
        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            const isOddRow = (r % 2 !== 0);
            const rowOffset = isOddRow ? GRID_CFG.DRAW_HALF : 0; 

            // ==========================================================
            // PASS 1: DRAW TERRAIN, STRUCTURES, & CORPSES (Base Layer)
            // ==========================================================
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                let tile = mapData[r][c];
                if (!tile) continue;

                let drawX = (c * GRID_CFG.DRAW_SIZE) + rowOffset - gameState.camX;
                let drawY = (r * GRID_CFG.DRAW_Y_STEP) - gameState.camY;

                let myId = gameState.myPlayerId || 'HUMAN';
                let currentVision = 2; 

                if (gameState.visionMap && gameState.visionMap[myId]) {
                    if (window.DEV_GOD_MODE) {
                        currentVision = 2; 
                    } else {
                        currentVision = gameState.visionMap[myId][r][c];
                    }
                }

                // 🚨 DEEP FOG (0) - Skip rendering kung hindi VOID
                if (currentVision === 0 && tile.type.name !== 'VOID') {
                    continue; 
                }

                let activeTileset = tileset;
                if (tile.type.name === 'RELAY' && tile.owner && tile.owner !== 'NEUTRAL') {
                    activeTileset = tintedTilesets[tile.owner] || tileset;
                }

                if (activeTileset.width > 0) {
                    // 1. I-draw ang base na lupa
                    ctx.drawImage(
                        activeTileset, tile.type.sx * GRID_CFG.TILE_SIZE, tile.type.sy * GRID_CFG.TILE_SIZE, 
                        GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                    );

                    // 2. I-draw ang structure (Tulad ng Imperial Defenses natin)
                    if (tile.structure) {
                        if (!tile.structure.replayVisualHidden) {
                            let structOwner = tile.structure.owner || tile.owner; 
                            let structTileset = tileset; 
                            
                            if (structOwner && structOwner !== 'NEUTRAL') {
                                structTileset = tintedTilesets[structOwner] || tileset; 
                            }

                            ctx.drawImage(
                                structTileset, tile.structure.sx * GRID_CFG.TILE_SIZE, tile.structure.sy * GRID_CFG.TILE_SIZE,
                                GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                            );
                        }
                    }

                    // 🚨 3. BAGO: DRAW CORPSES (Sa ibabaw ng terrain, sa ilalim ng buhay na units)
                    if (tile.corpses && tile.corpses.length > 0) {
                        for (let corpse of tile.corpses) {
                            // Gagamitin natin ngayon yung ginawa nating helper function!
                            drawUnitSprite(ctx, corpse, drawX, drawY); 
                        }
                    }

                    // TINA-TANGGAL NATIN ANG "4. DRAW UNITS" DITO.
                    // Ang Pass 2 na ang bahala sa living units para iwas patong at visual bugs!
                }
            }

        // ==========================================================
        // PASS 2: DRAW UNITS & FX
        // ==========================================================
        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            if (!tile) continue;
            
            let myId = gameState.myPlayerId || 'HUMAN';
            let currentVision = (gameState.visionMap && gameState.visionMap[myId]) ? gameState.visionMap[myId][r][c] : 2;
            
            // 🚨 BAGO: Size L at H bypasses the Shroud logic! Check if the tile contains a large unit.
            let hasGiantUnit = false;
            if (tile.units && tile.units.some(u => u.size === 'L' || u.size === 'H')) {
                hasGiantUnit = true;
            }

            // Normal Vision restriction, BUT giant units can be seen through Shroud (1), but not Deep Fog (0)!
            if (!window.DEV_GOD_MODE) {
                if (currentVision === 0) continue; // Masyadong malalim! Nobody passes.
                if (currentVision === 1 && !hasGiantUnit) continue; // Kung shrouded at puro maliit, hide them!
            }
            
            let drawX = (c * GRID_CFG.DRAW_SIZE) + rowOffset - gameState.camX;
            let drawY = (r * GRID_CFG.DRAW_Y_STEP) - gameState.camY;

            // 🚨 NEW GHOST & UNIT COMBINER LOGIC
            let visibleUnits = (tile.units || []).filter(unit => !unit.replayVisualHidden);
            let ghostsHere = (gameState.replayGhosts || []).filter(g => g.c === c && g.r === r);
            
            // FIX: Wag i-draw ang mga ghosts kung nanggaling sila sa isang structure (DEPLOYMENT SPOILER FIX)
            let visibleGhosts = ghostsHere.filter(g => !tile.structure); 
            
            // ==========================================================
            // 🚨 GHOST ROLEPLAY FIX (Pang-iwas sa "6" count / Doble)
            // ==========================================================
            let unitsToDraw = [];
            if (visibleGhosts.length > 0) {
                // Kung may nag-ro-roleplay na ghost sa tile, SILA LANG ang bibilangin at idodraw!
                unitsToDraw = [...visibleGhosts];
            } else {
                // Kung walang ghost (normal gameplay tile), totoong units ang idodraw
                unitsToDraw = [...visibleUnits];
            }

            if (unitsToDraw.length > 0 && unitSprite.complete) {
                
                // 🚨 FATAL ATTRACTION FIX
                let dyingUnit = unitsToDraw.find(u => u.isDying);
                
                // 🚨 FIX: Isinama natin ang `connectOffsetX` para sa Fusion!
                let swappingUnits = unitsToDraw.filter(u => u.swapOffsetX !== undefined || u.connectOffsetX !== undefined);

                // ---------------------------------------------------------
                // 🃏 CARD SHUFFLE & FUSION LOGIC (Side-by-side drawing)
                // ---------------------------------------------------------
                if (swappingUnits.length >= 2) {
                    [swappingUnits[0], swappingUnits[1]].reverse().forEach(u => {
                        if (u.facing === undefined) u.facing = 1;
                        
                        // Kunin kung Swap ba o Connect ang gamit na offset
                        let currentOffset = u.swapOffsetX !== undefined ? u.swapOffsetX : (u.connectOffsetX || 0);
                        let unitFinalX = drawX + currentOffset;
                        let unitFinalY = drawY - 16; 
                        
                        let originalFilter = ctx.filter || 'none';
                        // 🚨 FLASH FIX: Pa-putiin kung nagfu-fusion!
                        if (u.fusionFlash > 0) {
                            ctx.filter = `brightness(${100 + (u.fusionFlash * 200)}%)`; 
                        }
                        
                        ctx.save();
                        let activeUnitSprite = tintedUnitSprites[u.owner] || unitSprite;
                        if (u.facing === -1) {
                            ctx.translate(unitFinalX + (UNIT_DRAW_W / 2), unitFinalY + (UNIT_DRAW_H / 2));
                            ctx.scale(-1, 1);
                            ctx.drawImage(activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, -UNIT_DRAW_W / 2, -UNIT_DRAW_H / 2, UNIT_DRAW_W, UNIT_DRAW_H);
                        } else {
                            ctx.drawImage(activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, unitFinalX, unitFinalY, UNIT_DRAW_W, UNIT_DRAW_H);
                        }
                        ctx.restore();
                        
                        ctx.filter = originalFilter; // I-reset agad ang filter
                    });

                    // 🚨 GHOST COUNT FIX:
                    // Dahil ghosts lang ang nasa unitsToDraw (kung replay mode), tama na ang bilang nito!
                    let aliveCount = unitsToDraw.length; 
                    
                    if (aliveCount > 1) {
                        drawCustomText(aliveCount.toString(), drawX + GRID_CFG.DRAW_SIZE - 6, drawY - 12, true, true); 
                    }
                } else {
                    // ---------------------------------------------------------
                    // NORMAL DRAW LOGIC
                    // ---------------------------------------------------------
                    let u = dyingUnit ? dyingUnit : unitsToDraw[0];
                    if (u.facing === undefined) u.facing = 1;

                    let currentAnim = activeMapAnimations.find(a => a.c === c && a.r === r);
                    let uOffsetX = 0, uOffsetY = 0;
                    
                    let originalAlpha = ctx.globalAlpha;
                    let originalFilter = ctx.filter || 'none'; 
                    
                    if (currentAnim) {
                        if (currentAnim.type === 'EXPLOSION') {
                            uOffsetX = (Math.random() - 0.5) * 8; uOffsetY = (Math.random() - 0.5) * 8;
                        } else if (currentAnim.type === 'DELETE') {
                            let totalTicks = ANIM_CFG.DELETE.frames * ANIM_CFG.DELETE.speed;
                            let currentTick = (currentAnim.frame * ANIM_CFG.DELETE.speed) + currentAnim.tick;
                            let progress = currentTick / totalTicks;
                            ctx.globalAlpha = Math.max(0, 1 - progress); 
                            ctx.filter = `brightness(${100 + (progress * 150)}%)`; 
                        }
                    } else if (u.isDying) {
                        ctx.globalAlpha = 0;
                    }

                    let unitFinalX = drawX + uOffsetX;
                    let unitFinalY = drawY + uOffsetY - 16; 

                    ctx.save();
                    let activeUnitSprite = tintedUnitSprites[u.owner] || unitSprite;
                    if (u.facing === -1) {
                        ctx.translate(unitFinalX + (UNIT_DRAW_W / 2), unitFinalY + (UNIT_DRAW_H / 2));
                        ctx.scale(-1, 1);
                        ctx.drawImage(activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, -UNIT_DRAW_W / 2, -UNIT_DRAW_H / 2, UNIT_DRAW_W, UNIT_DRAW_H);
                    } else {
                        ctx.drawImage(activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, unitFinalX, unitFinalY, UNIT_DRAW_W, UNIT_DRAW_H);
                    }
                    ctx.restore();

                    ctx.globalAlpha = originalAlpha; 
                    ctx.filter = originalFilter;

                    // =========================================================
                    // 💡 DITO MO ILALAGAY YUNG DEBUFF/STATUS ICON RENDERER
                    // =========================================================
                    if (u.modules && u.modules.length > 0 && statusIconsSprite.complete) {
                        // 1. Sa map, ipinapakita lang ang modules na explicitly marked
                        //    showOnMap: true (debuff/status effects). Production/passive
                        //    modules use showOnMap: false, kaya hindi sila magkaka-icon dito.
                        const activeIcons = u.modules
                            .filter(mod => mod && mod.showOnMap === true)
                            .map(mod => STATUS_ICON_MAP[mod.id])
                            .filter(Boolean); // filter(Boolean) removes undefined/null items

                        const iconCount = activeIcons.length;

                        if (iconCount > 0) {
                            // 2. Kalkulahin ang total width ng lahat ng icons na idodrowing
                            const iconPadding = 1; // 1px na space sa pagitan ng icons
                            const totalIconWidth = (iconCount * ICON_SIZE) + ((iconCount - 1) * iconPadding);

                            // 3. Hanapin ang starting X para maging sentro sa ilalim ng unit sprite
                            // Ang lapad ng unit sprite ay UNIT_DRAW_W (32px)
                            const unitSpriteCenter = (drawX + uOffsetX) + (UNIT_DRAW_W / 2);
                            let iconX = unitSpriteCenter - (totalIconWidth / 2);

                            // 4. Posisyon sa Y-axis: Sa ibabaw ng paa ng unit
                            // Ang bottom ng unit sprite ay nasa (drawY + 32). Bawasan natin ng laki ng icon.
                            let iconY = (drawY + uOffsetY + 32) - ICON_SIZE - 2; // -2 para may konting space

                            // 5. I-drowing na ang bawat icon
                            activeIcons.forEach(iconData => {
                                ctx.drawImage(
                                    statusIconsSprite,
                                    iconData.sx * ICON_SIZE, iconData.sy * ICON_SIZE,
                                    ICON_SIZE, ICON_SIZE,
                                    Math.floor(iconX), Math.floor(iconY), // Use Math.floor for crisp pixels
                                    ICON_SIZE, ICON_SIZE
                                );
                                iconX += ICON_SIZE + iconPadding; // Mag-move pakanan para sa susunod na icon
                            });
                        }
                    }

                    let aliveCount = unitsToDraw.filter(unit => !unit.isDying).length;
                    if (aliveCount > 1) {
                        drawCustomText(aliveCount, drawX + uOffsetX + GRID_CFG.DRAW_SIZE - 6, drawY + uOffsetY - 12, true, true); 
                    }
                }
            }

            let anim = activeMapAnimations.find(a => a.c === c && a.r === r);
            if (anim && tileset.complete) {
                let cfg = ANIM_CFG[anim.type];
                ctx.drawImage(
                    tileset, (cfg.startX + anim.frame) * GRID_CFG.TILE_SIZE, cfg.startY * GRID_CFG.TILE_SIZE,
                    GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                );
            }

            if (tile.isRallyNode && tileset.complete) {
                ctx.drawImage(
                    tileset, 5 * GRID_CFG.TILE_SIZE, 0 * GRID_CFG.TILE_SIZE, 
                    GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                );
            }

            if (window.DEBUG_HEAT && tile.traffic > 0) {
                ctx.fillStyle = "rgba(0, 0, 0, 0.75)"; 
                ctx.fillRect(drawX + 6, drawY + 10, 20, 12); 
                drawCustomText(`${tile.traffic}`, drawX + 8, drawY + 12, true, true); 
            }
        }
    }

    for (let i = activeMapAnimations.length - 1; i >= 0; i--) {
        let anim = activeMapAnimations[i];
        if (anim.r < 0 || anim.r >= GRID_CFG.TOTAL_ROWS || anim.c < 0 || anim.c >= GRID_CFG.TOTAL_COLS) {
            activeMapAnimations.splice(i, 1);
            continue;
        }

        let cfg = ANIM_CFG[anim.type];
        anim.tick++;
        if (anim.tick >= cfg.speed) {
            anim.tick = 0;
            anim.frame++;
            if (anim.frame >= cfg.frames) {
                anim.resolve(); 
                activeMapAnimations.splice(i, 1); 
            }
        }
    }

    if (gameState.mode === 'DEPLOY_TARGETING' && gameState.deployingUnit && unitSprite.complete) {
        const u = gameState.deployingUnit;
        const isOddRow = (gameState.cursorR % 2 !== 0);
        const rowOffset = isOddRow ? GRID_CFG.DRAW_HALF : 0; 
        
        let ghostX = (gameState.cursorC * GRID_CFG.DRAW_SIZE) + rowOffset - gameState.camX;
        let ghostY = (gameState.cursorR * GRID_CFG.DRAW_Y_STEP) - gameState.camY - 16; 

        if (u.sx !== undefined && u.sy !== undefined) {
            ctx.globalAlpha = 0.6; 
            let activeUnitSprite = tintedUnitSprites[u.owner] || unitSprite;
            ctx.drawImage(
                activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
                ghostX, ghostY, UNIT_DRAW_W, UNIT_DRAW_H
            );
            ctx.globalAlpha = 1.0; 
        }
    }

    // ==========================================================
    // 🌫️ PASS 3: FOG OF WAR (UNDER HIGHLIGHTS)
    // ==========================================================
    for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
        const isOddRow = (r % 2 !== 0);
        const rowOffset = isOddRow ? GRID_CFG.DRAW_HALF : 0; 

        for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
            let tile = mapData[r][c];
            
            // 🚨 NO FOG SA VOID: Kung wala ang tile o VOID siya, wag drawingan ng fog!
            if (!tile || tile.type.name === 'VOID') continue;

            let myId = gameState.myPlayerId || 'HUMAN';
            let currentVision = 2;

            if (gameState.visionMap && gameState.visionMap[myId]) {
                currentVision = window.DEV_GOD_MODE ? 2 : gameState.visionMap[myId][r][c];
            }

            let drawX = (c * GRID_CFG.DRAW_SIZE) + rowOffset - gameState.camX;
            let drawY = (r * GRID_CFG.DRAW_Y_STEP) - gameState.camY;

            // DRAW DEEP FOG (OVERWRITES EVERYTHING)
            if (currentVision === 0 && tileset.complete) {
                ctx.drawImage(
                    tileset, T_TYPE.DEEPFOG.sx * GRID_CFG.TILE_SIZE, T_TYPE.DEEPFOG.sy * GRID_CFG.TILE_SIZE, 
                    GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                );
            } 
            // DRAW SHROUD (SEMI-TRANSPARENT)
            else if (currentVision === 1 && tileset.complete) {
                ctx.globalAlpha = 0.5;
                ctx.drawImage(
                    tileset, T_TYPE.SHROUD.sx * GRID_CFG.TILE_SIZE, T_TYPE.SHROUD.sy * GRID_CFG.TILE_SIZE, 
                    GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
                );
                ctx.globalAlpha = 1.0;
            }
        }
    }

// ==========================================================
            // 💡 PASS 3.5: HIGHLIGHTS LAYER (Lilitaw sa ibabaw ng Fog)
            // ==========================================================
            for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
                const isOddRow = (r % 2 !== 0);
                const rowOffset = isOddRow ? GRID_CFG.DRAW_HALF : 0;

                for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                    let drawX = (c * GRID_CFG.DRAW_SIZE) + rowOffset - gameState.camX;
                    let drawY = (r * GRID_CFG.DRAW_Y_STEP) - gameState.camY;

                    // 🚨 FIX: Generate the same integer key used in AStarPath.js
                    const key = (r * GRID_CFG.TOTAL_COLS) + c;

                    // 🚨 BAGO: FOG OF WAR ANTI-CHEAT CHECKER!
                    // I-check natin kung nakikita ba ng player ang tile na 'to.
                    // (Assuming 0 = Unexplored/Shrouded sa visionMap mo)
                    let isVisibleToPlayer = true; 
                    if (gameState.visionMap && gameState.visionMap[r] && gameState.visionMap[r][c] === 0) {
                        isVisibleToPlayer = false; // Nakatago sa Fog of War!
                    }

                    // 🚨 FIX: Gamitin ang object bracket notation at check for undefined
                    if (gameState.mode === 'TARGETING' && gameState.moveZone && gameState.moveZone.visited[key] !== undefined) {
                        ctx.drawImage(tileset, HILITE_CFG.MOVE.sx * 32, HILITE_CFG.MOVE.sy * 32, 32, 32, drawX, drawY, 32, 32);
                    }
                    
                    // ATTACK/SUPPLY/DEPLOY zones
                    if (gameState.mode === 'ATTACK_TARGETING' && gameState.attackZone && gameState.attackZone.some(t => t.c === c && t.r === r)) {
                        ctx.drawImage(tileset, HILITE_CFG.ATTACK.sx * 32, HILITE_CFG.ATTACK.sy * 32, 32, 32, drawX, drawY, 32, 32);
                        
                        // 🚨 BAGO: Kung AOE ang baril, i-higlight natin pati ang Splash prediction sa RED (Kung natapat doon ang cursor natin)
                        if (gameState.selectedUnits && gameState.selectedUnits.length > 0) {
                            let atkUnit = gameState.selectedUnits[0];
                            let activeWpnAtk = atkUnit.weaponConnect ? (atkUnit.weaponConnect.weapon || atkUnit.weaponConnect.weaponPayload) : atkUnit.weapon;
                            
                            if (typeof activeWpnAtk === 'string' && typeof WEAPON_LIB !== 'undefined') {
                                activeWpnAtk = WEAPON_LIB[activeWpnAtk];
                            }
                            
                            // Kung may crosshair ka na sa isang tile, iguhit ang Splash mark ng weapon nila (red)
                            if (activeWpnAtk && activeWpnAtk.aoeRange > 0 && gameState.cursorC !== undefined) {
                                let splashRange = activeWpnAtk.aoeRange;
                                
                                // Simple Diamond o Square distance calculation
                                let mDist = getDistance(gameState.cursorC, gameState.cursorR, c, r); 
                                
                                if (mDist <= splashRange) {
                                    // Ipalit ang kulay ng highlight sa area (using attack sprite pero mas matapang o pwede SUPPLY pero naka kulay pula haha)
                                    // Para makita: Nagpa-patong ng extra RED draw image para lalong kuminang!
                                    ctx.drawImage(tileset, HILITE_CFG.ATTACK.sx * 32, HILITE_CFG.ATTACK.sy * 32, 32, 32, drawX, drawY, 32, 32);
                                }
                            }
                        }
                    }
                    if (gameState.mode === 'SUPPLY_TARGETING' && gameState.supplyZone && gameState.supplyZone.some(t => t.c === c && t.r === r)) {
                        ctx.drawImage(tileset, HILITE_CFG.SUPPLY.sx * 32, HILITE_CFG.SUPPLY.sy * 32, 32, 32, drawX, drawY, 32, 32);
                    }
                    if (gameState.mode === 'DEPLOY_TARGETING' && gameState.deployZone && gameState.deployZone.some(t => t.c === c && t.r === r)) {
                        ctx.drawImage(tileset, HILITE_CFG.MOVE.sx * 32, HILITE_CFG.MOVE.sy * 32, 32, 32, drawX, drawY, 32, 32);
                    }
                    
                    // 🚨 BUILD ZONE (VALID & INVALID)
                    if (gameState.mode === 'BUILD_TARGETING') {
                        // GREEN Highlight para sa Pwede 
                        if (gameState.buildZone && gameState.buildZone.some(t => t.c === c && t.r === r)) {
                            // Mas maganda kung hindi rin makapag-build o makakita ng green kung nasa FOW para pure exploration!
                            if (isVisibleToPlayer) {
                                ctx.drawImage(tileset, HILITE_CFG.BUILD.sx * 32, HILITE_CFG.BUILD.sy * 32, 32, 32, drawX, drawY, 32, 32);
                            }
                        }
                        // YELLOW/ORANGE Highlight para sa Bawal
                        if (gameState.invalidBuildZone && gameState.invalidBuildZone.some(t => t.c === c && t.r === r)) {
                            // 🚨 THE FIX: I-draw LANG ang "Bawal" mark KUNG NAKIKITA NG PLAYER YUNG LUPA.
                            // Pag nasa Fog of War, walang lalabas na clue kung may kalaban!
                            if (isVisibleToPlayer) {
                                ctx.drawImage(tileset, HILITE_CFG.SUPPLY.sx * 32, HILITE_CFG.SUPPLY.sy * 32, 32, 32, drawX, drawY, 32, 32);
                            }
                        }
                    }
                }
            }

    // ==========================================================
    // 📡 PASS 4: RADAR PINGS (SCN vs DTC) - UPGRADED TO USE T_TYPE!
    // ==========================================================
    let myRadarId = gameState.myPlayerId || 'HUMAN'; // Kunin ang ID mo

    // 🚨 FIX 3: Siguraduhing sa radar array MO lang babasa
    if (gameState.radarPings && gameState.radarPings[myRadarId] && tileset.complete && !window.DEV_GOD_MODE) {
        gameState.radarPings[myRadarId].forEach(ping => {
            let drawX = (ping.c * GRID_CFG.DRAW_SIZE) + ((ping.r % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0) - gameState.camX;
            let drawY = (ping.r * GRID_CFG.DRAW_Y_STEP) - gameState.camY;
            
            let pType = T_TYPE.PING; 
            ctx.drawImage(
                tileset, pType.sx * GRID_CFG.TILE_SIZE, pType.sy * GRID_CFG.TILE_SIZE, 
                GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, drawX, drawY, GRID_CFG.DRAW_SIZE, GRID_CFG.DRAW_SIZE
            );
        });
    }

    // ==========================================================
    // 🏃‍♂️ PASS 5: ANIMATION LAYER (FIXED FLIP ALIGNMENT)
    // ==========================================================
    if (typeof activeAnim !== 'undefined' && activeAnim && unitSprite.complete) {
        let pOwner = activeAnim.units[0].owner; 
        
        // 🚨 FIX: Gamitin ang tamang ID (P1 o P2) para makita ang unit sa Fog of War!
        let myId = gameState.myPlayerId || 'P1'; 
        let isVisible = window.DEV_GOD_MODE || (gameState.visionMap && gameState.visionMap[myId] && gameState.visionMap[myId][activeAnim.currR]?.[activeAnim.currC] === 2);

        if (isVisible) {
            let currentX = (activeAnim.currC * GRID_CFG.DRAW_SIZE) + ((activeAnim.currR % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0) - gameState.camX;
            let currentY = (activeAnim.currR * GRID_CFG.DRAW_Y_STEP) - gameState.camY;
            
            // Movement Slide Interpolation
            if (activeAnim.progress < 1) {
                let nextX = (activeAnim.nextC * GRID_CFG.DRAW_SIZE) + ((activeAnim.nextR % 2 !== 0) ? GRID_CFG.DRAW_HALF : 0) - gameState.camX;
                let nextY = (activeAnim.nextR * GRID_CFG.DRAW_Y_STEP) - gameState.camY;
                currentX += (nextX - currentX) * activeAnim.progress;
                currentY += (nextY - currentY) * activeAnim.progress;
            }

            let mainUnit = activeAnim.units[0];
            let activeUnitSprite = tintedUnitSprites[pOwner] || unitSprite;

            ctx.save();
            
            // 🚨 FIX: I-calculate ang center ng unit para sa flip
            const centerX = currentX + (UNIT_DRAW_W / 2);
            const centerY = (currentY - 16) + (UNIT_DRAW_H / 2);

            if (mainUnit.facing === -1) {
                ctx.translate(centerX, centerY);
                ctx.scale(-1, 1);
                ctx.drawImage(
                    activeUnitSprite, mainUnit.sx * UNIT_DRAW_W, mainUnit.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
                    -UNIT_DRAW_W / 2, -UNIT_DRAW_H / 2, UNIT_DRAW_W, UNIT_DRAW_H
                );
            } else {
                ctx.drawImage(
                    activeUnitSprite, mainUnit.sx * UNIT_DRAW_W, mainUnit.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
                    currentX, currentY - 16, UNIT_DRAW_W, UNIT_DRAW_H
                );
            }
            ctx.restore();

            if (activeAnim.units.length > 1) {
                drawCustomText(activeAnim.units.length, currentX + GRID_CFG.DRAW_SIZE - 6, currentY - 1, true, true);
            }
        }
    }


    // ==========================================================
    // 🖱️ PASS 6: CURSOR AT UI TARGETING LAYER
    // ==========================================================

    if (gameState.mode !== 'MENU' && gameState.mode !== 'ANIMATING' && gameState.mode !== 'END_TURN' && gameState.mode !== 'SYSTEM_CONFIRM' && gameState.mode !== 'ARRANGING' && cursorSprite.complete) {
        const cursorIsOdd = (gameState.cursorR % 2 !== 0);
        let baseDrawX = (gameState.cursorC * GRID_CFG.DRAW_SIZE) + (cursorIsOdd ? GRID_CFG.DRAW_HALF : 0) - gameState.camX;
        let baseDrawY = (gameState.cursorR * GRID_CFG.DRAW_Y_STEP) - gameState.camY;

        let cursorDrawX = baseDrawX - 4;
        let cursorDrawY = baseDrawY - 4;

        const time = Date.now() / 250; 
        ctx.save(); 
        ctx.globalAlpha = (Math.sin(time) + 1) / 2; 
        ctx.drawImage(cursorSprite, 0, 0, 40, 40, cursorDrawX, cursorDrawY, 40, 40);
        ctx.restore(); 
    }

    if (gameState.mode === 'XYZ_ARRANGING_REMOVED') {
        const units = gameState.arrangeUnits;
        const count = units.length;
        const panelW = 110; 
        const panelH = (count * 12) + 10;   
        const menuX = canvas.width - panelW - 8; 
        const menuY = canvas.height - panelH - 8;

        draw9Slice(ctx, panelUiSprite, menuX, menuY, panelW, panelH, 4);

        units.forEach((u, idx) => {
            let slotLabel = "FRONT";
            if (count === 3) { if (idx === 0) slotLabel = "FRONT"; else if (idx === 1) slotLabel = "MID  "; else if (idx === 2) slotLabel = "BACK "; } 
            else if (count === 2) { if (idx === 0) slotLabel = "FRONT"; else if (idx === 1) slotLabel = "BACK "; }

            let textY = menuY + 6 + (idx * 12);
            if (idx === gameState.selectedSwapIndex || idx === gameState.menuIndex) {
                draw9Slice(ctx, selectionSprite, menuX + 2, textY - 2, panelW - 4, 12, 4);
            }
            drawCustomText(`[${slotLabel}] ${u.name.substring(0, 6)}`, menuX + 6, textY, false, true);
        });
    }

    // =========================================================================
    // 🛑 END TURN MENU
    // PARA SAAN: System menu na lumalabas kapag tapos na ang player sa turn niya.
    // =========================================================================
    if (gameState.mode === 'END_TURN') {
        const saveText = gameState.currentLobbyId ? "- ONLINE -" : "SAVE GAME";
        const sysOptions = ["END TURN", saveText, "QUIT GAME", "CANCEL"];
        
        // 🚨 ADJUSTED: panelH computation = (items * 16px stride) + 10px padding
        const menuX = 8, menuY = 8, panelW = 130, panelH = (sysOptions.length * 16) + 10; 
        draw9Slice(ctx, panelUiSprite, menuX, menuY, panelW, panelH, 4);
        
        sysOptions.forEach((opt, idx) => {
            // 🚨 ADJUSTED: 16px line spacing (11px font + 5px gap)
            let textY = menuY + 8 + (idx * 16);
            if (gameState.endTurnIndex === idx) {
                // 🚨 ADJUSTED: 14px highlight box para sakto lang sa text
                draw9Slice(ctx, selectionSprite, menuX + 2, textY - 2, panelW - 4, 14, 4);
            }
            
            // Gawing gray kapag ONLINE para halatang disabled
            let isOnlineDisabled = (idx === 1 && gameState.currentLobbyId);
            if (isOnlineDisabled) ctx.globalAlpha = 0.4;
            
            drawCustomText(opt, menuX + 8, textY, false, false, true);
            
            if (isOnlineDisabled) ctx.globalAlpha = 1.0; // Ibalik sa normal
        });
    }

    // =========================================================================
    // ⚠️ SYSTEM CONFIRM MENU
    // PARA SAAN: Confirmation prompt (YES/NO) bago gumawa ng critical action.
    // =========================================================================
    if (gameState.mode === 'SYSTEM_CONFIRM') {
        const confirmW = 210;
        // 🚨 ADJUSTED: Pinaliit ang box height (54px) dahil lumiit ang gap
        const confirmH = 54; 
        const confirmX = Math.floor((canvas.width - confirmW) / 2);
        const confirmY = Math.floor((canvas.height - confirmH) / 2);
        const actionLabels = {
            END_TURN: 'END TURN?',
            SAVE_GAME: 'SAVE GAME?',
            QUIT_GAME: 'QUIT GAME?'
        };
        const prompt = actionLabels[gameState.systemConfirmAction] || 'CONFIRM?';

        draw9Slice(ctx, panelUiSprite, confirmX, confirmY, confirmW, confirmH, 4);
        
        let promptWidth = prompt.length * 10; // 10px width per char
        let promptX = confirmX + (confirmW / 2) - (promptWidth / 2);
        drawCustomText(prompt, promptX, confirmY + 10, true, false, true);

        const choices = ['YES', 'NO'];
        choices.forEach((choice, index) => {
            // 🚨 ADJUSTED: 28px Y-axis para sakto ang 5px gap mula sa prompt text sa taas
            const choiceY = confirmY + 28;
            const choiceX = confirmX + 40 + (index * 90);
            
            if (gameState.systemConfirmIndex === index) {
                // 🚨 ADJUSTED: 14px height para sa selection
                draw9Slice(ctx, selectionSprite, choiceX - 6, choiceY - 2, 52, 14, 4);
            }
            drawCustomText(choice, choiceX, choiceY, false, false, true);
        });
    }

    const showSplitUI = ['MENU', 'ARRANGING', 'INSPECT', 'CONNECT_SELECT_MAIN', 'CONNECT_SELECT_SUB', 'STATUS_SELECT', 'STATUS_VIEW'].includes(gameState.mode);
    if (showSplitUI) {
        let displayUnits = [];
        if (gameState.mode === 'INSPECT') displayUnits = gameState.inspectUnits;
        else { 
            const tile = mapData[gameState.cursorR]?.[gameState.cursorC]; 
            if (tile && tile.units && tile.units.length > 0) {
                // 🚨 BAGONG CARRIER LOGIC PARA SA UI
                if (tile.units[0].cargoSlot !== undefined) {
                    displayUnits = [tile.units[0]]; // Ilagay ang Warship
                    if (tile.units[0].cargo) {
                        displayUnits = displayUnits.concat(tile.units[0].cargo); // Idagdag ang Cargo units
                    }
                } else {
                    displayUnits = tile.units; 
                }
            } 
        }
        
        if (displayUnits.length > 0) {
            const uPanelW = 210, uPanelH = (displayUnits.length * 12) + 10; // Automatic mag-aadjust yung height dito!
            const uPanelX = canvas.width - uPanelW - 4, uPanelY = canvas.height - uPanelH - 4; 
            
            draw9Slice(ctx, panelUiSprite, uPanelX, uPanelY, uPanelW, uPanelH, 4);

            displayUnits.forEach((u, idx) => {
                 let f = 'F';
                 let textIndent = 0;

                 // Normal Squad Display
                 if (displayUnits[0].cargoSlot === undefined) {
                     if (displayUnits.length === 3) { f = idx === 0 ? 'F' : (idx === 1 ? 'M' : 'B'); }
                     else if (displayUnits.length === 2) { f = idx === 0 ? 'F' : 'B'; }
                 } else {
                     // 🚨 WARSHIP & CARGO DISPLAY
                     if (idx === 0) f = 'F'; // Ang Warship mismo
                     else {
                         f = idx.toString(); // [1], [2], [3]...
                         textIndent = 8;     // I-indent natin para malaman na nasa loob sila
                     }
                 }

                 let textY = uPanelY + 6 + (idx * 12);
                 let isHighlighted = false;

                 if (gameState.mode === 'ARRANGING') {
                     if (idx === gameState.selectedSwapIndex || idx === gameState.menuIndex) isHighlighted = true;
                 } else if (gameState.mode === 'MENU' && gameState.menuFocus === 'UNIT_LIST') {
                     if (idx === gameState.unitIndex) isHighlighted = true;
                 } else if (['CONNECT_SELECT_MAIN', 'STATUS_SELECT', 'STATUS_VIEW'].includes(gameState.mode)) {
                     if (idx === gameState.unitIndex) isHighlighted = true;
                 } else if (gameState.mode === 'CONNECT_SELECT_SUB') {
                     if (idx === gameState.connectMainIndex || idx === gameState.unitIndex) isHighlighted = true;
                 }

                 if (isHighlighted) {
                     draw9Slice(ctx, selectionSprite, uPanelX + 2, textY - 2, uPanelW - 4, 12, 4);
                 }

                 let name = u.name.substring(0,5).padEnd(5, ' ');
                 let textStr = `[${f}] ${name} HP:${u.currentHP}/${u.maxHP} BT:${u.currentBAT}/${u.maxBAT}`;
                 
                 let isGreyOut = false;
                 if (gameState.mode === 'CONNECT_SELECT_MAIN' && u.unitFunction !== 'combat') isGreyOut = true;
                 if (gameState.mode === 'CONNECT_SELECT_SUB' && u.unitFunction === 'combat') isGreyOut = true;
                 
                 if (isGreyOut) ctx.globalAlpha = 0.4;
                 
                 // 🚨 APPLIED INDENTATION HERE
                 drawCustomText(textStr, uPanelX + 4 + textIndent, textY, false, true);
                 
                 if (isGreyOut) ctx.globalAlpha = 1.0; 
            });
        }

        // =========================================================================
        // ⚔️ UNIT & STRUCTURE ACTION PANEL
        // PARA SAAN: Ang command list na pwedeng gawin ng unit sa mapa.
        // Dito rin lumalabas ang HUB, ORG, CREATE, DOTEXE, etc. kapag na-click ang structure.
        // =========================================================================
        const showActionPanel = ['MENU', 'STATUS_SELECT', 'STATUS_VIEW'].includes(gameState.mode);
        if (showActionPanel) {
            const actPanelW = 140;
            // 🚨 ADJUSTED: panelH computation = (items * 16px stride) + 12px padding
            const actPanelH = (gameState.menuOptions.length * 16) + 12;
            const actPanelX = 4;
            const actPanelY = canvas.height - actPanelH - 4; 
            
            draw9Slice(ctx, panelUiSprite, actPanelX, actPanelY, actPanelW, actPanelH, 4);

            gameState.menuOptions.forEach((opt, idx) => {
                // 🚨 ADJUSTED: 16px line spacing (11px font + 5px gap)
                let textY = actPanelY + 8 + (idx * 16); 
                
                if (gameState.mode === 'MENU' && gameState.menuFocus === 'ACTION' && idx === gameState.menuIndex) {
                    // 🚨 ADJUSTED: 14px height para sa selection
                    draw9Slice(ctx, selectionSprite, actPanelX + 2, textY - 2, actPanelW - 4, 14, 4);
                }
                
                drawCustomText(opt.label, actPanelX + 8, textY, false, false, true);
            });
        }
    }

    if (gameState.mode === 'STRUCTURE_MENU' && gameState.structOptions) {
        const actPanelW = 92, actPanelH = (gameState.structOptions.length * 12) + 20; 
        const actPanelX = 4, actPanelY = 4; 

        draw9Slice(ctx, panelUiSprite, actPanelX, actPanelY, actPanelW, actPanelH, 4);

        drawCustomText(`[${gameState.selectedStructure.name.substring(0, 10)}]`, actPanelX + 4, actPanelY + 6, true, true);

        gameState.structOptions.forEach((opt, idx) => {
            let textY = actPanelY + 20 + (idx * 12);
            if (idx === gameState.structMenuIndex) {
                draw9Slice(ctx, selectionSprite, actPanelX + 2, textY - 2, actPanelW - 4, 12, 4);
            }
            drawCustomText(opt.label, actPanelX + 4, textY, false, true);
        });
    }

    // =========================================================================
    // 🏢 STRUCTURE HUD UPDATE
    // =========================================================================
    if (gameState.mode === 'STRUCT_HUB' && gameState.selectedStructure) {
        const s = gameState.selectedStructure;
        const panelW = 240, panelH = 120;
        const panelX = (canvas.width / 2) - (panelW / 2), panelY = (canvas.height / 2) - (panelH / 2);
        
        draw9Slice(ctx, panelUiSprite, panelX, panelY, panelW, panelH, 4);
        
        if (tileset.complete) {
            ctx.drawImage(tileset, s.sx * GRID_CFG.TILE_SIZE, s.sy * GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE, panelX + 8, panelY + 16, 64, 64);
        }
        
        // 🚨 FIX: Gamitin ang tamang property names (currentHP, maxHP, currentFortification)
        // Siguraduhin na 's' ay nagre-reference sa object na may tamang casing
        
        drawCustomText((s.name || "UNKNOWN HUB").toUpperCase(), panelX + 80, panelY + 16, true, true);
        drawCustomText(`TYPE: ${(s.targetType || "CAPITAL").toUpperCase()}`, panelX + 80, panelY + 28, false, true);
        
        // HP: Gamitin ang currentHP at maxHP
        drawCustomText(`HP  : ${s.currentHP ?? 0}/${s.maxHP ?? 100}`, panelX + 80, panelY + 40, false, true);
        
        // FORT: Gamitin ang currentFortification at maxFortification
        drawCustomText(`FORT: ${s.currentFortification ?? 0}/${s.maxFortification ?? 50}`, panelX + 80, panelY + 52, false, true);
        
        drawCustomText(`BIT INC: +${s.bitIncome || 0}/TURN`, panelX + 80, panelY + 68, true, true);
        
        // ⚠️ Check: Siguraduhin na ang property ay 'dataIncome' at hindi 'dataNet' (base sa template mo)
        drawCustomText(`DAT NET: +${s.dataIncome || 0}/TURN`, panelX + 80, panelY + 80, true, true);
    }
    if (gameState.mode === 'STRUCT_CREATE_FILTER') {
        const pW = 120, pH = (gameState.createFilterOptions.length * 12) + 20;
        const pX = (canvas.width / 2) - (pW / 2), pY = (canvas.height / 2) - (pH / 2) + 30; 
        
        draw9Slice(ctx, panelUiSprite, pX, pY, pW, pH, 4);
        drawCustomText(`[SELECT FUNCTION]`, pX + 4, pY + 6, true, true);
        
        gameState.createFilterOptions.forEach((opt, idx) => {
            let textY = pY + 20 + (idx * 12);
            if (idx === gameState.createFilterIndex) {
                draw9Slice(ctx, selectionSprite, pX + 2, textY - 2, pW - 4, 12, 4);
            }
            drawCustomText(opt, pX + 6, textY, false, true);
        });
    }

    if (gameState.mode === 'STRUCT_CREATE_LIST') {
        const margin = 8, listW = 100, detailW = 160;
        const startX = (canvas.width / 2) - ((listW + detailW + 4) / 2), startY = 84, panelH = canvas.height - startY - margin; 
        
        draw9Slice(ctx, panelUiSprite, startX, startY, listW, panelH, 4);
        drawCustomText(`[UNIT LIST]`, startX + 4, startY + 6, true, true);

        gameState.createUnitList.forEach((u, idx) => {
            let textY = startY + 20 + (idx * 12);
            if (textY < startY + panelH - 12) {
                if (idx === gameState.createUnitIndex) {
                    draw9Slice(ctx, selectionSprite, startX + 2, textY - 2, listW - 4, 12, 4);
                }
                drawCustomText(u.name.substring(0,12), startX + 4, textY, false, true);
            }
        });

        let detX = startX + listW + 4;
        draw9Slice(ctx, panelUiSprite, detX, startY, detailW, panelH, 4);

        if (gameState.createUnitList.length > 0) {

            let baseTemplate = gameState.createUnitList[gameState.createUnitIndex];
            let lookupKey = gameState.currentPlayer;

            if (['HUMAN','NORMAL','EASY','HARD'].includes(lookupKey))
                lookupKey = lookupKey === 'HUMAN' ? 'P1' : lookupKey;

            let u = JSON.parse(JSON.stringify(baseTemplate));

            if (typeof applyTechModifiersToUnit === "function")
                u = applyTechModifiersToUnit(u, lookupKey);

            let wpn = typeof u.weapon === "object"
                    ? u.weapon
                    : WEAPON_LIB?.[u.weapon] || {
                        name:"NONE", damage:0, hitCount:0, accuracy:{}
                    };

            drawCustomText(`[PRODUCTION DATA]`, detX + 4, startY + 6, true, true);

            if (unitSprite.complete) {
                let activeSprite = tintedUnitSprites[lookupKey] || tintedUnitSprites[gameState.currentPlayer] || unitSprite;

                // Tandaan: Ang unitSprite natin ay nakatono sa 256x64 horizontal layout, kaya sapat ang spacing dito sa UI.
                ctx.drawImage(
                    activeSprite,
                    u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
                    detX + 4, startY + 20, UNIT_DRAW_W, UNIT_DRAW_H
                );
            }

            let infoY = startY + 24;
            drawCustomText(`COST:${u.bitCost} BIT`, detX + 40, infoY, true, true);
            drawCustomText(`TIME:${u.turnCost}`, detX + 40, infoY + 12, false, true);

            let statY = startY + 62;
            drawCustomText(`HP : ${u.maxHP}`, detX+4, statY, false, true);
            drawCustomText(`MP : ${u.movePoints}`, detX+4, statY+12, false, true);
            drawCustomText(`BAT: ${u.maxBAT}`, detX+4, statY+24, false, true);
            drawCustomText(`EVA: ${u.EVA||0}`, detX+4, statY+36, false, true);
            drawCustomText(`CAP:${u.canCapture?"YES":"NO"}`, detX+54, statY+36, true, true);
            drawCustomText(`WPN:${wpn.name.substring(0,12)}`, detX+4, statY+48, false, true);
            drawCustomText(`DMG:${wpn.damage} x${wpn.hitCount}`, detX+4, statY+60, false, true);

            let accY = statY + 76;
            drawCustomText(`ACCURACY`, detX+4, accY, true, true);

            // Bibilangin natin kung ilang accuracy entries meron para alam natin kung saan ibababa ang MODULE text
            let accEntries = Object.entries(wpn.accuracy || {});
            accEntries.forEach(([family,val], i) => {
                drawCustomText(`${family.substring(0,4).toUpperCase()}: ${val}`, detX+8, accY+12+(i*10), false, true);
            });

            // =========================================================
            // 🛠️ GIHREN'S AMBITION MODULE RENDER SYSTEM
            // =========================================================
            // Dynamic Y-Position: accY + (ilang accuracy entries * 10 spacing) + 16 allowance
            let modY = accY + 12 + (accEntries.length * 10) + 12; 
            
            drawCustomText(`MODULE:`, detX+4, modY, true, true);

            // =========================================================
            // 🎨 UPGRADED: ICON-BASED MODULE DISPLAY
            // =========================================================
            if (u.modules && u.modules.length > 0) {
                let iconX = detX + 8;
                const iconY = modY + 12;
                const iconPadding = 2; // Space sa pagitan ng bawat icon

                u.modules.forEach(mod => {
                    const modId = (typeof mod === 'object' && mod.id) ? mod.id : mod;
                    const iconData = STATUS_ICON_MAP[modId];

                    if (iconData && statusIconsSprite.complete) {
                        ctx.drawImage(
                            statusIconsSprite,
                            iconData.sx * ICON_SIZE, iconData.sy * ICON_SIZE,
                            ICON_SIZE, ICON_SIZE,
                            iconX, iconY, ICON_SIZE, ICON_SIZE
                        );
                        iconX += ICON_SIZE + iconPadding;
                    }
                });
            } else {
                drawCustomText("NONE", detX + 8, modY + 12, false, true);
            }
        }
    }

        if (gameState.mode === 'STRUCT_DOTEXE') {
        // =====================================================================
        // 🔬 TOP PANEL: RESEARCH QUEUE (1 SLOT LANG)
        // =====================================================================
        const qW = 60, qH = 48, qX = (canvas.width / 2) - (qW / 2), qY = 24; 
        
        ctx.fillStyle = '#110022'; ctx.fillRect(qX, qY, qW, qH);
        ctx.strokeStyle = '#aa00ff'; ctx.strokeRect(qX, qY, qW, qH);
        
        let headerText = `[ RESEARCH QUEUE ]`;
        drawCustomText(headerText, (canvas.width / 2) - ((headerText.length * 6) / 2), qY - 12, true, true);

        const activeStruct = gameState.selectedStructure;
        const techJob = activeStruct ? activeStruct.researchJob : null;

        let sX = qX + 12, sY = qY + 6;
        ctx.strokeStyle = '#aa00ff'; ctx.strokeRect(sX, sY, 36, 36);

        if (techJob) {
            // 🚨 FIX: Ginawang sakto sa 32x32 ang pag-draw ng techSprite!
            if (techSprite.complete) { 
                ctx.drawImage(
                    techSprite, 
                    (techJob.unit.sx || 0) * 32, (techJob.unit.sy || 0) * 32, 32, 32, // Source 32x32
                    sX + 2, sY + 2, 32, 32 // Destination 32x32 (Centered perfectly sa 36x36 box)
                );
            }
            drawCustomText(`${techJob.turnsLeft}T`, sX + 18, sY + 24, true, true);
        }

        // =====================================================================
        // 🖧 MAIN PANELS: LIST & DETAILS
        // =====================================================================
        const listW = 120, detailW = 140, margin = 8;
        const startX = (canvas.width / 2) - ((listW + detailW + 4) / 2), startY = 84, panelH = canvas.height - startY - margin;
        
        // 🖧 LEFT PANEL (LIST)
        draw9Slice(ctx, panelUiSprite, startX, startY, listW, panelH, 4);
        drawCustomText(`[dotEXE PROTOCOLS]`, startX + 4, startY + 6, true, true);
        
        if (gameState.dotexeList && gameState.dotexeList.length > 0) {
            gameState.dotexeList.forEach((tech, idx) => {
                let textY = startY + 20 + (idx * 12);
                if (textY < startY + panelH - 12) {
                    if (idx === gameState.dotexeIndex) {
                        draw9Slice(ctx, selectionSprite, startX + 2, textY - 2, listW - 4, 12, 4);
                    }
                    drawCustomText(tech.name.substring(0, 15), startX + 4, textY, false, true);
                }
            });
        } else {
            drawCustomText(`NO DATA...`, startX + 4, startY + 20, false, true);
        }
        
        // 🖧 RIGHT PANEL (DETAILS & IMAGE)
        let detX = startX + listW + 4;
        draw9Slice(ctx, panelUiSprite, detX, startY, detailW, panelH, 4);
        
        if (gameState.dotexeList && gameState.dotexeList.length > 0) {
            let tech = gameState.dotexeList[gameState.dotexeIndex];
            drawCustomText(`[SOFTWARE DATA]`, detX + 4, startY + 6, true, true);
            
            // 🚨 FIX: Ginawang saktong 32x32 ang Info Panel Image!
            if (techSprite.complete) {
                ctx.drawImage(
                    techSprite, 
                    (tech.sx || 0) * 32, (tech.sy || 0) * 32, 32, 32, // Source 32x32
                    detX + 4, startY + 20, 32, 32 // Destination 32x32
                );
            }

            let costY = startY + 24;
            drawCustomText(`COST: ${tech.costData} DATA`, detX + 40, costY, true, true);
            drawCustomText(`TIME: ${tech.costTurn} TURN`, detX + 40, costY + 12, true, true);
            
            // DYNAMIC WORD WRAPPER
            let statY = startY + 62;
            let words = tech.desc.split(' ');
            let line = '';
            let yOffset = 0;
            
            for(let i=0; i<words.length; i++) {
                if ((line + words[i]).length > 22) {
                    drawCustomText(line, detX + 4, statY + yOffset, false, true);
                    line = words[i] + ' ';
                    yOffset += 12;
                } else {
                    line += words[i] + ' ';
                }
            }
            drawCustomText(line, detX + 4, statY + yOffset, false, true);
        } else {
            drawCustomText(`[SOFTWARE DATA]`, detX + 4, startY + 6, true, true);
            drawCustomText(`WAITING FOR FILES...`, detX + 4, startY + 20, false, true);
        }
    }


    // =========================================================================
    // ☁️ CLOUD MARKET HUD
    // =========================================================================
    if (gameState.mode === 'STRUCT_CLOUD_MRKT') {

        const margin = 8;
        const listW = 100;
        const detailW = 160;

        const startX = (canvas.width / 2) - ((listW + detailW + 4) / 2);
        const startY = 84;
        const panelH = canvas.height - startY - margin;

        // ==========================================================
        // LEFT PANEL
        // ==========================================================
        draw9Slice(ctx, panelUiSprite, startX, startY, listW, panelH, 4);
        drawCustomText(`[CLOUD MARKET]`, startX + 4, startY + 6, true, true);

        let turnsToRefresh = 5 - (gameState.gameTurn % 5);
        if (turnsToRefresh === 5) turnsToRefresh = 0;

        drawCustomText(
            `REFRESH:${turnsToRefresh}`,
            startX + 4,
            startY + 18,
            false,
            true
        );

        if (gameState.cloudMrktList?.length > 0) {

            gameState.cloudMrktList.forEach((item, idx) => {

                let textY = startY + 32 + (idx * 12);

                if (textY < startY + panelH - 12) {

                    if (idx === gameState.cloudMrktIndex) {
                        draw9Slice(
                            ctx,
                            selectionSprite,
                            startX + 2,
                            textY - 2,
                            listW - 4,
                            12,
                            4
                        );
                    }

                    drawCustomText(
                        `${item.unit.name.substring(0,9)} [${item.stock}]`,
                        startX + 4,
                        textY,
                        false,
                        true
                    );
                }
            });
        }

        // ==========================================================
        // RIGHT PANEL
        // ==========================================================
        const detX = startX + listW + 4;

        draw9Slice(ctx, panelUiSprite, detX, startY, detailW, panelH, 4);

        if (gameState.cloudMrktList?.length > 0) {

            let item = gameState.cloudMrktList[gameState.cloudMrktIndex];
            let u = item.unit;

            let wpn =
                typeof u.weapon === "object"
                    ? u.weapon
                    : weaponData?.[u.weapon] || {
                        name: "NONE",
                        damage: 0,
                        hitCount: 0,
                        accuracy: {}
                    };

            drawCustomText(`[MERCENARY DATA]`, detX + 4, startY + 6, true, true);

            // ======================================================
            // UNIT SPRITE
            // ======================================================
            if (unitSprite.complete) {

                let activeSprite =
                    tintedUnitSprites[gameState.currentPlayer] || unitSprite;

                ctx.drawImage(
                    activeSprite,
                    u.sx * UNIT_DRAW_W,
                    u.sy * UNIT_DRAW_H,
                    UNIT_DRAW_W,
                    UNIT_DRAW_H,
                    detX + 4,
                    startY + 20,
                    UNIT_DRAW_W,
                    UNIT_DRAW_H
                );
            }

            // ======================================================
            // BASIC INFO
            // ======================================================
            let infoY = startY + 24;

            drawCustomText(
                `PRICE:${item.currentPrice} BIT`,
                detX + 40,
                infoY,
                true,
                true
            );

            drawCustomText(
                `STOCK:${item.stock}`,
                detX + 40,
                infoY + 12,
                false,
                true
            );

            // ======================================================
            // UNIT STATS
            // ======================================================
            let statY = startY + 62;

            drawCustomText(`HP : ${u.maxHP}`, detX + 4, statY, false, true);
            drawCustomText(`MP : ${u.movePoints}`, detX + 4, statY + 12, false, true);
            drawCustomText(`BAT: ${u.maxBAT}`, detX + 4, statY + 24, false, true);
            drawCustomText(`EVA: ${u.EVA || 0}`, detX + 4, statY + 36, false, true);

            drawCustomText(
                `CAP:${u.canCapture ? "YES" : "NO"}`,
                detX + 54,
                statY + 36,
                true,
                true
            );

            // ======================================================
            // WEAPON
            // ======================================================
            drawCustomText(
                `WPN:${wpn.name.substring(0,12)}`,
                detX + 4,
                statY + 48,
                false,
                true
            );

            // ======================================================
            // DAMAGE
            // ======================================================
            drawCustomText(
                `DMG:${wpn.damage} x${wpn.hitCount}`,
                detX + 4,
                statY + 60,
                false,
                true
            );

            // ======================================================
            // ACCURACY
            // ======================================================
            let accY = statY + 76;

            drawCustomText(`ACCURACY`, detX + 4, accY, true, true);

            if (wpn.accuracy && typeof wpn.accuracy === "object") {

                Object.entries(wpn.accuracy).forEach(([family, value], i) => {

                    drawCustomText(
                        `${family.substring(0,4).toUpperCase()}: ${value}`,
                        detX + 8,
                        accY + 12 + (i * 10),
                        false,
                        true
                    );

                });

            } else {

                drawCustomText(
                    `GENERAL: ${wpn.accuracy || 0}`,
                    detX + 8,
                    accY + 12,
                    false,
                    true
                );

            }
        }
    }
    // =========================================================================
    // 🗃️ ORGANIZE MENU UI (PREPARATION PHASE SA LOOB NG BASE)
    // =========================================================================
    if (gameState.mode && gameState.mode.startsWith('STRUCT_ORG')) {
        const listW = 120, detailW = 160, margin = 8;
        const startX = (canvas.width / 2) - ((listW + detailW + 4) / 2), startY = 84, panelH = canvas.height - startY - margin;
        
        const orgList = getOrgList(gameState.selectedStructure);
        
        // 1. MAIN LIST PANEL
        draw9Slice(ctx, panelUiSprite, startX, startY, listW, panelH, 4);
        drawCustomText(`[ORGANIZE]`, startX + 4, startY + 6, true, true);

        if (orgList.length === 0) {
            drawCustomText(`EMPTY`, startX + 4, startY + 20, false, true);
        } else {
            orgList.forEach((item, idx) => {
                let textY = startY + 20 + (idx * 12);
                if (textY < startY + panelH - 12) {
                    if (idx === gameState.orgIndex) {
                        draw9Slice(ctx, selectionSprite, startX + 2, textY - 2, listW - 4, 12, 4);
                    }
                    
                    let nameStr = item.unit.name.substring(0, 10);
                    let displayStr = "";
                    let indent = 0;
                    
                    // Kung cargo siya, i-indent at lagyan ng number [1], [2]
                    if (item.type === 'cargo') {
                        let cIdx = item.parent.cargo.indexOf(item.unit) + 1;
                        displayStr = `[${cIdx}] ${nameStr}`;
                        indent = 10; 
                    } else {
                        displayStr = nameStr;
                    }

                    // 🚨 GREY OUT LOGIC (Pag nagko-connect o naglo-load)
                    let isGreyOut = false;
                    if (gameState.mode === 'STRUCT_ORG_CONNECT_SUB') {
                        if (item.type === 'cargo' || item.unit === gameState.orgMainUnit || item.unit.unitFunction === 'combat') isGreyOut = true;
                    } else if (gameState.mode === 'STRUCT_ORG_LOAD_TARGET') {
                        // Bawal mag-load sa hindi warship, o isakay sarili, o isakay sa nasa loob na
                        if (item.type === 'cargo' || item.unit.cargoSlot === undefined || item.unit === gameState.orgLoadUnit) isGreyOut = true;
                    }

                    if (isGreyOut) ctx.globalAlpha = 0.4;
                    drawCustomText(displayStr, startX + 4 + indent, textY, false, true);
                    if (isGreyOut) ctx.globalAlpha = 1.0;
                }
            });
        }

        // 2. DETAIL PANEL (Sa loob ng STRUCT_ORG)
        let detX = startX + listW + 4;
        draw9Slice(ctx, panelUiSprite, detX, startY, detailW, panelH, 4);
        drawCustomText(`[UNIT DATA]`, detX + 4, startY + 6, true, true);
        
        if (orgList.length > 0 && orgList[gameState.orgIndex]) {
            let u = orgList[gameState.orgIndex].unit;
            if (unitSprite.complete) {
                let activeUnitSprite = tintedUnitSprites[u.owner] || unitSprite;
                ctx.drawImage(activeUnitSprite, u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, detX + 4, startY + 20, UNIT_DRAW_W, UNIT_DRAW_H);
            }
            drawCustomText(`NAME: ${u.name.substring(0, 10)}`, detX + 40, startY + 24, true, true);
            drawCustomText(`FUNC: ${(u.unitFunction || "UNK").toUpperCase()}`, detX + 40, startY + 36, true, true);
            
            let statY = startY + 62;
            drawCustomText(`HP : ${u.currentHP}/${u.maxHP}`, detX + 4, statY, false, true);
            drawCustomText(`BAT: ${u.currentBAT}/${u.maxBAT}`, detX + 4, statY + 12, false, true);
            
            // Idinagdag natin ang EVA at Move Points para parehas sila ng format sa CREATE
            drawCustomText(`EVA: ${u.EVA || 0}`, detX + 4, statY + 24, false, true);
            drawCustomText(`MP : ${u.currentMovePoints}/${u.movePoints}`, detX + 80, statY + 24, false, true);

            if (u.cargoSlot !== undefined) {
                drawCustomText(`CARGO: ${(u.cargo ? u.cargo.length : 0)}/${u.cargoSlot}`, detX + 4, statY + 36, true, true);
            }
        }

        // 3. SUB-MENU (CONNECT, LOAD IN, CANCEL)
        if (gameState.mode === 'STRUCT_ORG_ACTION') {
            const actMenuW = 80, actMenuH = 46; 
            const actX = startX + listW - 10, actY = startY + 20 + ((gameState.orgIndex % ((panelH-32)/12)) * 12);
            
            draw9Slice(ctx, panelUiSprite, actX, actY, actMenuW, actMenuH, 4);
            const options = ["CONNECT", "LOAD IN", "CANCEL"];
            
            options.forEach((opt, oIdx) => {
                if (oIdx === gameState.orgActionIndex) {
                    draw9Slice(ctx, selectionSprite, actX + 2, actY + 4 + (oIdx * 12) - 2, actMenuW - 4, 12, 4);
                }
                drawCustomText(opt, actX + 6, actY + 4 + (oIdx * 12), false, true);
            });
        }
    }

    if (gameState.mode === 'STRUCT_CONTAINER') {
        const listW = 100, detailW = 160, margin = 8;
        const startX = (canvas.width / 2) - ((listW + detailW + 4) / 2), startY = 84, panelH = canvas.height - startY - margin;
        const containerArray = gameState.selectedStructure.container || [];

        draw9Slice(ctx, panelUiSprite, startX, startY, listW, panelH, 4);
        drawCustomText(`[GARRISON] ${containerArray.length}/5`, startX + 4, startY + 6, true, true);

        if (containerArray.length === 0) {
            drawCustomText(`EMPTY`, startX + 4, startY + 20, false, true);
        } else {
            containerArray.forEach((u, idx) => {
                let textY = startY + 20 + (idx * 12);
                if (textY < startY + panelH - 12) {
                    if (idx === gameState.containerIndex) {
                        draw9Slice(ctx, selectionSprite, startX + 2, textY - 2, listW - 4, 12, 4);
                    }
                    drawCustomText(u.name.substring(0,12), startX + 4, textY, false, true);
                }
            });
        }

        let detX = startX + listW + 4;

        draw9Slice(ctx,panelUiSprite,detX,startY,detailW,panelH,4);

        drawCustomText(
            `[DEPLOYMENT DATA]`,
            detX+4,
            startY+6,
            true,
            true
        );

        if(containerArray.length>0){

            let u=containerArray[gameState.containerIndex];

            let wpn=
                typeof u.weapon==="object"
                    ? u.weapon
                    : WEAPON_LIB?.[u.weapon]||{
                        name:"NONE",
                        damage:0,
                        hitCount:0,
                        accuracy:{}
                    };

            if(unitSprite.complete){

                let activeSprite=
                    tintedUnitSprites[u.owner]||
                    unitSprite;

                ctx.drawImage(
                    activeSprite,
                    u.sx*UNIT_DRAW_W,
                    u.sy*UNIT_DRAW_H,
                    UNIT_DRAW_W,
                    UNIT_DRAW_H,
                    detX+4,
                    startY+20,
                    UNIT_DRAW_W,
                    UNIT_DRAW_H
                );
            }

            let infoY=startY+24;

            drawCustomText(
                u.name.substring(0,12),
                detX+40,
                infoY,
                true,
                true
            );

            drawCustomText(
                (u.unitFunction||"UNK").toUpperCase(),
                detX+40,
                infoY+12,
                false,
                true
            );

            let statY=startY+62;

            drawCustomText(
                `HP : ${u.currentHP}/${u.maxHP}`,
                detX+4,
                statY,
                false,
                true
            );

            drawCustomText(
                `MP : ${u.currentMovePoints}/${u.movePoints}`,
                detX+4,
                statY+12,
                false,
                true
            );

            drawCustomText(
                `BAT:${u.currentBAT}/${u.maxBAT}`,
                detX+4,
                statY+24,
                false,
                true
            );

            drawCustomText(
                `EVA:${u.EVA||0}`,
                detX+4,
                statY+36,
                false,
                true
            );

            drawCustomText(
                `WPN:${wpn.name.substring(0,12)}`,
                detX+4,
                statY+48,
                false,
                true
            );

            drawCustomText(
                `DMG:${wpn.damage} x${wpn.hitCount}`,
                detX+4,
                statY+60,
                false,
                true
            );

            let accY=statY+76;

            drawCustomText(
                `ACCURACY`,
                detX+4,
                accY,
                true,
                true
            );

            Object.entries(wpn.accuracy||{}).forEach(([family,val],i)=>{

                drawCustomText(
                    `${family.substring(0,4).toUpperCase()}: ${val}`,
                    detX+8,
                    accY+12+(i*10),
                    false,
                    true
                );

            });

            drawCustomText(
                `PRESS Z TO DEPLOY`,
                detX+4,
                startY+panelH-14,
                true,
                true
            );

        }else{

            drawCustomText(
                `NO UNITS`,
                detX+4,
                startY+24,
                false,
                true
            );

        }
    }

    // ✅ FIX: Isinama ang ANIMATING mode para hindi mag-flicker habang naglalakad ang AI
    const isEnemyTurn = ((gameState.mode === 'ENEMY_TURN' || gameState.mode === 'ANIMATING') && gameState.currentPlayer !== gameState.myPlayerId);

    if (isEnemyTurn) {
        // --- 📏 SIZING & POSITIONING ---
        const spriteW = 58; // Original pixel width ng sprite
        const spriteH = 3;  // Original pixel height per grid/frame
        const scaleMultiplier = 2; // Gawing x2 para retro chunky feel at malapit sa dating 120px width
        
        const drawW = spriteW * scaleMultiplier; // 116px
        const drawH = spriteH * scaleMultiplier; // 6px
        
        const barX = (canvas.width / 2) - (drawW / 2); 
        const barY = 8; 
        
        // --- 🔲 BACKGROUND PANEL ---
        // Guide: In-adjust ang Y at Height para sumakto sa bagong sukat ng bar natin.
        draw9Slice(ctx, panelUiSprite, barX - 8, barY - 4, drawW + 16, drawH + 24, 4);
        
        // --- 🔤 TEXT INDICATOR ---
        drawCustomText(`${gameState.currentPlayer} EXECUTING...`, barX - 2, barY + 2, true, true);
        
        // --- 📊 PROGRESS BAR COMPUTATION ---
        // Safe check para hindi lumampas sa 100% o bumaba sa 0% ang bar
        let currentProgress = Math.max(0, Math.min(100, gameState.aiProgress));
        
        const spriteYOffset = barY + 14; // Posisyon ng mismong loading bar
        
        // --- 🖼️ IMAGE RENDERING (loading_bar1.png) ---
        // Syntax: drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight)
        
        // 1. I-draw ang EMPTY/BACKGROUND BAR (Index 0: Top frame)
        // Kukunin natin ang unang 58x3 sa image (sy = 0)
        ctx.drawImage(loadingBarSprite, 0, 0, spriteW, spriteH, barX, spriteYOffset, drawW, drawH);
        
        // 2. I-draw ang FILL BAR (Index 1: Bottom frame)
        // Kukunin natin ang pangalawang 58x3 sa image (sy = 3)
        // Iko-crop lang natin ang lapad (sWidth) base sa current progress percentage
        let cropW = Math.floor(spriteW * (currentProgress / 100)); 
        let fillDrawW = cropW * scaleMultiplier; // I-scale din ang iginuhit na width
        
        if (cropW > 0) { // I-draw lang kung may laman na para iwas error
            ctx.drawImage(loadingBarSprite, 0, 3, cropW, spriteH, barX, spriteYOffset, fillDrawW, drawH);
        }
    }

    if (['STATUS_VIEW', 'STATUS_MODULE_INFO'].includes(gameState.mode) && gameState.viewStatusUnit) {
        const u = gameState.viewStatusUnit;
        
        // --- BUONG STATUS VIEW BACKGROUND ---
        // Using exactly what you requested: 324 x 150 px.
        const vW = 324;
        const vH = 150;
        // Center the panel
        const pX = (canvas.width - vW) / 2;
        const pY = (canvas.height - vH) / 2;
        
        if (statusViewPanel.complete) {
            ctx.drawImage(statusViewPanel, pX, pY);
        } else {
            draw9Slice(ctx, panelUiSprite, pX, pY, vW, vH, 4);
        }

        // ==========================================
        // 🔲 TOP SECTION: MAIN FUNCTION
        // ==========================================

        if (unitSprite.complete) {
            let activeSprite = tintedUnitSprites[u.owner] || unitSprite;
            // 32x48 Image placement
            ctx.drawImage(
                activeSprite, 
                u.sx * UNIT_DRAW_W, u.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, 
                pX + 11, pY + 13, 32, 48
            ); 
        }

        // Main Unit Strings
        drawCustomText(`${u.name.substring(0,25)}`, pX + 46, pY + 22, false, true);
        
        drawCustomText(`${(u.unitFunction||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 46, pY + 32, false, true); 
        drawCustomText(`${(u.corpType||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 110, pY + 32, false, true); 
        drawCustomText(`TRGT: ${(u.targetType||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 46, pY + 42, false, true);

        // Main Unit Stats (Added Math.max to prevent negative display)
        drawCustomText(`${Math.max(0, u.currentHP).toString().padStart(2, ' ')}`, pX + 21, pY + 65, false, true); 
        drawCustomText(`${Math.max(0, u.currentBAT).toString().padStart(2, ' ')}`, pX + 21, pY + 76, false, true); 
        drawCustomText(`${Math.max(0, u.currentMovePoints)}/${u.movePoints}`, pX + 21, pY + 87, false, true); 
        drawCustomText(`${Math.max(0, u.currentAP)}/${u.maxAP}`, pX + 21, pY + 98, false, true);
        
        drawCustomText(`${u.EVA || 0}`, pX + 52, pY + 65, false, true); 
        drawCustomText(`${u.VisionRange || 0}`, pX + 52, pY + 76, false, true); 
        drawCustomText(`${u.ScanRange || 0}`, pX + 52, pY + 87, false, true);
        drawCustomText(`${u.SCN || 0}`, pX + 52, pY + 98, false, true); 
        drawCustomText(`${u.DTC || 0}`, pX + 52, pY + 109, false, true);

        // --- MAIN WEAPON DRAW ---
        let mainWpn = u.weapon ? (typeof u.weapon === 'string' && typeof WEAPON_LIB !== 'undefined' ? WEAPON_LIB[u.weapon] : u.weapon) : null;
        
        if (mainWpn) {
             drawCustomText(`${mainWpn.currentAmmo !== undefined ? Math.max(0, mainWpn.currentAmmo) : '?'}/${mainWpn.maxAmmo !== undefined ? mainWpn.maxAmmo : '?'}`, pX + 83, pY + 75, false, true);

             // Weapon range plus its injected-debuff icon. These coordinates match
             // the new slots added to status_view.png: (110, 76) relative to panel.
             const minRange = mainWpn.minAttackRange ?? mainWpn.attackRange ?? 0;
             const maxRange = mainWpn.attackRange ?? minRange;
             const rangeText = `${minRange}-${maxRange}`;
             const rangeX = pX + 110;
             const rangeY = pY + 75;
             drawCustomText(rangeText, rangeX, rangeY, false, true);

             // Three-pixel gap after the range text before the injected module icon.
             const injectedIcon = mainWpn.moduleInject ? STATUS_ICON_MAP[mainWpn.moduleInject] : null;
             if (injectedIcon && statusIconsSprite.complete) {
                 ctx.drawImage(
                     statusIconsSprite,
                     injectedIcon.sx * ICON_SIZE, injectedIcon.sy * ICON_SIZE,
                     ICON_SIZE, ICON_SIZE,
                     rangeX + (rangeText.length * FONT_CFG.charW) + 3, rangeY,
                     ICON_SIZE, ICON_SIZE
                 );
             }
             
             // Weapon Tag Icons Engine
             if (weaponNamesSprite.complete && mainWpn.weaponTag) {
                 const tagMap = {
                     '8bit':     {c: 0, r: 0},
                     '16bit':    {c: 0, r: 1},
                     '32bit':    {c: 0, r: 2},
                     '64bit':    {c: 0, r: 3},

                     'data':     {c: 1, r: 0},
                     'virus':    {c: 1, r: 1},
                     'bug':      {c: 1, r: 2},
                     'script':   {c: 1, r: 3},

                     'firewall': {c: 2, r: 0},
                     'daemon':   {c: 2, r: 1},
                     'cloud':    {c: 2, r: 2},
                     
                     'codify':   {c: 3, r: 0},
                     'push':     {c: 3, r: 1},
                     'compile':  {c: 3, r: 2},
                     'build':    {c: 3, r: 3},
                     'crash':    {c: 4, r: 0},
                     'split':    {c: 4, r: 1},
                     'find':     {c: 4, r: 2},
                     'deleter':  {c: 4, r: 3}
                 };

                 let iconX = pX + 93;
                 mainWpn.weaponTag.forEach((tag) => {
                     let coord = tagMap[tag.toLowerCase()];
                     if(coord) {
                         ctx.drawImage(weaponNamesSprite, coord.c * 17, coord.r * 7, 17, 7, iconX, pY + 65, 17, 7);
                         iconX += 17; // Wala ng gap! Dikit dikit!
                     }
                 });
             }

            // Accuracy Data
            if(mainWpn.accuracy) {
                drawCustomText(`${mainWpn.accuracy.data||0}`,     pX + 83, pY + 87, false, true);
                drawCustomText(`${mainWpn.accuracy.virus||0}`,    pX + 83, pY + 98, false, true);
                drawCustomText(`${mainWpn.accuracy.bug||0}`,      pX + 83, pY + 109, false, true);
                drawCustomText(`${mainWpn.accuracy.script||0}`,   pX + 83, pY + 120, false, true);

                 drawCustomText(`${mainWpn.accuracy.firewall||0}`, pX + 114, pY + 87, false, true);
                 drawCustomText(`${mainWpn.accuracy.daemon||0}`,   pX + 114, pY + 98, false, true);
                 drawCustomText(`${mainWpn.accuracy.cloud||0}`,    pX + 114, pY + 109, false, true);
                 drawCustomText(`${mainWpn.damage ?? 0}x${mainWpn.hitCount ?? 0}`, pX + 114, pY + 120, false, true);
            }
        }
        
        // ==========================================
        // 🔲 BOTTOM/SIDE SECTION: SUB FUNCTION
        // ==========================================
        
        if (u.weaponConnect || u.toolConnect) {
            const sub = u.weaponConnect || u.toolConnect;
            
            if (unitSprite.complete && sub.sx !== undefined && sub.sy !== undefined) {
                let activeSubSprite = tintedUnitSprites[u.owner] || unitSprite;
                ctx.drawImage(
                    activeSubSprite, 
                    sub.sx * UNIT_DRAW_W, sub.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H, 
                    pX + 176, pY + 84, 32, 48
                );
            }

            // Custom specific logic rendering for sub function stat lines.
            const subStatX = pX + 176; 
            const subStatY = pY + 84; 
            
            drawCustomText(`${sub.name.substring(0,25)}`, pX + 210, subStatY + 4, false, true); 
            drawCustomText(`${(sub.unitFunction||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 210, subStatY + 14, false, true); 
            drawCustomText(`${(sub.corpType||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 274, subStatY + 14, false, true); 
            drawCustomText(`TRGT: ${(sub.targetType||"UNKNOWN").substring(0,10).toUpperCase()}`, pX + 210, subStatY + 24, false, true);
            
            // Start of hp text coords is based on instruction `186, 17` equivalent to `subStatX + 10, pY + 17`
            // Added Math.max to clamp values for Sub Functions as well
            drawCustomText(`${Math.max(0, sub.currentHP || 0)}`, pX + 186, pY + 17, false, true); 
            drawCustomText(`${Math.max(0, sub.currentBAT || 0)}`, pX + 186, pY + 28, false, true); 
            drawCustomText(`${Math.max(0, sub.currentMovePoints || 0)}/${sub.movePoints||0}`, pX + 186, pY + 39, false, true); 
            drawCustomText(`${Math.max(0, sub.currentAP || 0)}/${sub.maxAP||0}`, pX + 186, pY + 50, false, true);
            
            drawCustomText(`${sub.EVA || 0}`, pX + 217, pY + 17, false, true); 
            drawCustomText(`${sub.VisionRange || 0}`, pX + 217, pY + 28, false, true); 
            drawCustomText(`${sub.ScanRange || 0}`, pX + 217, pY + 39, false, true);
            drawCustomText(`${sub.SCN || 0}`, pX + 217, pY + 50, false, true); 
            drawCustomText(`${sub.DTC || 0}`, pX + 217, pY + 61, false, true);
            
            if (u.weaponConnect) {

                let wpn = sub.weaponPayload || sub.weaponCombine || sub.weapon || sub; 
                if (typeof wpn === 'string' && typeof WEAPON_LIB !== 'undefined') {
                    wpn = WEAPON_LIB[wpn] || wpn;
                }
                
                if (wpn && typeof wpn === 'object' && (wpn.damage !== undefined || wpn.attackRange !== undefined)) {
                    
                     drawCustomText(`${wpn.currentAmmo !== undefined ? Math.max(0, wpn.currentAmmo) : '?'}/${wpn.maxAmmo !== undefined ? wpn.maxAmmo : '?'}`, pX + 248, pY + 27, false, true);

                     // Sub-function weapon range and injected module indicator.
                     const subMinRange = wpn.minAttackRange ?? wpn.attackRange ?? 0;
                     const subMaxRange = wpn.attackRange ?? subMinRange;
                     const subRangeText = `${subMinRange}-${subMaxRange}`;
                     const subRangeX = pX + 275;
                     const subRangeY = pY + 27;
                     drawCustomText(subRangeText, subRangeX, subRangeY, false, true);

                     const subInjectedIcon = wpn.moduleInject ? STATUS_ICON_MAP[wpn.moduleInject] : null;
                     if (subInjectedIcon && statusIconsSprite.complete) {
                         ctx.drawImage(
                             statusIconsSprite,
                             subInjectedIcon.sx * ICON_SIZE, subInjectedIcon.sy * ICON_SIZE,
                             ICON_SIZE, ICON_SIZE,
                             subRangeX + (subRangeText.length * FONT_CFG.charW) + 3, subRangeY,
                             ICON_SIZE, ICON_SIZE
                         );
                     }

                     // Weapon Tag Icons Engine for SUB
                     if (weaponNamesSprite.complete && wpn.weaponTag) {
                         const tagMap = {
                             '8bit':     {c: 0, r: 0},
                             '16bit':    {c: 0, r: 1},
                             '32bit':    {c: 0, r: 2},
                             '64bit':    {c: 0, r: 3},

                             'data':     {c: 1, r: 0},
                             'virus':    {c: 1, r: 1},
                             'bug':      {c: 1, r: 2},
                             'script':   {c: 1, r: 3},

                             'firewall': {c: 2, r: 0},
                             'daemon':   {c: 2, r: 1},
                             'cloud':    {c: 2, r: 2},
                             
                             'codify':   {c: 3, r: 0},
                             'push':     {c: 3, r: 1},
                             'compile':  {c: 3, r: 2},
                             'build':    {c: 3, r: 3},
                             'crash':    {c: 4, r: 0},
                             'split':    {c: 4, r: 1},
                             'find':     {c: 4, r: 2},
                             'deleter':  {c: 4, r: 3}
                         };

                         let iconX = pX + 258;
                         wpn.weaponTag.forEach((tag) => {
                             let coord = tagMap[tag.toLowerCase()];
                             if(coord) {
                                 ctx.drawImage(weaponNamesSprite, coord.c * 17, coord.r * 7, 17, 7, iconX, pY + 17, 17, 7);
                                 iconX += 17;
                             }
                         });
                     }

                    if(wpn.accuracy) {
                        drawCustomText(`${wpn.accuracy.data||0}`,     pX + 248, pY + 39, false, true);
                        drawCustomText(`${wpn.accuracy.virus||0}`,    pX + 248, pY + 50, false, true);
                        drawCustomText(`${wpn.accuracy.bug||0}`,      pX + 248, pY + 61, false, true);
                        drawCustomText(`${wpn.accuracy.script||0}`,   pX + 248, pY + 72, false, true);

                         drawCustomText(`${wpn.accuracy.firewall||0}`, pX + 279, pY + 39, false, true);
                         drawCustomText(`${wpn.accuracy.daemon||0}`,   pX + 279, pY + 50, false, true);
                         drawCustomText(`${wpn.accuracy.cloud||0}`,    pX + 279, pY + 61, false, true);
                         drawCustomText(`${wpn.damage ?? 0}x${wpn.hitCount ?? 0}`, pX + 279, pY + 72, false, true);
                    }
                } 
            } else if (u.toolConnect) {
                // If it's a tool sub-function
                 if (sub.structurePayload && sub.structurePayload.length > 0) {
                     drawCustomText(`BLD:${sub.structurePayload[0].substring(0, 10).toUpperCase()}`, pX + 179, pY + 135, false, true);
                 } else {
                     drawCustomText(`TOOL LOADED`, pX + 179, pY + 135, false, true);
                 }
            }
        } 

        // Installed modules are always visible in STATUS VIEW. showOnMap only
        // controls the small icon rendered on the battle map, never this panel.
        if (u.modules && u.modules.length > 0) {
            const moduleStartX = pX + 24;
            const moduleY = pY + 135;
            const moduleGap = 2;
            const modulesPerRow = 15;

            u.modules.forEach((module, index) => {
                const moduleId = typeof module === 'object' ? module.id : module;
                const iconData = STATUS_ICON_MAP[moduleId];
                const iconColumn = index % modulesPerRow;
                const iconRow = Math.floor(index / modulesPerRow);
                const iconX = moduleStartX + (iconColumn * (ICON_SIZE + moduleGap));
                const iconY = moduleY + (iconRow * (ICON_SIZE + moduleGap));

                if (iconData && statusIconsSprite.complete) {
                    ctx.drawImage(
                        statusIconsSprite,
                        iconData.sx * ICON_SIZE, iconData.sy * ICON_SIZE,
                        ICON_SIZE, ICON_SIZE,
                        iconX, iconY, ICON_SIZE, ICON_SIZE
                    );
                } else {
                    // Reserve a selectable icon slot even if its dedicated art
                    // has not been mapped in unit_icon.png yet.
                    ctx.fillStyle = '#18253a';
                    ctx.fillRect(iconX, iconY, ICON_SIZE, ICON_SIZE);
                    ctx.strokeStyle = '#9db3c9';
                    ctx.strokeRect(iconX + 0.5, iconY + 0.5, ICON_SIZE - 1, ICON_SIZE - 1);
                    drawCustomText('?', iconX + 1, iconY, false, true);
                }

                // Pulsing white/red cursor while choosing an installed module.
                if (gameState.mode === 'STATUS_VIEW' && index === gameState.statusModuleIndex) {
                    const pulse = (Math.sin(Date.now() / 170) + 1) / 2;
                    ctx.save();
                    ctx.globalAlpha = 0.45 + (pulse * 0.55);
                    ctx.strokeStyle = pulse > 0.5 ? '#ffffff' : '#ff3b52';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(iconX - 2, iconY - 2, ICON_SIZE + 4, ICON_SIZE + 4);
                    ctx.restore();
                }
            });
        }

        // A only opens this concise description panel. Editing the module's
        // desc field in MODULE_LIB immediately changes what is shown here.
        if (gameState.mode === 'STATUS_MODULE_INFO' && gameState.viewStatusModule) {
            const infoW = 250;
            const infoH = 58;
            const infoX = Math.floor((canvas.width - infoW) / 2);
            const infoY = Math.floor((canvas.height - infoH) / 2);
            const desc = gameState.viewStatusModule.desc || 'NO DESCRIPTION.';
            const maxChars = 39;
            const words = `DESC: ${desc}`.split(/\s+/);
            const lines = [];
            let line = '';

            words.forEach(word => {
                const candidate = line ? `${line} ${word}` : word;
                if (candidate.length > maxChars && line) {
                    lines.push(line);
                    line = word;
                } else {
                    line = candidate;
                }
            });
            if (line) lines.push(line);

            draw9Slice(ctx, panelUiSprite, infoX, infoY, infoW, infoH, 4);
            lines.slice(0, 4).forEach((text, index) => {
                drawCustomText(text, infoX + 8, infoY + 8 + (index * 10), false, true);
            });
        }
    }

    if (gameState.mode === 'STRUCT_CREATE_FILTER' || gameState.mode === 'STRUCT_CREATE_LIST') {
        const qW = 216, qH = 48, qX = (canvas.width / 2) - (qW / 2), qY = 24; 
        ctx.fillStyle = '#001144'; ctx.fillRect(qX, qY, qW, qH);
        ctx.strokeStyle = '#ffffff'; ctx.strokeRect(qX, qY, qW, qH);
        drawCustomText(`[ PRODUCTION QUEUE ]`, qX + 4, qY - 12, true, true);

        const activeStruct = gameState.selectedStructure;

        // The productionQueue now only contains units.
        const queue = activeStruct ? activeStruct.productionQueue : [];
        for (let i = 0; i < 5; i++) {
            let sX = qX + 6 + (i * 42), sY = qY + 6;
            ctx.strokeStyle = '#444488'; ctx.strokeRect(sX, sY, 36, 36);

            if (queue && queue[i]) {
                const queuedItem = queue[i];
                if (unitSprite.complete) {
                    let qOwner = activeStruct ? activeStruct.owner : gameState.currentPlayer;
                    let activeUnitSprite = tintedUnitSprites[qOwner] || unitSprite;
                    
                    ctx.drawImage(
                        activeUnitSprite, queuedItem.unit.sx * UNIT_DRAW_W, queuedItem.unit.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
                        sX + 2, sY - 12, UNIT_DRAW_W, UNIT_DRAW_H 
                    );
                }
                drawCustomText(`${queuedItem.turnsLeft}T`, sX + 18, sY + 24, true, true);
            }
        }
    }

    if (activeUiAnimation && unitSprite.complete) {
        let anim = activeUiAnimation;
        anim.progress += 0.15; 
        let currX = anim.x + ((anim.targetX - anim.x) * anim.progress);
        let currY = anim.y + ((anim.targetY - anim.y) * anim.progress);

        // 🚨 FIX: Pati 'yung nahuhulog na unit sa queue (Drop Animation) ay may kulay na
        let activeUnitSprite = tintedUnitSprites[anim.unit.owner] || unitSprite;

        ctx.drawImage(
            activeUnitSprite, anim.unit.sx * UNIT_DRAW_W, anim.unit.sy * UNIT_DRAW_H, UNIT_DRAW_W, UNIT_DRAW_H,
            currX, currY - 16, UNIT_DRAW_W, UNIT_DRAW_H 
        );

        if (anim.progress >= 1) activeUiAnimation = null;
    }

    // =========================================================================
    // 🚨 FINAL UI RENDERING (TILE INFO & BANK UI)
    // =========================================================================
    
    // 🚨 FIX 1: MATALINONG AI CHECK (Gamitin ang playerSetup type)
    let currentSlotUI = gameState.playerSetup ? gameState.playerSetup[gameState.turnIndex] : null;
    const isAITurn = currentSlotUI ? (currentSlotUI.type !== 'HUMAN' && currentSlotUI.type !== 'OPEN') : false;

    // --- 1. TILE INFO UI ---
    const hideTileInfoModes = [
        'MENU', 'STRUCTURE_MENU', 'END_TURN', 'ARRANGING',
        'STRUCT_CREATE_FILTER', 'STRUCT_CREATE_LIST', 
        'STATUS_SELECT', 'STATUS_VIEW', 'STATUS_MODULE_INFO', 'SYSTEM_CONFIRM', 'STRUCT_DOTEXE', 'STRUCT_CONTAINER'
    ];
    
    // 🚨 FIX 2: TAMA NA ANG VISION MAP CHECK (Gamitin ang myPlayerId)
    let myId = gameState.myPlayerId || 'P1';
    let isCursorInDeepFog = false;
    if (gameState.visionMap && gameState.visionMap[myId] && !window.DEV_GOD_MODE) {
        if (gameState.visionMap[myId][gameState.cursorR] && gameState.visionMap[myId][gameState.cursorR][gameState.cursorC] === 0) {
            isCursorInDeepFog = true;
        }
    }

    // Hide kung AI Turn, may Menu, OR nakatutok sa Deep Fog!
    const hideTileInfo = isAITurn || hideTileInfoModes.includes(gameState.mode) || isCursorInDeepFog;

    if (!hideTileInfo) {
        if (mapData && mapData[gameState.cursorR] && mapData[gameState.cursorR][gameState.cursorC]) {
            const tType = mapData[gameState.cursorR][gameState.cursorC].type;
            
            if (tType && tType.name !== 'VOID') {
                const tPanelW = tileUiSprite.complete ? tileUiSprite.width : 100;
                const tPanelH = tileUiSprite.complete ? tileUiSprite.height : 44;
                
                // Static panel coordinates para hindi tumatalon
                let tPanelX = 4;
                let tPanelY = canvas.height - tPanelH - 4;
                
                if (tileUiSprite.complete) {
                    ctx.drawImage(tileUiSprite, tPanelX, tPanelY);
                } else {
                    ctx.fillStyle = '#001122'; ctx.fillRect(tPanelX, tPanelY, tPanelW, tPanelH);
                    ctx.strokeStyle = '#00ffff'; ctx.strokeRect(tPanelX, tPanelY, tPanelW, tPanelH);
                }
                
                if (tileset.complete) {
                    ctx.drawImage(
                        tileset, 
                        tType.sx * 32, tType.sy * 32, 32, 32, 
                        tPanelX + 7, tPanelY + 4, 32, 32 
                    );
                }
                
                drawCustomText(`[${tType.name}]`, tPanelX + 43, tPanelY + 4, true, true);
                
                let coverStr = tType.cover > 0 ? `+${tType.cover}%` : `${tType.cover}%`;
                drawCustomText(`COV: ${coverStr}`, tPanelX + 44, tPanelY + 13, false, true);
            }
        }
    }

    // --- 2. BANK UI (BITS, DATA, AT TURN COUNT) ---
    // Hide kung AI Turn, OR kung nasa full-screen menus. 
    const hideBankUIModes = ['STATUS_SELECT', 'STATUS_VIEW', 'STRUCT_DOTEXE', 'STRUCT_CONTAINER'];
    const hideBankUI = isAITurn || hideBankUIModes.includes(gameState.mode);

    if (!hideBankUI) {
        // UI Panel dimensions: Pahaba (110 width, 42 height) -> (240 width, 18 height)
        let ecoW = 240;
        let ecoH = 18;
        let ecoX = canvas.width - ecoW - 4;
        let ecoY = 4;
        
        draw9Slice(ctx, panelUiSprite, ecoX, ecoY, ecoW, ecoH, 4);
        
        // I-print ang 3 lines of data -> 1 line of data
        const currentTurn = gameState.gameTurn || 1;
        
        const currentPlayerId=gameState.currentPlayer;

        const bitsValue=
            typeof gameState.playerBits==="object"
                ?(gameState.playerBits?.[currentPlayerId]??0)
                :(gameState.playerBits??0);

        const dataValue=
            typeof gameState.playerData==="object"
                ?(gameState.playerData?.[currentPlayerId]??0)
                :(gameState.playerData??0);

        drawCustomText(
            `BITS: ${bitsValue}  DATA: ${dataValue}  TURN: ${currentTurn}`,
            ecoX+8,
            ecoY+4,
            true,
            true
        );
        
        gameState.uiTopRightOffset = ecoH + 4; 
    } else {
        gameState.uiTopRightOffset = 4; 
    }

    // =========================================================================
    // ⏳ MULTIPLAYER WAITING SCREEN (REST SCREEN) - UPGRADED UI
    // =========================================================================
    if (gameState.mode === 'MP_WAITING') {
        // 1. I-darken ang buong screen para lutang ang UI
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Exact center ng 480x352 screen mo
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const charW = 6; // Base width ng 6x8 font natin!

        // =====================================================
        // ⏳ MP WAITING SCREEN UI
        // =====================================================
        if (gameState.mode === 'MP_WAITING') {
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;
            const charW = 6; // Standard pixel width ng 6x8 font mo

            const pW = 260; 
            const pH = 70;
            const pX = cx - (pW / 2);
            const pY = cy - 40; 

            // I-draw ang Main Panel Box
            if (typeof panelUiSprite !== 'undefined' && panelUiSprite.complete) {
                draw9Slice(ctx, panelUiSprite, pX, pY, pW, pH, 4);
            } else {
                ctx.fillStyle = '#001122'; ctx.fillRect(pX, pY, pW, pH);
                ctx.strokeStyle = '#00ffff'; ctx.strokeRect(pX, pY, pW, pH);
            }

            // I-draw ang Header Banner
            if (typeof selectionSprite !== 'undefined' && selectionSprite.complete) {
                draw9Slice(ctx, selectionSprite, pX + 2, pY + 2, pW - 4, 16, 4);
            }

            // 🚨 TEXT CENTERING LOGIC
            let pName = gameState.currentPlayer || "OPPONENT";
            
            let txt1 = "--- TURN ENDED ---";
            let txt2 = `WAITING FOR ${pName} TO FINISH...`;
            let txt3 = "SAFE TO CLOSE. REST KA MUNA PRE.";
            let txt4 = "[B] EXIT TO MENU"; // Dagdag natin para alam niya paano lumabas

            drawCustomText(txt1, cx - ((txt1.length * charW) / 2), pY + 6, true, true);
            drawCustomText(txt2, cx - ((txt2.length * charW) / 2), pY + 28, false, true);
            drawCustomText(txt3, cx - ((txt3.length * charW) / 2), pY + 44, false, true);
            drawCustomText(txt4, cx - ((txt4.length * charW) / 2), pY + 56, true, true);
        }
        
        // ==========================================
        // 🔘 RETURN BUTTON (PULSATING)
        // ==========================================
        const btnW = 160;
        const btnH = 24;
        const btnX = cx - (btnW / 2);
        const btnY = canvas.height - 40; // Naka-fix sa bandang ibaba

        // Draw Button Background
        if (panelUiSprite.complete) {
            draw9Slice(ctx, panelUiSprite, btnX, btnY, btnW, btnH, 4);
        }
        
        // 🚨 PULSATING GLOW EFFECT
        if (selectionSprite.complete) {
            const time = Date.now() / 200; 
            ctx.globalAlpha = 0.5 + (Math.sin(time) * 0.5); 
            draw9Slice(ctx, selectionSprite, btnX + 2, btnY + 2, btnW - 4, btnH - 4, 4);
            ctx.globalAlpha = 1.0; 
        }

        let txtBtn = "[B] RETURN TO MENU";
        drawCustomText(txtBtn, cx - ((txtBtn.length * charW) / 2), btnY + 8, false, true);
    }

    // =========================================================================
    // 🎬 REPLAY PROMPT UI (I-trigger natin ito pag mode ay 'REPLAY_PROMPT')
    // =========================================================================
    else if (gameState.mode === 'REPLAY_PROMPT') {
        ctx.fillStyle = "rgba(0,0,0,0.8)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const charW = 6; 

        const pW = 260; 
        const pH = 90;
        const pX = cx - (pW / 2);
        const pY = cy - 45; 

        // I-draw ang Main Panel Box (Gamit ang existing sprite mo)
        if (typeof panelUiSprite !== 'undefined' && panelUiSprite.complete) {
            draw9Slice(ctx, panelUiSprite, pX, pY, pW, pH, 4);
        }

        // I-draw ang Header Banner
        if (typeof selectionSprite !== 'undefined' && selectionSprite.complete) {
            draw9Slice(ctx, selectionSprite, pX + 2, pY + 2, pW - 4, 16, 4);
        }

        let txt1 = "--- ENEMY TURN ENDED ---";
        let txt2 = "WATCH REPLAY OF ACTIONS?";
        drawCustomText(txt1, cx - ((txt1.length * charW) / 2), pY + 6, true, true);
        drawCustomText(txt2, cx - ((txt2.length * charW) / 2), pY + 28, false, true);

        // Highlight selection
        let selY = gameState.replayChoice === 0 ? pY + 48 : pY + 64;
        if (selectionSprite.complete) {
            ctx.globalAlpha = 0.5;
            draw9Slice(ctx, selectionSprite, cx - 70, selY - 4, 140, 16, 4);
            ctx.globalAlpha = 1.0; 
        }

        drawCustomText("[A] WATCH REPLAY", cx - 45, pY + 50, false, true);
        drawCustomText("[B] SKIP & PLAY", cx - 45, pY + 66, false, true);
    }

    // =========================================================================
    // 🎇 RENDER CUSTOM HIT VFX (Ilagay bago matapos ang renderMap / gameLoop)
    // =========================================================================
    if (window.gameState && window.gameState.activeHitVFX) {
        let vfx = window.gameState.activeHitVFX;
        
        // I-compute ang pixel position (Palitan ng computation mo kung gumagamit ka ng Hex Grid offsets)
        let px = vfx.c * GRID_CFG.TILE_SIZE; 
        let py = vfx.r * GRID_CFG.TILE_SIZE;

        // Kunin kung anong frame size ang ginagamit mo (halimbawa 64x64 ang explosion frame mo)
        let frameWidth = 64; 
        let frameHeight = 64;

        ctx.drawImage(
            vfx.image, 
            vfx.frame * frameWidth, 0, frameWidth, frameHeight, // Source X, Y, W, H (Nag-a-animate pa-kanan)
            px, py, GRID_CFG.TILE_SIZE, GRID_CFG.TILE_SIZE      // Destination sa Canvas
        );
    }

    // =========================================================================
    // 🔔 RENDER HUB & DOTEXE NOTIFICATIONS (Laging nasa ibabaw ng mapa at HUD)
    // =========================================================================
    
    // 🚨 FIX: Inalis natin yung mga malalaking Menu (STRUCT_CREATE_FILTER, STRUCT_DOTEXE, etc.)
    // para hindi mag-overlap. Lalabas lang siya pag naglilibot ka sa mapa o simple clicks lang.
    const showNotifModes = [
        'IDLE',             // Kapag naglilibot ka lang sa mapa
        'MENU',             // Kapag nag-click ka ng tile
        'STRUCTURE_MENU'    // Kapag nag-click ka ng structure (yung maliit na command panel pa lang)
    ];
    
    if (showNotifModes.includes(gameState.mode)) {
        drawHubNotifications(ctx);
    }

} // ⬅️ Dulo ng renderMap()


// =========================================================================
// 🔔 HUB & DOTEXE NOTIFICATION SYSTEM (COMPACT VERSION)
// =========================================================================
const drawHubNotifications = (ctx) => {
    try {
        let lookupKey = gameState.currentPlayer;
        if (['HUMAN', 'NORMAL', 'EASY', 'HARD'].includes(lookupKey)) {
            lookupKey = lookupKey === 'HUMAN' ? 'P1' : lookupKey;
        }
        
        const myId = gameState.myPlayerId || 'P1';
        if (lookupKey !== myId) return;

        const activeNotifs = [];

        // Trackers natin globally
        let hasHub = false;
        let isResearching = false;

        for (let r = 0; r < GRID_CFG.TOTAL_ROWS; r++) {
            for (let c = 0; c < GRID_CFG.TOTAL_COLS; c++) {
                const tile = mapData[r]?.[c];
                if (!tile || !tile.structure || tile.structure.owner !== lookupKey) continue;

                const st = tile.structure;
                
                // Kunin ang unang 8 letters (ex. "DATA P") para sa title
                const stName = (st.name || st.type?.name || "STR").toUpperCase().substring(0, 8);
                
                // Maging flexible tayo kung ang pangalan ng pagawaan mo ay HUB, FACTORY, o DATA P
                const isHub = stName.includes('HUB') || stName.includes('FACTOR') || stName.includes('DATA');

                if (isHub) hasHub = true;

                // A. Check Container (Standby units)
                if (st.container && st.container.length > 0) {
                    activeNotifs.push({
                        title: `[${stName}]`,
                        msg: `${st.container.length} UNIT READY!`
                    });
                }

                // B. Check Production Queue 
                if (st.productionQueue) {
                    // May queue ba na tech? Kahit saang structure pa ito
                    const techQueue = st.productionQueue.filter(job => job.isTech); 
                    if (techQueue.length > 0) isResearching = true;

                    // Idle ba ang unit factory?
                    if (isHub) {
                        const unitQueue = st.productionQueue.filter(job => !job.isTech); 
                        if (unitQueue.length === 0) {
                            activeNotifs.push({
                                title: `[${stName}]`,
                                msg: `0 CREATED.`
                            });
                        }
                    }
                }
            }
        }

        // ==============================================================
        // 🚨 GLOBAL ALERTS (Pag-check kung walang ginagawa ang player)
        // ==============================================================
        
        // Pag start ng laro at wala pang tinatayong pagawaan
        if (!hasHub) {
            activeNotifs.push({ title: `[SYSTEM]`, msg: `NO HUB.` });
        }
        
        // DOTEXE Global Research Check (Kasi matik na tayong merong DOTEXE)
        if (!isResearching) {
            activeNotifs.push({ title: `[DOTEXE]`, msg: `0 RESEARCH.` });
        }

        // Wag nang mag-draw kung walang abiso
        if (activeNotifs.length === 0) return; 

        // 3. I-draw sa Right Screen! (Binawasan natin ang width para mas sleek)
        const maxDisplay = 4;
        const bubW = 90; // ⬅️ Mas makitid ngayon (mula 190) para space-saver
        const bubH = 32;  
        const marginX = 8;
        const startX = canvas.width - bubW - marginX; 
        const startY = 84; 

        activeNotifs.slice(0, maxDisplay).forEach((notif, index) => {
            const drawY = startY + (index * (bubH + 6)); 

            // Panel Background
            draw9Slice(ctx, panelUiSprite, startX, drawY, bubW, bubH, 4);

            // Title (Yellow) at Message (White)
            drawCustomText(notif.title, startX + 6, drawY + 6, true, true);
            drawCustomText(notif.msg, startX + 6, drawY + 18, false, true);
        });

    } catch (error) {
        console.error("❌ [UI ERROR] Nagka-problema sa drawHubNotifications:", error);
    }
};
