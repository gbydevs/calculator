function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
function divide(a, b) { return b === 0 ? null : a / b; }

function operate(operator, a, b) {
  switch (operator) {
    case "+": return add(a, b);
    case "-": return subtract(a, b);
    case "*": return multiply(a, b);
    case "/": return divide(a, b);
  }
}

const displayEl = document.querySelector("#display");
const decimalBtn = document.querySelector("#decimal");

let current = "0";
let storedValue = null;
let pendingOperator = null;
let resetOnNextDigit = false;

function updateDisplay() {
  displayEl.textContent = current;
  decimalBtn.disabled = current.includes(".");
}

function formatResult(n) {
  // Round long decimals so the display doesn't overflow
  return String(Math.round(n * 1e8) / 1e8);
}

function resetAll() {
  current = "0";
  storedValue = null;
  pendingOperator = null;
  resetOnNextDigit = false;
}

function inputDigit(d) {
  if (resetOnNextDigit) {
    current = d;
    resetOnNextDigit = false;
  } else {
    current = current === "0" ? d : current + d;
  }
  updateDisplay();
}

function inputDecimal() {
  if (resetOnNextDigit) {
    current = "0.";
    resetOnNextDigit = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

// Returns true if the calculation succeeded, false on divide by zero
function evaluate() {
  const result = operate(pendingOperator, storedValue, Number(current));
  if (result === null) {
    resetAll();
    current = "Nice try 😏";
    resetOnNextDigit = true;
    updateDisplay();
    return false;
  }
  current = formatResult(result);
  return true;
}

function inputOperator(op) {
  if (pendingOperator !== null && !resetOnNextDigit) {
    // A full pair is ready: 12 + 7 then "-" shows 19 first
    if (!evaluate()) return;
  }
  storedValue = Number(current);
  pendingOperator = op;
  resetOnNextDigit = true;
  updateDisplay();
}

function inputEquals() {
  // Need an operator AND a second number
  if (pendingOperator === null || resetOnNextDigit) return;
  if (!evaluate()) return;
  storedValue = null;
  pendingOperator = null;
  resetOnNextDigit = true;
  updateDisplay();
}

function inputBackspace() {
  if (resetOnNextDigit) return; // don't edit a result or an operator
  const isSingle = current.length === 1 || (current.length === 2 && current.startsWith("-"));
  current = isSingle ? "0" : current.slice(0, -1);
  updateDisplay();
}

function inputClear() {
  resetAll();
  updateDisplay();
}

// Mouse support
document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.digit !== undefined) inputDigit(btn.dataset.digit);
  else if (btn.dataset.op) inputOperator(btn.dataset.op);
  else if (btn.dataset.action === "equals") inputEquals();
  else if (btn.dataset.action === "decimal") inputDecimal();
  else if (btn.dataset.action === "backspace") inputBackspace();
  else if (btn.dataset.action === "clear") inputClear();
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") inputDigit(e.key);
  else if (["+", "-", "*", "/"].includes(e.key)) {
    e.preventDefault(); // stops "/" opening quick find in Firefox
    inputOperator(e.key);
  }
  else if (e.key === ".") { if (!decimalBtn.disabled) inputDecimal(); }
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); inputEquals(); }
  else if (e.key === "Backspace") inputBackspace();
  else if (e.key === "Escape" || e.key.toLowerCase() === "c") inputClear();
});

updateDisplay();