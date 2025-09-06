// Point to your Flask API
const API_BASE = "http://127.0.0.1:5000";

const $ = (id) => document.getElementById(id);
const statusEl = $("status");

// Charts
const c1 = $("chart1").getContext("2d");
const c2 = $("chart2").getContext("2d");
const c3 = $("chart3").getContext("2d");

const chart1 = new Chart(c1, {
  type: "line",
  data: { labels: [], datasets: [
    { label: "Raw", data: [], borderWidth: 2, tension: 0.25 },
    { label: "Smooth", data: [], borderWidth: 2, tension: 0.25 }
  ]},
  options: { responsive: true, animation: false }
});

const chart2 = new Chart(c2, {
  type: "line",
  data: { labels: [], datasets: [
    { label: "True", data: [], borderWidth: 2, tension: 0.25 },
    { label: "Raw", data: [], borderWidth: 2, tension: 0.25 }
  ]},
  options: { responsive: true, animation: false }
});

const chart3 = new Chart(c3, {
  type: "line",
  data: { labels: [], datasets: [
    { label: "Raw", data: [], borderWidth: 2, tension: 0.25 }
  ]},
  options: { responsive: true, animation: false }
});

async function run() {
  statusEl.textContent = "Running…";

  const payload = {
    a: parseFloat($("a").value),
    b: parseFloat($("b").value),
    noise: parseFloat($("noise").value),
    points: parseInt($("points").value, 10),
    seed: parseInt($("seed").value, 10),
  };

  try {
    const res = await fetch(`${API_BASE}/api/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // Update metrics
    $("metrics").style.display = "grid";
    $("mPoints").textContent = `points: ${data.metrics.points}`;
    $("mMin").textContent = `min: ${data.metrics.y_min.toFixed(3)}`;
    $("mMean").textContent = `mean: ${data.metrics.y_mean.toFixed(3)}`;
    $("mMax").textContent = `max: ${data.metrics.y_max.toFixed(3)}`;

    // Update charts
    chart1.data.labels = data.labels;
    chart1.data.datasets[0].data = data.series.raw;
    chart1.data.datasets[1].data = data.series.smooth;
    chart1.update();

    chart2.data.labels = data.labels;
    chart2.data.datasets[0].data = data.series.true;
    chart2.data.datasets[1].data = data.series.raw;
    chart2.update();

    chart3.data.labels = data.labels;
    chart3.data.datasets[0].data = data.series.raw;
    chart3.update();

    statusEl.textContent = "Done.";
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error. Check console/network.";
  }
}

function resetForm() {
  $("a").value = "1.0";
  $("b").value = "0.15";
  $("noise").value = "0.10";
  $("points").value = "200";
  $("seed").value = "42";
  $("metrics").style.display = "none";
  statusEl.textContent = "Idle.";
}

$("runBtn").addEventListener("click", run);
$("resetBtn").addEventListener("click", resetForm);

// Auto-run on load
run();
