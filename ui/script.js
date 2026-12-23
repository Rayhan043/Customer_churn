const API_URL = "https://customer-churn-xhgu.onrender.com/predict";
const BAR_COUNT = 28;

const form = document.getElementById("churn-form");
const result = document.getElementById("result");
const meter = document.getElementById("meter");
const predictBtn = document.getElementById("predict-btn");

const addOns = ["OnlineSecurity", "OnlineBackup", "DeviceProtection", "TechSupport", "StreamingTV", "StreamingMovies"];
const yesNo = ["No", "Yes"];

const fieldGroups = {
  "group-profile": [
    { name: "gender", label: "Gender", kind: "choice", options: ["Female", "Male"], value: "Female" },
    { name: "SeniorCitizen", label: "Senior citizen", kind: "choice", options: yesNo, value: "No" },
    { name: "Partner", label: "Has a partner", kind: "choice", options: yesNo, value: "No" },
    { name: "Dependents", label: "Has dependents", kind: "choice", options: yesNo, value: "No" },
  ],
  "group-account": [
    { name: "tenure", label: "Time with the company", kind: "range", min: 0, max: 72, step: 1, value: 12, format: (v) => `${v} months`, wide: true },
    { name: "Contract", label: "Contract", kind: "select", options: ["Month-to-month", "One year", "Two year"], value: "Month-to-month" },
    { name: "PaymentMethod", label: "Payment method", kind: "select", options: ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"], value: "Electronic check" },
    { name: "PaperlessBilling", label: "Paperless billing", kind: "choice", options: yesNo, value: "Yes" },
    { name: "MonthlyCharges", label: "Monthly charges", kind: "range", min: 18, max: 120, step: 0.5, value: 70, format: (v) => `$${Number(v).toFixed(2)}` },
    { name: "TotalCharges", label: "Total charges so far", kind: "number", help: "Auto-calculated from tenure × monthly charges. Editable.", wide: true },
  ],
  "group-services": [
    { name: "PhoneService", label: "Phone service", kind: "choice", options: yesNo, value: "Yes" },
    { name: "MultipleLines", label: "Multiple lines", kind: "select", options: yesNo, value: "No" },
    { name: "InternetService", label: "Internet service", kind: "select", options: ["DSL", "Fiber optic", "No"], value: "Fiber optic", wide: true },
    { name: "OnlineSecurity", label: "Online security", kind: "select", options: yesNo, value: "No" },
    { name: "OnlineBackup", label: "Online backup", kind: "select", options: yesNo, value: "No" },
    { name: "DeviceProtection", label: "Device protection", kind: "select", options: yesNo, value: "No" },
    { name: "TechSupport", label: "Tech support", kind: "select", options: yesNo, value: "No" },
    { name: "StreamingTV", label: "Streaming TV", kind: "select", options: yesNo, value: "No" },
    { name: "StreamingMovies", label: "Streaming movies", kind: "select", options: yesNo, value: "No" },
  ],
};

const presets = {
  newcomer: {
    gender: "Male", SeniorCitizen: "No", Partner: "No", Dependents: "No",
    tenure: 2, Contract: "Month-to-month", PaymentMethod: "Electronic check", PaperlessBilling: "Yes",
    MonthlyCharges: 75, PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic",
    OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No",
    StreamingTV: "No", StreamingMovies: "No",
  },
  loyal: {
    gender: "Female", SeniorCitizen: "No", Partner: "Yes", Dependents: "Yes",
    tenure: 60, Contract: "Two year", PaymentMethod: "Bank transfer (automatic)", PaperlessBilling: "No",
    MonthlyCharges: 85, PhoneService: "Yes", MultipleLines: "Yes", InternetService: "DSL",
    OnlineSecurity: "Yes", OnlineBackup: "Yes", DeviceProtection: "Yes", TechSupport: "Yes",
    StreamingTV: "Yes", StreamingMovies: "Yes",
  },
};

const chartData = [
  { title: "By contract", rows: [["Month-to-month", 42.7], ["One year", 11.3], ["Two year", 2.8]] },
  { title: "By internet service", rows: [["Fiber optic", 41.9], ["DSL", 19.0], ["No internet", 7.4]] },
  { title: "By payment method", rows: [["Electronic check", 45.3], ["Mailed check", 19.1], ["Bank transfer", 16.7], ["Credit card", 15.2]] },
];
const OVERALL_CHURN = 26.5;
const CHART_MAX = 50;

let totalEdited = false;

/* Building the form */

function fieldHtml(f) {
  const cls = f.wide ? "field wide" : "field";

  if (f.kind === "choice") {
    const radios = f.options.map((opt) => `
      <label>
        <input type="radio" name="${f.name}" value="${opt}" ${opt === f.value ? "checked" : ""}>
        <span>${opt}</span>
      </label>`).join("");
    return `<div class="${cls}">
      <span class="label" id="label-${f.name}">${f.label}</span>
      <div class="choice" role="radiogroup" aria-labelledby="label-${f.name}">${radios}</div>
    </div>`;
  }

  if (f.kind === "select") {
    const options = f.options.map((opt) => `<option value="${opt}" ${opt === f.value ? "selected" : ""}>${opt}</option>`).join("");
    return `<div class="${cls}">
      <label class="label" for="f-${f.name}">${f.label}</label>
      <select id="f-${f.name}" name="${f.name}">${options}</select>
    </div>`;
  }

  if (f.kind === "range") {
    return `<div class="${cls}">
      <label class="label" for="f-${f.name}">${f.label} <output id="out-${f.name}">${f.format(f.value)}</output></label>
      <input type="range" id="f-${f.name}" name="${f.name}" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.value}">
    </div>`;
  }

  return `<div class="${cls}">
    <label class="label" for="f-${f.name}">${f.label}</label>
    <input type="number" id="f-${f.name}" name="${f.name}" min="0" step="0.01" inputmode="decimal">
    <span class="help">${f.help}</span>
  </div>`;
}

function buildForm() {
  for (const [id, fields] of Object.entries(fieldGroups)) {
    document.getElementById(id).innerHTML = fields.map(fieldHtml).join("");
  }
  syncDependentFields();
  updateTotal();
}

function setOptions(select, options) {
  const current = select.value;
  select.innerHTML = options.map((opt) => `<option value="${opt}">${opt}</option>`).join("");
  select.value = options.includes(current) ? current : options[0];
}

function syncDependentFields() {
  const noPhone = form.elements.PhoneService.value === "No";
  const noInternet = form.elements.InternetService.value === "No";

  setOptions(form.elements.MultipleLines, noPhone ? ["No phone service"] : yesNo);
  addOns.forEach((name) => setOptions(form.elements[name], noInternet ? ["No internet service"] : yesNo));
}

function updateTotal() {
  if (totalEdited) return;
  const tenure = Number(form.elements.tenure.value);
  const monthly = Number(form.elements.MonthlyCharges.value);
  form.elements.TotalCharges.value = (tenure * monthly).toFixed(2);
}

function setField(name, value) {
  const el = form.elements[name];
  if (!el) return;

  if (el instanceof RadioNodeList) {
    el.value = value;
  } else if (el.tagName === "SELECT") {
    const exists = [...el.options].some((o) => o.value === String(value));
    if (exists) el.value = value;
  } else {
    el.value = value;
  }

  const out = document.getElementById(`out-${name}`);
  if (out) {
    const def = fieldGroups["group-account"].find((f) => f.name === name);
    out.textContent = def.format(value);
  }
}

function applyValues(values) {
  totalEdited = false;
  Object.entries(values).forEach(([k, v]) => setField(k, v));
  syncDependentFields();
  Object.entries(values).forEach(([k, v]) => setField(k, v));
  updateTotal();
}

function resetForm() {
  const defaults = {};
  Object.values(fieldGroups).flat().forEach((f) => {
    if (f.value !== undefined) defaults[f.name] = f.value;
  });
  applyValues(defaults);
  showIdle();
}

/* Meter and result panel */

function buildMeter() {
  meter.innerHTML = Array.from({ length: BAR_COUNT }, (_, i) => `<i style="--i:${i}"></i>`).join("");
}

function fillMeter(probability) {
  const filled = Math.round(probability * BAR_COUNT);
  [...meter.children].forEach((bar, i) => bar.classList.toggle("on", i < filled));
  meter.setAttribute("aria-label", `Churn probability meter, ${Math.round(probability * 100)} percent`);
}

function showIdle() {
  result.dataset.state = "idle";
  delete result.dataset.band;
  fillMeter(0);
  meter.setAttribute("aria-label", "Churn probability meter, empty");
}

function bandFor(p) {
  if (p < 0.25) return { key: "low", label: "Low risk" };
  if (p < 0.5) return { key: "watch", label: "Worth watching" };
  if (p < 0.75) return { key: "high", label: "High risk" };
  return { key: "severe", label: "Very high risk" };
}

function adviceFor(d) {
  const tips = [];
  if (d.Contract === "Month-to-month") {
    tips.push("Offer a one-year plan with a small discount. Month-to-month customers leave far more often than anyone else.");
  }
  if (d.PaymentMethod === "Electronic check") {
    tips.push("Suggest automatic payment. About 45% of electronic check customers left in this data.");
  }
  if (d.InternetService === "Fiber optic" && d.TechSupport === "No") {
    tips.push("Offer a free trial of tech support. Fiber customers without it are a common churn group.");
  }
  if (d.tenure <= 12) {
    tips.push("Check in during the first year. Most churn occurs within the initial months.");
  }
  return tips.slice(0, 3);
}

function showResult(data, payload) {
  const p = data.churn_probability;
  const band = bandFor(p);

  result.dataset.state = "done";
  result.dataset.band = band.key;
  document.getElementById("percent").textContent = Math.round(p * 100);
  document.getElementById("verdict").textContent = data.prediction === "Churn" ? "Likely to leave" : "Likely to stay";
  document.getElementById("band").textContent = band.label;
  document.getElementById("raw").textContent = `raw_score: ${p.toFixed(4)} (threshold: 0.50)`;

  const tips = p >= 0.25 ? adviceFor(payload) : [];
  document.getElementById("tips").innerHTML = tips.length
    ? tips.map((t) => `<li>${t}</li>`).join("")
    : "<li>No major risk factors detected. Keep the current plan and re-evaluate if usage changes.</li>";

  fillMeter(p);
}

function showError(message) {
  result.dataset.state = "error";
  delete result.dataset.band;
  fillMeter(0);
  document.getElementById("error-text").textContent = message;
}

/* Talking to the API */

function readPayload() {
  const data = new FormData(form);
  const payload = {};

  for (const [key, value] of data.entries()) payload[key] = value;

  payload.SeniorCitizen = payload.SeniorCitizen === "Yes" ? 1 : 0;
  payload.tenure = parseInt(payload.tenure, 10);
  payload.MonthlyCharges = parseFloat(payload.MonthlyCharges);
  payload.TotalCharges = parseFloat(payload.TotalCharges);
  return payload;
}

async function predict(event) {
  event.preventDefault();
  const payload = readPayload();

  if (Number.isNaN(payload.TotalCharges)) {
    showError("Total charges is empty. Enter a number, or adjust the tenure slider to fill it automatically.");
    return;
  }

  predictBtn.disabled = true;
  predictBtn.textContent = "Scoring...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}. Check the terminal running uvicorn.`);
    }

    showResult(await response.json(), payload);
  } catch (err) {
    const unreachable = err instanceof TypeError;
    showError(
      unreachable
        ? "Could not reach http://127.0.0.1:8000. Run 'uvicorn app.main:app --reload' and ensure CORS is enabled in main.py."
        : err.message
    );
  } finally {
    predictBtn.disabled = false;
    predictBtn.textContent = "Run prediction";
    if (window.matchMedia("(max-width: 960px)").matches) {
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

/* Churn charts */

function buildCharts() {
  const avg = (OVERALL_CHURN / CHART_MAX) * 100;

  document.getElementById("charts").innerHTML = chartData.map((chart) => {
    const rows = chart.rows.map(([name, value]) => `
      <div class="bar-row ${value > OVERALL_CHURN ? "is-high" : ""}">
        <span class="name" title="${name}">${name}</span>
        <span class="track"><span class="fill" style="--w:${(value / CHART_MAX) * 100}%"></span></span>
        <span class="value">${value.toFixed(1)}%</span>
      </div>`).join("");

    return `<div class="chart">
      <h3>${chart.title}</h3>
      <div class="bars">${rows}<div class="avg-line" style="--avg:${avg}%" aria-hidden="true"></div></div>
    </div>`;
  }).join("");
}

/* Wiring it up */

form.addEventListener("submit", predict);

form.addEventListener("input", (event) => {
  const { name } = event.target;

  if (event.target.type === "range") {
    const def = fieldGroups["group-account"].find((f) => f.name === name);
    document.getElementById(`out-${name}`).textContent = def.format(event.target.value);
  }

  if (name === "tenure" || name === "MonthlyCharges") updateTotal();
  if (name === "TotalCharges") totalEdited = true;
});

form.addEventListener("change", (event) => {
  if (event.target.name === "PhoneService" || event.target.name === "InternetService") syncDependentFields();
});

document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => applyValues(presets[btn.dataset.preset]));
});
document.getElementById("reset-btn").addEventListener("click", resetForm);

buildForm();
buildMeter();
buildCharts();
