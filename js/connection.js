// =========================================================================
// 🔗 CONNECTION MANAGER (EQUIP / DE-EQUIP SYSTEM)
// File: js/connection.js
// Humahawak sa pag-override ng weapons/tools kapag nag-connect ang units.
// =========================================================================

// =========================================================================
// 🔗 CONNECTION MANAGER (PHASE 1 FOUNDATION)
// =========================================================================
function connectEquipment(combatUnit,equipNode,equipType){
    if(combatUnit.connectSlot<=0){
        console.log(`--- ❌ CONNECTION FAILED: No connect slot on ${combatUnit.name}. ---`);
        return false;
    }

    // =====================================================
    // ABSOLUTE RULE
    // Isang equipment lang habang buhay.
    // =====================================================
    if(combatUnit.weaponConnect||combatUnit.toolConnect){
        console.log(`--- ⚠️ CONNECTION BLOCKED: ${combatUnit.name} already merged with another node. ---`);
        return false;
    }

    if(equipType==="weapon"){
        combatUnit.weaponConnect=JSON.parse(JSON.stringify(equipNode));
    }
    else if(equipType==="tool"){
        combatUnit.toolConnect=JSON.parse(JSON.stringify(equipNode));
    }
    else{
        console.log(`--- ❌ Invalid equipType ${equipType} ---`);
        return false;
    }

    combatUnit.connectSlot--;

    // =====================================================
    // AI ROLE MEMORY
    // =====================================================
    if(!combatUnit.aiCombatRole){
        combatUnit.aiCombatRole={
            baseRole:null,
            currentRole:null,
            sourceNode:null,
            sourceType:null
        };
    }

    // first role never changes
    if(!combatUnit.aiCombatRole.baseRole){

        let base="combat";

        if(combatUnit.unitTag){
            if(combatUnit.unitTag.includes("infantry")) base="infantry";
            else if(combatUnit.unitTag.includes("artillery")) base="artillery";
            else if(combatUnit.unitTag.includes("armor")) base="armor";
            else if(combatUnit.unitTag.includes("builder")) base="builder";
            else if(combatUnit.unitTag.includes("carrier")) base="carrier";
            else if(combatUnit.unitTag.includes("warship")) base="warship";
        }

        combatUnit.aiCombatRole.baseRole=base;
    }

    // =====================================================
    // BUILD NEW ACTIVE ROLE
    // =====================================================
    let newRole=combatUnit.aiCombatRole.baseRole;

    if(equipType==="weapon"){

        if(equipNode.weaponTag&&equipNode.weaponTag.length>0){
            newRole=equipNode.weaponTag[0];
        }

    }else{

        if(equipNode.structurePayload){
            newRole="builder";
        }
        else if(equipNode.unitTag){

            if(equipNode.unitTag.includes("builder"))
                newRole="builder";

            else if(equipNode.unitTag.includes("bridge"))
                newRole="bridge";

            else if(equipNode.unitTag.includes("turret"))
                newRole="turret";

            else if(equipNode.unitTag.includes("support"))
                newRole="support";
        }
    }

    combatUnit.aiCombatRole.currentRole=newRole;
    combatUnit.aiCombatRole.sourceNode=equipNode.id;
    combatUnit.aiCombatRole.sourceType=equipType;

    // =====================================================
    // Update unitTag
    // remove old battlefield roles
    // =====================================================
    if(!combatUnit.unitTag)
        combatUnit.unitTag=[];

    const removeRoles=[
        "infantry",
        "artillery",
        "builder",
        "bridge",
        "support",
        "turret",
        "armor",
        "carrier",
        "warship"
    ];

    combatUnit.unitTag=combatUnit.unitTag.filter(t=>!removeRoles.includes(t));

    if(!combatUnit.unitTag.includes(newRole))
        combatUnit.unitTag.push(newRole);

    // =====================================================
    // Apply AI Profile Modifier
    // =====================================================
    if(equipNode.aiProfileMod){

        if(!combatUnit.baseAIProfile){
            combatUnit.baseAIProfile=
                JSON.parse(JSON.stringify(combatUnit.aiProfile));
        }

        combatUnit.aiProfile=
            JSON.parse(JSON.stringify(combatUnit.baseAIProfile));

        for(let k in equipNode.aiProfileMod){

            if(combatUnit.aiProfile[k]!==undefined){

                combatUnit.aiProfile[k]+=equipNode.aiProfileMod[k];

                if(combatUnit.aiProfile[k]<0)
                    combatUnit.aiProfile[k]=0;

                combatUnit.aiProfile[k]=
                    Math.round(combatUnit.aiProfile[k]*10)/10;
            }
        }
    }

    // =====================================================
    // Builder Shortcut
    // =====================================================
    if(equipType==="tool"&&equipNode.structurePayload){

        combatUnit.role="BLD";
        combatUnit.forceRole="BLD";
        combatUnit.assignedObjective=null;
    }

    // =====================================================
    // Permanent Merge Record
    // =====================================================
    combatUnit.mergeData={
        merged:true,
        turn:(typeof currentTurn!=="undefined")?currentTurn:null,
        nodeId:equipNode.id,
        nodeName:equipNode.name,
        nodeType:equipType
    };

    // =====================================================
    // Log
    // =====================================================
    if(typeof logAction==="function"){
        logAction("CONNECT",{
            mainUnit:combatUnit.name,
            equipNode:equipNode.name,
            type:equipType
        });
    }

    console.log(`[CONNECT] 🔗 ${combatUnit.name}`);
    console.log(`   Base Role : ${combatUnit.aiCombatRole.baseRole}`);
    console.log(`   Active    : ${combatUnit.aiCombatRole.currentRole}`);
    console.log(`   Source    : ${equipNode.name}`);

    return true;
}

window.connectEquipment=connectEquipment;

// =====================================================
// DISCONNECT / RESTORE UNIT STATE 
// =====================================================
function restoreUnitBaseState(combatUnit) {
    // 1. Ibalik ang orihinal na AI Profile (Stats/Weights)
    if (combatUnit.baseAIProfile) {
        combatUnit.aiProfile = JSON.parse(JSON.stringify(combatUnit.baseAIProfile));
    }

    // 2. Ibalik ang orihinal na Role at Unit Tag
    if (combatUnit.aiCombatRole && combatUnit.aiCombatRole.baseRole) {
        let baseRole = combatUnit.aiCombatRole.baseRole;
        combatUnit.aiCombatRole.currentRole = baseRole;
        combatUnit.aiCombatRole.sourceNode = null;
        combatUnit.aiCombatRole.sourceType = null;

        if (combatUnit.unitTag) {
            // Tanggalin ang mga temporary tool tags
            const removeRoles = ["builder", "bridge", "support", "turret"];
            combatUnit.unitTag = combatUnit.unitTag.filter(t => !removeRoles.includes(t));
            
            // Ibalik ang original (e.g., "infantry", "armor")
            if (!combatUnit.unitTag.includes(baseRole)) {
                combatUnit.unitTag.push(baseRole);
            }
        }
    }

    // 3. 🚨 BAGO: I-reset lahat sa NULL para ang aiProfile ang mag-decide ng susunod na galaw!
    combatUnit.role = null;
    combatUnit.forceRole = null;
    combatUnit.assignedObjective = null;

    // 4. Clear Merge Data
    combatUnit.mergeData = null;

    console.log(`🕵️‍♂️ [SPY LOG] ♻️ ${combatUnit.name} disconnected from Tool. Roles wiped to NULL! AI Profile is now in control.`);
}

window.restoreUnitBaseState = restoreUnitBaseState;