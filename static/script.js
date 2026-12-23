// ==========================================
// JAVASCRIPT - INTERACTIVE FEATURES
// ==========================================

let timer;
let deadline;
let playing = false;
let sessionActive = false;
let sessionId = 0;
let nextRoundTimer;
let resultDeadline;
const RESULT_SECONDS = 5;
const MOVE_SECONDS = 10;
const MAX_UNANSWERED = 3;
let unanswered = 0;

function stopNextRound() {
    clearInterval(nextRoundTimer);
    nextRoundTimer = undefined;
}

function scheduleNextRound() {
    stopNextRound();
    if (!sessionActive) return;
    const currentSession = sessionId;
    resultDeadline = performance.now() + RESULT_SECONDS * 1000;
    const status = document.getElementById("nextRound");
    status.textContent = "Next round in " + RESULT_SECONDS + " seconds...";
    nextRoundTimer = setInterval(() => {
        if (!sessionActive || currentSession !== sessionId) {
            stopNextRound();
            return;
        }
        const seconds = Math.max(0, Math.ceil((resultDeadline - performance.now()) / 1000));
        if (seconds === 0) {
            stopNextRound();
            startGame();
        } else {
            status.textContent = "Next round in " + seconds + (seconds === 1 ? " second..." : " seconds...");
        }
    }, 100);
}

const robot = document.getElementById("robot");

// Display the latest stored rounds, newest first.
function renderMemory(history, limit) {
    const rows = document.getElementById("memoryRows");
    rows.replaceChildren();
    const names = {rock: "✊ Rock", paper: "✋ Paper", scissors: "✌️ Scissors"};
    const labels = {win: "You won", lose: "Robot won", draw: "Draw"};
    history.forEach(round => {
        const tr = document.createElement("tr");
        ["#" + round.id, names[round.player], names[round.computer],
            labels[round.result]].forEach((value, i) => {
            const td = document.createElement("td");
            td.textContent = value;
            if (i === 3) td.className = round.result;
            tr.appendChild(td);
        });
        rows.appendChild(tr);
    });
    document.getElementById("memoryCount").textContent = history.length + " / " + limit + " rounds";
    document.getElementById("memoryEmpty").hidden = history.length > 0;
    document.getElementById("memoryTable").hidden = history.length === 0;
}

async function loadMemory() {
    try {
        const response = await fetch("/memory", {cache: "no-store"});
        if (!response.ok) throw new Error("Memory unavailable");
        const data = await response.json();
        renderMemory(data.history, data.limit);
    } catch (error) {
        document.getElementById("memoryCount").textContent = "Memory unavailable";
    }
}


// ==========================================
// ROBOT VOICE
// ==========================================

function speak(text) {

    if (!("speechSynthesis" in window)) {
        return;
    }

    window.speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(text);

    voice.lang = "en-US";
    voice.rate = 0.95;
    voice.pitch = 1.25;
    voice.volume = 1;

    voice.onstart = function() {
        robot.classList.add("talking");
    };

    voice.onend = function() {
        robot.classList.remove("talking");
    };

    voice.onerror = function() {
        robot.classList.remove("talking");
    };

    window.speechSynthesis.speak(voice);
}


// ==========================================
// ROBOT EXPRESSIONS
// ==========================================

function expression(mood) {

    const left = document.getElementById("leftEye");
    const right = document.getElementById("rightEye");
    const mouth = document.getElementById("mouth");

    const faces = {
        happy: {
            left: "M78 81 Q91 59 104 81",
            right: "M136 81 Q149 59 162 81",
            mouth: "M105 105 Q120 125 135 105",
            color: "#67e8f9"
        },
        surprised: {
            left: "M91 68 L91 83",
            right: "M149 68 L149 83",
            mouth: "M120 100 a8 9 0 1 0 0 18 a8 9 0 1 0 0 -18",
            color: "#a78bfa"
        },
        // The player wins: shy, disappointed robot with pink lights.
        sad: {
            left: "M78 74 Q91 89 104 74",
            right: "M136 74 Q149 89 162 74",
            mouth: "M105 116 Q120 97 135 116",
            color: "#f9a8d4"
        },
        // The robot wins: sharp eyes and a cheeky red smirk.
        savage: {
            left: "M78 68 L104 79",
            right: "M136 79 L162 68",
            mouth: "M102 108 Q120 126 140 100",
            color: "#fb7185"
        },
        // A tie: friendly smile and cyan lights.
        friendly: {
            left: "M78 81 Q91 59 104 81",
            right: "M136 81 Q149 59 162 81",
            mouth: "M103 103 Q120 131 137 103",
            color: "#67e8f9"
        },
        // Time ran out: amused expression, without a result personality.
        smug: {
            left: "M78 73 L104 78",
            right: "M136 78 L162 73",
            mouth: "M103 107 Q122 125 138 100",
            color: "#fcd34d"
        }
    };

    const face = faces[mood] || faces.happy;
    left.setAttribute("d", face.left);
    right.setAttribute("d", face.right);
    mouth.setAttribute("d", face.mouth);
    robot.style.setProperty("--robot-accent", face.color);
}


// ==========================================
// SWITCH BETWEEN SCREENS
// ==========================================

function showScreen(screen) {

    document.getElementById("welcomeScreen").hidden = true;
    document.getElementById("gameScreen").hidden = true;
    document.getElementById("resultScreen").hidden = true;

    document.getElementById(screen).hidden = false;
    document.getElementById("exitButton").hidden = screen === "welcomeScreen";
    // Hide history during the countdown to keep the screen focused.
    document.getElementById("memoryPanel").hidden = screen === "gameScreen";
}


// ==========================================
// START GAME
// ==========================================

function startGame() {

    clearInterval(timer);
    stopNextRound();
    if (!sessionActive) {
        sessionActive = true;
        sessionId++;
        unanswered = 0;
    }

    playing = true;

    expression("surprised");

    showScreen("gameScreen");

    document.querySelectorAll(".choice").forEach(button => {
        button.disabled = false;
    });

    document.getElementById("moveHint").textContent = unanswered > 0
        ? "Try again"
        : "Select before the time runs out!";

    speak("Choose your move!");

    deadline = performance.now() + MOVE_SECONDS * 1000;

    document.getElementById("timerNumber").textContent = MOVE_SECONDS;

    document.getElementById("timerRing")
        .style.strokeDashoffset = 0;

    timer = setInterval(updateTimer, 50);
}


// ==========================================
// TEN SECOND COUNTDOWN
// ==========================================

function updateTimer() {

    const remaining = Math.max(
        0,
        deadline - performance.now()
    );

    const seconds = Math.ceil(remaining / 1000);

    document.getElementById("timerNumber")
        .textContent = seconds;

    document.getElementById("timerRing")
        .style.strokeDashoffset =
            283 * (1 - remaining / (MOVE_SECONDS * 1000));

    if (remaining <= 0) {

        clearInterval(timer);

        timeUp();
    }
}


// ==========================================
// TIME OUT
// ==========================================

function timeUp() {

    if (!playing || !sessionActive) return;

    playing = false;
    clearInterval(timer);
    unanswered++;

    if (unanswered >= MAX_UNANSWERED) {
        goHome();
        return;
    }

    // Give the player another ten seconds, without displaying attempt numbers.
    startGame();
}


// ==========================================
// SEND PLAYER CHOICE TO PYTHON
// ==========================================

async function selectChoice(choice) {

    if (!playing) return;

    if (performance.now() >= deadline) {

        clearInterval(timer);
        timeUp();
        return;

    }

    playing = false;
    unanswered = 0;
    const currentSession = sessionId;

    clearInterval(timer);

    document.querySelectorAll(".choice").forEach(button => {
        button.disabled = true;
    });

    try {

        const response = await fetch("/play", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                choice: choice
            })

        });

        if (!response.ok) {
            throw new Error("Server error");
        }

        const data = await response.json();

        if (!sessionActive || currentSession !== sessionId) {
            // A submitted round can still finish saving after Exit Game.
            if (!sessionActive) loadMemory();
            return;
        }
        showResult(data);
        renderMemory(data.history, data.limit);

    }

    catch(error) {

        if (!sessionActive || currentSession !== sessionId) return;
        showScreen("resultScreen");

        document.getElementById("battle").hidden = true;

        document.getElementById("resultText")
            .textContent = "Connection error";

        document.getElementById("resultText")
            .className = "result-text lose";

        document.getElementById("robotDialogue")
            .textContent = "Please try again.";
        scheduleNextRound();

    }
}


// ==========================================
// DISPLAY THE RESULT
// ==========================================

function showResult(data) {

    showScreen("resultScreen");

    document.getElementById("battle").hidden = false;

    const validChoices = ["rock", "paper", "scissors"];

    if (!validChoices.includes(data.player) ||
        !validChoices.includes(data.computer)) {
        return;
    }

    document.getElementById("playerImage")
        .innerHTML = '<use href="#' + data.player + '"/>';

    document.getElementById("computerImage")
        .innerHTML = '<use href="#' + data.computer + '"/>';

    document.getElementById("playerName")
        .textContent = data.player.toUpperCase();

    document.getElementById("computerName")
        .textContent = data.computer.toUpperCase();

    const resultText = document.getElementById("resultText");

    resultText.textContent = data.message;

    resultText.className = "result-text " + data.result;

    document.getElementById("robotDialogue")
        .textContent = data.dialogue;

    if (data.result === "win") {

        expression("sad");

    }

    else if (data.result === "lose") {

        expression("savage");

    }

    else {

        expression("friendly");

    }

    speak(data.dialogue);
    scheduleNextRound();
}


// ==========================================
// RETURN TO HOME
// ==========================================

function goHome() {

    sessionActive = false;
    unanswered = 0;
    sessionId++;
    clearInterval(timer);
    stopNextRound();
    playing = false;

    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    robot.classList.remove("talking");
    expression("happy");
    showScreen("welcomeScreen");
    loadMemory();
}


// ==========================================
// AUTOMATIC WELCOME GREETING
// ==========================================

window.addEventListener("load", function() {

    loadMemory();

    expression("happy");

    speak("Hey human! Let's play?");

});
