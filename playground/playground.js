(() => {
  const el = (id) => document.getElementById(id);
  const enc = new TextEncoder();
  const dec = new TextDecoder();

  let wasm = null;
  let mem = null;

  function initTheme() {
    const btn = el("theme-toggle");
    function apply(t) {
      document.documentElement.setAttribute("data-theme", t);
      const dark = t === "dark";
      btn.textContent = dark ? "Pakisjaya (Light)" : "Sanggabuana (Dark)";
      btn.setAttribute("aria-pressed", String(dark));
      try { localStorage.setItem("kwj-theme", t); } catch (_) {}
    }
    let saved = "";
    try { saved = localStorage.getItem("kwj-theme") || ""; } catch (_) {}
    const darkPref = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    apply(saved === "dark" || saved === "light" ? saved : darkPref ? "dark" : "light");
    btn.addEventListener("click", () => apply(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"));
  }

  function writeCstr(str) {
    const bytes = enc.encode(String(str ?? "") + "\0");
    const ptr = wasm.__w_alloc(BigInt(bytes.length));
    new Uint8Array(mem.buffer).set(bytes, Number(ptr));
    return ptr;
  }

  function readCstr(ptr) {
    const u8 = new Uint8Array(mem.buffer);
    let start = Number(ptr);
    let end = start;
    while (end < u8.length && u8[end] !== 0) end++;
    return dec.decode(u8.subarray(start, end));
  }

  function shannonEntropy(text) {
    if (!text) return 0;
    const freq = new Map();
    for (const ch of text) freq.set(ch, (freq.get(ch) || 0) + 1);
    let h = 0;
    const n = text.length;
    for (const c of freq.values()) {
      const p = c / n;
      h -= p * Math.log2(p);
    }
    return h;
  }

  function packSiluman() {
    if (!wasm) return;
    const m0 = el("s-m0").value;
    const k0 = el("s-k0").value;
    const m1 = el("s-m1").value;
    const k1 = el("s-k1").value;
    const m2 = el("s-m2").value;
    const k2 = el("s-k2").value;
    const nonceStr = `pg-nonce|${m0}|${m1}|${m2}|${Date.now()}`;
    const nonce = wasm.semu_hash_bytes(wasm.str_to_bytes(writeCstr(nonceStr)), 8n);
    const blob = readCstr(
      wasm.siluman_pack(
        writeCstr(m0), writeCstr(k0),
        writeCstr(m1), writeCstr(k1),
        writeCstr(m2), writeCstr(k2),
        nonce
      )
    );
    el("s-blob").value = blob;
    el("s-output").textContent =
      `Packed 3 independent messages into 1 opaque 128-byte (${blob.length}-hex) blob.\n` +
      `Now try opening it with "${k0}", "${k1}", "${k2}", or any wrong key like "hacker".`;
  }

  function openSiluman() {
    if (!wasm) return;
    const blob = el("s-blob").value.trim();
    const key = el("s-try-key").value;
    if (!blob) packSiluman();
    const activeBlob = el("s-blob").value.trim();
    const result = readCstr(wasm.siluman_open(writeCstr(activeBlob), writeCstr(key)));
    const sc = Number(wasm.ai_secret_score(writeCstr(result)));
    el("s-output").textContent =
      `open(key="${key}") ->\n${result}\n\n` +
      `Heuristic suspicion score: ${sc}/100 | Shannon entropy: ${shannonEntropy(result).toFixed(3)} bits/char`;
  }

  function runFatamorgana() {
    if (!wasm) return;
    const key = el("f-key").value;
    const d0 = readCstr(wasm.fatamorgana_doc(writeCstr(key), 0n));
    const d1 = readCstr(wasm.fatamorgana_doc(writeCstr(key), 1n));
    const d2 = readCstr(wasm.fatamorgana_doc(writeCstr(key), 2n));
    el("f-output").textContent =
      `World seed key: "${key}"\n\n` +
      `doc0 (chat)     : ${d0}\n` +
      `doc1 (reply)    : ${d1}\n` +
      `doc2 (calendar) : ${d2}`;
  }

  function runCermin() {
    if (!wasm) return;
    const realMsg = el("c-msg").value;
    const realScore = Number(wasm.ai_secret_score(writeCstr(realMsg)));
    const realEnt = shannonEntropy(realMsg);
    const n = 100;
    let outByHeur = 0;
    let outByEnt = 0;
    let sumHeur = 0;
    let sumEnt = 0;
    let sample = "";
    const pkt = readCstr(wasm.semu_hash_hex(writeCstr(`CERMIN-PG|${realMsg}`), 16n));
    for (let i = 0; i < n; i++) {
      const bait = readCstr(wasm.cermin_bait(writeCstr(`guess_${i}`), writeCstr(pkt)));
      const sc = Number(wasm.ai_secret_score(writeCstr(bait)));
      const ent = shannonEntropy(bait);
      sumHeur += sc;
      sumEnt += ent;
      if (sc > realScore) outByHeur++;
      if (ent > realEnt) outByEnt++;
      if (i === 0) sample = bait;
    }
    el("c-output").textContent =
      `Real message : "${realMsg}"\n` +
      `  Heuristic score : ${realScore}/100\n` +
      `  Shannon entropy : ${realEnt.toFixed(3)} bits/char\n\n` +
      `Sample CERMIN bait :\n  ${sample}\n\n` +
      `Against ${n} wrong-key baits:\n` +
      `  Heuristic rank : #${outByHeur + 1} of ${n + 1} (avg bait ${(sumHeur / n).toFixed(1)}/100)\n` +
      `  Entropy rank   : #${outByEnt + 1} of ${n + 1} (avg bait ${(sumEnt / n).toFixed(3)} bits/char)`;
  }

  function runHash() {
    if (!wasm) return;
    const txt = el("h-input").value;
    const digest = readCstr(wasm.semu_hash_hex(writeCstr(txt), 32n));
    el("h-output").textContent = `SEMU-Hash-256("${txt}")\n= ${digest}`;
  }

  function wireTabs() {
    const tabs = [
      { btn: el("pg-tab-siluman"), panel: el("panel-siluman") },
      { btn: el("pg-tab-fata"), panel: el("panel-fata") },
      { btn: el("pg-tab-cermin"), panel: el("panel-cermin") },
      { btn: el("pg-tab-hash"), panel: el("panel-hash") },
    ];
    tabs.forEach((t) => {
      t.btn.addEventListener("click", () => {
        tabs.forEach((o) => {
          const active = o === t;
          o.btn.classList.toggle("active", active);
          o.btn.setAttribute("aria-selected", String(active));
          o.panel.hidden = !active;
        });
      });
    });
  }

  function enableControls() {
    ["s-pack-btn", "s-open-btn", "f-gen-btn", "c-run-btn", "h-run-btn"].forEach((id) => {
      el(id).disabled = false;
    });
  }

  async function boot() {
    initTheme();
    wireTabs();
    el("s-pack-btn").addEventListener("click", packSiluman);
    el("s-open-btn").addEventListener("click", openSiluman);
    el("f-gen-btn").addEventListener("click", runFatamorgana);
    el("c-run-btn").addEventListener("click", runCermin);
    el("h-run-btn").addEventListener("click", runHash);

    const status = el("wasm-status");
    try {
      const res = await fetch("/playground/semu.wasm");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const bytes = await res.arrayBuffer();
      const imports = {
        env: {
          print_i64: () => {},
          print_str: () => {},
          exit: (c) => { throw new Error(`WASM exit ${c}`); },
          fs_append: () => 0n,
          time_ms: () => BigInt(Date.now()),
          env_get: () => 0n,
        },
      };
      const { instance } = await WebAssembly.instantiate(bytes, imports);
      wasm = instance.exports;
      mem = instance.exports.memory;
      enableControls();
      status.textContent = `Ready: semu.wasm loaded (${bytes.byteLength.toLocaleString()} bytes, running locally in WebAssembly).`;
      packSiluman();
      runFatamorgana();
      runHash();
    } catch (err) {
      status.textContent = `Could not load semu.wasm (${err.message}).`;
    }
  }

  boot();
})();
