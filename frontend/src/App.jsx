import { useState } from "react";
import "./App.css";

function App() {
  const [display, setDisplay] = useState("");
  const [history, setHistory] = useState("");

  const operators = ["+", "-", "*", "/", "^"];

  function appendValue(value) {
    const lastChar = display.slice(-1);

    if (display === "" && operators.includes(value)) {
      return;
    }

    if (!operators.includes(value) && value !== ".") {
      const currentNumber = display.split(/[+\-*/^]/).pop();

      if (currentNumber === "0") {
        setDisplay(display.slice(0, -1) + value);
        return;
      }

      setDisplay(display + value);
      return;
    }

    if (value === ".") {
      if (operators.includes(lastChar)) {
        return;
      }

      const currentNumber = display.split(/[+\-*/^]/).pop();

      if (currentNumber.includes(".")) {
        return;
      }

      if (currentNumber === "") {
        return;
      }

      setDisplay(display + value);
      return;
    }

    if (operators.includes(value)) {
      if (lastChar === ".") {
        setDisplay(display + "0" + value);
        return;
      }

      if (operators.includes(lastChar)) {
        setDisplay(display.slice(0, -1) + value);
        return;
      }

      setDisplay(display + value);
    }
  }

  function clearDisplay() {
    setDisplay("");
    setHistory("");
  }

  function deleteLast() {
    setDisplay(display.slice(0, -1));
  }

  async function calculate() {
    if (display === "") {
      return;
    }

    try {
      const expression = display;

      const response = await fetch(
        "http://192.168.1.8:9000/calculate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expression: expression,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setDisplay("Error");
        return;
      }

      setHistory(expression + " =");
      setDisplay(String(data.result));
    } catch (error) {
      console.error(error);
      setDisplay("API Error");
    }
  }

  return (
    <div className="calculator">
      <div className="display">
        <div className="history">
          {history}
        </div>

        <input
          type="text"
          value={display}
          readOnly
          placeholder="0"
        />
      </div>

      <div className="buttons">
        <button type="button" onClick={clearDisplay}>
          C
        </button>

        <button type="button" onClick={deleteLast}>
          ⌫
        </button>

        <button
          type="button"
          onClick={() => appendValue("/")}
        >
          ÷
        </button>

        <button
          type="button"
          onClick={() => appendValue("*")}
        >
          ×
        </button>

        <button
          type="button"
          onClick={() => appendValue("7")}
        >
          7
        </button>

        <button
          type="button"
          onClick={() => appendValue("8")}
        >
          8
        </button>

        <button
          type="button"
          onClick={() => appendValue("9")}
        >
          9
        </button>

        <button
          type="button"
          onClick={() => appendValue("-")}
        >
          −
        </button>

        <button
          type="button"
          onClick={() => appendValue("4")}
        >
          4
        </button>

        <button
          type="button"
          onClick={() => appendValue("5")}
        >
          5
        </button>

        <button
          type="button"
          onClick={() => appendValue("6")}
        >
          6
        </button>

        <button
          type="button"
          onClick={() => appendValue("+")}
        >
          +
        </button>

        <button
          type="button"
          onClick={() => appendValue("1")}
        >
          1
        </button>

        <button
          type="button"
          onClick={() => appendValue("2")}
        >
          2
        </button>

        <button
          type="button"
          onClick={() => appendValue("3")}
        >
          3
        </button>

        <button
          type="button"
          onClick={() => appendValue("^")}
        >
          xʸ
        </button>

        <button
          type="button"
          className="zero"
          onClick={() => appendValue("0")}
        >
          0
        </button>

        <button
          type="button"
          onClick={() => appendValue(".")}
        >
          .
        </button>

        <button
          type="button"
          className="equal"
          onClick={calculate}
        >
          =
        </button>
      </div>
    </div>
  );
}

export default App;