(function () {
  "use strict";

  var scents = [
    {
      id: "wet-slate",
      name: "Wet Slate",
      family: "Mineral · Green",
      liquid: "#7d8a8c",
      story: "The pavement after a summer downpour, still warm underneath. Cold stone, crushed leaves and a struck match somewhere down the street.",
      top: "Petrichor accord, black pepper, galbanum",
      heart: "Flint, violet leaf, geranium",
      base: "Haitian vetiver, cashmeran, ambrette seed",
      wear: "Close to the skin, 6–8 hours",
      price: "£135"
    },
    {
      id: "fig-ledger",
      name: "Fig Ledger",
      family: "Green · Woody",
      liquid: "#9aa27a",
      story: "Sap from a snapped fig leaf, the milky part. Then old paper and a pencil-cedar desk drawer that hasn't been opened in years.",
      top: "Fig leaf, bergamot, cardamom",
      heart: "Fig milk, coconut water, orris",
      base: "Virginia cedar, papyrus, white musk",
      wear: "Moderate, 8 hours",
      price: "£135"
    },
    {
      id: "late-orchard",
      name: "Late Orchard",
      family: "Fruity · Chypre",
      liquid: "#c99a52",
      story: "Windfall quince in October grass, half-gone in the sun. Hay bales, apricot-skinned osmanthus and damp moss on the orchard wall.",
      top: "Quince, pink grapefruit, clary sage",
      heart: "Osmanthus absolute, hay, immortelle",
      base: "Oakmoss (IFRA-compliant), labdanum, patchouli",
      wear: "Generous, 10+ hours",
      price: "£135"
    },
    {
      id: "salt-hymn",
      name: "Salt Hymn",
      family: "Aquatic · Powdery",
      liquid: "#b8b7ad",
      story: "A flint chapel on the Seven Sisters cliffs. Sea fennel growing in the wall, cold air, and the faint lipstick-iris smell of the pews.",
      top: "Sea fennel, sea salt accord, lemon",
      heart: "Iris pallida, ambrette, rice steam",
      base: "Driftwood, ambergris accord, benzoin",
      wear: "Soft and close, 6 hours",
      price: "£135"
    },
    {
      id: "ember-room",
      name: "Ember Room",
      family: "Smoky · Amber",
      liquid: "#6e3b2c",
      story: "The back room of a pub after closing. A banked fire, a pot of over-brewed black tea and a bowl of plums someone forgot about.",
      top: "Plum, saffron, pink pepper",
      heart: "Lapsang souchong, rose de mai, birch tar",
      base: "Labdanum, tonka, guaiac wood",
      wear: "Strong, all day and into the next",
      price: "£135"
    }
  ];

  var list = document.querySelector(".scent-list");
  var detail = document.getElementById("scent-detail");
  var heroLiquid = document.querySelector(".hero-bottle .liquid");
  var heroLabel = document.querySelector(".hero-bottle .label-sub");

  function bottleSVG(s) {
    return (
      '<svg viewBox="0 0 240 360" class="bottle" style="--liquid:' + s.liquid + '" aria-hidden="true">' +
      '<rect x="96" y="8" width="48" height="54" rx="4" class="cap"/>' +
      '<rect x="108" y="62" width="24" height="18" class="neck"/>' +
      '<rect x="30" y="80" width="180" height="264" rx="14" class="glass"/>' +
      '<rect x="40" y="150" width="160" height="184" rx="8" class="liquid"/>' +
      '<rect x="62" y="196" width="116" height="78" class="label"/>' +
      '<text x="120" y="232" class="label-name">ORIEL</text>' +
      '<text x="120" y="254" class="label-sub">' + s.name + ' · 50 ml</text>' +
      '<rect x="46" y="92" width="10" height="230" rx="5" class="shine"/>' +
      "</svg>"
    );
  }

  function renderList() {
    list.innerHTML = scents
      .map(function (s, i) {
        return (
          '<li role="presentation"><button type="button" role="tab" id="tab-' + s.id +
          '" aria-controls="scent-detail" aria-selected="false" data-index="' + i + '">' +
          '<span class="num">0' + (i + 1) + "</span>" +
          '<span class="name">' + s.name + "</span>" +
          '<span class="family">' + s.family + "</span>" +
          "</button></li>"
        );
      })
      .join("");
  }

  function select(i, focus) {
    var s = scents[i];
    var tabs = list.querySelectorAll("[role=tab]");
    tabs.forEach(function (t, j) {
      t.setAttribute("aria-selected", j === i ? "true" : "false");
      t.tabIndex = j === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();

    detail.setAttribute("aria-labelledby", "tab-" + s.id);
    detail.innerHTML =
      bottleSVG(s) +
      '<div class="fade-in">' +
      '<p class="meta">' + s.family + "</p>" +
      "<h3>" + s.name + "</h3>" +
      '<p class="story">' + s.story + "</p>" +
      '<dl class="notes">' +
      "<div><dt>Top</dt><dd>" + s.top + "</dd></div>" +
      "<div><dt>Heart</dt><dd>" + s.heart + "</dd></div>" +
      "<div><dt>Base</dt><dd>" + s.base + "</dd></div>" +
      "<div><dt>Wear</dt><dd>" + s.wear + "</dd></div>" +
      "</dl>" +
      '<div class="detail-foot"><span class="price">' + s.price + ' <span class="small">/ 50 ml</span></span>' +
      '<a class="btn btn-line" href="#discovery">Try it first in the set</a></div>' +
      "</div>";

    if (heroLiquid) heroLiquid.style.fill = s.liquid;
    if (heroLabel) heroLabel.textContent = s.name + " · 50 ml";
    var cap = document.querySelector(".hero-bottle figcaption");
    if (cap) cap.textContent = "Current batch of " + s.name + ", numbered by hand.";
  }

  renderList();
  select(0, false);

  list.addEventListener("click", function (e) {
    var btn = e.target.closest("[role=tab]");
    if (btn) select(Number(btn.dataset.index), false);
  });

  list.addEventListener("keydown", function (e) {
    var btn = e.target.closest("[role=tab]");
    if (!btn) return;
    var i = Number(btn.dataset.index);
    var n = scents.length;
    var next = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next !== null) {
      e.preventDefault();
      select(next, true);
    }
  });

  // Bag
  var bagCount = 0;
  var bag = document.querySelector(".bag span");
  var addBtn = document.getElementById("add-set");
  var addStatus = document.getElementById("add-status");
  addBtn.addEventListener("click", function () {
    bagCount += 1;
    bag.textContent = "(" + bagCount + ")";
    bag.setAttribute("aria-label", bagCount + (bagCount === 1 ? " item" : " items"));
    addStatus.textContent =
      bagCount === 1
        ? "Added. Sets ship from Lewes within two working days."
        : "Added — you now have " + bagCount + " sets in your bag.";
  });

  // Newsletter
  var form = document.getElementById("newsletter");
  var email = document.getElementById("email");
  var status = document.getElementById("newsletter-status");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!email.checkValidity() || !email.value.trim()) {
      status.textContent = "That email address doesn't look quite right.";
      email.focus();
      return;
    }
    status.textContent = "Thank you. The next letter goes out when Batch 42 is bottled.";
    form.reset();
  });
})();
