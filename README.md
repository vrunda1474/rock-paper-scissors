# Rock Paper Scissors

**[Play the game online](https://vrunda1474.pythonanywhere.com/)**

An interactive Rock Paper Scissors web game built using Python, Flask and SQLite, featuring voice prompts, animated robot reactions and score tracking.

A browser game by Vrunda Lombar. Choose a move within ten seconds and watch the robot react to the result. The robot picks at random. Its memory lets you review past rounds.

## Play locally
With Python 3.10 or newer installed, open a terminal in the folder containing `flask_app.py`. Run these commands in a virtual environment.

```bash
python -m pip install -r requirements.txt
python flask_app.py
```

Open [the game](http://127.0.0.1:5000/) in your browser. Press Ctrl+C in the terminal to stop it. Voice prompts depend on browser speech support and may require a click first.

## How it works
- `templates/index.html` defines the screens and the robot.
- `static/style.css` controls layout, colours and animations.
- `static/script.js` runs the countdown, updates the score and plays speech.
- `flask_app.py` validates moves at `POST /play`, decides each result and returns previous rounds at `GET /memory`.

Flask creates `robot_memory.db` on first run. A cookie identifies each browser's history. The eleventh completed round starts a new set of ten. Keep the database local when sharing the project.
