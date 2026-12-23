import random
import re
import secrets
import sqlite3
from pathlib import Path
from contextlib import closing
from flask import Flask, render_template, request, jsonify, g

app = Flask(__name__)
MEMORY_LIMIT = 10
# Store the database outside the public web files, next to this Python file.
MEMORY_DB = Path(__file__).resolve().with_name("robot_memory.db")
COOKIE_NAME = "robot_arcade_player"

# Each browser gets a private, random identifier rather than sharing history.
@app.before_request
def identify_player():
    token = request.cookies.get(COOKIE_NAME, "")
    g.new_player = not bool(re.fullmatch(r"[0-9a-f]{64}", token))
    g.player_id = secrets.token_hex(32) if g.new_player else token

@app.after_request
def remember_browser(response):
    if g.get("new_player"):
        response.set_cookie(COOKIE_NAME, g.player_id, max_age=365*24*60*60,
                            httponly=True, samesite="Lax", secure=request.is_secure)
    response.headers["Cache-Control"] = "no-store"
    return response


def init_memory():
    with closing(sqlite3.connect(MEMORY_DB)) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS browser_rounds (
            player_id TEXT NOT NULL,
            id INTEGER NOT NULL,
            player TEXT NOT NULL,
            computer TEXT NOT NULL,
            result TEXT NOT NULL,
            PRIMARY KEY (player_id, id)
        )""")


def read_history(db):
    db.row_factory = sqlite3.Row
    rows = db.execute("SELECT id, player, computer, result FROM browser_rounds "
                      "WHERE player_id = ? ORDER BY id DESC", (g.player_id,)).fetchall()
    return [dict(row) for row in rows]


def remember_round(player, computer, result):
    with closing(sqlite3.connect(MEMORY_DB)) as db, db:
        db.execute("BEGIN IMMEDIATE")
        last = db.execute("SELECT COALESCE(MAX(id), 0) FROM browser_rounds "
                          "WHERE player_id = ?", (g.player_id,)).fetchone()[0]
        if last >= MEMORY_LIMIT:
            db.execute("DELETE FROM browser_rounds WHERE player_id = ?", (g.player_id,))
            last = 0
        db.execute("INSERT INTO browser_rounds VALUES (?, ?, ?, ?, ?)",
                   (g.player_id, last + 1, player, computer, result))
        return read_history(db)


def get_memory():
    with closing(sqlite3.connect(MEMORY_DB)) as db:
        return read_history(db)


init_memory()

@app.route("/memory")
def memory():
    return jsonify({"history": get_memory(), "limit": MEMORY_LIMIT})

# ==========================================
# PYTHON GAME LOGIC
# ==========================================

@app.route("/play", methods=["POST"])
def play():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request"}), 400

    player = data.get("choice")
    choices = ["rock", "paper", "scissors"]

    if player not in choices:
        return jsonify({"error": "Invalid choice"}), 400

    computer = random.choice(choices)

    if player == computer:

        result = "draw"
        message = "It's a draw!"
        dialogue = random.choice([
            "Great minds think alike!",
            "Wait! Are you reading my mind?"
        ])

    elif (
        (player == "rock" and computer == "scissors")
        or (player == "paper" and computer == "rock")
        or (player == "scissors" and computer == "paper")
    ):

        result = "win"
        message = "YOU WIN!"
        dialogue = random.choice([
            "Oh no! You beat me!",
            "I demand a rematch!",
            "Okay human, you're pretty smart!"
        ])

    else:

        result = "lose"
        message = "ROBOT WINS!"
        dialogue = random.choice([
            "Haha! I win!",
            "Better luck next time!",
            "Too easy, human!",
            "Beep boop! I'm a genius!"
        ])

    history = remember_round(player, computer, result)

    return jsonify({
        "player": player,
        "computer": computer,
        "result": result,
        "message": message,
        "dialogue": dialogue,
        "history": history,
        "limit": MEMORY_LIMIT
    })


# ==========================================
# WEBSITE FRONTEND
# ==========================================

@app.route("/")
def home():

    return render_template("index.html")


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
