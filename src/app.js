import "./style.css";

let deck = [];
let playerHand = [];
let cpuHand = [];
let gameOver = false;
let musicStarted = false;

const MAXIMUM_SCORE = 21;
const CPU_SCORE_THRESHOLD_NEW_CARD = 17;
const MAXIMUM_CARDS_HAND = 5;

const suits = ["spade", "club", "heart", "diamond"];
const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const icons = { spade: "♠", club: "♣", heart: "♥", diamond: "♦" };

const bodyElement = document.body;

window.onload = function() {
  initGame();

  document.getElementById("hit-btn").addEventListener("click", () => { tryStartMusic(); playerHit(); });
  document.getElementById("reveal-btn").addEventListener("click", () => { tryStartMusic(); revealResult(); });
  document.getElementById("reset-btn").addEventListener("click", () => { tryStartMusic(); initGame(); });
};

function tryStartMusic() {
  if (musicStarted) return;
  const music = document.getElementById('bg-music');
  if (music) {
    music.play().then(() => {
      musicStarted = true;
      music.volume = 0.3;
    }).catch(error => {
      console.log("Music auto-play is not allowed.", error);
    });
  }
}

function createAndShuffleDeck() {
  const newDeck = [];
  suits.forEach(suit => {
    values.forEach(value => {
      newDeck.push({ suit, value });
    });
  });

  for (let i = newDeck.length - 1; i > 0; i--) 
  {
    const j = Math.floor(Math.random() * (i + 1));
    let temporalCard = newDeck[i];
    newDeck[i] = newDeck[j];
    newDeck[j] = temporalCard;
  }
  return newDeck;
}

function initGame() {
  bodyElement.style.backgroundColor = "#c49738";

  deck = createAndShuffleDeck();
  playerHand = [];
  cpuHand = [];
  gameOver = false;

  document.getElementById("player-container").innerHTML = "";
  document.getElementById("cpu-container").innerHTML = "";
  document.getElementById("player-score").textContent = "0";
  document.getElementById("cpu-score").textContent = "?";
  
  const resultDisplay = document.getElementById("result-display");
  resultDisplay.classList.add("d-none");
  resultDisplay.className = "alert alert-info d-none fs-4 fw-bold";

  document.getElementById("hit-btn").disabled = false;
  document.getElementById("reveal-btn").disabled = false;

  playerHand.push(deck.pop());
  playerHand.push(deck.pop());
  cpuHand.push(deck.pop());
  cpuHand.push(deck.pop());

  renderHand(playerHand, "player-container", false);
  renderHand(cpuHand, "cpu-container", true);

  updatePlayerScoreVisual();
}

function calculateScore(hand) {
  let score = 0;
  let aces = 0;

  hand.forEach(card => {
    if (card.value === "A") {
      aces += 1;
      score += 11;
    } else if (["J", "Q", "K"].includes(card.value)) {
      score += 10;
    } else {
      score += parseInt(card.value);
    }
  });

  while (score > MAXIMUM_SCORE && aces > 0) {
    score -= 10;
    aces -= 1;
  }

  return score;
}

function renderHand(hand, containerId, isHidden) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  hand.forEach((card, index) => {
    const cardDiv = document.createElement("div");
    
    if (isHidden && index > 0) {
      cardDiv.className = "poker-card hidden-card";
      cardDiv.innerHTML = `<div class="card-back">?</div>`;
    } else {
      cardDiv.className = `poker-card ${card.suit}`;
      cardDiv.innerHTML = `
        <div class="suit top-suit">${icons[card.suit]}</div>
        <div class="value">${card.value}</div>
        <div class="suit bottom-suit">${icons[card.suit]}</div>
      `;
    }
    container.appendChild(cardDiv);
  });
}

function updatePlayerScoreVisual() {
  const score = calculateScore(playerHand);
  document.getElementById("player-score").textContent = score;

  if (score >= MAXIMUM_SCORE) {
    revealResult();
  }
}

function playerHit() {
  if (gameOver || playerHand.length >= MAXIMUM_CARDS_HAND) return;

  playerHand.push(deck.pop());
  renderHand(playerHand, "player-container", false);

  cpuTurnAction();

  updatePlayerScoreVisual();

  if (playerHand.length === MAXIMUM_CARDS_HAND) {
    document.getElementById("hit-btn").disabled = true;
  }
}

function cpuTurnAction() {
  const cpuScore = calculateScore(cpuHand);
  
  if (cpuScore < CPU_SCORE_THRESHOLD_NEW_CARD && cpuHand.length < MAXIMUM_CARDS_HAND) {
    cpuHand.push(deck.pop());
    renderHand(cpuHand, "cpu-container", true);
  }
}

function revealResult() {
  if (gameOver) return;
  gameOver = true;

  document.getElementById("hit-btn").disabled = true;
  document.getElementById("reveal-btn").disabled = true;

  while (calculateScore(cpuHand) < CPU_SCORE_THRESHOLD_NEW_CARD && cpuHand.length < MAXIMUM_CARDS_HAND) {
    cpuHand.push(deck.pop());
  }

  renderHand(cpuHand, "cpu-container", false);

  const pScore = calculateScore(playerHand);
  const cScore = calculateScore(cpuHand);

  document.getElementById("cpu-score").textContent = cScore;

  const resultDisplay = document.getElementById("result-display");
  resultDisplay.classList.remove("d-none");
 
  if (pScore > MAXIMUM_SCORE && cScore > MAXIMUM_SCORE) {
    resultDisplay.textContent = `Both you and CPU overscored (${pScore} vs ${cScore}). Draw!`;
    bodyElement.style.backgroundColor = "#b19916";
    resultDisplay.classList.add("alert-danger");
  }
  else if (pScore > MAXIMUM_SCORE) {
    resultDisplay.textContent = `You overscored with ${pScore} points. CPU wins...`;
    bodyElement.style.backgroundColor = "#7a140d";
    resultDisplay.classList.add("alert-danger");
  }
  else if (cScore > MAXIMUM_SCORE) {
    resultDisplay.textContent = `CPU overscored with ${cScore} points. You win!`;
    bodyElement.style.backgroundColor = "#2e911a";
    resultDisplay.classList.add("alert-success");
  }
  else if (pScore === cScore) {
    resultDisplay.textContent = `Technical draw with ${pScore} points.`;
        bodyElement.style.backgroundColor = "#b19916";
    resultDisplay.classList.add("alert-warning");
  }
  else if (pScore > cScore) {
    resultDisplay.textContent = `You win with ${pScore} points versus CPU ${cScore} points!`;
    bodyElement.style.backgroundColor = "#2e911a";
    resultDisplay.classList.add("alert-success");
  } else {
    resultDisplay.textContent = `CPU wins with ${cScore} points versus your ${pScore} points...`;
    bodyElement.style.backgroundColor = "#7a140d";
    resultDisplay.classList.add("alert-danger");
  }
}