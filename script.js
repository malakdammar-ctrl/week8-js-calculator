const screen = document.getElementById("screen");
const keys = document.querySelector(".calc-keys");

let displayValue = "0";
let prevNumber = null;
let activeOperator = null;
let resetNext = false;

function render() {
    screen.textContent = displayValue;
}

function handleNumber(num) {
    if (displayValue === "Error") {
        displayValue = num;
        resetNext = false;
    } else if (resetNext) {
        displayValue = num;
        resetNext = false;
    } else {
        displayValue = displayValue === "0" ? num : displayValue + num;
    }
    render();
}

function handleDecimal() {
    if (displayValue === "Error" || resetNext) {
        displayValue = "0.";
        resetNext = false;
    } else if (!displayValue.includes(".")) {
        displayValue += ".";
    }
    render();
}

function compute(a, b, op) {
    switch (op) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            return b === 0 ? "Error" : a / b;
        default:
            return b;
    }
}

function handleOperator(nextOp) {
    const currentNum = Number(displayValue);

    if (activeOperator && resetNext) {
        activeOperator = nextOp;
        return;
    }

    if (prevNumber === null) {
        prevNumber = currentNum;
    } else if (activeOperator) {
        const result = compute(prevNumber, currentNum, activeOperator);

        if (result === "Error" || !Number.isFinite(result)) {
            displayValue = "Error";
            prevNumber = null;
            activeOperator = null;
            resetNext = true;
            render();
            return;
        }

        displayValue = String(Number(result.toPrecision(12)));
        prevNumber = Number(displayValue);
    }

    activeOperator = nextOp;
    resetNext = true;
    render();
}

function handleEqual() {
    if (activeOperator === null || resetNext) {
        return;
    }

    const currentNum = Number(displayValue);
    const result = compute(prevNumber, currentNum, activeOperator);

    if (result === "Error" || !Number.isFinite(result)) {
        displayValue = "Error";
    } else {
        displayValue = String(Number(result.toPrecision(12)));
    }

    prevNumber = null;
    activeOperator = null;
    resetNext = true;
    render();
}

function handleClear() {
    displayValue = "0";
    prevNumber = null;
    activeOperator = null;
    resetNext = false;
    render();
}

function handleBackspace() {
    if (displayValue === "Error" || resetNext) {
        displayValue = "0";
        resetNext = false;
    } else {
        displayValue = displayValue.length > 1 ? displayValue.slice(0, -1) : "0";
    }
    render();
}

function handlePercent() {
    if (displayValue === "Error") return;

    const currentNum = Number(displayValue);
    if (prevNumber !== null && (activeOperator === "+" || activeOperator === "-")) {
        displayValue = String(Number(((prevNumber * currentNum) / 100).toPrecision(12)));
    } else {
        displayValue = String(Number((currentNum / 100).toPrecision(12)));
    }
    render();
}

keys.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;

    if (btn.dataset.num !== undefined) {
        handleNumber(btn.dataset.num);
    } else if (btn.dataset.op) {
        handleOperator(btn.dataset.op);
    } else {
        switch (btn.dataset.action) {
            case "clear":
                handleClear();
                break;
            case "backspace":
                handleBackspace();
                break;
            case "decimal":
                handleDecimal();
                break;
            case "percent":
                handlePercent();
                break;
            case "calculate":
                handleEqual();
                break;
        }
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key >= "0" && event.key <= "9") {
        handleNumber(event.key);
    } else if (event.key === ".") {
        handleDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        handleOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        handleEqual();
    } else if (event.key === "Escape") {
        handleClear();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        handleBackspace();
    } else if (event.key === "%") {
        handlePercent();
    }
});