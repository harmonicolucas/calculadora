var state = { current: "0", stored: null, op: null, fresh: true };

function formatNumber(n) {
  if (!isFinite(n)) return "Erro";
  var rounded = Math.round(n * 1e10) / 1e10;
  var text = String(rounded);
  if (text.replace("-", "").replace(".", "").length > 12) {
    text = rounded.toExponential(6).replace(/\.?0+e/, "e");
  }
  return text;
}

function apply(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return b === 0 ? Infinity : a / b;
  return b;
}

function press(key) {
  if (state.current === "Erro" && key !== "ac") {
    state = { current: "0", stored: null, op: null, fresh: true };
  }

  if (key >= "0" && key <= "9") {
    if (state.fresh) {
      state.current = key;
      state.fresh = false;
    } else if (state.current.replace("-", "").replace(".", "").length < 12) {
      state.current = state.current === "0" ? key : state.current + key;
    }
  } else if (key === ".") {
    if (state.fresh) {
      state.current = "0.";
      state.fresh = false;
    } else if (state.current.indexOf(".") === -1) {
      state.current += ".";
    }
  } else if (key === "sign") {
    if (state.current !== "0" && state.current !== "Erro") {
      state.current = state.current.charAt(0) === "-" ? state.current.slice(1) : "-" + state.current;
    }
    state.fresh = false;
  } else if (key === "percent") {
    state.current = formatNumber(parseFloat(state.current) / 100);
    state.fresh = true;
  } else if (key === "ac") {
    state = { current: "0", stored: null, op: null, fresh: true };
  } else if (key === "back") {
    if (!state.fresh && state.current !== "Erro") {
      var digits = state.current.charAt(0) === "-" ? state.current.slice(1) : state.current;
      state.current = digits.length <= 1 ? "0" : state.current.slice(0, -1);
    }
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    if (state.op && state.stored !== null && !state.fresh) {
      state.current = formatNumber(apply(parseFloat(state.stored), state.op, parseFloat(state.current)));
    }
    state.stored = state.current;
    state.op = key;
    state.fresh = true;
  } else if (key === "=") {
    if (state.op && state.stored !== null) {
      state.current = formatNumber(apply(parseFloat(state.stored), state.op, parseFloat(state.current)));
      state.stored = null;
      state.op = null;
      state.fresh = true;
    }
  }

  paint();
}

function paint() {
  if (typeof document === "undefined") return;
  var display = document.getElementById("display");
  if (!display) return;
  display.textContent = state.current;
  var buttons = document.querySelectorAll("[data-key]");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].classList.toggle("is-on", buttons[i].getAttribute("data-key") === state.op && state.fresh);
  }
}

if (typeof document !== "undefined") {
  document.getElementById("calc").addEventListener("click", function (event) {
    var key = event.target.getAttribute("data-key");
    if (key) press(key);
  });

  document.addEventListener("keydown", function (event) {
    var map = { Enter: "=", Escape: "ac", c: "ac", C: "ac", "%": "percent", Backspace: "back" };
    var key = map[event.key] || event.key;
    if ("0123456789.+-*/=".indexOf(key) !== -1 || key === "ac" || key === "percent" || key === "back") {
      event.preventDefault();
      press(key);
    }
  });
}

if (typeof module !== "undefined") {
  module.exports = { press: press, stateRef: function () { return state; } };
}
