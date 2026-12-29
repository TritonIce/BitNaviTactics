// =========================================================================
// 🔗 CONNECTION MANAGER (EQUIP / DE-EQUIP SYSTEM)
// File: js/connection.js
// Humahawak sa pag-override ng weapons/tools kapag nag-connect ang units.
// =========================================================================

/**
 * 🔌 FUNCTION: connectEquipment
 * Ginagamit kapag may unit (like Weapon Node o Tool Node) na didikit sa Combat Unit.
 * 
 * @param {Object} combatUnit - Ang tatanggap ng connection (ex. test_small)
 * @param {Object} equipNode - Ang unit/data na ikakabit (ex. Weapon Node unit)
 * @param {String} equipType - 'weapon' o 'tool'
 */
function connectEquipment(combatUnit, equipNode, equipType) {
    if (combatUnit.connectSlot <= 0) {
        console.log(`--- ❌ CONNECTION FAILED: Walang bakanteng connectSlot si ${combatUnit.name}! ---`);
        return false;
    }

    if (equipType === 'weapon') {
        if (combatUnit.weaponConnect !== null) {
            console.log(`--- ⚠️ CONNECTION BLOCKED: May naka-connect na weapon kay ${combatUnit.name}. ---`);
            return false;
        }
        
        combatUnit.weaponConnect = equipNode;
        combatUnit.connectSlot -= 1;
        
        // 🚨 LOG ACTION: CONNECT WEAPON
        if (typeof logAction === 'function') {
            logAction('CONNECT', {
                mainUnit: combatUnit.name,
                equipNode: equipNode.name,
                type: 'weapon'
            });
        }
        
        console.log(`--- 🔗 SUCCESS: Weapon Node connected to ${combatUnit.name}! Active slot reduced to ${combatUnit.connectSlot}. ---`);
        return true;
    } 
    else if (equipType === 'tool') {
        if (combatUnit.toolConnect !== null) {
            console.log(`--- ⚠️ CONNECTION BLOCKED: May naka-connect na tool kay ${combatUnit.name}. ---`);
            return false;
        }
        
        combatUnit.toolConnect = equipNode;
        combatUnit.connectSlot -= 1;
        
        // 🚨 LOG ACTION: CONNECT TOOL
        if (typeof logAction === 'function') {
            logAction('CONNECT', {
                mainUnit: combatUnit.name,
                equipNode: equipNode.name,
                type: 'tool'
            });
        }
        
        console.log(`--- 🔗 SUCCESS: Tool Node connected to ${combatUnit.name}! ---`);
        return true;
    }
    
    console.log(`--- ❌ SYSTEM ERROR: Invalid equipType '${equipType}'. Use 'weapon' or 'tool'. ---`);
    return false;
}

/**
 * 🔫 FUNCTION: getActiveWeapon
 * CORE ADAPTER: Ito ang gagamitin ng combat system mo para alamin kung anong baril ang puputok.
 * Kung may naka-connect, yun ang gagamitin. Kung wala, fallback sa default weapon.
 * 
 * @param {Object} unit - Ang unit na aatake
 * @returns {Object} - Ang weapon data object na gagamitin sa damage calculation
 */
function getActiveWeapon(unit) {
    // 1. Kung may connect, gamitin ang weapon data ng naka-connect na unit (yung equipNode)
    if (unit.weaponConnect) {
        console.log(`--- 📡 SYSTEM: Using connected equipment: ${unit.weaponConnect.name} ---`);
        // Kung yung equipNode mo ay may weapon template, yun ang ibalik
        return unit.weaponConnect.weapon || unit.weaponConnect; 
    }
    
    // 2. Default fallback
    return unit.weapon;
}

/**
 * ✂️ FUNCTION: disconnectEquipment
 * Tinatanggal ang pagkakakonekta at ibinabalik ang connectSlot.
 * 
 * @param {Object} combatUnit - Ang unit na tatanggalan
 * @param {String} equipType - 'weapon' o 'tool'
 */
function disconnectEquipment(combatUnit, equipType) {
    if (equipType === 'weapon' && combatUnit.weaponConnect) {
        let removedName = combatUnit.weaponConnect.name || "Weapon Node";
        combatUnit.weaponConnect = null;
        combatUnit.connectSlot += 1;
        
        // UI/IMAGE GUIDE: Dito pwede i-reset ang image.png ng unit pabalik sa default na walang hawak na malaking baril
        console.log(`--- ✂️ DISCONNECTED: ${removedName} removed from ${combatUnit.name}. Returning to base weapon. ---`);
    } 
    else if (equipType === 'tool' && combatUnit.toolConnect) {
        combatUnit.toolConnect = null;
        combatUnit.connectSlot += 1;
        console.log(`--- ✂️ DISCONNECTED: Tool removed from ${combatUnit.name}. ---`);
    } else {
        console.log(`--- ⚠️ SYSTEM NOTICE: Walang naka-connect na ${equipType} kay ${combatUnit.name} para i-disconnect. ---`);
    }
}