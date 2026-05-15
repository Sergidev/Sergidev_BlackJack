import "bootstrap";
import "./style.css";


import "./assets/img/rigo-baby.jpg";
import "./assets/img/4geeks.ico";


window.onload = function () {
  generateCard();

  setInterval(generateCard, 10000);

  document.getElementById("generate-btn").addEventListener("click", generateCard);

  document.getElementById("width-input").addEventListener("input", updateSize);
  document.getElementById("height-input").addEventListener("input", updateSize);
};

function generateCard() {
  const suits = ["spade", "club", "heart", "diamond"];
  const values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

  const randomSuit = suits[Math.floor(Math.random() * suits.length)];
  const randomValue = values[Math.floor(Math.random() * values.length)];

  const cardElement = document.getElementById("card");

  const bodyElement = document.body;
  
  cardElement.className = `card ${randomSuit}`;

  document.getElementById("card-value").textContent = randomValue;

  const icons = { spade: "♠", club: "♣", heart: "♥", diamond: "♦" };
  const symbol = icons[randomSuit];

  if (randomSuit === "heart" || randomSuit === "diamond") {
    bodyElement.style.backgroundColor = "#c0392b";
  } else {
    bodyElement.style.backgroundColor = "#10161d";
  }

  document.querySelectorAll(".card-suit").forEach(element => {
    element.textContent = symbol;
  });
}

function updateSize() {
  const card = document.getElementById("card");
  const width = document.getElementById("width-input").value;
  const height = document.getElementById("height-input").value;

  const minWidth = 140;
  const minHeight = 310;

  if (width >= minWidth)
    card.style.width = `${width}px`;
  else
    card.style.width = `${minWidth}px`;

  if (height >= minHeight)
    card.style.height = `${height}px`;
  else
    card.style.width = `${minHeight}px`;
}