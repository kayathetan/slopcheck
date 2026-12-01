(function () {
  const requests = {
    swap: {
      tone: "safe",
      site: "app.uniswap.org",
      chain: "Ethereum",
      verdict: "Looks as expected",
      sentence: "You’re swapping 0.5 ETH for about 1,742 USDC.",
      flows: [
        ["You send", "−0.5 ETH", "out"],
        ["You receive (at least)", "+1,733.20 USDC", "in"],
        ["Network fee", "≈ $1.84", ""],
      ],
      note: "Uniswap Universal Router, used by 4.1M wallets. No permissions left behind.",
      signlabel: "Sign swap",
      caption: "A normal swap: what leaves, what arrives, and nothing lingering afterwards.",
      raw: "0x3593564c000000000000000000000000000000000000000000000000000000000000006000000000000000000000000000000000000000000000000000000000000000a0000000000000000000000000000000000000000000000000000000006766f1d700000000000000000000000000000000000000000000000000000000000000020b000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000004000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000006f05b59d3b20000",
    },
    approve: {
      tone: "warn",
      site: "yield-boost.finance",
      chain: "Base",
      verdict: "Check this first",
      sentence: "You’re letting this site spend all of your USDC, now and later.",
      flows: [
        ["You send now", "Nothing", ""],
        ["Can spend later", "Unlimited USDC", "out"],
        ["Your USDC today", "$8,210.55", ""],
      ],
      note: "Contract deployed 9 days ago. You can cap this to the 250 USDC you meant to deposit.",
      signlabel: "Cap at 250 USDC and sign",
      caption: "Approvals move nothing today, which is why they’re easy to miss.",
      raw: "0x095ea7b3000000000000000000000000c8f3e4a1d2b09ab77e2f1c3b6e4d5a9f0b81e2d7ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    },
    listing: {
      tone: "danger",
      site: "claim-pudgy-mint.xyz",
      chain: "Ethereum",
      verdict: "Stopped: likely theft",
      sentence: "You’d be listing your Pudgy Penguin #4127 for sale at 0 ETH.",
      flows: [
        ["You lose", "Pudgy Penguin #4127", "out"],
        ["You receive", "0 ETH", ""],
        ["Buyer", "0x8f1a…e9c2 (reported 61 times)", ""],
      ],
      note: "This is an off-chain Seaport signature. It costs no gas, which is why it’s used in “free mint” scams.",
      signlabel: "Signing blocked",
      caption: "Signatures that cost nothing can still give everything away.",
      raw: "{\n  \"types\": { \"OrderComponents\": [ … ] },\n  \"primaryType\": \"OrderComponents\",\n  \"domain\": {\n    \"name\": \"Seaport\", \"version\": \"1.6\",\n    \"chainId\": 1,\n    \"verifyingContract\": \"0x0000000000000068F116a894984e2DB1123eB395\"\n  },\n  \"message\": {\n    \"offerer\": \"0x71C7656EC7ab88b098defB751B7401B5f6d8976F\",\n    \"offer\": [{ \"itemType\": \"2\", \"token\": \"0xBd3531dA5CF5857e7CfAA92426877b022e612cf8\",\n      \"identifierOrCriteria\": \"4127\", \"startAmount\": \"1\" }],\n    \"consideration\": [{ \"itemType\": \"0\", \"startAmount\": \"0\",\n      \"recipient\": \"0x8f1a03b6c7d2e4f51a9b0c3d8e7f6a5b4c3de9c2\" }],\n    \"startTime\": \"1764633600\", \"endTime\": \"1767225600\",\n    \"zone\": \"0x0000000000000000000000000000000000000000\",\n    \"salt\": \"0x3d958fe2000000000000000000000000000000000000000060f2a6c9d1b4e3a7\"\n  }\n}",
    },
  };

  const sheet = document.querySelector(".sheet");
  const field = (name) => document.querySelector(`[data-field="${name}"]`);
  const tabs = document.querySelectorAll(".demo-tabs [role=tab]");
  const views = document.querySelectorAll(".vt");
  const rawEl = document.querySelector(".raw");
  const plainEl = document.querySelector(".plain");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let typing = null;

  function typeSentence(el, text) {
    clearInterval(typing);
    if (reduce) { el.textContent = text; return; }
    let i = 0;
    el.textContent = "";
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.innerHTML = "&nbsp;";
    typing = setInterval(() => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) el.appendChild(cursor);
      else clearInterval(typing);
    }, 22);
  }

  function render(key, animate) {
    const r = requests[key];
    sheet.dataset.tone = r.tone;
    field("site").textContent = r.site;
    field("chain").textContent = r.chain;
    field("verdict").textContent = r.verdict;
    field("note").textContent = r.note;
    field("signlabel").textContent = r.signlabel;
    field("signlabel").disabled = r.tone === "danger";
    field("caption").textContent = r.caption;
    field("raw").textContent = r.raw;

    const dl = field("flows");
    dl.innerHTML = "";
    r.flows.forEach(([k, v, cls]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = v;
      if (cls) dd.className = cls;
      row.append(dt, dd);
      dl.appendChild(row);
    });

    if (animate) typeSentence(field("sentence"), r.sentence);
    else { clearInterval(typing); field("sentence").textContent = r.sentence; }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      render(tab.dataset.req, !plainEl.hidden);
    });
  });

  function setView(view) {
    views.forEach((v) => v.setAttribute("aria-pressed", String(v.dataset.view === view)));
    rawEl.hidden = view !== "raw";
    plainEl.hidden = view !== "plain";
    if (view === "plain") {
      const active = document.querySelector('.demo-tabs [aria-selected="true"]').dataset.req;
      typeSentence(field("sentence"), requests[active].sentence);
    }
  }
  views.forEach((v) => v.addEventListener("click", () => setView(v.dataset.view)));

  render("swap", true);
})();
