<h1 align="center">Rock Paper Scissors</h1>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3776AB?logo=python&amp;logoColor=white">
  <img alt="Flask" src="https://img.shields.io/badge/Flask-24292F?logo=flask&amp;logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-075985?logo=sqlite&amp;logoColor=white">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-C2410C?logo=html5&amp;logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-663399?logo=css&amp;logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&amp;logoColor=black">
</p>

<p align="center">
  <a href="https://vrunda1474.pythonanywhere.com/"><img alt="Play the game online" src="https://img.shields.io/badge/Play_Online-6554C0?style=for-the-badge"></a>
</p>

You have ten seconds to pick rock, paper or scissors. The robot makes a random choice, reacts to the result and gets ready for the next round.

## Screenshots

| Welcome | Choose a move | Round result |
| :---: | :---: | :---: |
| [![Robot greeting and Play Now button](screenshots/welcome.jpg)](screenshots/welcome.jpg) | [![Rock, paper and scissors with eight seconds left](screenshots/countdown.jpg)](screenshots/countdown.jpg) | [![Both players picked paper and the draw appears in the round history](screenshots/result.jpg)](screenshots/result.jpg) |

## Key features

- **Timed rounds** — A countdown ring shows how much time you have left. If time runs out, you get another ten seconds to choose.
- **Robot reactions** — The robot changes its expression and speaks after each round. Voice prompts depend on browser support and may require a click first.
- **Round history** — Robot Memory shows both moves and the outcome of each round. Each browser has its own history. Round 11 starts a fresh set of ten.

## Project structure

| File | Role |
| --- | --- |
| `flask_app.py` | Validates moves, picks the robot’s move, decides the winner and saves rounds in SQLite |
| `templates/index.html` | Defines the game screens and hand illustrations |
| `static/style.css` | Styles the layout, robot expressions and animations |
| `static/script.js` | Runs the countdown, sends moves to Flask and displays results |
| `requirements.txt` | Lists the Python dependencies |
| `screenshots/` | Contains the three previews above |

## Run locally

With Git and Python 3.10 or newer installed, open a terminal and run the following commands.

```bash
git clone https://github.com/vrunda1474/rock-paper-scissors.git
cd rock-paper-scissors
python -m venv .venv
```

Activate the virtual environment using the command for your terminal.

| Terminal | Command |
| --- | --- |
| Windows PowerShell | `.\.venv\Scripts\Activate.ps1` |
| Windows Command Prompt | `.venv\Scripts\activate.bat` |
| macOS or Linux (Bash or Zsh) | `source .venv/bin/activate` |

Install Flask and start the game.

```bash
python -m pip install -r requirements.txt
python flask_app.py
```

Open [the local game](http://127.0.0.1:5000/) in your browser. Press **Ctrl+C** in the terminal to stop the server.

The app creates `robot_memory.db` on first run. A cookie connects each browser to its own rounds in the database. The database stays out of Git.

## What I learned

I learned how to connect a JavaScript interface to a Flask backend without reloading the page. When a player chooses a move, JavaScript sends it to `POST /play`. Flask returns the result and updated history together, so the robot’s reaction and the history table reflect the same round.

I also learned how to use a browser cookie and SQLite to restore a player’s history through `GET /memory` when they return.

## Author

[Vrunda Lombar](https://github.com/vrunda1474) · [Share feedback or report a bug](https://github.com/vrunda1474/rock-paper-scissors/issues)
