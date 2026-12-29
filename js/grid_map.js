// =========================================================================
// 🌍 CORE GRID CONFIGURATIONS & GLOBAL SHARED STATE
// =========================================================================

const GRID_CFG = {
    TILE_SIZE: 32,     
    HALF_TILE: 16,      
    HEX_Y_STEP: 24, // 🚨 POINTY-TOP HEX RULE: 3/4 ng 32px height = 24px!
    SCALE: 1,          
    CORE_COLS: 15,      
    CORE_ROWS: 15,      
    BUFFER: 5           
};

GRID_CFG.TOTAL_COLS = GRID_CFG.CORE_COLS + (GRID_CFG.BUFFER * 2);
GRID_CFG.TOTAL_ROWS = GRID_CFG.CORE_ROWS + (GRID_CFG.BUFFER * 2);
GRID_CFG.DRAW_SIZE = GRID_CFG.TILE_SIZE * GRID_CFG.SCALE; 
GRID_CFG.DRAW_HALF = GRID_CFG.HALF_TILE * GRID_CFG.SCALE; 
GRID_CFG.DRAW_Y_STEP = GRID_CFG.HEX_Y_STEP * GRID_CFG.SCALE; // 🚨 BAGONG Y-AXIS MULTIPLIER

const T_TYPE = {
    SEA:     { name: 'SEA', sx: 0, sy: 0, cover: 0 }, 
    GRASS:   { name: 'GRASS', sx: 1, sy: 0, cover: 0 }, 
    SEASIDE: { name: 'SEASIDE', sx: 2, sy: 0, cover: 0 },
    FOREST:  { name: 'FOREST', sx: 3, sy: 0, cover: 5 }, // 🌲 +5% Evasion Bonus! 
    MOUNTAIN:{ name: 'MNT', sx: 4, sy: 0, cover: 0 }, 
    RELAY:   { name: 'RELAY', sx: 6, sy: 0, cover: 10 }, // May 10% cover bonus siya pag tinayuan!
    SHROUD:   { name: 'SHROUD', sx: 7, sy: 0, cover: 10 }, // SHROUD
    DEEPFOG:   { name: 'DEEPFOG', sx: 8, sy: 0, cover: 10 }, // DEEP_FOOG
    PING:  { name: 'PING', sx: 0, sy: 1, cover: 0 },   // PING icon
    VOID:    { name: 'VOID', sx: 9, sy: 0, cover: 0 }  
};

// =========================================================================
// 🎵 AUDIO & BGM CONTROLLER (CONST STYLE)
// =========================================================================
//const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms)); // ⏱️ Global Sleep helper!

const BGM_LIST = {
    TITLE: 'assets/sound/Map_of_a_New_Morning.ogg',
    GAME_1: 'assets/sound/One_More_Turn.ogg',
    GAME_2: 'assets/sound/Velocity_Crisis.ogg'
};

let currentBgm = null;
let isGameBgmPlaying = false;

// 🎧 Function para i-play sa Title Screen
function playTitleBGM() {
    if (currentBgm) { currentBgm.pause(); currentBgm.currentTime = 0; }
    currentBgm = new Audio(BGM_LIST.TITLE);
    currentBgm.loop = true; // Ulit-ulit lang sa title
    currentBgm.volume = 0.5;
    
    // Catch error kung sakaling i-block ng browser autoplay policy
    currentBgm.play().catch(e => console.log("[BGM ALERT] Browser blocked Title BGM autoplay. Need user interaction."));
}

// 🎧 Function para sa Looping In-Game Playlist
function playGameBGM() {
    if (isGameBgmPlaying) return; // Wag patungan kung nag-pe-play na!
    isGameBgmPlaying = true;
    
    if (currentBgm) { currentBgm.pause(); currentBgm.currentTime = 0; }
    
    currentBgm = new Audio(BGM_LIST.GAME_1);
    currentBgm.volume = 0.4;
    currentBgm.play().catch(e => console.log("[BGM ALERT] Game BGM play blocked.", e));

    // 🔄 PLAYLIST LOGIC: Kapag natapos ang kanta, ilipat sa next track!
    currentBgm.addEventListener('ended', function trackSwitcher() {
        // Kung yung natapos ay GAME_1, i-load ang GAME_2. Else, balik GAME_1.
        if (currentBgm.src.includes('One_More_Turn')) {
            console.log("🎵 [BGM] Switching track to: Velocity Crisis");
            currentBgm.src = BGM_LIST.GAME_2;
        } else {
            console.log("🎵 [BGM] Switching track to: One More Turn");
            currentBgm.src = BGM_LIST.GAME_1;
        }
        currentBgm.play();
    });
}

let mapData = [];

// Nagdagdag tayo ng trackings para sa bagong End Turn feature at Font variables
// Nagdagdag tayo ng trackings para sa bagong End Turn feature at Font variables
// =========================================================================
// 🌍 CORE GRID CONFIGURATIONS & GLOBAL SHARED STATE
// =========================================================================

const gameState = {
    // 🚨 BINAGO: Start game sa Title Screen!
    mode: 'TITLE_SCREEN', // 'TITLE_SCREEN', 'IDLE', 'MENU', 'TARGETING', 'ANIMATING', 'END_TURN', 'ENEMY_TURN'
    titleIndex: 0,        // 🚨 Tracker para sa menu option ng Title Screen

    // 🚨 BAGO: Idagdag ito para sa Lobby
    lobbyPage: 0, 
    lobbyCursor: 1,
    isSelectingFaction: false, // Bago: para malaman kung namimili na ng faction
    factionIndex: 0,           // Para sa index ng Data/Virus/Script
    selectedFaction: 'DATA FAMILY', // Default
    
    cursorC: Math.floor(GRID_CFG.TOTAL_COLS / 2), 
    cursorR: Math.floor(GRID_CFG.TOTAL_ROWS / 2),
    camX: 0,
    camY: 0,

    playerBits: 1000,
    playerData: 0, // Ito yung tech points galing sa dataIncome

    // 📐 UI SAFE MARGINS (Para hindi mag-overlap ang Bank at Tile Info)
    uiTopRightOffset: 4,
    
    // Menu States
    menuIndex: 0,
    menuOptions: [],
    selectedUnits: [],
    startC: -1,
    startR: -1,
    moveZone: null,
    endTurnIndex: 0,

    viewStatusUnit: null,

    // 🚨 TURN-BASED SYSTEM TRACKERS
    currentPlayer: 'HUMAN',
    turnOrder: ['HUMAN', 'AI_1', 'AI_2', 'AI_3'],
    turnIndex: 0,
    aiProgress: 0,

    menuFocus: 'ACTION', // Pwedeng 'ACTION' (Left Panel) o 'UNIT_LIST' (Right Panel)
    unitIndex: 0,        // Para sa pagpili ng individual unit sa kanan
    inspectUnits: [],     // Para sa pag-view ng kalaban
    attackZone: [],
    history: [],
};

function getNeighbors(c, r) {
    const isEven = (r % 2 === 0);
    return [
        { c: isEven ? c : c + 1, r: r - 1 }, 
        { c: c + 1, r: r },                  
        { c: isEven ? c : c + 1, r: r + 1 }, 
        { c: isEven ? c - 1 : c, r: r + 1 }, 
        { c: c - 1, r: r },                  
        { c: isEven ? c - 1 : c, r: r - 1 }  
    ].filter(n => n.r >= 0 && n.r < GRID_CFG.TOTAL_ROWS && n.c >= 0 && n.c < GRID_CFG.TOTAL_COLS);
}

