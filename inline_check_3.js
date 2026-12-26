
(() => {
  const gate = document.getElementById("pinGate");
  const dots = [...document.querySelectorAll("#pinDots span")];
  const error = document.getElementById("pinError");
  const enter = document.getElementById("pinEnter");
  let entered = "";

  function refreshPin() {
    dots.forEach((dot, i) => dot.classList.toggle("filled", i < entered.length));
    enter.disabled = entered.length !== 3;
  }
  function addDigit(digit) {
    if (entered.length >= 3) return;
    entered += digit;
    error.textContent = "";
    refreshPin();
  }
  function clearPin() {
    entered = "";
    error.textContent = "";
    refreshPin();
  }
  function checkPin() {
    if (entered === "555") {
      gate.hidden = true;
      document.body.classList.remove("pin-locked");
    } else {
      error.textContent = "PIN non corretto. Riprova.";
      entered = "";
      refreshPin();
    }
  }
  document.querySelectorAll("[data-pin-key]").forEach(button => {
    button.addEventListener("click", () => addDigit(button.dataset.pinKey));
  });
  document.querySelector('[data-pin-action="clear"]').addEventListener("click", clearPin);
  document.querySelector('[data-pin-action="back"]').addEventListener("click", () => {
    entered = entered.slice(0, -1);
    error.textContent = "";
    refreshPin();
  });
  enter.addEventListener("click", checkPin);
  document.addEventListener("keydown", event => {
    if (gate.hidden) return;
    if (/^[0-9]$/.test(event.key)) addDigit(event.key);
    else if (event.key === "Backspace") {
      entered = entered.slice(0, -1);
      refreshPin();
    } else if (event.key === "Enter" && entered.length === 3) checkPin();
  });
  document.body.classList.add("pin-locked");
  refreshPin();
})();
