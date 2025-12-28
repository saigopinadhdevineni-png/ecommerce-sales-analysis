let revenueChart, categoryChart;

document.addEventListener("DOMContentLoaded", () => {
  const fileInput = document.getElementById("csvFile");

  if (!fileInput) {
    console.error("csvFile element not found. Check index.html id='csvFile'");
    alert("csvFile input not found. Check index.html id='csvFile'");
    return;
  }

  fileInput.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase(),
      complete: function (results) {
        analyzeData(results.data);
      }
    });
  });
});

function analyzeData(data) {
  const cleaned = data.filter(r => r && r.order_id);

  if (cleaned.length === 0) {
    alert("No valid rows found. Check CSV headers.");
    return;
  }

  let totalRevenue = 0;
  let totalProfit = 0;
  const categoryProfit = {};

  cleaned.forEach(row => {
    const revenue = Number(row.revenue);
    const cost = Number(row.cost);
    if (Number.isNaN(revenue) || Number.isNaN(cost)) return;

    const profit = revenue - cost;
    totalRevenue += revenue;
    totalProfit += profit;

    const cat = (row.category || "Unknown").trim();
    categoryProfit[cat] = (categoryProfit[cat] || 0) + profit;
  });

  document.getElementById("totalRevenue").textContent = "$" + totalRevenue.toFixed(2);
  document.getElementById("totalProfit").textContent = "$" + totalProfit.toFixed(2);

  const margin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  document.getElementById("profitMargin").textContent = margin.toFixed(1) + "%";

  drawCharts(cleaned, categoryProfit);
}

function drawCharts(data, categoryProfit) {
  const monthlyRevenue = {};

  data.forEach(row => {
    const date = (row.order_date || "").trim();
    const month = date.slice(0, 7);
    if (!month) return;
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + Number(row.revenue);
  });

  if (revenueChart) revenueChart.destroy();
  if (categoryChart) categoryChart.destroy();

  revenueChart = new Chart(document.getElementById("revenueChart"), {
    type: "line",
    data: {
      labels: Object.keys(monthlyRevenue),
      datasets: [{ label: "Monthly Revenue", data: Object.values(monthlyRevenue) }]
    }
  });

  categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "bar",
    data: {
      labels: Object.keys(categoryProfit),
      datasets: [{ label: "Profit by Category", data: Object.values(categoryProfit) }]
    }
  });
}
