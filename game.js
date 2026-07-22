const TARGET_YEAR = 2050;
const TARGET_DEMAND_2050 = 16880; // GWh, spielerischer Zielwert aus dem Zielszenario
const START_DEMAND = 24100; // grob abgeleitet: 2050 liegt rund 30% unter 2021

const districtSeed = {
  "Reutte": { acceptance: 80, pvPot: 380, hydroPot: 350, windPot: 120, storagePot: 260, industry: 120, demand: 1150 },
  "Landeck": { acceptance: 72, pvPot: 520, hydroPot: 690, windPot: 110, storagePot: 420, industry: 160, demand: 1500 },
  "Imst": { acceptance: 74, pvPot: 610, hydroPot: 610, windPot: 90, storagePot: 340, industry: 170, demand: 1600 },
  "Innsbruck-Land": { acceptance: 66, pvPot: 900, hydroPot: 520, windPot: 90, storagePot: 520, industry: 420, demand: 2700 },
  "Innsbruck-Stadt": { acceptance: 70, pvPot: 310, hydroPot: 70, windPot: 0, storagePot: 180, industry: 260, demand: 1900 },
  "Schwaz": { acceptance: 70, pvPot: 760, hydroPot: 540, windPot: 70, storagePot: 370, industry: 520, demand: 2500 },
  "Kufstein": { acceptance: 75, pvPot: 820, hydroPot: 420, windPot: 90, storagePot: 280, industry: 640, demand: 2600 },
  "Kitzbühel": { acceptance: 72, pvPot: 560, hydroPot: 280, windPot: 80, storagePot: 200, industry: 180, demand: 1500 },
  "Lienz": { acceptance: 81, pvPot: 720, hydroPot: 520, windPot: 240, storagePot: 310, industry: 160, demand: 1500 }
};

const actions = {
  pv: { label: "PV-Ausbau", cost: 80, prod: 120, acceptance: -1, climate: 2, economy: 1, field: "pv", pot: "pvPot" },
  hydro: { label: "Wasserkraft", cost: 150, prod: 180, acceptance: -3, climate: 2, economy: 1, field: "hydro", pot: "hydroPot" },
  wind: { label: "Windkraft", cost: 110, prod: 100, acceptance: -4, climate: 3, economy: 1, field: "wind", pot: "windPot" },
  storage: { label: "Speicher & Netze", cost: 130, prod: 60, acceptance: 0, climate: 1, economy: 2, field: "storage", pot: "storagePot" },
  heat: { label: "Sanierung & Wärmepumpen", cost: 95, demandReduction: 150, acceptance: 1, climate: 3, economy: 1, field: "heat", pot: null },
  mobility: { label: "Mobilitätswende", cost: 100, demandReduction: 120, acceptance: 0, climate: 3, economy: 1, field: "mobility", pot: null },
  industry: { label: "Industrie elektrifizieren", cost: 140, demandReduction: 90, prod: 60, acceptance: -1, climate: 3, economy: 3, field: "industryBuild", pot: null },
  dialogue: { label: "Bürgerdialog", cost: 45, acceptance: 7, climate: 0, economy: 0, field: "dialogue", pot: null }
};

const yearlyEvents = [
  { title:"Bürgerinitiative erzwingt Nachverhandlung", text:"Ein Projekt wird verzögert. Akzeptanz sinkt, aber Dialog kann helfen.", acceptance:-5, production:-120, type:"negative" },
  { title:"Hagel beschädigt PV-Anlagen", text:"Extremwetter trifft mehrere Dachanlagen. Erneuerbare Produktion sinkt temporär.", production:-180, climate:-1, type:"negative" },
  { title:"Hochwasser beschädigt Infrastruktur", text:"Netze und Wasserkraftwerke brauchen Reparaturen.", production:-220, budget:-80, type:"negative" },
  { title:"EU-Förderpaket für Speicher", text:"Zusätzliches Budget beschleunigt Speicher und Netzausbau.", budget:180, economy:2, type:"positive" },
  { title:"Durchbruch bei Batteriespeichern", text:"Speicher werden effizienter und billiger. Energieautonomie steigt.", production:160, economy:2, type:"positive" },
  { title:"KI optimiert Stromnetz", text:"Lastmanagement reduziert Verluste und stabilisiert das System.", production:140, economy:2, type:"positive" },
  { title:"Transitverkehr steigt", text:"Mehr Verkehr belastet Klima und Energiebedarf.", demand:120, climate:-3, type:"negative" },
  { title:"Schienenausbau zeigt Wirkung", text:"Mehr Güter und Menschen wechseln auf Bahn und Öffis.", demand:-160, climate:3, type:"positive" },
  { title:"Fachkräfteengpass", text:"Sanierung und Installation kommen langsamer voran.", budget:-60, production:-70, type:"negative" },
  { title:"Energiegemeinschaften boomen", text:"Gemeinden beteiligen sich stärker. Akzeptanz steigt.", acceptance:5, production:90, type:"positive" }
];

let state;
function newGame(){
  state = {
    year: 2025,
    budget: 1450,
    production: 11500,
    demand: START_DEMAND,
    acceptance: 72,
    economy: 70,
    climate: 42,
    selected: null,
    log: []
  };
  state.districts = Object.fromEntries(Object.entries(districtSeed).map(([name,d]) => [name, {...d, pv:0, hydro:0, wind:0, storage:0, heat:0, mobility:0, industryBuild:0, dialogue:0}]));
  addLog("Spiel gestartet: Tirol 2025. Ziel: Bis 2050 bilanziell energieautonom werden.", "neutral");
  render();
}
function clamp(v,min=0,max=100){ return Math.max(min, Math.min(max, Math.round(v))); }
function autonomy(){ return clamp((state.production / state.demand) * 100); }
function addLog(text,type="neutral"){
  state.log.unshift({ text, type, year: state.year });
  if(state.log.length > 80) state.log.pop();
}
function selectDistrict(name){ state.selected = name; render(); }
function canAfford(cost){
  if(state.budget < cost){ showModal("Zu wenig Budget", "Für diese Maßnahme fehlen Mittel. Warte auf das nächste Jahr oder investiere günstiger."); return false; }
  return true;
}
function applyAction(key){
  const dName = state.selected;
  if(!dName){ showModal("Kein Bezirk gewählt", "Bitte klicke zuerst auf einen Bezirk auf der Tirol-Karte."); return; }
  const action = actions[key];
  const d = state.districts[dName];
  if(!canAfford(action.cost)) return;

  let productionGain = action.prod || 0;
  if(action.pot){
    const builtSoFar = d[action.field] * productionGain;
    const remaining = Math.max(0, d[action.pot] - builtSoFar);
    if(remaining <= 0){ showModal("Potenzial ausgeschöpft", `${dName} hat in diesem Bereich im Prototyp kein weiteres Ausbaupotenzial.`); return; }
    productionGain = Math.min(productionGain, remaining);
  }

  state.budget -= action.cost;
  state.production += productionGain;
  state.demand -= action.demandReduction || 0;
  state.acceptance += action.acceptance || 0;
  state.climate += action.climate || 0;
  state.economy += action.economy || 0;
  d.acceptance += action.acceptance || 0;
  d[action.field] += 1;

  if(key === "dialogue") d.acceptance += 5;

  state.acceptance = clamp(state.acceptance);
  state.climate = clamp(state.climate);
  state.economy = clamp(state.economy);
  d.acceptance = clamp(d.acceptance);

  const parts = [];
  if(productionGain) parts.push(`+${Math.round(productionGain)} GWh`);
  if(action.demandReduction) parts.push(`-${Math.round(action.demandReduction)} GWh Bedarf`);
  addLog(`${actionIcon(key)} ${action.label} in ${dName}: ${parts.join(", ") || "Akzeptanz verbessert"}.`, "positive");
  render();
}
function actionIcon(key){ return {pv:"☀️",hydro:"💧",wind:"🌬",storage:"🔋",heat:"🏠",mobility:"🚄",industry:"🏭",dialogue:"🤝"}[key] || "•"; }
function nextYear(){
  if(state.year >= TARGET_YEAR){ endGame(); return; }
  state.year += 1;
  state.budget += 230 + Math.round(state.economy * 1.5);

  // Trägheit: ohne fortlaufende Maßnahmen wächst Bedarf etwas durch Wirtschaft/Bevölkerung.
  state.demand += 30;

  const eventCount = Math.random() < 0.34 ? 2 : 1;
  for(let i=0;i<eventCount;i++) triggerEvent();

  // Gute Speicher verringern Verluste, schlechte Akzeptanz erhöht Reibungsverluste.
  const totalStorage = Object.values(state.districts).reduce((s,d)=>s+d.storage,0);
  if(totalStorage >= 8){ state.production += 80; addLog("🔋 Speicherverbund reduziert Abregelungen: +80 GWh nutzbare Energie.", "positive"); }
  if(state.acceptance < 35){ state.production -= 100; addLog("🪧 Niedrige Akzeptanz verzögert mehrere Projekte: -100 GWh.", "negative"); }

  normalizeState();
  if(state.year >= TARGET_YEAR) endGame();
  render();
}
function triggerEvent(){
  const e = yearlyEvents[Math.floor(Math.random()*yearlyEvents.length)];
  state.production += e.production || 0;
  state.budget += e.budget || 0;
  state.demand += e.demand || 0;
  state.acceptance += e.acceptance || 0;
  state.climate += e.climate || 0;
  state.economy += e.economy || 0;
  addLog(`${e.type === "positive" ? "✨" : "⚠️"} ${e.title}: ${e.text}`, e.type);
}
function normalizeState(){
  state.production = Math.max(0, Math.round(state.production));
  state.demand = Math.max(TARGET_DEMAND_2050 * 0.85, Math.round(state.demand));
  state.budget = Math.max(0, Math.round(state.budget));
  state.acceptance = clamp(state.acceptance);
  state.climate = clamp(state.climate);
  state.economy = clamp(state.economy);
}
function endGame(){
  normalizeState();
  const a = autonomy();
  let title, text;
  if(a >= 100 && state.acceptance >= 65 && state.economy >= 65){
    title = "Gold: Tirol 2050 ist energieautonom";
    text = `Energieautonomie ${a}%, Akzeptanz ${state.acceptance}%, Wirtschaft ${state.economy}%. Technisch, sozial und wirtschaftlich geschafft.`;
  } else if(a >= 100){
    title = "Silber: Energieautonomie erreicht";
    text = `Die Jahresbilanz ist positiv. Aber Akzeptanz oder Wirtschaft sind angespannt – die Energiewende bleibt politisch anspruchsvoll.`;
  } else if(a >= 90){
    title = "Bronze: Fast geschafft";
    text = `Du erreichst ${a}% Energieautonomie. Es fehlen noch Speicher, Effizienz oder Akzeptanz.`;
  } else {
    title = "Ziel verfehlt";
    text = `Du erreichst ${a}% Energieautonomie. Tirol bleibt abhängig von Energieimporten.`;
  }
  showModal(title, text);
}
function render(){
  normalizeState();
  document.getElementById("year").textContent = state.year;
  document.getElementById("budget").textContent = state.budget;
  document.getElementById("production").textContent = state.production.toLocaleString("de-AT");
  document.getElementById("demand").textContent = state.demand.toLocaleString("de-AT");
  document.getElementById("autonomy").textContent = autonomy();
  document.getElementById("acceptance").textContent = state.acceptance;
  document.getElementById("economy").textContent = state.economy;
  document.getElementById("climate").textContent = state.climate;
  document.getElementById("progressBar").style.width = `${autonomy()}%`;
  document.getElementById("statusText").textContent = statusText();
  document.getElementById("selectedBadge").textContent = state.selected ? `Ausgewählt: ${state.selected}` : "Kein Bezirk gewählt";

  document.querySelectorAll(".district-shape").forEach(el => {
    const name = el.dataset.district;
    el.classList.toggle("active", name === state.selected);
    el.classList.toggle("warning", state.districts[name].acceptance < 40);
  });
  renderDistrictDetails();
  renderLog();
}
function statusText(){
  const a = autonomy();
  if(a >= 100) return "Tirol ist bilanziell energieautonom – halte Akzeptanz und Wirtschaft stabil.";
  if(a >= 80) return "Du bist auf gutem Weg. Speicher, Netze und Effizienz entscheiden die letzten Meter.";
  if(a >= 55) return "Der Ausbau wirkt, aber der Zeithorizont bis 2050 wird knapper.";
  return "Noch weit entfernt vom Ziel: Erzeugung ausbauen und Nachfrage senken.";
}
function renderDistrictDetails(){
  const box = document.getElementById("districtDetails");
  if(!state.selected){
    box.innerHTML = `<h3>Wähle einen Bezirk aus</h3><p>Danach werden Potenziale, Akzeptanz und gebaute Anlagen angezeigt.</p>`;
    return;
  }
  const d = state.districts[state.selected];
  box.innerHTML = `
    <h3>${state.selected}</h3>
    <p>Bezirksakzeptanz: <strong>${d.acceptance}%</strong></p>
    <div class="metrics">
      <div class="metric"><span>PV-Potenzial</span><strong>${d.pv * 120}/${d.pvPot} GWh</strong></div>
      <div class="metric"><span>Wasserkraft-Potenzial</span><strong>${d.hydro * 180}/${d.hydroPot} GWh</strong></div>
      <div class="metric"><span>Wind-Potenzial</span><strong>${d.wind * 100}/${d.windPot} GWh</strong></div>
      <div class="metric"><span>Speicher-/Netz-Potenzial</span><strong>${d.storage * 60}/${d.storagePot} GWh</strong></div>
      <div class="metric"><span>Sanierung/Wärmepumpen</span><strong>${d.heat} Pakete</strong></div>
      <div class="metric"><span>Mobilitätswende</span><strong>${d.mobility} Pakete</strong></div>
      <div class="metric"><span>Industrie</span><strong>${d.industryBuild} Pakete</strong></div>
      <div class="metric"><span>Bürgerdialog</span><strong>${d.dialogue} Runden</strong></div>
    </div>`;
}
function renderLog(){
  const log = document.getElementById("log");
  log.innerHTML = state.log.map(item => `<p class="${item.type}"><strong>${item.year}</strong> – ${item.text}</p>`).join("");
}
function showModal(title,text){
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").textContent = text;
  document.getElementById("modal").classList.remove("hidden");
}
function closeModal(){ document.getElementById("modal").classList.add("hidden"); }

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".district-shape").forEach(el => el.addEventListener("click", () => selectDistrict(el.dataset.district)));
  document.querySelectorAll("[data-action]").forEach(btn => btn.addEventListener("click", () => applyAction(btn.dataset.action)));
  document.getElementById("nextYearBtn").addEventListener("click", nextYear);
  document.getElementById("resetBtn").addEventListener("click", newGame);
  document.getElementById("clearLogBtn").addEventListener("click", () => { state.log=[]; renderLog(); });
  document.getElementById("modalClose").addEventListener("click", closeModal);
  newGame();
});
