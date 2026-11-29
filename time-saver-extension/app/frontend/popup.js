const input = document.getElementById("apiKey");
const status = document.getElementById("status");

// Load the saved key when the popup opens
chrome.storage.local.get("apiKey", ({ apiKey }) => {
  if (apiKey) input.value = apiKey;
});

// Save on click
document.getElementById("save").addEventListener("click", async () => {
  const apiKey = input.value.trim();
  await chrome.storage.local.set({ apiKey });
  status.textContent = "Saved!";
  setTimeout(() => (status.textContent = ""), 1500);
});

// submitRecommendation stores { recommendations: { recommendations: [...] } },
// so the list is one level down. A plain array is accepted too.
function toList(stored) {
    if (Array.isArray(stored)) return stored;
    return stored?.recommendations ?? [];
}

async function render() {
    const { recommendations } =
        await chrome.storage.local.get("recommendations");

    const container = document.getElementById("recommendations");
    container.innerHTML = "";

    const list = toList(recommendations);
    if (list.length === 0) {
        container.textContent = "Aucune recommandation pour l'instant.";
        return;
    }

    list.forEach(feature => {
        const card = document.createElement("div");
        card.className = "recommendation";

        const name = document.createElement("h2");
        name.textContent = feature.name;

        const section = document.createElement("small");
        section.textContent = feature.id;

        const needs = document.createElement("div");
        needs.className = "needs";

        (feature.needs || []).forEach(need => {
            const tag = document.createElement("span");
            tag.className = "need-tag";
            tag.textContent = need;
            needs.appendChild(tag);
        });

        const description = document.createElement("p");
        description.textContent = feature.summary;

        const link = document.createElement("a");
        link.href = feature.url;
        link.textContent = "En savoir plus";
        link.target = "_blank";

        card.append(name, section, needs, description, link);
        container.appendChild(card);
    });
}

// sendPrettyRecommendation stores { UIRecommendationList: { uirecommendations: [...] } }.
// Returns false when there is nothing to show, so the raw render stays as a fallback.
async function renderPretty() {
    const { UIRecommendationList } =
        await chrome.storage.local.get("UIRecommendationList");
    const list = UIRecommendationList?.uirecommendations ?? [];
    if (list.length === 0) return false;

    const container = document.getElementById("recommendations");
    container.innerHTML = "";

    for (const r of list) {
        const card = document.createElement("div");
        card.className = "recommendation";

        // Fields come from the existing sendPrettyRecommendation schema (tools.json):
        // phrase = name, details = description, behaviourPhrase + needPhrase = why it was chosen
        const title = document.createElement("h2");
        title.textContent = r.recommendationPhrases?.phrase ?? "";

        const description = document.createElement("p");
        description.textContent = r.recommendationPhrases?.details ?? "";

        const reason = document.createElement("p");
        reason.className = "reason";
        const why = [r.behaviourPhrase, r.needPhrase].filter(Boolean).join(" ");
        reason.textContent = `Pourquoi ? ${why}`;

        card.append(title, description, reason);

        if (r.urlForHelp) {
            const link = document.createElement("a");
            link.href = r.urlForHelp;
            link.textContent = "En savoir plus";
            link.target = "_blank";
            card.appendChild(link);
        }

        container.appendChild(card);
    }
    return true;
}

// Prefer the pretty recommendations, fall back to the raw catalog entries
async function renderAll() {
    if (!(await renderPretty())) await render();
}

// Render when the popup opens, then again whenever new recommendations are saved
document.addEventListener("DOMContentLoaded", renderAll);

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && (changes.recommendations || changes.UIRecommendationList)) renderAll();
});

// ---- Test only: countdown to the next LLM analysis ----
// main.js saves the time of the next analysis in storage as nextAnalysisAt
async function updateCountdown() {
    const el = document.getElementById("countdown");
    const { nextAnalysisAt } = await chrome.storage.local.get("nextAnalysisAt");
    if (!nextAnalysisAt) {
        el.textContent = "Aucune analyse planifiée";
        return;
    }
    const remaining = Math.max(0, Math.round((nextAnalysisAt - Date.now()) / 1000));
    const min = Math.floor(remaining / 60);
    const sec = String(remaining % 60).padStart(2, "0");
    el.textContent = `Prochaine analyse dans ${min}:${sec}`;
}

updateCountdown();
setInterval(updateCountdown, 1000);
