/* =========================================================
   Tom's Jungle - script.js
   Everything the site does lives in this file:
   1. The animals (data)
   2. Elements from the page
   3. Background music + entry gate
   4. Playing an animal
   5. Mouse and keyboard events
   6. Extra buttons: random call, roll call, silence
   7. The "Who's calling?" game
   8. Small helpers: status line, toast, fireflies
   9. Start-up

   ★ NEW = something we did not learn in class.
   Every ★ NEW comes with a comment that explains what it does.
   The main one is localStorage, in section 7.
   ========================================================= */


/* ---------- 1. The animals ---------- */

// Every animal is saved under its keyboard key.
// name  = the name we show
// call  = the word for its sound
// sound = the audio file in the sounds folder
const animals = {
  l: { name: "Lion", call: "roars", sound: "./sounds/lion.mp3" },
  t: { name: "Tiger", call: "growls", sound: "./sounds/tiger.mp3" },
  e: { name: "Elephant", call: "trumpets", sound: "./sounds/elephant.mp3" },
  m: { name: "Monkey", call: "howls", sound: "./sounds/monkey.mp3" },
  p: { name: "Parrot", call: "squawks", sound: "./sounds/parrot.mp3" },
  f: { name: "Frog", call: "croaks", sound: "./sounds/frog.mp3" },
  h: { name: "Hyena", call: "giggles", sound: "./sounds/hyena.mp3" },
  k: { name: "Kookaburra", call: "laughs", sound: "./sounds/kookaburra.mp3" },
  o: { name: "Owl", call: "hoots", sound: "./sounds/owl.mp3" }
};

// All the keys in one list: ["l", "t", "e", "m", "p", "f", "h", "k", "o"]
const animalKeys = Object.keys(animals);

// Short words of praise for a right answer in the game
const praise = ["Yes!", "Great ears!", "Spot on!", "Correct!", "You got it!"];

const ROUNDS = 5;              // rounds in one game
const ROLL_CALL_GAP = 1800;    // milliseconds between animals in the roll call
const BEST_SCORE_KEY = "toms-jungle-best-score";


/* ---------- 2. Elements from the page ---------- */

const gate = document.querySelector("#gate");
const musicButton = document.querySelector("#music-btn");
const musicLabel = document.querySelector("#music-label");
const volumeSlider = document.querySelector("#volume");
const randomButton = document.querySelector("#random-btn");
const rollCallButton = document.querySelector("#chorus-btn");
const statusLine = document.querySelector("#status");
const totalCallsText = document.querySelector("#total-calls");
const favouriteText = document.querySelector("#favourite");
const animalGrid = document.querySelector(".animal-grid");
const cards = document.querySelectorAll(".animal-card");
const keyboardKeys = document.querySelectorAll(".keyboard kbd");
const fireflyBox = document.querySelector("#fireflies");
const toast = document.querySelector("#toast");

// game elements
const startButton = document.querySelector("#start-btn");
const bestScoreText = document.querySelector("#best-score");
const lastScoreText = document.querySelector("#last-score");
const verdictText = document.querySelector("#game-verdict");
const hud = document.querySelector("#game-hud");
const hudMessage = document.querySelector("#hud-message");
const hudScore = document.querySelector("#hud-score");
const roundDots = document.querySelectorAll("#round-dots li");
const replayButton = document.querySelector("#replay-btn");
const quitButton = document.querySelector("#quit-btn");


/* ---------- 3. Background music + entry gate ---------- */

const music = new Audio("./sounds/jungle-march.mp3");
music.loop = true;                          // start again when it ends
let musicVolume = volumeSlider.value / 100; // the slider goes 0-100, volume goes 0-1
music.volume = musicVolume;

let visitorEntered = false; // becomes true after the visitor opens the gate

// Tries to start the background music
function startMusic() {
  /* ★ NEW: play() returns a Promise
     A Promise is an answer that arrives a moment later.
     The browser tries to start the music, and then:
     - .then(...)  runs if the music really started
     - .catch(...) runs if the browser refused. Most browsers block sound
                   until the visitor clicks the page at least once, so in that
                   case we show the gate and wait for the first click. */
  music.play()
    .then(function () {
      updateMusicButton();
      closeGate();
    })
    .catch(function () {
      updateMusicButton();
      if (visitorEntered) {
        showToast("The music could not start. Press Space to try again.");
      } else {
        openGate();
      }
    });
}

function stopMusic() {
  music.pause();
  updateMusicButton();
}

function toggleMusic() {
  if (music.paused) {
    startMusic();
  } else {
    stopMusic();
  }
}

// Shows on the button if the music is on or off
function updateMusicButton() {
  const isOn = !music.paused;
  musicButton.classList.toggle("on", isOn);
  musicButton.setAttribute("aria-pressed", isOn);
  musicLabel.textContent = isOn ? "Music on" : "Music off";
}

// While an animal calls, the music gets quieter so we can hear the animal
function duckMusic(isQuiet) {
  if (isQuiet) {
    music.volume = musicVolume * 0.3;
  } else {
    music.volume = musicVolume;
  }
}

function openGate() {
  gate.hidden = false;
  document.querySelector("#enter-btn").focus();
}

// Fades the gate out, then hides it
function closeGate() {
  if (gate.hidden) {
    return;
  }
  gate.classList.add("closing");
  setTimeout(function () {
    gate.hidden = true;
    gate.classList.remove("closing");
  }, 600);
}

// The first click (or key) of the visitor: now the browser lets us play music
function enterJungle() {
  visitorEntered = true;
  closeGate();
  startMusic();
}


/* ---------- 4. Playing an animal ---------- */

let currentKey = null;  // the animal that is calling right now (null = silence)
let totalCalls = 0;     // all the calls together
const playCounts = {};  // calls per animal, for example { l: 3, t: 1, ... }

// Prepare one Audio object for every animal, so the sound starts with no delay
for (let i = 0; i < animalKeys.length; i++) {
  const key = animalKeys[i];
  const audio = new Audio(animals[key].sound);
  audio.preload = "auto";

  // when the sound ends, the card stops "playing"
  audio.addEventListener("ended", function () {
    soundEnded(key);
  });

  animals[key].audio = audio;
  playCounts[key] = 0;
}

// Finds the card of an animal by its key
function getCard(key) {
  return document.querySelector('.animal-card[data-key="' + key + '"]');
}

// Plays only the sound, with no hint on the screen (the game needs this)
function playSound(key) {
  stopSound(); // one animal at a time

  const audio = animals[key].audio;
  audio.currentTime = 0; // always from the start
  audio.play().catch(function () {
    showToast("Click the page once, so the browser lets the jungle make noise.");
  });

  currentKey = key;
  duckMusic(true);
}

// Stops the animal that is calling now, if there is one
function stopSound() {
  if (currentKey === null) {
    return;
  }
  animals[currentKey].audio.pause();
  soundEnded(currentKey);
}

// Runs when a sound ends or is stopped
function soundEnded(key) {
  getCard(key).classList.remove("playing");
  if (currentKey === key) {
    currentKey = null;
    duckMusic(false);
  }
}

// Plays an animal with everything around it: sound, animation, counters and text
function playAnimal(key) {
  const animal = animals[key];

  playSound(key);
  animateCard(key);
  lightKey(key);
  countCall(key);
  setStatus("The <strong>" + animal.name + "</strong> " + animal.call + "!");
}

// Adds the classes that animate a card (the look is in styles.css)
function animateCard(key) {
  const card = getCard(key);

  // remove the class and add it again, so the animation starts over
  // even when the same animal is clicked twice in a row
  card.classList.remove("playing");
  void card.offsetWidth; // reading the width makes the browser apply the removal right now
  card.classList.add("playing", "pressed");

  setTimeout(function () {
    card.classList.remove("pressed");
  }, 150);
}

// Lights a key on the keyboard map for a moment
function lightKey(key) {
  const keyCap = document.querySelector('.keyboard kbd[data-key="' + key + '"]');
  if (keyCap === null) {
    return; // keys like "1" or "?" are not on the map
  }
  keyCap.classList.add("lit");
  setTimeout(function () {
    keyCap.classList.remove("lit");
  }, 250);
}

// Updates the counters on the card and above the grid
function countCall(key) {
  playCounts[key]++;
  totalCalls++;

  getCard(key).querySelector(".play-count").textContent = playCounts[key];
  totalCallsText.textContent = totalCalls;
  favouriteText.textContent = animals[findFavourite()].name;
}

// Goes over all the animals and returns the key of the one played the most
function findFavourite() {
  let favouriteKey = animalKeys[0];
  for (let i = 1; i < animalKeys.length; i++) {
    const key = animalKeys[i];
    if (playCounts[key] > playCounts[favouriteKey]) {
      favouriteKey = key;
    }
  }
  return favouriteKey;
}


/* ---------- 5. Mouse and keyboard events ---------- */

// Decides what a click or key on an animal means right now
function handleAnimal(key) {
  // a key with no animal
  if (animals[key] === undefined) {
    lightKey(key);
    showToast('No animal lives on "' + key.toUpperCase() + '". Try ' + animalKeys.join(" ").toUpperCase());
    return;
  }

  // during the game, a click is a guess
  if (game.active) {
    if (game.waitingForGuess) {
      checkGuess(key);
    } else {
      showToast("Wait for the next mystery sound...");
    }
    return;
  }

  playAnimal(key);
}

// Decides what to do with a key name: "l", "space", "escape", "enter"...
function handleKey(key, event) {
  if (key === "space") {
    if (event) {
      event.preventDefault(); // Space normally scrolls the page down
    }
    lightKey("space");
    toggleMusic();
  } else if (key === "escape") {
    lightKey("escape");
    silenceJungle();
  } else if (key === "enter") {
    // Enter on a card plays it (for visitors who move with the Tab key)
    const focused = document.activeElement;
    if (focused.classList.contains("animal-card")) {
      handleAnimal(focused.dataset.key);
    }
  } else if (key.length === 1) {
    handleAnimal(key);
  }
}

/* ★ NEW: event.code
   event.key gives the letter printed on the key in the language that is on now.
   With a Hebrew keyboard, the L key gives "ך" and not "l".
   event.code gives the physical key ("KeyL") whatever the language is,
   so the jungle works with an English and with a Hebrew keyboard. */
function keyFromEvent(event) {
  if (event.code.startsWith("Key")) {
    return event.code.slice(3).toLowerCase(); // "KeyL" -> "l"
  }
  if (event.code === "Space") {
    return "space";
  }
  return event.key.toLowerCase(); // "Escape" -> "escape", "1" -> "1"
}

// Mouse: a click on an animal card
for (let i = 0; i < cards.length; i++) {
  cards[i].addEventListener("click", function () {
    /* ★ NEW: dataset
       dataset reads the data-* attributes we wrote in the HTML.
       For <article data-key="l">, this.dataset.key is "l". */
    handleAnimal(this.dataset.key);
  });
}

// Mouse: a click on a key of the keyboard map
for (let i = 0; i < keyboardKeys.length; i++) {
  keyboardKeys[i].addEventListener("click", function () {
    handleKey(this.dataset.key);
  });
}

// Keyboard: a key press anywhere on the page
document.addEventListener("keydown", function (event) {
  // holding a key down repeats it, but we want one call per press.
  // Ctrl / Cmd / Alt shortcuts (like Cmd+R) belong to the browser.
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  // while the gate is open, any key opens the jungle
  if (!gate.hidden) {
    event.preventDefault();
    enterJungle();
    return;
  }

  // buttons, links and the slider keep their own Space and Enter
  const onControl = document.activeElement.matches("button, a, input, summary");
  if (onControl && (event.code === "Space" || event.key === "Enter")) {
    return;
  }

  handleKey(keyFromEvent(event), event);
});

// The gate: a click anywhere on it (also on its button) opens the jungle
gate.addEventListener("click", enterJungle);

// Music controls
musicButton.addEventListener("click", toggleMusic);

volumeSlider.addEventListener("input", function () {
  musicVolume = volumeSlider.value / 100;
  duckMusic(currentKey !== null); // keep it quieter if an animal is calling
});


/* ---------- 6. Extra buttons: random call, roll call, silence ---------- */

let rollCallTimers = []; // the timers of the roll call, so we can cancel them

// Returns a random animal key that is not notThisKey (so the same one doesn't come twice)
function randomAnimal(notThisKey) {
  let key;
  do {
    key = animalKeys[Math.floor(Math.random() * animalKeys.length)];
  } while (key === notThisKey);
  return key;
}

// Every animal calls, one after the other
function startRollCall() {
  stopRollCall();
  rollCallButton.textContent = "Stop roll call";
  rollCallButton.classList.add("running");

  for (let i = 0; i < animalKeys.length; i++) {
    const timer = setTimeout(function () {
      playAnimal(animalKeys[i]);
    }, i * ROLL_CALL_GAP);
    rollCallTimers.push(timer);
  }

  // when the last animal is done, the button goes back to normal
  rollCallTimers.push(setTimeout(stopRollCall, animalKeys.length * ROLL_CALL_GAP));
}

function stopRollCall() {
  for (let i = 0; i < rollCallTimers.length; i++) {
    clearTimeout(rollCallTimers[i]);
  }
  rollCallTimers = [];
  rollCallButton.textContent = "Jungle roll call";
  rollCallButton.classList.remove("running");
}

// Esc: stop everything (except the music, which has its own button)
function silenceJungle() {
  stopRollCall();
  stopSound();
  if (game.active) {
    quitGame();
  }
  setStatus("Shhh... the jungle is quiet again.");
  showToast("Shhh...");
}

randomButton.addEventListener("click", function () {
  if (game.active) {
    showToast("Finish the game first!");
    return;
  }
  playAnimal(randomAnimal(currentKey));
});

rollCallButton.addEventListener("click", function () {
  if (game.active) {
    showToast("Finish the game first!");
  } else if (rollCallTimers.length > 0) {
    stopRollCall();
  } else {
    startRollCall();
  }
});


/* ---------- 7. The "Who's calling?" game ---------- */

// Everything the game needs to remember, in one object
const game = {
  active: false,          // is a game running?
  round: 0,               // the current round (1-5)
  score: 0,               // right answers
  answer: null,           // the key of the mystery animal
  waitingForGuess: false, // true after the sound plays, until the player guesses
  timer: null             // the timer of the next round (so Quit can cancel it)
};

function startGame() {
  stopRollCall();
  stopSound();

  game.active = true;
  game.round = 0;
  game.score = 0;
  game.answer = null;

  // reset the round dots and the game bar
  for (let i = 0; i < roundDots.length; i++) {
    roundDots[i].className = "";
  }
  hudScore.textContent = "0";
  replayButton.disabled = false;
  quitButton.textContent = "Quit";
  hud.hidden = false;
  startButton.disabled = true;
  document.body.classList.add("game-on");

  // bring the animals into view, so the player can click them
  animalGrid.scrollIntoView({ behavior: "smooth", block: "start" });
  setHud("Get ready...");
  game.timer = setTimeout(nextRound, 1200);
}

function nextRound() {
  game.round++;
  if (game.round > ROUNDS) {
    endGame();
    return;
  }

  clearCardMarks();
  game.answer = randomAnimal(game.answer); // never the same animal twice in a row
  game.waitingForGuess = true;
  markDot(game.round - 1, "current");
  setHud("Round " + game.round + " of " + ROUNDS + ": who's calling?");
  playSound(game.answer);
}

function checkGuess(key) {
  game.waitingForGuess = false;
  stopSound();

  const answerName = animals[game.answer].name;

  if (key === game.answer) {
    game.score++;
    getCard(key).classList.add("correct");
    markDot(game.round - 1, "right");
    setHud(pickRandom(praise) + " It was the " + answerName + ".");
  } else {
    getCard(key).classList.add("wrong");
    getCard(game.answer).classList.add("correct"); // show the right answer
    markDot(game.round - 1, "missed");
    setHud("Not this time... it was the " + answerName + ".");
  }

  hudScore.textContent = game.score;
  game.timer = setTimeout(nextRound, 1800);
}

function endGame() {
  game.active = false;
  game.waitingForGuess = false;
  clearCardMarks();
  document.body.classList.remove("game-on");

  startButton.disabled = false;
  startButton.textContent = "Play again";
  replayButton.disabled = true;
  quitButton.textContent = "Close";

  const verdict = getVerdict(game.score);
  let message = "You got " + game.score + " out of " + ROUNDS + ". " + verdict;

  // a new record? save it
  if (game.score > loadBestScore()) {
    saveBestScore(game.score);
    message = message + " New best score!";
  }

  setHud(message);
  lastScoreText.textContent = game.score + "/" + ROUNDS;
  verdictText.textContent = verdict;
  showBestScore();
}

// Quit in the middle, or close the bar after the game
function quitGame() {
  clearTimeout(game.timer);
  stopSound();
  game.active = false;
  game.waitingForGuess = false;
  clearCardMarks();
  document.body.classList.remove("game-on");
  hud.hidden = true;
  startButton.disabled = false;
}

// A sentence for the score
function getVerdict(score) {
  if (score === ROUNDS) {
    return "Perfect! You speak fluent jungle.";
  } else if (score >= 3) {
    return "Nice ears! The animals are impressed.";
  } else if (score >= 1) {
    return "Not bad. Listen closely next time.";
  } else {
    return "The jungle fooled you this time. Try again!";
  }
}

/* =========================================================
   ★ NEW ELEMENT (not learned in class): localStorage
   ---------------------------------------------------------
   localStorage is a small notebook that the browser keeps for
   every website. What we write in it stays saved even after
   the tab, or the whole browser, is closed.
   - localStorage.setItem(name, value) saves a value (as text)
   - localStorage.getItem(name) reads it back (null if nothing was saved)
   Here it remembers the best score of the game, so the record
   is still there on the next visit.
   try / catch: some browsers block storage (for example in
   private mode). Then we catch the error and the game simply
   works without saving.
   ========================================================= */
function loadBestScore() {
  try {
    const saved = localStorage.getItem(BEST_SCORE_KEY);
    if (saved === null) {
      return 0; // first visit: nothing saved yet
    }
    return Number(saved); // the text "4" becomes the number 4
  } catch (error) {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch (error) {
    // not saved, but the game keeps working
  }
}

function showBestScore() {
  bestScoreText.textContent = loadBestScore() + "/" + ROUNDS;
}

startButton.addEventListener("click", startGame);

replayButton.addEventListener("click", function () {
  if (game.active && game.waitingForGuess) {
    playSound(game.answer);
  }
});

quitButton.addEventListener("click", quitGame);


/* ---------- 8. Small helpers ---------- */

// The line above the animals
function setStatus(html) {
  statusLine.innerHTML = html;
}

// The message in the game bar
function setHud(text) {
  hudMessage.textContent = text;
}

// Colours one round dot: "current", "right" or "missed"
function markDot(index, state) {
  roundDots[index].className = state;
}

// Removes the green and red marks of the game from all the cards
function clearCardMarks() {
  for (let i = 0; i < cards.length; i++) {
    cards[i].classList.remove("correct", "wrong");
  }
}

// One random item from a list
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// A short message at the top of the screen that disappears by itself
let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer); // a new message restarts the countdown
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2400);
}

// Creates fireflies in the hero, each in a random place and speed
function createFireflies(amount) {
  for (let i = 0; i < amount; i++) {
    const fly = document.createElement("span");
    fly.className = "firefly";
    fly.style.left = Math.random() * 100 + "%";
    fly.style.top = 15 + Math.random() * 80 + "%";
    fly.style.animationDuration = 6 + Math.random() * 6 + "s";
    fly.style.animationDelay = Math.random() * 6 + "s";
    fireflyBox.appendChild(fly);
  }
}


/* ---------- 9. Start-up ---------- */

showBestScore();

// a visitor who played before gets their record back
if (loadBestScore() > 0) {
  verdictText.textContent = "Welcome back! Your record is " + loadBestScore() + "/" + ROUNDS + ". Can you beat it?";
}

// fewer fireflies on small screens
if (window.innerWidth < 600) {
  createFireflies(14);
} else {
  createFireflies(28);
}

// When the page has finished loading, the background music starts
window.addEventListener("load", startMusic);
