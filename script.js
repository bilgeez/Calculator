const history = document.getElementById("history");
const display = document.getElementById("display");

let justCalculated = false;



function appendValue(value) {

    const operators = ["+", "-", "*", "/", "^"];

    if (justCalculated && !operators.includes(value) && value !== ".") {
        display.value = "";
        justCalculated = false;
    }

    if (display.value === "" && operators.includes(value)) {
        return;
    }

    const lastChar = display.value.slice(-1);

    if (
        value >= "0" &&
        value <= "9"
    ) {
        const parts = display.value.split(/[+\-*/^]/);
        const currentNumber = parts[parts.length - 1];

        if (currentNumber === "0") {
            display.value =
                display.value.slice(0, -1) + value;

            return;
        }
    }



    if (value === ".") {

        if (operators.includes(lastChar)) {
            return;
        }

        const currentNumber =
            display.value.split(/[+\-*/^]/).pop();

        if (currentNumber.includes(".")) {
            return;
        }

        if (currentNumber === "") {
            return;
        }
    }



    if (operators.includes(value)) {

        if (lastChar === ".") {
            display.value += "0";
        }

        const newLastChar = display.value.slice(-1);

        if (operators.includes(newLastChar)) {

            display.value =
                display.value.slice(0, -1) + value;

            return;
        }
    }

    display.value += value;

    justCalculated = false;
}


function clearDisplay() {

    display.value = "";
    history.textContent = "";

    justCalculated = false;
}



function deleteLast() {

    display.value =
        display.value.slice(0, -1);

}



async function calculate() {

    try {

        const expression = display.value;

        if (expression === "") {
            return;
        }

        const response = await fetch("http://192.168.1.8:9000/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                expression: expression
            })
        });

        const data = await response.json();

        if (!response.ok) {
            display.value = "Error";
            return;
        }

        history.textContent = expression + " =";

        display.value = data.result;

    } catch (error) {

        console.error(error);
        display.value = "API Error";

    }
}



document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (
        (key >= "0" && key <= "9") ||
        key === "+" ||
        key === "-" ||
        key === "*" ||
        key === "/" ||
        key === "."
    ) {

        appendValue(key);

    }


    else if (
        key === "Enter" ||
        key === "="
    ) {

        event.preventDefault();

        calculate();

    }


    else if (key === "Backspace") {

        deleteLast();

    }


    else if (
        key === "Delete" ||
        key === "Escape"
    ) {

        clearDisplay();

    }


    // Зэрэг
    else if (key === "^") {

        appendValue("^");

    }

});