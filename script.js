// Don't Look at the Frog
// Scores are kept in localStorage so they survive a page refresh.

var STORAGE_KEY = "visualfrog-scores";

var startScreen = document.getElementById("start-screen");
var loseScreen = document.getElementById("lose-screen");
var wonEl = document.getElementById("won");
var lostEl = document.getElementById("lost");
var startOverBtn = document.getElementById("start-over-btn");
var frogEl = document.getElementById("frog");

function loadScores() {
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      return { won: saved.won || 0, lost: saved.lost || 0 };
    }
  } catch (e) {
    // localStorage unavailable or corrupted: start fresh
  }
  return { won: 0, lost: 0 };
}

function saveScores() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (e) {
    // Ignore: scores just won't persist
  }
}

function showScores() {
  wonEl.textContent = scores.won; // spoiler: always 0
  lostEl.textContent = scores.lost;
}

// --- Fly flight paths ---
// Each path takes progress p (0 to 1) plus screen width/height and returns {x, y}.

// Enters from the left and buzzes off the top of the screen.
function pathLeftToTop(p, w, h) {
  var startX = -40, startY = h * 0.6;
  var endX = w * 0.6, endY = -40;
  return {
    x: startX + (endX - startX) * p,
    y: startY + (endY - startY) * p + Math.sin(p * Math.PI * 6) * 15 // wobble
  };
}

// Enters from the right, circles around the middle of the screen, leaves out the right.
function pathRightCircle(p, w, h) {
  var cx = w / 2, cy = h / 2;
  var r = Math.min(w, h) * 0.3;
  var offRight = w + 40;
  var x, y;

  if (p < 0.2) {
    // Fly in from the right to the right-hand edge of the circle
    var t = p / 0.2;
    x = offRight + (cx + r - offRight) * t;
    y = cy;
  } else if (p < 0.8) {
    // One full loop around the centre
    var a = ((p - 0.2) / 0.6) * Math.PI * 2;
    x = cx + r * Math.cos(a);
    y = cy - r * Math.sin(a);
  } else {
    // Head back out the right, drifting a little upward
    var t2 = (p - 0.8) / 0.2;
    x = cx + r + (offRight - (cx + r)) * t2;
    y = cy - r * 0.4 * t2;
  }

  y += Math.sin(p * Math.PI * 16) * 6; // small wobble
  return { x: x, y: y };
}

// A tiny ASCII fly that follows the given path over `duration` ms.
function launchFly(path, duration) {
  var fly = document.createElement("pre");
  fly.className = "fly";
  document.body.appendChild(fly);

  var w = window.innerWidth;
  var h = window.innerHeight;
  var startTime = null;

  function step(now) {
    if (startTime === null) startTime = now;
    var elapsed = now - startTime;
    var p = Math.min(elapsed / duration, 1);

    var pos = path(p, w, h);
    fly.style.transform = "translate(" + pos.x + "px, " + pos.y + "px)";

    // Flap wings
    fly.textContent = Math.floor(elapsed / 80) % 2 ? "-o-" : "\\o/";

    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      fly.remove();
    }
  }

  requestAnimationFrame(step);
}

// Special Start over button messages for particular losses
var startOverMessages = {
  9: "Look, you're not very good at this game, maybe play something else? Start over if you really want",
  11: "There is no shame in giving up",
  12: "This is embarrassing for both of us"
};
var CUT_OFF_AT = 13;

// The button is only *made to look* disabled (class + aria-disabled) rather than using the real
// `disabled` attribute, because truly disabled buttons don't receive clicks, and we want to
// catch those clicks for an achievement.
function setStartOverDisabled(isDisabled) {
  startOverBtn.classList.toggle("is-disabled", isDisabled);
  startOverBtn.setAttribute("aria-disabled", isDisabled ? "true" : "false");
}

function isStartOverDisabled() {
  return startOverBtn.classList.contains("is-disabled");
}

function updateStartOverBtn() {
  if (scores.lost >= CUT_OFF_AT) {
    // Cut off: button stays disabled until scores are reset
    startOverBtn.textContent = "I'm sorry, you're not cut out for this, I'm cutting you off";
    setStartOverDisabled(true);
  } else {
    startOverBtn.textContent = startOverMessages[scores.lost] || "Start over";
    setStartOverDisabled(false);
  }
}

// --- Achievements ---
// Each achievement unlocks once ever (saved in localStorage); resetting scores doesn't clear them.
var ACHIEVEMENTS_KEY = "visualfrog-achievements";

var ACHIEVEMENTS = {
  "lose-the-game": "Lose the game",
  "dedicated-loser": "Dedicated loser",
  "extreme-loser": "Extreme loser behaviour!",
  "raised-a-quitter": "Mama should have raised a quitter",
  "cant-take-a-hint": "Can't take a hint",
  "losing-all-over-again": "Wants to start losing all over again",
  "dont-touch-the-frog": "Don't touch the frog",
  "won-nothing": "You've won nothing anyway",
  "i-said-dont-touch": "I said don't touch the frog",
  "wise-guy": "Try touching it without a pointer wise guy",
  "cant-have-that-either": "You know what, you can't have any of that either",
  "just-stop-looking": "Just stop looking at the frog, it's not that hard",
  "clicked-disabled-button": "Tried to click on a disabled button like a complete idiot"
};

// Which loss number unlocks which achievement
var LOSS_ACHIEVEMENTS = {
  1: "lose-the-game",
  2: "dedicated-loser",
  6: "extreme-loser",
  11: "raised-a-quitter",
  13: "cant-take-a-hint"
};

function loadUnlocked() {
  try {
    return JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY)) || {};
  } catch (e) {
    return {};
  }
}

var unlocked = loadUnlocked();

function unlockAchievement(id) {
  if (unlocked[id]) return;
  unlocked[id] = true;
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlocked));
  } catch (e) {
    // Ignore: achievements just won't persist
  }
  showToast(ACHIEVEMENTS[id]);
}

// Pop up a toast message in the top-right corner for a few seconds
function showToast(name) {
  var toast = document.createElement("div");
  toast.className = "toast";

  var title = document.createElement("div");
  title.className = "toast-title";
  title.textContent = "🏆 Achievement unlocked"; // trophy emoji

  var body = document.createElement("div");
  body.className = "toast-name";
  body.textContent = name;

  toast.appendChild(title);
  toast.appendChild(body);
  document.getElementById("toasts").appendChild(toast);

  setTimeout(function () {
    toast.classList.add("toast-hide");
    setTimeout(function () { toast.remove(); }, 400);
  }, 8000);
}

var scores = loadScores();
showScores();

document.getElementById("play-btn").addEventListener("click", function () {
  scores.lost += 1;
  saveScores();
  showScores();
  startScreen.hidden = true;
  loseScreen.hidden = false;

  updateStartOverBtn();

  if (LOSS_ACHIEVEMENTS[scores.lost]) {
    unlockAchievement(LOSS_ACHIEVEMENTS[scores.lost]);
  }

  updateTakeAway();

  // Already taken away before (e.g. after a page reload)? Then it's simply gone, no fade.
  if (unlocked["cant-have-that-either"] && canTakeItAway()) {
    hideTakenAway(true);
  }

  // Fly easter eggs
  if (scores.lost === 3) {
    setTimeout(function () { launchFly(pathLeftToTop, 3000); }, 600);
  } else if (scores.lost === 6) {
    setTimeout(function () { launchFly(pathRightCircle, 6000); }, 600);
  }
});

document.getElementById("reset-btn").addEventListener("click", function () {
  scores = { won: 0, lost: 0 };
  saveScores();
  showScores();
  updateStartOverBtn(); // un-cuts-off the player
  unlockAchievement("losing-all-over-again");
  restoreTakenAway();
});

// Clears every achievement, then immediately grants one for doing so
document.getElementById("reset-achievements-btn").addEventListener("click", function () {
  unlocked = {};
  unlockAchievement("won-nothing"); // also saves the cleared list
  updateFrogCursor(); // pointer comes back
  restoreTakenAway();
});

// --- "You can't have any of that either" ---
// Once the player is cut off (13+ losses) AND has the "wise-guy" achievement, the lose text and
// scoreboard look clickable. Clicking either fades them both out and grants an achievement.
var loseTextEl = document.getElementById("lose-text");
var scoreboardEl = document.getElementById("scoreboard");

function canTakeItAway() {
  return !!unlocked["wise-guy"] && scores.lost >= CUT_OFF_AT && !loseScreen.hidden;
}

function updateTakeAway() {
  var on = canTakeItAway();
  loseTextEl.classList.toggle("clickable", on);
  scoreboardEl.classList.toggle("clickable", on);
}

function takeItAway() {
  if (!canTakeItAway()) return;

  // First time only: 10 seconds later, one more achievement
  // (skipped if achievements were reset in the meantime)
  if (!unlocked["cant-have-that-either"]) {
    setTimeout(function () {
      if (unlocked["cant-have-that-either"]) {
        unlockAchievement("just-stop-looking");
      }
    }, 10000);
  }

  unlockAchievement("cant-have-that-either");
  hideTakenAway(false);
}

// Hide the lose text and scoreboard: fade out, or vanish instantly
function hideTakenAway(instant) {
  [loseTextEl, scoreboardEl].forEach(function (el) {
    el.classList.toggle("no-transition", instant);
    el.classList.add("faded");
  });
}

function restoreTakenAway() {
  [loseTextEl, scoreboardEl].forEach(function (el) {
    el.classList.remove("faded", "no-transition");
  });
  updateTakeAway();
}

loseTextEl.addEventListener("click", takeItAway);
scoreboardEl.addEventListener("click", takeItAway);

frogEl.addEventListener("click", function () {
  // 1st click: "Don't touch the frog". 2nd: "I said don't touch the frog".
  // 3rd: "Try touching it without a pointer wise guy", and the pointer vanishes over the frog.
  if (!unlocked["dont-touch-the-frog"]) {
    unlockAchievement("dont-touch-the-frog");
  } else if (!unlocked["i-said-dont-touch"]) {
    unlockAchievement("i-said-dont-touch");
  } else if (!unlocked["wise-guy"]) {
    unlockAchievement("wise-guy");
    updateFrogCursor();
    updateTakeAway();
  }
});

// Once "wise-guy" is unlocked, hide the mouse pointer while it's over the frog
function updateFrogCursor() {
  frogEl.classList.toggle("no-cursor", !!unlocked["wise-guy"]);
}
updateFrogCursor();

startOverBtn.addEventListener("click", function () {
  if (isStartOverDisabled()) {
    unlockAchievement("clicked-disabled-button");
    return; // still does nothing
  }
  loseScreen.hidden = true;
  startScreen.hidden = false;
  updateTakeAway();
});
