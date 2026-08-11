from flask import Flask, request, jsonify
from flask_cors import CORS
from flasgger import Swagger, swag_from
import ast

app = Flask(__name__)
swagger = Swagger(app)
CORS(app)


def add(numbers):
    return numbers[0] + numbers[1]


def subtract(numbers):
    return numbers[0] - numbers[1]


def multiply(numbers):
    return numbers[0] * numbers[1]


def divide(numbers):
    if numbers[1] == 0:
        raise ZeroDivisionError

    return numbers[0] / numbers[1]


def power(numbers):
    return numbers[0] ** numbers[1]


OPERATORS = {
    ast.Add: add,
    ast.Sub: subtract,
    ast.Mult: multiply,
    ast.Div: divide,
    ast.Pow: power,
}


def calculate_expression(expression):
    expression = expression.replace("^", "**")

    tree = ast.parse(expression, mode="eval")

    def evaluate(node):

        if isinstance(node, ast.Expression):
            return evaluate(node.body)

        if isinstance(node, ast.Constant):
            return node.value

        if isinstance(node, ast.BinOp):

            left = evaluate(node.left)
            right = evaluate(node.right)

            operation = OPERATORS.get(type(node.op))

            if operation is None:
                raise ValueError("Дэмжигдээгүй үйлдэл")

            return operation([left, right])

        raise ValueError("Буруу илэрхийлэл")

    return evaluate(tree)


@app.route("/calculate", methods=["POST"])
@swag_from({
    "tags": ["Calculator"],
    "summary": "Тооны машинд үйлдэл хийх",
    "parameters": [
        {
            "name": "body",
            "in": "body",
            "required": True,
            "schema": {
                "type": "object",
                "properties": {
                    "expression": {
                        "type": "string",
                        "example": "5+6"
                    }
                },
                "required": ["expression"]
            }
        }
    ],
    "responses": {
        200: {
            "description": "Амжилттай тооцоолсон",
            "schema": {
                "type": "object",
                "properties": {
                    "expression": {
                        "type": "string",
                        "example": "5+6"
                    },
                    "result": {
                        "type": "number",
                        "example": 11
                    }
                }
            }
        },
        400: {
            "description": "Буруу илэрхийлэл"
        }
    }
})
def calculate():
    try:
        data = request.get_json()

        expression = data.get("expression")

        if not expression:
            return jsonify({
                "error": "Илэрхийлэл оруулна уу"
            }), 400

        result = calculate_expression(expression)

        return jsonify({
            "expression": expression,
            "result": result
        })

    except (TypeError, ValueError, ZeroDivisionError):
        return jsonify({
            "error": "Буруу утга байна"
        }), 400


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=9000,
        debug=True
    )