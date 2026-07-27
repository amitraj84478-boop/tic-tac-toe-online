import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
getDatabase,
ref,
set,
update,
onValue,
get
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDDkdYz-WKOxGl9QyGHt0KH8jSBHCG7_Rs",
  authDomain: "tictactoe-82444.firebaseapp.com",
  databaseURL: "https://tictactoe-82444-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tictactoe-82444",
  storageBucket: "tictactoe-82444.firebasestorage.app",
  messagingSenderId: "964547314413",
  appId: "1:964547314413:web:5a8b397ee7b94b50b842e4"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const clickSound = new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg");
const winSound = new Audio("https://actions.google.com/sounds/v1/cartoon/concussive_hit_guitar_boing.ogg");
const drawSound = new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg");
const xScoreText = document.getElementById("xScore");
const oScoreText = document.getElementById("oScore");
const drawScoreText = document.getElementById("drawScore");
let currentPlayer = "X";
let gameActive = true;
let board = ["", "", "", "", "", "", "", "", ""];
let roomId = "";
let mySymbol = "";
let xScore = 0;
let oScore = 0;
let drawScore = 0;

const winningCombinations = [
  [0,1,2],
  [3,4,5],
  [6,7,8],
  [0,3,6],
  [1,4,7],
  [2,5,8],
  [0,4,8],
  [2,4,6]
];

cells.forEach(cell => {
  cell.addEventListener("click", handleCellClick);
});

restartBtn.addEventListener("click", restartGame);

function handleCellClick() {
  const index = this.dataset.index;

  if (board[index] !== "" || !gameActive) return;

  board[index] = currentPlayer;
  this.textContent = currentPlayer;
// Click Animation
this.classList.add("animate");

setTimeout(() => {
    this.classList.remove("animate");
}, 250);

clickSound.currentTime = 0;
clickSound.play();

if(currentPlayer === "X"){
    this.style.color = "#00E5FF";
}else{
    this.style.color = "#FFD54F";
}

if(currentPlayer === "X"){
    this.style.color = "#00E5FF";
}else{
    this.style.color = "#FFD54F";
}

  if (checkWinner()) {

    statusText.textContent = `🎉 Player ${currentPlayer} Wins!`;

    if(currentPlayer === "X"){
        xScore++;
        xScoreText.textContent = xScore;
    }else{
        oScore++;
        oScoreText.textContent = oScore;
    }

    winSound.currentTime = 0;
    winSound.play();

    gameActive = false;
    return;
}

  if (!board.includes("")) {
   statusText.textContent = "🤝 It's a Draw!";

drawScore++;
drawScoreText.textContent = drawScore;

drawSound.currentTime = 0;
drawSound.play();

gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s Turn`;
}

function checkWinner() {

    for(const combo of winningCombinations){

        if(combo.every(index => board[index] === currentPlayer)){

            combo.forEach(index=>{
                cells[index].classList.add("winner");
            });

            return true;
        }

    }

    return false;
}
function restartGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;

  statusText.textContent = "Player X's Turn";

  cells.forEach(cell => {
    cell.textContent = "";
    cell.classList.remove("winner");
    cell.style.color = "";
});
}
// ======================
// CREATE ROOM
// ======================

document.getElementById("createRoom").addEventListener("click", async () => {

    roomId = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();

    mySymbol = "X";

    await set(ref(db, "rooms/" + roomId), {

        board: ["", "", "", "", "", "", "", "", ""],

        currentPlayer: "X",

        playerX: true,

        playerO: false,

        winner: ""

    });

    document.getElementById("roomCode").value = roomId;

    alert("Room Created!\nCode: " + roomId);

    listenRoom();

});
// ======================
// JOIN ROOM
// ======================

document.getElementById("joinRoom").addEventListener("click", async () => {

    roomId = document
        .getElementById("roomCode")
        .value
        .trim()
        .toUpperCase();

    if (roomId === "") {

        alert("Enter Room Code");

        return;

    }

    const snapshot = await get(ref(db, "rooms/" + roomId));

    if (!snapshot.exists()) {

        alert("Room Not Found");

        return;

    }

    const room = snapshot.val();

    if (room.playerO) {

        alert("Room is Full");

        return;

    }

    await update(ref(db, "rooms/" + roomId), {

        playerO: true

    });

    mySymbol = "O";

    alert("Joined Room!");

    listenRoom();

});
// ======================
// LISTEN ROOM
// ======================

function listenRoom() {

    onValue(ref(db, "rooms/" + roomId), (snapshot) => {

        if (!snapshot.exists()) return;

        const data = snapshot.val();

        board = data.board;

        currentPlayer = data.currentPlayer;

        updateBoardUI();

    });

}
function updateBoardUI() {

    cells.forEach((cell, index) => {

        cell.textContent = board[index];

        if (board[index] === "X") {

            cell.style.color = "#00E5FF";

        } else if (board[index] === "O") {

            cell.style.color = "#FFD54F";

        } else {

            cell.style.color = "";

        }

    });

    statusText.textContent = "Player " + currentPlayer + "'s Turn";

}