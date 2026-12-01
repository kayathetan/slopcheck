(function () {
  "use strict";

  /* ---------- Round-up calculator ---------- */
  var AVG_ROUNDUP = 0.5;   // £ per purchase
  var ANNUAL_RETURN = 0.05; // after fees, illustrative

  var $ = function (id) { return document.getElementById(id); };
  var inPurchases = $("in-purchases");
  var inMult = $("in-mult");
  var inYears = $("in-years");

  var gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

  function setFill(input) {
    var pct = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", pct + "%");
  }

  function series(purchases, mult, years) {
    var weekly = purchases * mult * AVG_ROUNDUP;
    var r = Math.pow(1 + ANNUAL_RETURN, 1 / 52) - 1;
    var value = 0, contrib = 0;
    var pts = [{ v: 0, c: 0 }];
    for (var w = 1; w <= years * 52; w++) {
      value = value * (1 + r) + weekly;
      contrib += weekly;
      if (w % 13 === 0) pts.push({ v: value, c: contrib });
    }
    return { value: value, contrib: contrib, pts: pts };
  }

  function drawChart(pts) {
    var W = 300, H = 90, pad = 4;
    var max = pts[pts.length - 1].v || 1;
    var n = pts.length - 1;
    var x = function (i) { return (i / n) * W; };
    var y = function (v) { return H - pad - (v / max) * (H - pad * 2); };

    var area = "M0," + H;
    var line = "";
    pts.forEach(function (p, i) {
      area += " L" + x(i).toFixed(1) + "," + y(p.c).toFixed(1);
      line += (i ? " L" : "M") + x(i).toFixed(1) + "," + y(p.v).toFixed(1);
    });
    area += " L" + W + "," + H + " Z";

    $("chart-contrib").setAttribute("d", area);
    $("chart-value").setAttribute("d", line);
  }

  function update() {
    var p = +inPurchases.value, m = +inMult.value, yr = +inYears.value;
    [inPurchases, inMult, inYears].forEach(setFill);

    $("out-purchases").textContent = p;
    $("out-mult").textContent = m + "×";
    $("out-years").textContent = yr + (yr === 1 ? " year" : " years");

    var s = series(p, m, yr);
    $("res-contrib").textContent = gbp.format(s.contrib);
    $("res-value").textContent = gbp.format(s.value);
    drawChart(s.pts);
  }

  [inPurchases, inMult, inYears].forEach(function (el) {
    el.addEventListener("input", update);
  });
  update();

  /* ---------- Portfolios ---------- */
  var COLORS = {
    "Global shares": "#1f3d2b",
    "UK shares": "#4d7a5c",
    "Emerging markets": "#8fb39a",
    "Government bonds": "#b8862f",
    "Corporate bonds": "#e2c27f",
    "Property": "#c9bfa8"
  };

  var PORTFOLIOS = [
    {
      name: "Steady",
      desc: "Mostly bonds, for shorter horizons or anyone who'd rather sleep well than chase growth.",
      risk: "2 / 7", ocf: "0.12%", hold: "~3,100 bonds",
      alloc: { "Global shares": 20, "UK shares": 5, "Government bonds": 45, "Corporate bonds": 25, "Property": 5 }
    },
    {
      name: "Balanced",
      desc: "An even mix for people investing for five years or more who can sit through the odd wobble.",
      risk: "4 / 7", ocf: "0.14%", hold: "~6,800 companies",
      alloc: { "Global shares": 45, "UK shares": 10, "Emerging markets": 5, "Government bonds": 20, "Corporate bonds": 15, "Property": 5 }
    },
    {
      name: "Adventurous",
      desc: "Nearly all shares. Bigger swings along the way, for long horizons of ten years or more.",
      risk: "6 / 7", ocf: "0.18%", hold: "~9,200 companies",
      alloc: { "Global shares": 65, "UK shares": 10, "Emerging markets": 15, "Government bonds": 5, "Property": 5 }
    }
  ];

  var bar = $("p-bar");
  var legend = $("p-legend");
  var tabs = document.querySelectorAll(".tabs [role=tab]");

  // Build bar segments once so flex-grow can animate between portfolios.
  var segs = {};
  Object.keys(COLORS).forEach(function (k) {
    var s = document.createElement("span");
    s.style.background = COLORS[k];
    s.style.flexGrow = 0;
    s.title = k;
    bar.appendChild(s);
    segs[k] = s;
  });

  function showPortfolio(i) {
    var p = PORTFOLIOS[i];
    $("p-name").textContent = p.name;
    $("p-desc").textContent = p.desc;
    $("p-risk").textContent = p.risk;
    $("p-ocf").textContent = p.ocf;
    $("p-hold").textContent = p.hold;

    Object.keys(segs).forEach(function (k) {
      segs[k].style.flexGrow = p.alloc[k] || 0;
    });

    legend.innerHTML = "";
    Object.keys(p.alloc).forEach(function (k) {
      var li = document.createElement("li");
      li.innerHTML = '<i style="background:' + COLORS[k] + '"></i><span>' + k + "</span><b>" + p.alloc[k] + "%</b>";
      legend.appendChild(li);
    });

    tabs.forEach(function (t, j) {
      t.setAttribute("aria-selected", j === i ? "true" : "false");
      t.tabIndex = j === i ? 0 : -1;
    });
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { showPortfolio(i); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var n = (i + d + tabs.length) % tabs.length;
      tabs[n].focus();
      showPortfolio(n);
    });
  });
  showPortfolio(1);

  $("year").textContent = new Date().getFullYear();
})();
