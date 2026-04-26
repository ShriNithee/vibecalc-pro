let display = document.getElementById("display");
let buttonsDiv = document.getElementById("buttons");
let historyDiv = document.getElementById("history");
let canvas = document.getElementById("graphCanvas");
let ctx = canvas.getContext("2d");

canvas.width = 300;
canvas.height = 200;

let isScientific = false;

const basicButtons = [
  "7","8","9","/",
  "4","5","6","*",
  "1","2","3","-",
  "0",".","C","+","="
];

const sciButtons = [
  "sin","cos","tan","sqrt",
  "log","^","(",")","x",   // 👈 ADD THIS
  ...basicButtons
];

function renderButtons() {
  buttonsDiv.innerHTML = "";
  let btns = isScientific ? sciButtons : basicButtons;

  btns.forEach(btn => {
    let button = document.createElement("button");
    button.innerText = btn;
    button.onclick = () => handleInput(btn);
    buttonsDiv.appendChild(button);
  });
}

function toggleMode() {
  isScientific = !isScientific;
  document.querySelector(".calculator")
    .classList.toggle("scientific");
  renderButtons();
}

function handleInput(value) {
  if (value === "C") {
    display.value = "";
    return;
  }
  if (value === "=") {
    calculate();
    return;
  }
  display.value += value;
}

// Safe calculation
function calculate() {
  try {
    let expr = transform(display.value);
    let result = Function("return " + expr)();

    historyDiv.innerHTML += `<div>${display.value} = ${result}</div>`;
    display.value = result;

  } catch {
    display.value = "Error";
  }
}

function transform(expr) {
  return expr
    .replace(/sin\(/g, "Math.sin(")
    .replace(/cos\(/g, "Math.cos(")
    .replace(/tan\(/g, "Math.tan(")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/\^/g, "**");
}

function plotGraph() {
  let expr = display.value;

  if (!expr.includes("x")) {
    alert("Use x in expression (example: x*x)");
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw axes
  ctx.strokeStyle = "#444";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "#00ffff";

  for (let px = 0; px < canvas.width; px++) {
    let x = (px - canvas.width / 2) / 20;

    try {
      let transformed = transform(expr);
      let y = eval(transformed.replace(/x/g, `(${x})`));

      let py = canvas.height / 2 - y * 20;

      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);

    } catch (e) {
      // ignore errors
    }
  }

  ctx.stroke();
}
// Keyboard support
document.addEventListener("keydown", (e) => {
  if (!isNaN(e.key) || "+-*/().".includes(e.key) || e.key === "x") {
    display.value += e.key;
  } 
  else if (e.key === "Enter") {
    calculate();
  } 
  else if (e.key === "Backspace") {
    display.value = display.value.slice(0, -1);
  }
});

renderButtons();