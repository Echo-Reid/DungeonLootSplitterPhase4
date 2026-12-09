let loot = [];
let partySize = 1;
let userTriedToSplit = false;
const STORAGE_KEY = "lootSplitterState";

const addButton = document.getElementById('submitButton');
const nameInput = document.getElementById('nameInput');
const valueInput = document.getElementById('valueInput');
const displayMessage = document.getElementById('lootValue');
const validationMessage = document.getElementById('validationMessage');
const splitButton = document.getElementById('splitButton');
const resetButton = document.getElementById('resetButton');
const partySizeInput = document.getElementById('partyInput');
const lootSplitValidationMessage = document.getElementById('lootSplitValidationMessage');
const finalSplitMessage = document.getElementById('finalSplitMessage');
const totalLoot = document.getElementById('totalLoot');
const syncButton = document.getElementById('syncButton');
const loadButton = document.getElementById('loadButton');

addButton.addEventListener('click', function() //When to button to add loot is clicked
{
    addLoot();
});


splitButton.addEventListener('click', function() //When the button to split loot is clicked
{
    userTriedToSplit = true;
    saveState();
    updateUI();
});

resetButton.addEventListener('click', function()
{
    reset();
});

syncButton.addEventListener('click', function()
{
    syncToServer();
});

loadButton.addEventListener('click', function()
{
    loadFromServer();
});

function addLoot() //Validates, then adds the loot to the array if it passes validation
{
    let userValue = parseFloat(valueInput.value);
    let userQuantity = parseFloat(document.getElementById('quantityInput').value);

    if (Number.isNaN(userValue) || Number.isNaN(userQuantity))
    {
        validationMessage.innerHTML = "Error. Please enter integers, and only those integers. ";
    }
    else if ((userValue < 0) || (userQuantity < 0))
    {
        validationMessage.innerHTML = "Error. Please only enter positive integers. ";
    }
    else if (nameInput.value === "")
    {
        validationMessage.innerHTML = "Error. Please enter a name for the loot. ";
    }
    else
    {
        loot.push({name: nameInput.value, value: userValue, quantity: userQuantity});
        validationMessage.innerHTML = " "
        saveState();
    }
    updateUI();
}

function updateUI() //populates the display messages.
{
    let userInt = parseInt(partySizeInput.value);
    let buildingSplitDisplayMessage = "";
    let finalTotalLootValue = 0;
    let individualLootTotal = 0;
    let lootRows = document.getElementById("lootRows");

    lootRows.innerHTML = "";

    //Starting with loot total, which should always fire.
    //getting loot total
    for (let i = 0; i < loot.length; i++)
    {
        let row = document.createElement("div");
        row.className = "loot-row";

        let nameCell = document.createElement("div");
        nameCell.className = "loot-cell";
        nameCell.innerText = loot[i].name;

        let valueCell = document.createElement("div");
        valueCell.className = "loot-cell";
        valueCell.innerText = loot[i].value.toFixed(2);

        let quantityCell = document.createElement("div");
        quantityCell.className = "loot-cell";
        quantityCell.innerText = loot[i].quantity;

        let actionCell = document.createElement("div");
        actionCell.className = "loot-cell loot-actions";

        let removeBtn = document.createElement("button");
        removeBtn.innerText = "Remove";
        removeBtn.addEventListener("click", function () {
            removeLoot(i);
            saveState();
        });

        actionCell.appendChild(removeBtn);

        row.appendChild(nameCell);
        row.appendChild(valueCell);
        row.appendChild(quantityCell);
        row.appendChild(actionCell);

        lootRows.appendChild(row);

        finalTotalLootValue += loot[i].value * loot[i].quantity;
    }

    //initial validation that required input is present and valid. This is for the party size
    if (userTriedToSplit) //This is to determine if the user has even attempted to enter data. No point telling the user they're wrong when they havent entered anything yet.
    {
        if (Number.isNaN(userInt))
        {
            lootSplitValidationMessage.innerHTML = "Error. Please enter an integer, and only that integer for party size. " //end of logic
        }
        else if (userInt <= 0)
        {
            lootSplitValidationMessage.innerHTML = "Error. Please enter a positive integer for party size. " //end of logic
        }
        else if (loot.length === 0) //this ensures no 0 values
        {
            lootSplitValidationMessage.innerHTML = "Error. Please enter loot to be split. " //end of logic
        }
        else //passes validation
        {   
            partySize = userInt;
            individualLootTotal = finalTotalLootValue / partySize;

            //writing display message
            lootSplitValidationMessage.innerHTML = ""; //clears any potential leftover error messages
            buildingSplitDisplayMessage = `Total Loot: $${(finalTotalLootValue.toFixed(2))} Loot Per Party Member: $${(individualLootTotal.toFixed(2))}`;
            finalSplitMessage.innerHTML = buildingSplitDisplayMessage;
        }
    }
    //and then a final result to either show or hide
    if (loot.length > 0)
    {
        noLootMessage.style.display = "none";
    }
    else
    {
        noLootMessage.style.display = "inline";
    }
    totalLoot.innerHTML = finalTotalLootValue.toFixed(2);

    partySizeInput.value = partySize;
}

function removeLoot(index)
{
    loot.splice(index, 1);
    updateUI();
}

function saveState()
{
    const toBeSaved = 
    {
        loots: loot, 
        party: partySize
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(toBeSaved));
}

function restoreState()
{
    const RetrievedData = localStorage.getItem(STORAGE_KEY);

    if (!RetrievedData) //First validation: does it exist
    {
        partySize = 1;
        loot = [];
    }
    else
    {
        const ToBeDivided = JSON.parse(RetrievedData);

        if (Array.isArray(ToBeDivided.loots)) //did the array split correctly?
        {
            if ((Number.isInteger(ToBeDivided.party)) && (ToBeDivided.party >= 1)) //is partysize valid?
            {
                partySize = ToBeDivided.party;//this is validated

                for (let i = 0; i < ToBeDivided.loots.length; i++) //this needs to be a loop to allow successfully recovered objects enter the loot
                {
                    const item = ToBeDivided.loots[i];
                    let passedThisValidation = true;

                    if (item === null)
                    {
                        passedThisValidation = false;
                    }
                    else if (typeof item.name !== "string")
                    {
                        passedThisValidation = false;
                    }
                    else if (item.name.trim() === "")
                    {
                        passedThisValidation = false;
                    }
                    else if (!Number.isFinite(item.value))
                    {
                        passedThisValidation = false;
                    }
                    else if (!Number.isInteger(item.value))
                    {
                        passedThisValidation = false;
                    }
                    else if (item.value < 0)
                    {
                        passedThisValidation = false;
                    }
                    else if (!Number.isFinite(item.quantity))
                    {
                        passedThisValidation = false;
                    }
                    else if (!Number.isInteger(item.quantity))
                    {
                        passedThisValidation = false;
                    }
                    else if (item.quantity < 0)
                    {
                        passedThisValidation = false;
                    }

                    if (passedThisValidation)
                    {
                        loot.push(item);
                    }
                    else
                    {
                        console.log("Error. Array contains non-valid entries")
                    }
                }
            }
            else
            {
                console.log("Error. Restored party size invalid")
            }
        }
        else
        {
            console.log("Error. Restored array is not array")
        }
    }
}

function reset()
{
    localStorage.removeItem(STORAGE_KEY);
    loot = [];
    partySize = 1;
    updateUI();
}

document.addEventListener("DOMContentLoaded", function()
{
    restoreState();
    partySizeInput.value = partySize;
    updateUI();
})

function syncToServer() 
{

    const payload = {
        studentId: "echoReid",
        state: {
            loot: loot,
            partySize: partySize
        }
    };

    fetch("https://goldtop.hopto.org/save/echoReid", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (response.status !== 200 && response.status !== 304) {
            throw new Error;
        }
        return response.json();
    })
    .then(data => {
        if (data.status === "saved")
        {
            lootSplitValidationMessage.innerHTML = "Data successfully saved. ";
        }
        else
        {
            lootSplitValidationMessage.innerHTML = "Error. Could not save data. ";
        }
    })
    .catch(error => {
        lootSplitValidationMessage.innerHTML = "Error. Could not connect to server. ";
    });
}

function loadFromServer() 
{

    fetch("https://goldtop.hopto.org/load/echoReid")
    .then(response => {
        if (response.status !== 200 && response.status !== 304) {
            throw new Error;
        }
        return response.json();
    }) //validated that data exists
    .then(data => {
        if (data.studentId === "echoReid") //first verify we got the correct data
        {
            if (data.status === "loaded") 
            {
                //first validation, required data exists
                if ((data.state) && (typeof data.state === "object") && (data.state.loot) && ("partySize" in data.state)) //partySize in data.state because 0 could be considered false
                {
                    //validate that loot is an array
                    if (Array.isArray(data.state.loot))
                    {
                        //validate that party size is valid first
                        if ((Number.isInteger(data.state.partySize)) && (data.state.partySize >= 1)) //>== throws an error for some reason
                        {
                            //Now to verify each loot item individually
                            //In this check, if ANY item is invalid, we don't change anything
                            let allLootItemsAreGood = true;

                            for (let i = 0; i < data.state.loot.length; i++) //this needs to be a loop to allow successfully recovered objects enter the loot
                            {
                                const item = data.state.loot[i];

                                if (item === null)
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (typeof item.name !== "string")
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (item.name.trim() === "")
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (!Number.isFinite(item.value))
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (!Number.isInteger(item.value))
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (!Number.isFinite(item.quantity))
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (!Number.isInteger(item.quantity))
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (item.value <= 0)
                                {
                                    allLootItemsAreGood = false;
                                }
                                else if (item.quantity <= 0)
                                {
                                    allLootItemsAreGood = false;
                                }
                            }

                            if (allLootItemsAreGood)
                            {
                                partySize = data.state.partySize;
                                loot = data.state.loot;

                                saveState();
                                updateUI();

                                lootSplitValidationMessage.innerHTML = "Data successfully restored!";
                            }
                            else
                            {
                                lootSplitValidationMessage.innerHTML = "Error. Invalid Data. ";
                            }
                        }
                        else
                        {
                            lootSplitValidationMessage.innerHTML = "Error. Invalid Data. ";
                        }
                    }
                    else
                    {
                        lootSplitValidationMessage.innerHTML = "Error. Invalid Data. ";
                    }
                }
                else
                {
                    lootSplitValidationMessage.innerHTML = "Error. Invalid Data. ";
                }
            }
            else if (data.status === "empty")
            {
                lootSplitValidationMessage.innerHTML = "No data found. "
            }
            else
            {
                lootSplitValidationMessage.innerHTML = "Error. Invalid Data. ";
            }
        }
        else
        {
            lootSplitValidationMessage.innerHTML = "Error. No data found for this student.";
        }
    })
    .catch(error => {
        lootSplitValidationMessage.innerHTML = "Error. could not retrieve data from server. "
    });
}