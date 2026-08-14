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
  K: "Killers enjoy direct competition with other players, whether that means winning a contest, beating a rival, or being the one who comes out on top.",
  A: "Achievers are driven by progress, points, rewards, records, and finishing everything a game has to offer.",
  E: "Explorers get the most out of discovering things, secrets, hidden places, stories, and figuring out how a game world works.",
  S: "Socialisers play mainly for the people, chatting, teaming up, and building connections with other players."
};

// 30 four-choice questions inspired by the classic Bartle Test format.
const QUESTIONS = [
  {
    text: "You log into a busy online world. What do you naturally do first?",
    options: [
      { type: "S", text: "See which friends are around and start chatting" },
      { type: "E", text: "Wander somewhere unfamiliar to see what is there" },
      { type: "A", text: "Check what goals and rewards you can work toward" },
      { type: "K", text: "Look for another player to challenge" }
    ]
  },
  {
    text: "A new area opens today. What pulls you in most?",
    options: [
      { type: "E", text: "Learning the layout, history, and hidden corners" },
      { type: "A", text: "Being one of the first to earn the new rewards" },
      { type: "S", text: "Exploring it with your usual group" },
      { type: "K", text: "Finding good spots to catch opponents off guard" }
    ]
  },
  {
    text: "Which reputation would feel best in an online game?",
    options: [
      { type: "A", text: "The player with the rarest rewards" },
      { type: "S", text: "The player everyone likes having around" },
      { type: "E", text: "The player who knows the world inside out" },
      { type: "K", text: "The player other people think twice about fighting" }
    ]
  },
  {
    text: "Your group faces a very difficult enemy. What part sounds most satisfying?",
    options: [
      { type: "S", text: "Coordinating the group and keeping everyone involved" },
      { type: "E", text: "Trying different ideas until you find its weakness" },
      { type: "A", text: "Winning the rewards and progress it unlocks" },
      { type: "K", text: "Proving you can dominate a dangerous opponent" }
    ]
  },
  {
    text: "You find a rare item. What makes it exciting?",
    options: [
      { type: "A", text: "It shows the progress you have made" },
      { type: "E", text: "It hints at a secret or unusual feature" },
      { type: "S", text: "You can trade, gift, or talk about it with others" },
      { type: "K", text: "It gives you an edge over other players" }
    ]
  },
  {
    text: "You have one free evening to play. Which plan wins?",
    options: [
      { type: "E", text: "Investigate a strange place you have not visited yet" },
      { type: "S", text: "Hang out with friends while playing casually" },
      { type: "A", text: "Finish a list of tasks and rewards" },
      { type: "K", text: "Play competitive matches and try to win" }
    ]
  },
  {
    text: "A new player asks for help. What do you enjoy most?",
    options: [
      { type: "S", text: "Welcoming them and making the game feel friendly" },
      { type: "A", text: "Showing them the fastest route to useful rewards" },
      { type: "E", text: "Teaching them little secrets and useful details" },
      { type: "K", text: "Training them so they can survive against rivals" }
    ]
  },
  {
    text: "Which discovery would you be most tempted to share?",
    options: [
      { type: "E", text: "A hidden room most players walk past" },
      { type: "A", text: "A reliable way to make progress faster" },
      { type: "S", text: "A fun place for people to meet up" },
      { type: "K", text: "A tactic that wins fights people think are even" }
    ]
  },
  {
    text: "Another player challenges you publicly. What is your first instinct?",
    options: [
      { type: "K", text: "Accept and make sure everyone sees the result" },
      { type: "S", text: "Turn it into friendly banter instead of drama" },
      { type: "E", text: "Study their habits before deciding how to respond" },
      { type: "A", text: "Only take it if there is a worthwhile reward" }
    ]
  },
  {
    text: "What makes an adventure in a game memorable to you?",
    options: [
      { type: "S", text: "The people you met or teamed up with along the way" },
      { type: "E", text: "The story, strange clues, and places it revealed" },
      { type: "A", text: "The reward and sense of progress" },
      { type: "K", text: "The chance to beat dangerous enemies or players" }
    ]
  },
  {
    text: "You can join one group of players. Which one sounds best?",
    options: [
      { type: "S", text: "A friendly group that talks and plays together often" },
      { type: "E", text: "A group that loves stories, secrets, and exploring" },
      { type: "A", text: "A group focused on goals, records, and collections" },
      { type: "K", text: "A group known for beating other groups" }
    ]
  },
  {
    text: "What kind of update would excite you most?",
    options: [
      { type: "A", text: "New goals, records, and rare rewards" },
      { type: "E", text: "New secrets, features, and places to explore" },
      { type: "S", text: "Better ways to chat, group up, and play together" },
      { type: "K", text: "New ways to compete directly with other players" }
    ]
  },
  {
    text: "You are alone in a dangerous place. What thought sounds most like you?",
    options: [
      { type: "E", text: "Good, now I can poke around without distractions" },
      { type: "K", text: "Good, maybe someone worth fighting comes through" },
      { type: "A", text: "Good, I can focus on making progress" },
      { type: "S", text: "This would be better with someone to talk to" }
    ]
  },
  {
    text: "Which small victory feels best?",
    options: [
      { type: "A", text: "Ticking off the final task in a long chain" },
      { type: "E", text: "Solving a puzzle without looking anything up" },
      { type: "S", text: "Making a random group actually work well together" },
      { type: "K", text: "Outplaying someone who thought they had you beaten" }
    ]
  },
  {
    text: "A big game event starts in an hour. What do you prepare?",
    options: [
      { type: "S", text: "Messages to gather friends and organise a group" },
      { type: "A", text: "A route for maximum rewards before time runs out" },
      { type: "E", text: "Questions about what the event might reveal" },
      { type: "K", text: "A plan for beating any players who get in your way" }
    ]
  },
  {
    text: "What would you rather be praised for?",
    options: [
      { type: "E", text: "Knowing a trick, path, or secret nobody expected" },
      { type: "S", text: "Being easy to talk to and fun to play with" },
      { type: "A", text: "Having the dedication to complete hard goals" },
      { type: "K", text: "Being hard to beat when it really matters" }
    ]
  },
  {
    text: "You get a private room or base in game. What matters most?",
    options: [
      { type: "S", text: "Making it a place friends want to visit" },
      { type: "A", text: "Displaying rare rewards and progress" },
      { type: "E", text: "Customising it with unusual finds and hidden details" },
      { type: "K", text: "Using it as a place to plan your next challenge" }
    ]
  },
  {
    text: "Which public list would you check first?",
    options: [
      { type: "A", text: "Highest score, most progress, or biggest collection" },
      { type: "K", text: "Most wins or best record against other players" },
      { type: "S", text: "Most helpful, popular, or active community members" },
      { type: "E", text: "First discoveries or solved mysteries" }
    ]
  },
  {
    text: "A puzzle blocks the next path. What do you do?",
    options: [
      { type: "E", text: "Experiment with the world until the answer clicks" },
      { type: "S", text: "Ask others what they think and solve it together" },
      { type: "A", text: "Find the efficient solution and keep progressing" },
      { type: "K", text: "Look for a way to bypass it and stay ahead" }
    ]
  },
  {
    text: "What makes another player interesting to you?",
    options: [
      { type: "S", text: "They are good company and easy to talk with" },
      { type: "E", text: "They know odd facts or unexplored parts of the game" },
      { type: "A", text: "They have impressive scores, rewards, or progress" },
      { type: "K", text: "They might be a worthy opponent" }
    ]
  },
  {
    text: "You can spend a week mastering one thing. Which do you pick?",
    options: [
      { type: "A", text: "A difficult goal with visible rewards" },
      { type: "E", text: "A complicated part of the game most people ignore" },
      { type: "S", text: "A way to make group play smoother for everyone" },
      { type: "K", text: "A play style that helps you beat other players" }
    ]
  },
  {
    text: "What makes a game world feel alive?",
    options: [
      { type: "S", text: "People talking, playing together, trading, and joking around" },
      { type: "E", text: "Places with history, secrets, and surprises" },
      { type: "A", text: "Goals that constantly show growth and mastery" },
      { type: "K", text: "Conflict, danger, rivalries, and shifting power" }
    ]
  },
  {
    text: "You hear a rumour about a powerful enemy. What interests you?",
    options: [
      { type: "K", text: "Whether you can beat it before it beats you" },
      { type: "E", text: "Where it came from and what secrets surround it" },
      { type: "A", text: "What rewards it gives and whether it marks progress" },
      { type: "S", text: "Who wants to come along for the attempt" }
    ]
  },
  {
    text: "Which mistake would annoy you most?",
    options: [
      { type: "A", text: "Missing a limited reward or losing progress" },
      { type: "E", text: "Skipping dialogue or clues that explain something" },
      { type: "S", text: "Making the group tense or leaving someone out" },
      { type: "K", text: "Losing a fight you should have won" }
    ]
  },
  {
    text: "A stranger offers to trade. What are you thinking about?",
    options: [
      { type: "S", text: "Whether this could become a useful connection" },
      { type: "A", text: "Whether the trade improves your collection or progress" },
      { type: "E", text: "Whether the item has an unusual origin or use" },
      { type: "K", text: "Whether the trade gives you an advantage over others" }
    ]
  },
  {
    text: "Which title would you equip?",
    options: [
      { type: "A", text: "Record Holder" },
      { type: "E", text: "Secret Finder" },
      { type: "S", text: "Friend of Everyone" },
      { type: "K", text: "Champion" }
    ]
  },
  {
    text: "What keeps you playing after the main story is done?",
    options: [
      { type: "A", text: "Finishing collections, records, and harder challenges" },
      { type: "E", text: "Finding secrets and understanding the world fully" },
      { type: "S", text: "The friends and community still there" },
      { type: "K", text: "Competition that keeps changing with real opponents" }
    ]
  },
  {
    text: "A rival group controls an important area. What sounds fun?",
    options: [
      { type: "K", text: "Taking the area from them by beating them" },
      { type: "S", text: "Negotiating, teaming up, or building alliances" },
      { type: "E", text: "Finding another route or weakness in the area" },
      { type: "A", text: "Working out whether the rewards are worth the effort" }
    ]
  },
  {
    text: "Which tool would you rather have?",
    options: [
      { type: "E", text: "A guide that reveals hidden paths and clues" },
      { type: "S", text: "A channel that keeps your friends connected anywhere" },
      { type: "A", text: "A tracker for every goal, item, and milestone" },
      { type: "K", text: "A weapon tuned for beating other players" }
    ]
  },
  {
    text: "At the end of a session, what makes you think it was worth it?",
    options: [
      { type: "S", text: "You had good conversations or helped people out" },
      { type: "E", text: "You learned something new about the game" },
      { type: "A", text: "You made clear progress toward a goal" },
      { type: "K", text: "You won a meaningful contest or settled a rivalry" }
    ]
  }
];

let order = [];
let current = 0;
let counts = { K: 0, A: 0, E: 0, S: 0 };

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

  document.querySelector(".q-text").textContent = q.text;

  shuffle(q.options).forEach(option => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = option.text;
    btn.onclick = () => answer(option.type);
    container.appendChild(btn);
  });
}

function answer(chosen) {
  counts[chosen] += 1;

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
    percentages[key] = Math.round((counts[key] / order.length) * 100);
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
