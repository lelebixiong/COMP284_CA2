/**
 * Notes: The four image files were drawn by me and are not referenced from any external source.
 */

var board = [];
var userPlaced = false;
var phase = "setup";
var gameOver = false;
var playerDestroyed = false;

var roundNumber = 0;
var playerFuel = 10;
var playerScore = 0;
var computerScore = 0;

var playerRow = -1;
var playerCol = -1;

window.addEventListener("load", onPageLoaded);

/**
 * Sets up the page when it has loaded.
 */
function onPageLoaded() {
    document.getElementById("finishSetupButton").addEventListener("click", finishSetupPhase);
    document.getElementById("moveButton").addEventListener("click", handleMoveButton);
    document.getElementById("endButton").addEventListener("click", endGameByButton);

    initBoard();
    drawBoard();
    updateStatus();
    document.getElementById("result").innerHTML = "";
    updateControls();
    showMessage("");
}

/**
 * Creates an empty 10x10 board.
 */
function initBoard() {
    var rowIndex;
    var columnIndex;

    board = [];

    for (rowIndex = 0; rowIndex < 10; rowIndex++) {
        board[rowIndex] = [];

        for (columnIndex = 0; columnIndex < 10; columnIndex++) {
            board[rowIndex][columnIndex] = "";
        }
    }
}

/**
 * Renders the board in the web page based on the current board model.
 */
function drawBoard() {
    var boardDiv;
    var boardTable;
    var RowElement;
    var Cell;
    var rowIndex;
    var columnIndex;

    boardDiv = document.getElementById("board");
    boardDiv.innerHTML = "";

    boardTable = document.createElement("table");
    boardTable.setAttribute("id", "gameBoard");

    for (rowIndex = 0; rowIndex < 10; rowIndex++) {
        RowElement = document.createElement("tr");

        for (columnIndex = 0; columnIndex < 10; columnIndex++) {
            Cell = document.createElement("td");
            Cell.setAttribute("id", getCellId(rowIndex, columnIndex));
            Cell.innerHTML = getCellHtml(board[rowIndex][columnIndex]);
            Cell.addEventListener("click", handleSetupCellClick.bind(null, rowIndex, columnIndex));
            RowElement.appendChild(Cell);
        }

        boardTable.appendChild(RowElement);
    }

    boardDiv.appendChild(boardTable);
}

/**
 * Generates a unique cell id for a given row and column.
 */
function getCellId(rowIndex, columnIndex) {
    return "cell_" + rowIndex + "_" + columnIndex;
}

/**
 * Handles a click on one board cell during the setup phase.
 *
 * @param {number} rowIndex the clicked row
 * @param {number} columnIndex the clicked column
 */
function handleSetupCellClick(rowIndex, columnIndex) {
    var Value;

    if (phase !== "setup") {
        return;
    }

    if (board[rowIndex][columnIndex] !== "") {
        showMessage("This cell is already occupied.");
        return;
    }

    Value = document.getElementById("setupInput").value;
    Value = cleanInput(Value);

    if (isValidSetupInput(Value) === false) {
        showMessage("Invalid setup input. Please use 5-9, o, u or k.");
        return;
    }

    if (Value === "u" && userPlaced === true) {
        showMessage("Only one user submarine is allowed.");
        return;
    }

    board[rowIndex][columnIndex] = Value;
    updateCell(rowIndex, columnIndex);

    if (Value === "u") {
        userPlaced = true;
        playerRow = rowIndex;
        playerCol = columnIndex;
    }

    showMessage("Placed " + Value + " at row " + rowIndex + ", column " + columnIndex + ".");
}

/**
 * Cleans input text.
 */
function cleanInput(Value) {
    if (Value === null || Value === undefined) {
        return "";
    }

    Value = String(Value);
    Value = Value.toLowerCase();

    return Value;
}

/**
 * Checks whether the setup input is valid.
 */
function isValidSetupInput(Value) {
    if (Value.length !== 1) {
        return false;
    }

    if (isBattery(Value)) {
        return true;
    }

    if (Value === "o" || Value === "u" || Value === "k") {
        return true;
    }

    return false;
}

/**
 * Checks whether one board value is a battery.
 */
function isBattery(value) {
    if (value >= "5" && value <= "9") {
        return true;
    }

    return false;
}

/**
 * Returns the HTML for a given board cell value.
 *
 * @param {string} value the board value
 * @return {string} the HTML for that cell
 */
function getCellHtml(value) {
    if (value === "") {
        return "&nbsp;";
    }

    if (isBattery(value)) {
        return '<div class="pieceBox">' +
               '<img class="pieceImage" src="images/battery.png" alt="Battery">' +
               '<span class="batteryNumber">' + value + '</span>' +
               '</div>';
    }

    if (value === "o") {
        return '<img class="pieceImage" src="images/obstacle.png" alt="Obstacle">';
    }

    if (value === "k") {
        return '<img class="pieceImage" src="images/killer.png" alt="Killer submarine">';
    }

    if (value === "u") {
        return '<img class="pieceImage" src="images/player.png" alt="Player submarine">';
    }

    return value;
}

/**
 * Finishes the setup phase and starts the game phase.
 */
function finishSetupPhase() {
    if (phase !== "setup") {
        return;
    }

    if (userPlaced === false) {
        showMessage("You must place the user submarine before finishing setup.");
        return;
    }

    phase = "play";

    updateControls();
    updateStatus();
    document.getElementById("result").innerHTML = "";
    showMessage("Setup phase finished. The game phase has started.");

    if (hasBattery() === false) {
        endGame("Game over: no fuel batteries were placed.");
        return;
    }

    if (hasKiller() === false) {
        endGame("Game over: no killer submarines were placed.");
        return;
    }
}

/**
 * Updates the enabled/disabled state of the controls based on the current phase.
 */
function updateControls() {
    var setupInput;
    var moveInput;
    var finishSetupButton;
    var moveButton;
    var endButton;

    setupInput = document.getElementById("setupInput");
    moveInput = document.getElementById("moveInput");
    finishSetupButton = document.getElementById("finishSetupButton");
    moveButton = document.getElementById("moveButton");
    endButton = document.getElementById("endButton");

    if (phase === "setup") {
        setupInput.disabled = false;
        finishSetupButton.disabled = false;
        moveInput.disabled = true;
        moveButton.disabled = true;
        endButton.disabled = true;
    } else if (phase === "play") {
        setupInput.disabled = true;
        finishSetupButton.disabled = true;
        moveInput.disabled = false;
        moveButton.disabled = false;
        endButton.disabled = false;
    } else {
        setupInput.disabled = true;
        finishSetupButton.disabled = true;
        moveInput.disabled = true;
        moveButton.disabled = true;
        endButton.disabled = true;
    }
}

/**
 * Updates the status line.
 */
function updateStatus() {
    document.getElementById("status").innerHTML =
        "Phase: " + phase +
        " | Round: " + roundNumber +
        " | Fuel: " + playerFuel +
        " | Player score: " + playerScore +
        " | Computer score: " + computerScore;
}

/**
 * Shows a message in the message area.
 */
function showMessage(message) {
    document.getElementById("message").innerHTML = message;
}

/**
 * Handles the player's move button.
 */
function handleMoveButton() {
    var direction;
    var moved;

    if (phase !== "play" || gameOver === true) {
        return;
    }

    direction = document.getElementById("moveInput").value;
    direction = cleanInput(direction);

    if (direction !== "w" && direction !== "a" && direction !== "s" && direction !== "d") {
        showMessage("Invalid move input. Please use w, a, s or d.");
        return;
    }

    roundNumber = roundNumber + 1;
    updateStatus();

    if (playerFuel <= 0) {
        showMessage("The player submarine has no fuel and cannot move.");
        computerTurn();
        updateStatus();
        checkEndConditions();
        return;
    }

    moved = movePlayer(direction);

    if (moved === false) {
        roundNumber = roundNumber - 1;
        updateStatus();
        return;
    }

    updateStatus();
    checkEndConditions();

    if (phase === "play" && gameOver === false) {
        computerTurn();
        updateStatus();
        checkEndConditions();
    }
}

/**
 * Moves the player submarine in a given direction.
 */
function movePlayer(direction) {
    var newRow;
    var newCol;
    var targetValue;
    var batteryValue;

    newRow = playerRow;
    newCol = playerCol;

    if (direction === "w") {
        newRow = playerRow - 1;
    } else if (direction === "s") {
        newRow = playerRow + 1;
    } else if (direction === "a") {
        newCol = playerCol - 1;
    } else if (direction === "d") {
        newCol = playerCol + 1;
    }

    if (isInsideBoard(newRow, newCol) === false) {
        showMessage("Move is outside the board.");
        return false;
    }

    targetValue = board[newRow][newCol];

    if (targetValue === "o") {
        showMessage("Move is blocked by an obstacle.");
        return false;
    }

    board[playerRow][playerCol] = "";
    updateCell(playerRow, playerCol);

    playerRow = newRow;
    playerCol = newCol;
    playerFuel = playerFuel - 1;

    if (targetValue === "k") {
        board[playerRow][playerCol] = "k";
        updateCell(playerRow, playerCol);
        playerDestroyed = true;
        showMessage("The player submarine moved onto a killer submarine and was destroyed.");
        endGame("Game over: the player submarine was destroyed.");
        return true;
    }

    if (isBattery(targetValue)) {
        batteryValue = parseInt(targetValue, 10);
        playerScore = playerScore + batteryValue;
        playerFuel = playerFuel + batteryValue;
        showMessage("The player submarine collected a fuel battery worth " + batteryValue + ".");
    } else {
        showMessage("The player submarine moved successfully.");
    }

    board[playerRow][playerCol] = "u";
    updateCell(playerRow, playerCol);

    return true;
}

/**
 * Returns true if one killer submarine at the given cell has at least one legal move.
 */
function killerCanMove(rowIndex, columnIndex) {
    var moves;
    var moveIndex;
    var newRow;
    var newCol;

    if (board[rowIndex][columnIndex] !== "k") {
        return false;
    }

    if (isAdjacent(rowIndex, columnIndex, playerRow, playerCol)) {
        return true;
    }

    moves = getNeighbourCells(rowIndex, columnIndex);

    for (moveIndex = 0; moveIndex < moves.length; moveIndex++) {
        newRow = moves[moveIndex][0];
        newCol = moves[moveIndex][1];

        if (isValidKillerMove(newRow, newCol)) {
            return true;
        }
    }

    return false;
}

/**
 * Chooses one killer that can move, trying to allow as many killers as possible to move.
 */
function getNextMovableKiller(killers, movedSet) {
    var killerIndex;
    var rowIndex;
    var columnIndex;
    var key;

    for (killerIndex = 0; killerIndex < killers.length; killerIndex++) {
        rowIndex = killers[killerIndex][0];
        columnIndex = killers[killerIndex][1];
        key = rowIndex + "_" + columnIndex;

        if (movedSet[key] === true) {
            continue;
        }

        if (board[rowIndex][columnIndex] !== "k") {
            movedSet[key] = true;
            continue;
        }

        if (killerCanMove(rowIndex, columnIndex)) {
            return [rowIndex, columnIndex];
        }
    }

    return [-1, -1];
}

/**
 * Updates the HTML of one cell based on the current board model.
 */
function updateCell(rowIndex, columnIndex) {
    var cellElement;

    cellElement = document.getElementById(getCellId(rowIndex, columnIndex));

    if (cellElement !== null) {
        cellElement.innerHTML = getCellHtml(board[rowIndex][columnIndex]);
    }
}

/**
 * Checks whether a given row and column are inside the board boundaries.
 */
function isInsideBoard(rowIndex, columnIndex) {
    if (rowIndex < 0 || rowIndex >= 10 || columnIndex < 0 || columnIndex >= 10) {
        return false;
    }

    return true;
}

/**
 * Checks whether at least one killer submarine remains.
 */
function hasKiller() {
    var rowIndex;
    var columnIndex;

    for (rowIndex = 0; rowIndex < 10; rowIndex++) {
        for (columnIndex = 0; columnIndex < 10; columnIndex++) {
            if (board[rowIndex][columnIndex] === "k") {
                return true;
            }
        }
    }

    return false;
}

/**
 * Checks whether at least one battery remains.
 */
function hasBattery() {
    var rowIndex;
    var columnIndex;

    for (rowIndex = 0; rowIndex < 10; rowIndex++) {
        for (columnIndex = 0; columnIndex < 10; columnIndex++) {
            if (isBattery(board[rowIndex][columnIndex])) {
                return true;
            }
        }
    }

    return false;
}

/**
 * Returns the row and column of all killer submarines.
 */
function getKillers() {
    var killers;
    var rowIndex;
    var columnIndex;

    killers = [];

    for (rowIndex = 0; rowIndex < 10; rowIndex++) {
        for (columnIndex = 0; columnIndex < 10; columnIndex++) {
            if (board[rowIndex][columnIndex] === "k") {
                killers.push([rowIndex, columnIndex]);
            }
        }
    }

    return killers;
}

/**
 * Checks whether two cells are adjacent but not the same cell.
 */
function isAdjacent(rowOne, columnOne, rowTwo, columnTwo) {
    if (Math.abs(rowOne - rowTwo) <= 1 && Math.abs(columnOne - columnTwo) <= 1) {
        if (rowOne !== rowTwo || columnOne !== columnTwo) {
            return true;
        }
    }

    return false;
}

/**
 * Returns the row and column of all neighbouring cells for a killer submarine.
 */
function getNeighbourCells(oldRow, oldCol) {
    var moves;
    var rowChange;
    var columnChange;

    moves = [];

    for (rowChange = -1; rowChange <= 1; rowChange++) {
        for (columnChange = -1; columnChange <= 1; columnChange++) {
            if (rowChange !== 0 || columnChange !== 0) {
                moves.push([oldRow + rowChange, oldCol + columnChange]);
            }
        }
    }

    return moves;
}

/**
 * Checks whether a given row and column are valid for a killer submarine to move onto.
 */
function isValidKillerMove(rowIndex, columnIndex) {
    if (isInsideBoard(rowIndex, columnIndex) === false) {
        return false;
    }

    if (board[rowIndex][columnIndex] === "o") {
        return false;
    }

    if (board[rowIndex][columnIndex] === "k") {
        return false;
    }

    return true;
}

/**
 * Finds the adjacent battery with the highest value and returns its row and column.
 *
 * @param {number} oldRow the current row
 * @param {number} oldCol the current column
 * @return {Array} [row, column] or [-1, -1]
 */
function getBestAdjacentBattery(oldRow, oldCol) {
    var moves;
    var moveIndex;
    var rowIndex;
    var columnIndex;
    var bestRow;
    var bestCol;
    var bestValue;
    var currentValue;

    moves = getNeighbourCells(oldRow, oldCol);
    bestRow = -1;
    bestCol = -1;
    bestValue = -1;

    for (moveIndex = 0; moveIndex < moves.length; moveIndex++) {
        rowIndex = moves[moveIndex][0];
        columnIndex = moves[moveIndex][1];

        if (isInsideBoard(rowIndex, columnIndex) && isBattery(board[rowIndex][columnIndex])) {
            currentValue = parseInt(board[rowIndex][columnIndex], 10);

            if (currentValue > bestValue) {
                bestValue = currentValue;
                bestRow = rowIndex;
                bestCol = columnIndex;
            }
        }
    }

    return [bestRow, bestCol];
}

/**
 * Chooses the best move that gets a killer submarine closer to the player.
 *
 * @param {number} oldRow the current row
 * @param {number} oldCol the current column
 * @return {Array} [row, column] or [-1, -1]
 */
function getMoveTowardsPlayer(oldRow, oldCol) {
    var moves;
    var moveIndex;
    var rowIndex;
    var columnIndex;
    var bestRow;
    var bestCol;
    var bestDistance;
    var distance;
    var rowDistance;
    var columnDistance;

    moves = getNeighbourCells(oldRow, oldCol);
    bestRow = -1;
    bestCol = -1;
    bestDistance = 9999;

    for (moveIndex = 0; moveIndex < moves.length; moveIndex++) {
        rowIndex = moves[moveIndex][0];
        columnIndex = moves[moveIndex][1];

        if (isValidKillerMove(rowIndex, columnIndex) === false) {
            continue;
        }

        rowDistance = Math.abs(playerRow - rowIndex);
        columnDistance = Math.abs(playerCol - columnIndex);

        if (rowDistance > columnDistance) {
            distance = rowDistance;
        } else {
            distance = columnDistance;
        }

        if (distance < bestDistance) {
            bestDistance = distance;
            bestRow = rowIndex;
            bestCol = columnIndex;
        }
    }

    return [bestRow, bestCol];
}

/**
 * Performs the computer turn.
 */
function computerTurn() {
    var killers;
    var movedSet;
    var nextKiller;
    var rowIndex;
    var columnIndex;
    var key;

    if (phase !== "play" || gameOver === true) {
        return;
    }

    killers = getKillers();
    movedSet = {};

    while (true) {
        nextKiller = getNextMovableKiller(killers, movedSet);

        if (nextKiller[0] === -1) {
            break;
        }

        rowIndex = nextKiller[0];
        columnIndex = nextKiller[1];
        key = rowIndex + "_" + columnIndex;
        movedSet[key] = true;

        moveOneKiller(rowIndex, columnIndex);

        if (phase !== "play" || gameOver === true) {
            return;
        }

        if (hasBattery() === false) {
            endGame("Game over: no fuel batteries remain.");
            return;
        }

        if (hasKiller() === false) {
            endGame("Game over: no killer submarines remain.");
            return;
        }
    }
}

/**
 * Moves one killer submarine according to the movement rules.
 *
 * @param {number} oldRow the current row
 * @param {number} oldCol the current column
 */
function moveOneKiller(oldRow, oldCol) {
    var batteryTarget;
    var moveTarget;
    var newRow;
    var newCol;
    var targetValue;

    if (board[oldRow][oldCol] !== "k") {
        return;
    }

    if (isAdjacent(oldRow, oldCol, playerRow, playerCol)) {
        board[oldRow][oldCol] = "";
        updateCell(oldRow, oldCol);

        board[playerRow][playerCol] = "k";
        updateCell(playerRow, playerCol);

        playerDestroyed = true;
        endGame("Game over: a killer submarine reached the player submarine.");
        return;
    }

    batteryTarget = getBestAdjacentBattery(oldRow, oldCol);

    if (batteryTarget[0] !== -1) {
        newRow = batteryTarget[0];
        newCol = batteryTarget[1];
    } else {
        moveTarget = getMoveTowardsPlayer(oldRow, oldCol);
        newRow = moveTarget[0];
        newCol = moveTarget[1];
    }

    if (newRow === -1 || newCol === -1) {
        return;
    }

    targetValue = board[newRow][newCol];

    if (isBattery(targetValue)) {
        computerScore = computerScore + parseInt(targetValue, 10);
    }

    board[oldRow][oldCol] = "";
    updateCell(oldRow, oldCol);

    board[newRow][newCol] = "k";
    updateCell(newRow, newCol);
}

/**
 * Checks the end conditions after each turn and ends the game if an end condition is met.
 */
function checkEndConditions() {
    if (phase !== "play" || gameOver === true) {
        return;
    }

    if (playerDestroyed === true) {
        endGame("Game over: the player submarine was destroyed.");
        return;
    }

    if (hasKiller() === false) {
        endGame("Game over: no killer submarines remain.");
        return;
    }

    if (hasBattery() === false) {
        endGame("Game over: no fuel batteries remain.");
        return;
    }
}

/**
 * Determines the result message to show at the end of the game based on the final game state.
 *
 * @return {string} the result text
 */
function getWinnerMessage() {
    if (playerDestroyed === true) {
        return "Result: Computer wins.";
    }

    if (hasKiller() === false) {
        return "Result: Player wins.";
    }

    if (playerScore > computerScore) {
        return "Result: Player wins.";
    }

    if (computerScore > playerScore) {
        return "Result: Computer wins.";
    }

    return "Result: Draw.";
}

/**
 * Ends the game.
 *
 * @param {string} message the message to show
 */
function endGame(message) {
    phase = "end";
    gameOver = true;

    updateControls();
    updateStatus();

    if (message !== undefined && message !== null) {
        showMessage(message);
    }

    document.getElementById("result").innerHTML = getWinnerMessage();
}

/**
 * Ends the game when the end button is pressed.
 */
function endGameByButton() {
    if (phase !== "play" || gameOver === true) {
        return;
    }

    endGame("Game over: ended by user.");
}