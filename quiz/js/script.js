// Paste your Google Apps Script web app URL here (ends in /exec)
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwSl3eUsNo3mH1CsKFjO7Fk4GjVkI4JuKw3nM_PWTAo5YQQ-up2nLgop1aXyopaRGac/exec";

function logEvent(payload) {
  if (
    !SCRIPT_URL ||
    SCRIPT_URL.indexOf(
      "AKfycbwSl3eUsNo3mH1CsKFjO7Fk4GjVkI4JuKw3nM_PWTAo5YQQ-up2nLgop1aXyopaRGac",
    ) === 0
  ) {
    return; // not set up yet, skip logging quietly
  }
  fetch(SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

const TYPES = {
  K: { name: "Killer", css: "killer" },
  A: { name: "Achiever", css: "achiever" },
  E: { name: "Explorer", css: "explorer" },
  S: { name: "Socialiser", css: "socialiser" }
};

const TYPE_DESCRIPTIONS = {
  K: "Killers enjoy competing directly against other players, whether that's PvP combat, taking someone's top spot, or generally being the one who comes out on top.",
  A: "Achievers are driven by progress and completion, points, levels, trophies, and finishing everything a game has to offer.",
  E: "Explorers get the most out of discovering things, secrets, hidden areas, lore, and figuring out how a game works under the hood.",
  S: "Socialisers play mainly for the people, chatting, teaming up, and building connections with other players."
};

// 30 forced choice questions, 5 for each of the 6 possible type pairings
const QUESTIONS = [
  // Killer vs Achiever
  { a: "K", b: "A", textA: "Beat another player in a duel", textB: "Hit a new level cap" },
  { a: "K", b: "A", textA: "Take someone's top spot on the leaderboard", textB: "Finish every side quest going" },
  { a: "K", b: "A", textA: "Win a fight nobody expected you to win", textB: "Unlock every achievement in a game" },
  { a: "K", b: "A", textA: "Make an opponent rage quit", textB: "Grind out a perfect completion run" },
  { a: "K", b: "A", textA: "Outplay someone in a PvP match", textB: "Max out your character's stats" },

  // Killer vs Explorer
  { a: "K", b: "E", textA: "Ambush another player", textB: "Find a hidden area nobody's found yet" },
  { a: "K", b: "E", textA: "Win a 1v1 fight", textB: "Uncover a secret ending" },
  { a: "K", b: "E", textA: "Take someone's loot in a raid", textB: "Map out the whole game world" },
  { a: "K", b: "E", textA: "Come out on top in a PvP fight", textB: "Discover an easter egg" },
  { a: "K", b: "E", textA: "Get the better of a rival player", textB: "Find a shortcut nobody else knows about" },

  // Killer vs Socialiser
  { a: "K", b: "S", textA: "Beat a friend in a match", textB: "Team up with friends for a session" },
  { a: "K", b: "S", textA: "Take the top rank off someone you know", textB: "Help a friend get past a hard part" },
  { a: "K", b: "S", textA: "Talk trash in a lobby", textB: "Chat with people in a lobby" },
  { a: "K", b: "S", textA: "Win against a rival guild", textB: "Recruit new members into your guild" },
  { a: "K", b: "S", textA: "Get the last hit on a boss before someone else", textB: "Plan a group session with friends" },

  // Achiever vs Explorer
  { a: "A", b: "E", textA: "Hit 100% completion", textB: "Explore every corner of the map" },
  { a: "A", b: "E", textA: "Collect every trophy going", textB: "Find every hidden collectible" },
  { a: "A", b: "E", textA: "Top the high score table", textB: "Discover a secret area" },
  { a: "A", b: "E", textA: "Finish every challenge in the game", textB: "Try out a totally new game mechanic" },
  { a: "A", b: "E", textA: "Max your character's level", textB: "Poke around in an untested part of the game" },

  // Achiever vs Socialiser
  { a: "A", b: "S", textA: "Get the rare achievement first", textB: "Help a friend get an achievement" },
  { a: "A", b: "S", textA: "Finish the game on the hardest difficulty", textB: "Play through the game with friends" },
  { a: "A", b: "S", textA: "Beat your own personal best", textB: "Catch up with friends over a session" },
  { a: "A", b: "S", textA: "Grind for a rare drop", textB: "Trade items with a friend" },
  { a: "A", b: "S", textA: "Complete every quest solo", textB: "Join a group to finish a quest together" },

  // Explorer vs Socialiser
  { a: "E", b: "S", textA: "Find a hidden room by yourself", textB: "Explore a new area with friends" },
  { a: "E", b: "S", textA: "Work out a game's lore on your own", textB: "Swap theories with other players" },
  { a: "E", b: "S", textA: "Find a secret nobody else knows about", textB: "Meet new people in game" },
  { a: "E", b: "S", textA: "Explore an unmarked part of the map", textB: "Hang out in a public lobby" },
  { a: "E", b: "S", textA: "Discover an easter egg solo", textB: "Share a discovery with your friend group" }
];

let order = [];
let current = 0;
let counts = { K: 0, A: 0, E: 0, S: 0 };
let appearances = { K: 0, A: 0, E: 0, S: 0 };

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startQuiz() {
  order = shuffle(QUESTIONS);
  current = 0;
  counts = { K: 0, A: 0, E: 0, S: 0 };
  appearances = { K: 0, A: 0, E: 0, S: 0 };
  logEvent({ event: "start" });
  document.getElementById("intro-screen").classList.add("hidden");
  document.getElementById("results-screen").classList.add("hidden");
  document.getElementById("quiz-screen").classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  const q = order[current];
  document.getElementById("q-counter").textContent = `Question ${current + 1} of ${order.length}`;
  document.getElementById("progress-fill").style.width = `${(current / order.length) * 100}%`;

  const container = document.getElementById("options-container");
  container.innerHTML = "";

  const btnA = document.createElement("button");
  btnA.className = "option-btn";
  btnA.textContent = q.textA;
  btnA.onclick = () => answer(q.a, q.b);

  const btnB = document.createElement("button");
  btnB.className = "option-btn";
  btnB.textContent = q.textB;
  btnB.onclick = () => answer(q.b, q.a);

  container.appendChild(btnA);
  container.appendChild(btnB);
}

function answer(chosen, other) {
  counts[chosen] += 1;
  appearances[chosen] += 1;
  appearances[other] += 1;

  current += 1;
  if (current < order.length) {
    renderQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  document.getElementById("quiz-screen").classList.add("hidden");
  document.getElementById("results-screen").classList.remove("hidden");

  const percentages = {};
  Object.keys(TYPES).forEach(key => {
    percentages[key] = appearances[key] > 0
      ? Math.round((counts[key] / appearances[key]) * 100)
      : 0;
  });

  const sorted = Object.keys(percentages).sort((x, y) => percentages[y] - percentages[x]);
  const topKey = sorted[0];
  document.getElementById("top-type-line").textContent =
    `You're mostly ${TYPES[topKey].name}, ${percentages[topKey]}%.`;
  document.getElementById("type-description").textContent = TYPE_DESCRIPTIONS[topKey];

  logEvent({
    event: "complete",
    topType: topKey,
    K: percentages.K,
    A: percentages.A,
    E: percentages.E,
    S: percentages.S
  });

  const barsContainer = document.getElementById("result-bars");
  barsContainer.innerHTML = "";

  sorted.forEach(key => {
    const row = document.createElement("div");
    row.className = "result-row";

    const label = document.createElement("div");
    label.className = "result-label";
    label.innerHTML = `<span class="name">${TYPES[key].name}</span><span>${percentages[key]}%</span>`;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = `bar-fill ${TYPES[key].css}`;
    fill.style.width = "0%";

    track.appendChild(fill);
    row.appendChild(label);
    row.appendChild(track);
    barsContainer.appendChild(row);

    requestAnimationFrame(() => {
      fill.style.width = `${percentages[key]}%`;
    });
  });
}

document.getElementById("start-btn").addEventListener("click", startQuiz);
document.getElementById("restart-btn").addEventListener("click", startQuiz);
