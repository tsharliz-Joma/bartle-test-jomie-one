// Paste your Google Apps Script web app URL here (ends in /exec)
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwSl3eUsNo3mH1CsKFjO7Fk4GjVkI4JuKw3nM_PWTAo5YQQ-up2nLgop1aXyopaRGac/exec";

const TYPES = {
  K: { name: "Killer", css: "killer" },
  A: { name: "Achiever", css: "achiever" },
  E: { name: "Explorer", css: "explorer" },
  S: { name: "Socialiser", css: "socialiser" }
};

function loadData() {
  if (
    !SCRIPT_URL ||
    SCRIPT_URL.indexOf(
      "AKfycbwSl3eUsNo3mH1CsKFjO7Fk4GjVkI4JuKw3nM_PWTAo5YQQ-up2nLgop1aXyopaRGac",
    ) === 0
  ) {
    document.getElementById("setup-notice").style.display = "block";
    return;
  }

  document.getElementById("status-text").textContent = "Loading...";

  // JSONP style request, avoids cross origin issues with Apps Script
  const callbackName = "bartleDashboardCallback" + Date.now();
  let script;
  let timeout;

  function cleanup() {
    if (timeout) {
      clearTimeout(timeout);
    }
    if (script && script.parentNode) {
      script.remove();
    }
    delete window[callbackName];
  }

  window[callbackName] = function (data) {
    cleanup();
    renderData(data);
  };

  script = document.createElement("script");
  script.src =
    SCRIPT_URL +
    "?callback=" +
    encodeURIComponent(callbackName) +
    "&t=" +
    Date.now();
  script.onerror = function () {
    cleanup();
    document.getElementById("status-text").textContent =
      "Couldn't load data. The results script may be blocked or the URL may need redeploying.";
  };

  timeout = setTimeout(function () {
    cleanup();
    document.getElementById("status-text").textContent =
      "Couldn't load data. The results script did not respond in time.";
  }, 10000);

  document.body.appendChild(script);
}

function renderData(data) {
  if (!data || !data.typeCounts) {
    document.getElementById("status-text").textContent =
      "Couldn't load data. The results script returned an unexpected response.";
    return;
  }

  document.getElementById("started-count").textContent = data.started;
  document.getElementById("completed-count").textContent = data.completed;
  document.getElementById("dropoff-count").textContent = data.inProgress;

  const total = Object.values(data.typeCounts).reduce((a, b) => a + b, 0);
  const sortedKeys = Object.keys(data.typeCounts).sort(
    (a, b) => data.typeCounts[b] - data.typeCounts[a]
  );

  const container = document.getElementById("type-bars");
  container.innerHTML = "";

  sortedKeys.forEach(key => {
    const count = data.typeCounts[key];
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;

    const row = document.createElement("div");
    row.className = "result-row";

    const label = document.createElement("div");
    label.className = "result-label";
    label.innerHTML = `<span class="name">${TYPES[key].name}</span><span>${count} (${pct}%)</span>`;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = `bar-fill ${TYPES[key].css}`;

    track.appendChild(fill);
    row.appendChild(label);
    row.appendChild(track);
    container.appendChild(row);

    requestAnimationFrame(() => {
      fill.style.width = `${pct}%`;
    });
  });

  document.getElementById("status-text").textContent =
    "Last updated " + new Date().toLocaleTimeString();
}

document.getElementById("refresh-btn").addEventListener("click", loadData);
loadData();
