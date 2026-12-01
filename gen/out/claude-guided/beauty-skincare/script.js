(function () {
  // Oxidation ramp: fresh straw -> amber -> brown.
  var stops = [
    [0.00, [241, 227, 154]],
    [0.35, [235, 196, 97]],
    [0.60, [194, 122, 44]],
    [0.85, [122, 65, 25]],
    [1.00, [90, 47, 18]]
  ];

  function colourAt(t) {
    t = Math.max(0, Math.min(1, t));
    for (var i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        var a = stops[i - 1], b = stops[i];
        var k = (t - a[0]) / (b[0] - a[0]);
        var c = a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * k); });
        return "rgb(" + c.join(",") + ")";
      }
    }
    return "rgb(" + stops[stops.length - 1][1].join(",") + ")";
  }

  function describe(t) {
    if (t < 0.18) return "Pale straw. Fresh.";
    if (t < 0.45) return "Deeper yellow. Starting to oxidise.";
    if (t < 0.72) return "Amber. Losing strength.";
    return "Brown. Mostly oxidised.";
  }

  var range = document.getElementById("days");
  var out = document.getElementById("days-out");
  var liquidA = document.getElementById("liquid-a");
  var liquidB = document.getElementById("liquid-b");
  var stateA = document.getElementById("state-a");
  var stateB = document.getElementById("state-b");
  var nameB = document.getElementById("name-b");

  // 30 ml bottle, ~0.5 ml/day: empties around day 60.
  var BOTTLE_TOP = 100, BOTTLE_BOTTOM = 250;
  var VIAL_TOP = 96, VIAL_BOTTOM = 250;

  function setLevel(el, top, bottom, fraction) {
    var h = (bottom - top) * fraction;
    el.setAttribute("y", bottom - h);
    el.setAttribute("height", h);
  }

  function update() {
    var day = Number(range.value);
    out.textContent = day;

    // Typical bottle: opened day 1, oxidises over ~70 days, empties around day 60.
    var tA = (day - 1) / 70;
    var leftA = Math.max(0, 1 - (day - 1) / 60);
    liquidA.style.fill = colourAt(tA);
    if (leftA <= 0) {
      setLevel(liquidA, BOTTLE_TOP, BOTTLE_BOTTOM, 0.04);
      stateA.textContent = "Empty, or a brown last few drops.";
    } else {
      setLevel(liquidA, BOTTLE_TOP, BOTTLE_BOTTOM, 0.04 + leftA * 0.96);
      stateA.textContent = describe(tA);
    }

    // Twofold: a new vial every 21 days; each only ever gets three weeks old.
    var vial = Math.min(4, Math.floor((day - 1) / 21) + 1);
    var dayInVial = (day - 1) - (vial - 1) * 21;
    var tB = (dayInVial / 21) * 0.2;
    liquidB.style.fill = colourAt(tB);
    setLevel(liquidB, VIAL_TOP, VIAL_BOTTOM, 1 - (dayInVial / 21) * 0.85);
    nameB.textContent = "Twofold, vial " + vial + " of 4";
    stateB.textContent = dayInVial === 0 && day > 1
      ? "Just mixed. Pale straw."
      : describe(tB);
  }

  range.addEventListener("input", update);
  update();

  // Buy panel
  var form = document.getElementById("buy-form");
  var btn = document.getElementById("buy-btn");
  var status = document.getElementById("buy-status");

  function selected() { return form.querySelector('input[name="plan"]:checked'); }

  form.addEventListener("change", function () {
    btn.textContent = "Add to bag, $" + selected().dataset.price;
    status.textContent = "";
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var plan = selected().value === "repeat"
      ? "A box every 12 weeks"
      : "One box";
    status.textContent = "Added to bag: " + plan + ", $" + selected().dataset.price + ".";
  });
})();
