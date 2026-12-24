(() => {
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nm = p => p.bijnaam ? p.bijnaam + " (" + p.naam + ")" : p.naam;   // bijnaam eerst, echte naam tussen haakjes
const HOST = new URLSearchParams(location.search).has("host");
const SYM = ["⭐", "🎄", "🔔", "❄️"];
const bewaar = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
let Q, hostId, geluidAan = true;
if (HOST) document.body.classList.add("host");
if (new URLSearchParams(location.search).get("wow") !== "0") document.body.classList.add("wow");   // wow-stijl staat aan; uitzetten met ?wow=0
const duurVan = t => !t ? 0 : t.type === "stem" ? 15000 : t.type === "spel" ? (t.duur || 20000) : 20000;
const isOver = (t, sp) => t.type === "keuze" && (t.over || []).includes(sp);
const stemOpties = QQ => [...QQ.spelers, Object.assign({}, QQ.host, { id: "host" })];
const kies1 = l => l[Math.floor(Math.random() * l.length)];

/* ---------- geluid, trillen, scherm wakker ---------- */
let ac;
const toon = (f, d = .12, type = "sine", v = .12, wacht = 0) => {
  if (!geluidAan) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wacht; o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {}
};
const klank = { goed: () => [523, 659, 784, 1047].forEach((f, n) => toon(f, .16, "triangle", .13, n * .07)), fout: () => { toon(220, .2, "sawtooth", .07); toon(165, .28, "sawtooth", .07, .12); }, tik: () => toon(880, .04, "square", .04), tel: n => toon(n <= 1 ? 880 : 587, .14, "triangle", .12), eind: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, n) => toon(f, .2, "triangle", .13, n * .11)), binnen: () => { toon(660, .1, "triangle", .1); toon(990, .14, "triangle", .1, .09); }, plop: () => toon(1200, .06, "sine", .1), boing: () => { toon(300, .12, "sine", .1); toon(200, .16, "sine", .1, .08); } };
$("geluid").onclick = () => { geluidAan = !geluidAan; $("geluid").textContent = geluidAan ? "🔔" : "🔕"; };
const tril = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const wakker = async () => { try { if ("wakeLock" in navigator && document.visibilityState === "visible") await navigator.wakeLock.request("screen"); } catch (e) {} };
document.addEventListener("visibilitychange", wakker); document.addEventListener("pointerdown", wakker, { once: true });

/* ---------- sneeuw en confetti ---------- */
const sc = $("sneeuw"), sx = sc.getContext("2d"), cc = $("confetti"), cx = cc.getContext("2d"); let vlok = [], snip = [];
const maat = () => [sc, cc].forEach(c => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; }); maat(); addEventListener("resize", maat);
const rustig = matchMedia("(prefers-reduced-motion:reduce)").matches;
for (let n = 0; n < (rustig ? 0 : 70); n++) vlok.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3, s: .0006 + Math.random() * .0016, w: Math.random() * 6.3 });
const tikken = [];
const teken = t => {
  const W = sc.width, H = sc.height, d = devicePixelRatio; sx.clearRect(0, 0, W, H); sx.fillStyle = "#fff";
  for (const v of vlok) { v.y += v.s; if (v.y > 1.02) { v.y = -.02; v.x = Math.random(); } sx.globalAlpha = .3 + v.r / 6; sx.beginPath(); sx.arc((v.x + Math.sin(t / 1400 + v.w) * .012) * W, v.y * H, v.r * d, 0, 6.3); sx.fill(); }
  cx.clearRect(0, 0, W, H); snip = snip.filter(s => s.l > 0);
  for (const s of snip) { s.vy += .25 * d; s.x += s.vx; s.y += s.vy; s.h += s.vh; s.l--; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.h); cx.globalAlpha = Math.min(1, s.l / 30); cx.fillStyle = s.k; cx.fillRect(-s.b / 2, -s.b / 4, s.b, s.b / 2); cx.restore(); }
  for (const f of tikken) f(); requestAnimationFrame(teken);
}; requestAnimationFrame(teken);
const confetti = (aantal = 90, x = .5, y = .45) => { if (rustig) return; const d = devicePixelRatio, kl = ["#f6c453", "#e8556d", "#59c9a5", "#3fa7d6", "#fff6e4", "#b07cd8"];
  for (let n = 0; n < aantal; n++) { const a = Math.random() * 6.3, v = (4 + Math.random() * 11) * d; snip.push({ x: x * cc.width, y: y * cc.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7 * d, h: Math.random() * 6, vh: (Math.random() - .5) * .5, b: (6 + Math.random() * 8) * d, k: kl[n % kl.length], l: 70 + Math.random() * 50 }); } };

/* ---------- familiecode ---------- */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ontsleutel = async code => {
  const I = window.INHOUD, enc = new TextEncoder(), salt = b64(I.salt);
  const basis = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey"]);
  const sleutel = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: I.it || 150000, hash: "SHA-256" }, basis, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const tekst = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(I.iv) }, sleutel, b64(I.data)));
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("kamer:" + code + ":" + I.salt)));
  return { Q: JSON.parse(tekst), kamer: "zkq-" + [...h.slice(0, 9)].map(x => x.toString(16).padStart(2, "0")).join("") };
};
let invoer = ""; const LEN = (window.INHOUD && window.INHOUD.len) || 4;
$("stippen").innerHTML = "<i></i>".repeat(LEN); $("code-tekst").textContent = "Tik de " + LEN + " cijfers in die je net hebt gehoord.";
const stippen = () => [...$("stippen").children].forEach((s, n) => s.classList.toggle("vol", n < invoer.length));
const probeer = async code => {
  $("code-tekst").textContent = "Even geduld, het slot gaat open";
  try { const r = await ontsleutel(code); Q = r.Q; hostId = Q._kamer ? "zkq-" + Q._kamer : r.kamer; if (Q._sleutel) msgKey = await crypto.subtle.importKey("raw", b64(Q._sleutel), "AES-GCM", false, ["encrypt", "decrypt"]); bewaar.set("kq-code", code); klank.goed(); begin(); }
  catch (e) { klank.fout(); tril(160); $("stippen").classList.add("mis"); $("code-tekst").textContent = "Die code klopt niet. Probeer het nog een keer."; setTimeout(() => { $("stippen").classList.remove("mis"); invoer = ""; stippen(); }, 500); bewaar.set("kq-code", null); }
};
["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].forEach(t => { const b = document.createElement("button"); b.textContent = t; if (!t) b.className = "leeg";
  b.onclick = () => { if (t === "⌫") invoer = invoer.slice(0, -1); else if (invoer.length < LEN) invoer += t; klank.tik(); stippen(); if (invoer.length === LEN) probeer(invoer); }; $("toetsen").appendChild(b); });
addEventListener("keydown", e => { if (Q) return; if (/^\d$/.test(e.key) && invoer.length < LEN) { invoer += e.key; stippen(); if (invoer.length === LEN) probeer(invoer); } else if (e.key === "Backspace") { invoer = invoer.slice(0, -1); stippen(); } });

/* ---------- doorgeefdienst (MQTT over websocket): werkt op elk netwerk, berichten zijn versleuteld ---------- */
const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"], P2P = !new URLSearchParams(location.search).has("zonderp2p");
let msgKey = null; const utf = new TextEncoder(), ftu = new TextDecoder();
const versleutel = async obj => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, msgKey, utf.encode(JSON.stringify(obj)))), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return u; };
const ontcijfer = async u => JSON.parse(ftu.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, msgKey, u.slice(12))));
const lenv = n => { const o = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; o.push(b); } while (n > 0); return o; };
const mstr = t => { const b = utf.encode(t); return [b.length >> 8, b.length & 255, ...b]; };
class Relais {
  constructor(luister, opBericht, opKlaar) { this.luister = luister; this.op = opBericht; this.opKlaar = opKlaar || (() => {}); this.ws = []; this.dicht = false; BROKERS.forEach((u, k) => this.open(u, k)); }
  open(url, k) { if (this.dicht || !msgKey) return; let ws; try { ws = new WebSocket(url, "mqtt"); } catch (e) { setTimeout(() => this.open(url, k), 3000); return; }
    ws.binaryType = "arraybuffer"; this.ws[k] = ws; let buf = new Uint8Array(0), ping;
    ws.onopen = () => { const vh = [...mstr("MQTT"), 4, 2, 0, 30], pl = mstr("kq" + Math.random().toString(36).slice(2, 12)); ws.send(new Uint8Array([0x10, ...lenv(vh.length + pl.length), ...vh, ...pl])); };
    ws.onmessage = e => { const nw = new Uint8Array(e.data), samen = new Uint8Array(buf.length + nw.length); samen.set(buf); samen.set(nw, buf.length); buf = samen;
      for (;;) { if (buf.length < 2) return; let len = 0, mul = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128); if (buf.length < i + len) return;
        const type = buf[0] >> 4, qos = (buf[0] >> 1) & 3, pk = buf.slice(i, i + len); buf = buf.slice(i + len);
        if (type === 2 && pk[1] === 0) { const t = mstr(this.luister); ws.send(new Uint8Array([0x82, ...lenv(2 + t.length + 1), 0, 1, ...t, 0])); ws.klaar = true; ping = setInterval(() => { try { ws.send(new Uint8Array([0xC0, 0])); } catch (x) {} }, 20000); this.opKlaar(); }
        else if (type === 3) { const tl = (pk[0] << 8) | pk[1], data = pk.slice(2 + tl + (qos ? 2 : 0)); if (data.length > 12) ontcijfer(data).then(d => this.op(d)).catch(() => {}); } } };
    ws.onclose = () => { clearInterval(ping); if (!this.dicht) setTimeout(() => this.open(url, k), 2000); }; ws.onerror = () => { try { ws.close(); } catch (x) {} }; }
  stuur(topic, obj, bewaar) { if (!msgKey) return; versleutel(obj).then(u => { const t = mstr(topic), pkt = new Uint8Array([0x30 | (bewaar ? 1 : 0), ...lenv(t.length + u.length), ...t, ...u]); this.ws.forEach(w => { if (w && w.readyState === 1 && w.klaar) { try { w.send(pkt); } catch (x) {} } }); }).catch(() => {}); }
  open_() { return this.ws.some(w => w && w.readyState === 1 && w.klaar); }
  sluit() { this.dicht = true; this.ws.forEach(w => { try { w && w.close(); } catch (x) {} }); }
}
const onderwerp = wie => "zkq/" + hostId + "/" + wie;

/* ---------- het spel: draait op de laptop, of op de telefoon bij los spelen ---------- */
class Spel {
  constructor(Q, zend, sleutel, solo) {
    this.solo = !!solo; this.Q = Q; this.zend = zend; this.sleutel = sleutel; this.gezienOp = {}; this.online = []; this.timer = null;
    const leeg = { fase: "lobby", i: -1, startOp: 0, scores: {}, antw: {}, stem: {}, spel: {}, reeks: {}, beste: {}, goedN: {}, snelst: {} };
    let oud = null; try { oud = sleutel && JSON.parse(bewaar.get(sleutel)); } catch (e) {}
    this.s = oud && oud.n === Q.vragen.length && oud.stem ? oud : leeg; this.s.n = Q.vragen.length;
    Q.spelers.forEach(p => { for (const k of ["scores", "reeks", "beste", "goedN", "spel"]) if (this.s[k][p.id] == null) this.s[k][p.id] = 0; });
    if (this.s.fase === "vraag") { delete this.s.antw[this.s.i]; this.plan(3500); }
    this.hart = setInterval(() => { this.kijk(); this.zend(this.staat()); }, 2500);
  }
  t() { return this.Q.vragen[this.s.i]; }
  over(t, sp) { return !this.solo && isOver(t, sp); }
  staat() { const s = this.s, t = this.t(), toonUit = (s.fase === "uitslag" || s.fase === "eind") && t && t.type !== "kaart";
    return { t: "staat", nu: Date.now(), fase: s.fase, i: s.i, startOp: s.startOp, duur: duurVan(t), online: this.online, scores: s.scores, binnen: Object.keys(s.antw[s.i] || {}),
      uitslag: toonUit ? { goed: t.goed, per: s.antw[s.i] || {}, stem: s.stem[s.i] || null } : null,
      eind: s.fase === "eind" ? { tot: s.i, goedN: s.goedN, beste: s.beste, snelst: s.snelst, badges: this.badges() } : null }; }
  meld() { if (this.sleutel) bewaar.set(this.sleutel, JSON.stringify(this.s)); this.zend(this.staat()); }
  kijk() { const nu = Date.now(), on = this.Q.spelers.map(p => p.id).filter(id => nu - (this.gezienOp[id] || 0) < 9000); if (on.join() !== this.online.join()) { this.online = on; return true; } return false; }
  gezien(sp) { if (!sp) return; this.gezienOp[sp] = Date.now(); if (this.kijk()) this.meld(); }
  weg(sp) { this.gezienOp[sp] = 0; if (this.kijk()) this.meld(); }
  plan(wacht, naUitleg) { const s = this.s; clearTimeout(this.timer);
    while (this.solo && this.t() && this.t().type === "stem") s.i++;
    const t = this.t(); if (!t) { s.fase = "eind"; return this.meld(); }
    if (t.type === "kaart") { s.fase = "kaart"; return this.meld(); }
    if (t.type === "spel" && !naUitleg) { s.fase = "uitleg"; return this.meld(); }
    if (t.type === "spel") wacht = 6000;
    s.fase = "vraag"; s.startOp = Date.now() + wacht; s.antw[s.i] = {}; this.timer = setTimeout(() => this.sluit(), wacht + duurVan(t) + (t.type === "spel" ? 3000 : 700)); this.meld(); }
  start() { if (this.s.fase !== "lobby") return; this.s.fase = "intro"; this.meld(); }
  begin() { if (this.s.fase !== "intro") return; this.s.i = 0; this.plan(5000); }
  antwoord(sp, i, keuze) { const s = this.s, t = this.Q.vragen[i]; if (s.fase !== "vraag" || i !== s.i || !sp || !t || t.type === "kaart" || s.antw[i][sp] || this.over(t, sp)) return;
    const ms = Date.now() - s.startOp, D = duurVan(t);
    if (t.type === "spel") { if (ms < 0 || ms > D + 3500) return; s.antw[i][sp] = { score: Math.max(0, Math.round(+keuze || 0)) }; }
    else if (t.type === "stem") { if (ms < -300 || ms > D + 1500) return; s.antw[i][sp] = { keuze: +keuze }; }
    else { if (ms < -300 || ms > D + 1500) return; const tijd = Math.max(0, Math.min(D, ms)), goed = keuze === t.goed; let punten = 0;
      if (goed) { s.reeks[sp]++; s.beste[sp] = Math.max(s.beste[sp], s.reeks[sp]); s.goedN[sp]++; if (s.snelst[sp] == null || tijd < s.snelst[sp]) s.snelst[sp] = tijd; punten = (500 + Math.round(500 * (1 - tijd / D)) + Math.min(s.reeks[sp] - 1, 5) * 100) * (t.dubbel ? 2 : 1); } else s.reeks[sp] = 0;
      s.antw[i][sp] = { keuze, ms: tijd, punten, goed, reeks: s.reeks[sp] }; s.scores[sp] += punten; }
    const nodig = this.online.filter(id => !this.over(t, id)); if (nodig.length && nodig.every(id => s.antw[i][id])) setTimeout(() => this.sluit(), 500); else this.meld(); }
  sluit() { const s = this.s; if (s.fase !== "vraag") return; clearTimeout(this.timer); const t = this.t(), a = s.antw[s.i], P = this.Q.spelers;
    if (t.type === "keuze") { const wel = Object.values(a), gem = wel.length ? Math.round(wel.reduce((x, y) => x + y.punten, 0) / wel.length) : 0;
      P.forEach(p => { if (a[p.id]) return; if (this.over(t, p.id)) { a[p.id] = { zelf: true, punten: gem }; s.scores[p.id] += gem; } else { a[p.id] = { keuze: -1, punten: 0, goed: false, reeks: 0 }; s.reeks[p.id] = 0; } }); }
    else if (t.type === "stem") { const tel = stemOpties(this.Q).map(() => 0); P.forEach(p => { if (a[p.id] && tel[a[p.id].keuze] != null) tel[a[p.id].keuze]++; });
      const max = Math.max(...tel), top = max > 0 ? tel.map((v, k) => v === max ? k : -1).filter(k => k >= 0) : [];
      P.forEach(p => { if (!a[p.id]) { a[p.id] = { keuze: -1, punten: 0 }; return; } const mee = top.includes(a[p.id].keuze); a[p.id].goed = mee; a[p.id].punten = mee ? 600 : 200; s.scores[p.id] += a[p.id].punten; });
      const O = stemOpties(this.Q), bonus = t.winnaar ? top.map(k => O[k]).filter(o => o.id !== "host") : [];   // winnaar: extra punten voor wie de meeste stemmen kreeg
      bonus.forEach(o => { if (!a[o.id]) a[o.id] = { keuze: -1, punten: 0 }; a[o.id].punten += t.winnaar; a[o.id].bonus = t.winnaar; s.scores[o.id] += t.winnaar; });
      s.stem[s.i] = { tel, top, bonus: bonus.map(o => o.id) }; }
    else { const max = Math.max(0, ...P.map(p => a[p.id] ? a[p.id].score : 0));
      P.forEach(p => { if (!a[p.id]) a[p.id] = { score: 0 }; const sc = a[p.id].score; a[p.id].punten = sc > 0 && max > 0 ? Math.round(200 + 600 * sc / max) : 0; s.scores[p.id] += a[p.id].punten; s.spel[p.id] += a[p.id].punten; }); }
    s.fase = "uitslag"; this.meld(); }
  volgende() { const s = this.s; if (s.fase === "uitleg") return this.plan(6000, true); if (s.fase !== "uitslag" && s.fase !== "kaart") return; if (s.i + 1 < this.Q.vragen.length) { s.i++; this.plan(3500); } else { s.fase = "eind"; this.meld(); } }
  stop() { const s = this.s; if (s.fase === "lobby" || s.fase === "eind") return; clearTimeout(this.timer); if (s.fase === "vraag") this.sluit(); s.fase = "eind"; this.meld(); }   // spelleider stopt eerder: lopende vraag telt nog mee, dan podium en kaarten
  opnieuw() { clearTimeout(this.timer); const s = this.s; Object.assign(s, { fase: "lobby", i: -1, startOp: 0, antw: {}, stem: {}, snelst: {} }); this.Q.spelers.forEach(p => { for (const k of ["scores", "reeks", "beste", "goedN", "spel"]) s[k][p.id] = 0; }); this.meld(); }
  badges() {
    const s = this.s, P = this.Q.spelers, V = this.Q.vragen, ids = P.map(p => p.id), uit = {}, stat = {}, D = 20000;
    ids.forEach(id => { uit[id] = []; stat[id] = { tijd: [], nip: 0, kudde: 0, eigen: 0, laat: 0, jk: 0 }; });
    const tot = {}; ids.forEach(id => tot[id] = 0); const rangNa = [];
    V.forEach((q, i) => { const a = s.antw[i]; if (!a || q.type === "kaart") return; ids.forEach(id => { if (a[id]) tot[id] += a[id].punten || 0; });
      rangNa.push(Object.fromEntries([...ids].sort((x, y) => tot[y] - tot[x]).map((id, n) => [id, n])));
      if (q.type !== "keuze") return; const echt = ids.filter(id => a[id] && !a[id].zelf && a[id].keuze >= 0);
      ids.forEach(id => { const x = a[id]; if (!x || x.zelf) return; if (x.keuze < 0) { stat[id].laat++; return; } stat[id].tijd.push(x.ms); if (x.ms >= D - 3000) stat[id].nip++; if (x.goed && q.ronde === "jk") stat[id].jk++;
        const zelfde = echt.filter(o => o !== id && a[o].keuze === x.keuze).length, anderen = echt.length - 1;
        if (anderen >= 1 && zelfde === 0) stat[id].eigen++; if (anderen >= 2 && zelfde >= anderen / 2) stat[id].kudde++; }); });
    const eind = rangNa[rangNa.length - 1] || {}, kandidaat = [];
    const beste = (naam, waarde, hoogWint = true, min = 1e-9) => { const w = ids.map(id => [id, waarde(id)]).filter(([, v]) => v != null && (hoogWint ? v >= min : true)); if (!w.length) return;
      const top = hoogWint ? Math.max(...w.map(x => x[1])) : Math.min(...w.map(x => x[1])); w.filter(x => x[1] === top).forEach(([id]) => kandidaat.push([id, naam])); };
    const gem = id => stat[id].tijd.length ? stat[id].tijd.reduce((a, b) => a + b, 0) / stat[id].tijd.length : null;
    if (ids.length) kandidaat.push([ids.slice().sort((x, y) => s.scores[y] - s.scores[x])[0], "🏆 Kerstkampioen"]);
    beste("🇯🇵🇰🇷 Japan-Korea-expert", id => stat[id].jk, true, 1);
    beste("🎮 Gamekampioen", id => s.spel[id], true, 1);
    P.forEach(x => { const qs = V.map((q, i) => [q, i]).filter(([q]) => q.type === "keuze" && (q.over || []).includes(x.id)); if (!qs.length) return;
      beste("💛 Kent " + nm(x) + " het best", id => id === x.id ? null : qs.filter(([q, i]) => s.antw[i] && s.antw[i][id] && s.antw[i][id].goed).length, true, 1); });
    beste("⚡ Snelste vinger", id => s.snelst[id], false);
    beste("🔥 Op dreef", id => s.beste[id], true, 2);
    beste("🎯 Scherpschutter", id => s.goedN[id], true, 1);
    beste("🎢 Comeback", id => rangNa.length > 1 ? rangNa[0][id] - eind[id] : null, true, 1);
    beste("🦄 Eigenwijs", id => stat[id].eigen, true, 1);
    beste("🐑 Kuddedier", id => stat[id].kudde, true, 1);
    beste("⏳ Op het nippertje", id => stat[id].nip, true, 1);
    beste("🐢 Slakkenpost", id => gem(id), true, 1);
    beste("😴 Wekkertje", id => stat[id].laat, true, 1);
    const gegeven = new Set();
    kandidaat.forEach(([id, naam]) => { if (uit[id].length < 2 && !(gegeven.has(naam) && !naam.startsWith("💛"))) { uit[id].push(naam); gegeven.add(naam); } });
    const reserve = ["🎄 Kerstgeest", "🍪 Gingerbread-held", "🎁 Cadeautje voor de moeite", "⭐ Gezelligste deelnemer"]; let r = 0;
    ids.forEach(id => { while (uit[id].length < 2) uit[id].push(reserve[r++ % reserve.length]); });
    const b = {}; P.forEach(p => b[p.id] = [p.badge, ...uit[p.id]].filter(Boolean)); return b; }
}

/* ---------- gedeelde bouwstenen ---------- */
const rangorde = scores => Q.spelers.map(p => ({ p, sc: scores[p.id] || 0 })).sort((a, b) => b.sc - a.sc);
const bolHtml = (p, extra = "") => `<div class="bol ${extra}" style="--k:${p.kleur}">${EMB(p.embleem)}</div>`;
const miniHtml = p => `<span class="mini" style="--k:${p.kleur}">${EMB(p.embleem)}</span>`;
const chipHtml = (p, aan) => `<div class="chip ${aan ? "aan" : ""}">${bolHtml(p)}${esc(nm(p))}</div>`;
const optiesHtml = (q, klasse = "") => `<div class="opties ${klasse}">${q.opties.map((o, n) => `<button class="optie" data-n="${n}"><em>${SYM[n]}</em><span>${esc(o)}</span><span class="wie"></span></button>`).join("")}</div>`;
const stemHtml = (klasse = "") => `<div class="stemgrid ${klasse}">${stemOpties(Q).map((p, n) => `<button class="stemknop" data-n="${n}" style="--k:${p.kleur}">${bolHtml(p)}<b>${esc(p.bijnaam || p.naam)}</b>${p.bijnaam ? `<small class="echt">(${esc(p.naam)})</small>` : ""}<span class="tel"></span><span class="wie"></span></button>`).join("")}</div>`;
const klokHtml = r => { const C = (2 * Math.PI * r).toFixed(1), m = r + 4; return `<div class="klok" id="klok"><svg width="100%" height="100%" viewBox="0 0 ${m * 2} ${m * 2}"><circle class="spoor" cx="${m}" cy="${m}" r="${r}"/><circle class="tijd" id="k-tijd" cx="${m}" cy="${m}" r="${r}" stroke-dasharray="${C}" data-c="${C}" stroke-dashoffset="0"/></svg><b id="k-n"></b></div>`; };
const mascHtml = k => MASCOTTE.replace('class="masc"', `class="masc ${k}"`);
const nrVan = i => Q.vragen.slice(0, i + 1).filter(t => t.type !== "kaart").length;
const aantalVragen = () => Q.vragen.filter(t => t.type !== "kaart").length;
const rondeNr = i => Q.vragen.slice(0, i + 1).filter(t => t.type === "kaart").length;
const introHtml = () => { const I = Q.intro, namen = I.namen || {}; let n = 0; const d = () => `animation-delay:${1 + (n++) * 1.4}s`;
  const los = t => `<p style="${d()}">${esc(t)}</p>`;
  const pers = Q.spelers.filter(p => (I.persoonlijk || {})[p.id]).map(p => `<p class="pers ${p.id === ik ? "ik" : ""}" style="${d()};--k:${p.kleur}">${miniHtml(p)}<span><b>${esc(namen[p.id] || p.naam)}:</b> ${esc(I.persoonlijk[p.id])}</span></p>`).join("");
  return `<div class="stempel">${esc(I.stempel)}</div><h2>${esc(I.kop)}</h2>${I.regels.map(los).join("")}<div class="pers-grid">${pers}</div>${(I.slot || []).map(los).join("")}`; };
const introStappen = () => Q.intro.regels.length + Object.keys(Q.intro.persoonlijk || {}).length + (Q.intro.slot || []).length;
const kaartHtml = (t, i) => `<div class="rkaart">${t.stempel ? `<div class="stempel">${esc(t.stempel)}</div>` : ""}<div class="ricoon">${t.icoon}</div><div class="rnr">Ronde ${rondeNr(i)}</div><h2>${esc(t.titel)}</h2>${t.regels.map((r, n) => `<p style="animation-delay:${.5 + n * 1.1}s">${esc(r)}</p>`).join("")}</div>`;
const uitlegHtml = t => `<div class="rkaart uitleg"><div class="ricoon">${t.icoon}</div><div class="rnr">Spel</div><h2>${esc(t.titel)}</h2><p class="her" style="animation-delay:.3s">${esc(t.herinnering)}</p><ol>${(t.stappen || [t.uitleg]).map((r, n) => `<li style="animation-delay:${.8 + n * .9}s">${esc(r)}</li>`).join("")}</ol></div>`;
const rol = (el, doel) => { const s = performance.now(), getal = parseFloat(String(doel).replace(",", ".")); if (isNaN(getal)) { el.textContent = doel; return; }
  const stap = t => { const p = (t - s) / 1300; if (p >= 1) { el.textContent = doel; el.classList.add("vast"); return; } el.textContent = Math.max(0, Math.round(getal + (Math.random() - .5) * getal * (1.2 - p))); requestAnimationFrame(stap); }; requestAnimationFrame(stap); };
const wachtZin = on => { const mist = Q.spelers.filter(p => !on.includes(p.id)); return mist.length === 1 && mist[0].wachtTekst ? mist[0].wachtTekst : mist.length ? "Wachten op " + mist.map(nm).join(", ") : "Iedereen is binnen. " + Q.spelleider + " start het spel"; };
const telOp = (el, van, naar, ms) => { const s = performance.now(); if (naar > van) { el.classList.remove("plof"); void el.offsetWidth; el.classList.add("plof"); } const stap = t => { const p = Math.min(1, (t - s) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(van + (naar - van) * e); if (p < 1) requestAnimationFrame(stap); }; requestAnimationFrame(stap); };

/* ---------- gedeelde klok ---------- */
let st = null, verschil = 0, laatsteTel = null, laatsteSec = null, spelGestart = {};
const hostNu = () => Date.now() + verschil;
tikken.push(() => {
  if (!st || st.fase !== "vraag") { $("aftel").classList.remove("aan"); return; }
  const t = Q.vragen[st.i], tot = st.startOp - hostNu(), stapMs = t.type === "spel" ? 1500 : 1000;
  if (tot > 0 && tot <= stapMs * 5 + 200) { const n = Math.ceil(tot / stapMs); $("aftel").classList.add("aan"); if (n !== laatsteTel) { laatsteTel = n; const b = $("aftel-n"); b.textContent = n; b.classList.remove("tik"); void b.offsetWidth; b.classList.add("tik"); $("aftel-t").textContent = t.type === "spel" ? "Klaar voor het spel" : nrVan(st.i) === 1 ? "Daar gaan we" : "Volgende vraag"; klank.tel(n); tril(30); } return; }
  if (laatsteTel !== null || tot > 0) { laatsteTel = null; $("aftel").classList.remove("aan"); } if (tot > 0) return;
  if (t.type === "spel" && !HOST && ik && !spelGestart[st.i]) { spelGestart[st.i] = true; startSpel(t, st.i); }
  const over = Math.max(0, st.duur - (hostNu() - st.startOp)), sec = Math.ceil(over / 1000);
  const balk = $("g-tijd"); if (balk) balk.style.width = (over / st.duur * 100) + "%";
  const kt = $("k-tijd"); if (!kt) return; kt.style.strokeDashoffset = kt.dataset.c * (1 - over / st.duur); $("k-n").textContent = sec;
  if (sec !== laatsteSec) { laatsteSec = sec; if (sec <= 5 && sec > 0) { $("klok").classList.add("haast"); klank.tik(); const m = $("s-melding"); if (!HOST && ik && m && mijnKeuze[st.i] == null && !(!spelLos && isOver(t, ik)) && mij().haastTekst) { m.textContent = mij().haastTekst; m.classList.add("haast"); } } }
});

/* ---------- speler op de telefoon ---------- */
let ik = null, spelLos = null, sleutelUi = "", stuur = () => {}, mijnKeuze = {};
const toonScherm = id => document.querySelectorAll(".scherm").forEach(s => s.classList.toggle("aan", s.id === id));
const mij = () => Q.spelers.find(p => p.id === ik);
const beginSpeler = () => {
  $("spelers").innerHTML = ""; Q.spelers.forEach((p, n) => { const b = document.createElement("button"); b.className = "speler"; b.style.setProperty("--k", p.kleur); b.style.animationDelay = n * .08 + "s"; b.innerHTML = `<div class="bol">${EMB(p.embleem)}</div><span>${esc(p.bijnaam || p.naam)}</span>${p.bijnaam ? `<small>(${esc(p.naam)})</small>` : ""}`; b.onclick = () => { klank.tik(); tril(30); b.classList.add("kies"); setTimeout(() => kies(p.id), 450); }; $("spelers").appendChild(b); });
  const oud = bewaar.get("kq-ik"); if (oud && Q.spelers.some(p => p.id === oud)) kies(oud); else toonScherm("kies");
};
const kies = id => { ik = id; bewaar.set("kq-ik", id); const p = mij(); $("l-bol").innerHTML = EMB(p.embleem); $("l-bol").style.setProperty("--k", p.kleur); $("l-naam").innerHTML = esc(p.bijnaam || p.naam) + (p.bijnaam ? `<div class="bijnaam">(${esc(p.naam)})</div>` : ""); document.body.classList.add("telefoon"); document.body.style.setProperty("--mijn", p.kleur); $("watermerk").innerHTML = EMB(p.embleem); $("l-groet").textContent = p.groet; sleutelUi = ""; toonScherm("lobby"); tekenLobby(); verbind(); };
$("b-anders").onclick = () => { bewaar.set("kq-ik", null); ik = null; document.body.classList.remove("telefoon"); $("watermerk").innerHTML = ""; sluitVerbinding(); st = null; toonScherm("kies"); };
const tekenLobby = () => { const on = st ? st.online : []; $("l-rij").innerHTML = Q.spelers.map(p => chipHtml(p, on.includes(p.id))).join(""); $("l-tekst").textContent = !st ? "Verbinden met het spel" : wachtZin(on); };
const verderKnop = tekst => spelLos ? `<button class="knop" id="b-verder">${tekst}</button>` : `<div class="wachtvolg punt3">${esc(Q.spelleider)} gaat zo verder</div>`;
const bindVerder = () => { const v = $("b-verder"); if (v) v.onclick = () => spelLos.volgende(); };

const opStaat = s => {
  const eerste = !st; verschil = s.nu - Date.now(); st = s; $("status").classList.remove("aan"); $("b-los").hidden = true;
  const sleutel = s.fase + ":" + s.i, nieuw = sleutel !== sleutelUi; sleutelUi = sleutel;
  if (nieuw && s.fase !== "vraag") stopSpel();
  if (s.fase === "lobby") { if (nieuw) { $("blad").classList.remove("aan"); toonScherm("lobby"); mijnKeuze = {}; spelGestart = {}; } tekenLobby(); return; }
  if (s.fase === "intro") { if (nieuw) { $("blad").classList.remove("aan"); toonScherm("intro"); $("i-examen").innerHTML = introHtml(); $("i-wacht").textContent = Q.spelleider + " start zo het examen"; klank.binnen(); } return; }
  if (s.fase === "kaart") { if (nieuw) { $("blad").classList.remove("aan"); toonScherm("kaart"); $("kaart").innerHTML = kaartHtml(Q.vragen[s.i], s.i) + verderKnop("Start de ronde"); bindVerder(); klank.binnen(); } return; }
  if (s.fase === "uitleg") { if (nieuw) { $("blad").classList.remove("aan"); toonScherm("kaart"); $("kaart").innerHTML = uitlegHtml(Q.vragen[s.i]) + (spelLos ? verderKnop("Start het spel") : `<div class="wachtvolg punt3" style="color:var(--goud2)">Lees de uitleg. ${esc(Q.spelleider)} start het spel</div>`); bindVerder(); klank.binnen(); } return; }
  if (s.fase === "vraag") { if (nieuw) tekenVraag(); werkVraagBij(); return; }
  if (s.fase === "uitslag") { if (nieuw) { if (eerste) tekenVraag(); tekenUitslag(); } return; }
  if (s.fase === "eind" && nieuw) tekenEind();
};
const tekenVraag = () => {
  const q = Q.vragen[st.i], zelf = !spelLos && isOver(q, ik); $("blad").classList.remove("aan"); toonScherm("spel"); laatsteSec = null;
  $("s-nr").textContent = `${nrVan(st.i)} / ${aantalVragen()}`; $("s-voort").style.width = ((nrVan(st.i) - 1) / aantalVragen() * 100) + "%"; $("s-punten").textContent = st.scores[ik] || 0; $("s-melding").textContent = "";
  if (q.type === "spel") { $("s-vraag").innerHTML = `<div class="kaartvraag spelkop"><span class="label">${q.icoon} Spel</span><h2 style="padding:0">${esc(q.titel)}</h2><p>${esc(q.uitleg)}</p><div class="tijdbalk"><i id="g-tijd"></i></div></div>`; $("s-onder").innerHTML = `<div class="gveld" id="gveld"><div class="gwacht">${q.icoon}</div></div>`; return; }
  const label = zelf ? '<span class="label">Deze gaat over jou</span>' : q.type === "stem" ? (q.winnaar ? `<span class="label groen">Stem. Meeste stemmen: +${q.winnaar}</span>` : '<span class="label groen">Stem</span>') : q.dubbel ? '<span class="label goud">Dubbele punten</span>' : "";
  $("s-vraag").innerHTML = `<div class="kaartvraag">${label}<h2>${esc(q.v)}</h2>${klokHtml(24)}</div>`;
  if (zelf) { $("s-onder").innerHTML = `<div class="toeschouwer"><div class="groot">🤫</div><b>Niet voorzeggen.</b><span class="klein">${esc(Q.teksten.zelf)}</span><div class="rij" id="s-wie"></div></div>`; return; }
  $("s-onder").innerHTML = q.type === "stem" ? stemHtml() : optiesHtml(q); const knoppen = $("s-onder").querySelectorAll("button");
  knoppen.forEach(b => b.onclick = () => { if (mijnKeuze[st.i] != null) return; const n = +b.dataset.n; mijnKeuze[st.i] = n; klank.tik(); tril(25); b.classList.add("mijn"); $("s-onder").firstChild.classList.add("dicht"); stuur({ t: "antwoord", i: st.i, keuze: n }); werkVraagBij(); });
  if (mijnKeuze[st.i] != null) { $("s-onder").firstChild.classList.add("dicht"); knoppen[mijnKeuze[st.i]].classList.add("mijn"); }
};
const werkVraagBij = () => { const q = Q.vragen[st.i]; if (q.type === "spel") return; const zelf = id => !spelLos && isOver(q, id), wacht = Q.spelers.filter(p => st.online.includes(p.id) && !zelf(p.id) && !st.binnen.includes(p.id)).map(nm);
  const w = $("s-wie"); if (w) w.innerHTML = Q.spelers.filter(p => !zelf(p.id)).map(p => chipHtml(p, st.binnen.includes(p.id))).join("");
  const m = $("s-melding"); if (zelf(ik)) m.textContent = ""; else if (mijnKeuze[st.i] != null) { m.classList.remove("haast"); m.textContent = wacht.length ? "Antwoord vast. Wachten op " + wacht.join(", ") : "Antwoord vast"; } };
const standHtml = () => `<div class="stand">${rangorde(st.scores).map((r, n) => `<div class="${r.p.id === ik ? "ik" : ""}"><span class="pl">${n + 1}</span>${miniHtml(r.p)} ${esc(nm(r.p))}<span class="sc">${r.sc}</span></div>`).join("")}</div>`;
const tekenUitslag = () => {
  const q = Q.vragen[st.i], u = st.uitslag, m = u.per[ik] || { keuze: -1, punten: 0, goed: false }; $("s-melding").textContent = ""; $("s-melding").classList.remove("haast");
  let kop, klasse, midden = "";
  if (q.type === "spel") { const rij = Q.spelers.map(p => ({ p, sc: (u.per[p.id] || {}).score || 0 })).sort((a, b) => b.sc - a.sc), plek = rij.findIndex(r => r.p.id === ik);
    kop = plek === 0 && m.score > 0 ? "Jij wint het spel" : "Jouw score: " + (m.score || 0); klasse = plek === 0 && m.score > 0 ? "ok" : "zelf"; if (klasse === "ok") { klank.goed(); confetti(110); } else klank.binnen();
    midden = `<p>${esc(q.herinnering)}</p><div class="stand">${rij.map((r, n) => `<div class="${r.p.id === ik ? "ik" : ""}"><span class="pl">${n + 1}</span>${miniHtml(r.p)} ${esc(nm(r.p))}<span class="sc">${r.sc} ${q.icoon}</span></div>`).join("")}</div>`; }
  else if (q.type === "stem") { const O = stemOpties(Q), S = u.stem || { tel: [], top: [] }, namen = S.top.map(k => nm(O[k]));
    kop = !namen.length ? "Niemand stemde" : (S.bonus || []).includes(ik) ? `Jij kreeg de meeste stemmen: +${q.winnaar}` : m.keuze < 0 ? kies1(Q.teksten.telaat) : m.goed ? "Je stemde met de familie mee" : "Jij ziet het anders"; klasse = m.goed ? "ok" : m.keuze < 0 ? "nee" : "zelf"; if (m.goed) { klank.goed(); confetti(70); } else klank.binnen();
    const knoppen = $("s-onder").querySelectorAll(".stemknop"); if (knoppen.length) { $("s-onder").firstChild.classList.add("dicht"); S.top.forEach(k => knoppen[k] && knoppen[k].classList.add("goed")); }
    midden = `<p>${namen.length ? "De meeste stemmen: <b>" + esc(namen.join(" en ")) + "</b>." : ""}${(S.bonus || []).length ? ` Bonus: +${q.winnaar}.` : ""}</p><div class="stand">${O.map((p, k) => ({ p, n: S.tel[k] || 0 })).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => `<div>${miniHtml(x.p)} ${esc(nm(x.p))}<span class="sc">${"🗳️".repeat(x.n)}</span></div>`).join("")}</div>`; }
  else { const knoppen = $("s-onder").querySelectorAll(".optie"); if (knoppen.length) { $("s-onder").firstChild.classList.add("dicht"); knoppen[u.goed].classList.add("goed"); if (!m.goed && m.keuze >= 0) knoppen[m.keuze].classList.add("fout"); }
    const wisten = Q.spelers.filter(p => u.per[p.id] && u.per[p.id].goed).length, mee = Q.spelers.filter(p => u.per[p.id] && !u.per[p.id].zelf).length;
    if (m.zelf) { kop = wisten ? wisten + " van de " + mee + " wisten het" : "Niemand wist het"; klasse = "zelf"; klank.binnen(); }
    else if (m.goed) { kop = (st.i % 2 && mij().goedTekst ? mij().goedTekst : kies1(Q.teksten.goed)) + (m.reeks >= 2 ? " 🔥 " + m.reeks + " op rij" : ""); klasse = "ok"; klank.goed(); tril([30, 40, 60]); confetti(q.dubbel ? 150 : 90); }
    else { kop = q.strik ? Q.teksten.strik : m.keuze < 0 ? kies1(Q.teksten.telaat) : kies1(Q.teksten.fout); klasse = "nee"; q.strik ? klank.boing() : klank.fout(); tril(180); }
    midden = `${q.soort === "getal" ? `<div class="getalrol" id="b-rol"></div>` : ""}${q.foto ? `<img src="${esc(q.foto)}" alt="" onerror="this.remove()">` : ""}<p>${m.goed || q.soort === "getal" ? "" : "Het goede antwoord: <b>" + esc(q.opties[u.goed]) + "</b>. "}${q.strik && m.goed ? "Strikvraag doorzien. " : ""}${esc(q.weetje)}</p>${standHtml()}`; }
  if (q.type !== "keuze") midden += standHtml();
  $("blad").innerHTML = `<div class="uitslag ${klasse}">${mascHtml(klasse === "ok" ? "dans" : klasse === "nee" ? "val" : "")}<span class="kopt">${esc(kop)}</span><span class="erbij">+${m.punten || 0}</span></div>${midden}${verderKnop(st.i + 1 < Q.vragen.length ? "Verder" : "Naar mijn score")}`;
  bindVerder(); const r = $("b-rol"); if (r) setTimeout(() => rol(r, q.opties[u.goed]), 800);
  telOp($("s-punten"), (st.scores[ik] || 0) - (m.punten || 0), st.scores[ik] || 0, 600); const mijnI = st.i; setTimeout(() => { if (st && st.fase === "uitslag" && st.i === mijnI) $("blad").classList.add("aan"); }, 700);
};
const BADGES = [["🏆", "Je hebt de meeste punten van iedereen."], ["🇯🇵", "Je had de meeste vragen goed in de ronde over Japan en Korea."], ["🎮", "Je haalde de meeste punten in de drie spelletjes."], ["⚡", "Je gaf het snelste goede antwoord van de avond."], ["🔥", "Je had de langste reeks goede antwoorden achter elkaar."], ["🎯", "Je had de meeste vragen goed."], ["🎢", "Je klom het meest in de stand sinds de eerste vraag."], ["🦄", "Je koos het vaakst een antwoord dat niemand anders koos."], ["🐑", "Je koos het vaakst hetzelfde als de rest."], ["⏳", "Je antwoordde het vaakst in de laatste drie seconden."], ["🐢", "Je nam gemiddeld de meeste tijd voor je antwoord."], ["😴", "Je was het vaakst te laat met antwoorden."],
  ["🌺", "Voor Dokter Halaman, bij wie elke plant het doet."], ["🚴", "De trui voor de beste klimmer in de Tour. Voor onze Chef de Tour."], ["⏰", "Voor Ate, die er vanavond gewoon op tijd was."], ["🐟", "Voor de Bangus, die zich overal thuis voelt."], ["☕", "Voor de Murmel, die pas wakker is na haar koffie."],
  ["🎄", "Voor wie er de hele avond de stemming in hield."], ["🍪", "Voor wie dapper meedeed tot het eind."], ["🎁", "Meedoen is ook een cadeau."], ["⭐", "Voor de gezelligste speler aan tafel."]];
const badgeUitleg = b => { if (b.startsWith("💛")) return "Je had de meeste vragen over " + b.replace(/^💛 Kent /, "").replace(/ het best$/, "") + " goed."; const r = BADGES.find(x => b.startsWith(x[0])); return r ? r[1] : ""; };
$("binfo").onclick = () => $("binfo").classList.remove("aan");
const tekenEind = () => {
  $("blad").classList.remove("aan"); toonScherm("eind"); klank.eind(); const rij = rangorde(st.scores), plek = rij.findIndex(r => r.p.id === ik), e = st.eind, p = mij();
  $("e-medaille").textContent = ["🏆", "🥈", "🥉"][plek] || "🎁"; $("e-rang").textContent = ["Winnaar van de kerstquiz", "Tweede plek, net niet", "Derde plek, op het podium", "Vierde plek, wel gezellig", "Laatste, maar met stijl"][plek] || "Goed gespeeld";
  const meetel = Q.vragen.filter((q, n) => q.type === "keuze" && (e.tot == null || n <= e.tot) && (spelLos || !isOver(q, ik))).length; $("e-goed").textContent = (e.goedN[ik] || 0) + "/" + meetel; $("e-reeks").textContent = e.beste[ik] || 0; $("e-snel").textContent = e.snelst[ik] == null ? "geen" : (e.snelst[ik] / 1000).toFixed(1).replace(".", ",") + " s";
  telOp($("e-totaal"), 0, st.scores[ik] || 0, 1400); if (plek === 0) [0, 500, 1000, 1500].forEach((w, n) => setTimeout(() => confetti(80, .2 + (n % 3) * .3, .3), w)); else confetti(60);
  $("env").classList.remove("open"); $("env").style.display = ""; $("e-envtekst").style.display = ""; $("brief").classList.remove("aan"); $("cadeau").classList.remove("aan");
  const z = $("env").querySelector(".zegel"); z.innerHTML = EMB(p.embleem); z.style.setProperty("--k", p.kleur);
  const bd = (e.badges || {})[ik] || []; $("e-badges").innerHTML = bd.map((b, n) => `<button class="badge" data-n="${n}" style="animation-delay:${1.2 + n * .25}s,${2.2 + n * .5}s">${esc(b)}<i>i</i></button>`).join("") + (bd.length ? '<div class="badgetip">Tik op een badge voor uitleg</div>' : "");
  $("e-badges").querySelectorAll(".badge").forEach(k => k.onclick = () => { const b = bd[+k.dataset.n], sp = b.indexOf(" "); klank.tik(); tril(20); $("binfo").innerHTML = `<div class="bkaart"><div class="bicoon">${esc(b.slice(0, sp))}</div><h3>${esc(b.slice(sp + 1))}</h3>${badgeUitleg(b) ? `<p>${esc(badgeUitleg(b))}</p>` : ""}<span>Tik om te sluiten</span></div>`; $("binfo").classList.add("aan"); });
  $("env").onclick = () => { if ($("env").classList.contains("open")) return; $("env").classList.add("open"); klank.goed(); tril(50); const k = p.kaart;
    setTimeout(() => { $("brief").innerHTML = `<h3>${esc(k.aan)},</h3>${k.tekst.map(t => `<p>${esc(t)}</p>`).join("")}<p class="van">${esc(k.van)}</p>${k.ps && k.ps.length ? `<div class="ps">${[].concat(k.ps).map((r, n) => `<span class="${n === 0 ? "eerst" : ""}">${n === 0 ? "🎁 " : ""}${esc(r)}</span>`).join("")}</div>` : ""}`; $("env").style.display = "none"; $("e-envtekst").style.display = "none"; $("brief").classList.add("aan"); confetti(120, .5, .5);
    }, 650); };
};

/* ---------- minigames op de telefoon ---------- */
let spelStop = null;
const stopSpel = () => { if (spelStop) { spelStop(); spelStop = null; } };
const startSpel = (q, i) => {
  const veld = $("gveld"); if (!veld) return; stopSpel(); veld.innerHTML = `<div class="gscore" id="g-score">0</div>`; let score = 0, klaar = false; const timers = [];
  const eindOp = st.startOp + st.duur, over = () => eindOp - hostNu();
  const punt = (n, x, y, tekst) => { score = Math.max(0, score + n); $("g-score").textContent = score; const f = document.createElement("div"); f.className = "gplus " + (n > 0 ? "plus" : "min"); f.textContent = tekst || (n > 0 ? "+" + n : n); f.style.left = x + "px"; f.style.top = y + "px"; veld.appendChild(f); setTimeout(() => f.remove(), 700); n > 0 ? klank.plop() : klank.boing(); tril(n > 0 ? 15 : 80); };
  const af = () => { if (klaar) return; klaar = true; timers.forEach(clearInterval); stuur({ t: "antwoord", i, keuze: score }); veld.innerHTML = `<div class="gklaar"><div class="gwacht">${q.icoon}</div><b>${score}</b><span>Score verstuurd</span></div>`; klank.binnen(); };
  spelStop = () => { klaar = true; timers.forEach(clearInterval); };
  const plek = e => { const r = veld.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  timers.push(setInterval(() => { if (over() <= 0) af(); }, 150));
  if (q.spel === "sushi") {
    const maak = () => { if (klaar) return; const voortgang = 1 - Math.max(0, over()) / st.duur, goed = Math.random() > .42, el = document.createElement("button"); el.className = "gi"; el.textContent = goed ? "🍣" : "🟢"; el.style.top = (6 + Math.floor(Math.random() * 5) * 18) + "%"; el.style.animationDuration = ((1.75 - voortgang * .75) * (.8 + Math.random() * .5)) + "s";
      el.onpointerdown = e => { e.preventDefault(); const [x, y] = plek(e); goed ? punt(10, x, y) : punt(-20, x, y, "Wasabi"); el.remove(); }; el.onanimationend = () => { if (goed && !klaar) { score = Math.max(0, score - 2); $("g-score") && ($("g-score").textContent = score); } el.remove(); }; veld.appendChild(el); };
    timers.push(setInterval(maak, 300)); timers.push(setInterval(() => { if (over() < st.duur / 2) maak(); }, 420));
  } else if (q.spel === "grill") {
    const rooster = document.createElement("div"); rooster.className = "grill"; veld.appendChild(rooster); const slots = [];
    const PERFECT = 1150, nieuw = s => { s.t0 = performance.now() + 250 + Math.random() * 900; s.gaar = 1300 + Math.random() * 1900; s.weg = false; };
    for (let n = 0; n < 6; n++) { const el = document.createElement("button"); el.className = "slot"; el.innerHTML = "<span>🥩</span>"; const s = { el }; nieuw(s); slots.push(s); rooster.appendChild(el);
      el.onpointerdown = e => { e.preventDefault(); if (klaar || s.weg || performance.now() < s.t0) return; const d = performance.now() - s.t0, [x, y] = plek(e); if (d < s.gaar) punt(-3, x, y, "Te vroeg"); else if (d < s.gaar + PERFECT) punt(10, x, y, "Perfect"); else punt(-4, x, y, "Verbrand"); s.weg = true; el.className = "slot leeg"; setTimeout(() => nieuw(s), 250); }; }
    timers.push(setInterval(() => { const nu = performance.now(); slots.forEach(s => { if (s.weg) return; const d = nu - s.t0; if (d < 0) { s.el.className = "slot leeg"; return; }
      if (d > s.gaar + PERFECT + 1300) { const r = s.el.getBoundingClientRect(), v = veld.getBoundingClientRect(); punt(-4, r.left - v.left + 20, r.top - v.top, "Verbrand"); s.weg = true; s.el.className = "slot leeg"; setTimeout(() => nieuw(s), 250); return; }
      s.el.className = "slot " + (d < s.gaar ? "rauw" : d < s.gaar + PERFECT ? "goed" : "zwart"); s.el.style.setProperty("--g", Math.min(1, d / s.gaar)); }); }, 50));
  } else {
    let worpen = 0, som = 0, bezig = false; const el = document.createElement("div"); el.className = "hoedveld"; el.innerHTML = `<div class="lat"></div><div class="hoed" id="g-hoed">🎓</div><div class="kracht"><i id="g-kracht"></i></div><button class="knop" id="g-gooi">Gooi (1 van 3)</button>`; veld.appendChild(el);
    const kracht = () => { const f = (performance.now() / 420) % 2; return Math.round((f < 1 ? f : 2 - f) * 100); };
    timers.push(setInterval(() => { if (!bezig) $("g-kracht").style.height = kracht() + "%"; }, 30));
    $("g-gooi").onpointerdown = e => { e.preventDefault(); if (bezig || klaar || worpen >= 3) return; bezig = true; const k = kracht(); worpen++; som += k; const h = $("g-hoed"); h.style.transition = "transform .7s cubic-bezier(.2,.8,.3,1)"; h.style.transform = `translateY(${-k * 0.9}%) rotate(${k * 7}deg)`; h.style.setProperty("--h", k);
      const r = veld.getBoundingClientRect(); score = Math.round(som / worpen); punt(0, r.width / 2 - 20, r.height * (1 - k / 110), k + " hoog"); $("g-score").textContent = Math.round(som / 3);
      setTimeout(() => { h.style.transition = "transform .5s ease-in"; h.style.transform = ""; setTimeout(() => { bezig = false; if (worpen >= 3) { score = Math.round(som / 3); af(); } else $("g-gooi").textContent = `Gooi (${worpen + 1} van 3)`; }, 520); }, 800); };
    const oudAf = af; timers.push(setInterval(() => { if (over() <= 200 && !klaar) { score = Math.round(som / 3); oudAf(); } }, 100));
  }
};

/* ---------- verbinding van de telefoon naar de laptop: doorgeefdienst plus directe verbinding als reserve ---------- */
let peer, conn, relais, bezig = false, laatsteBericht = 0, laatsteNu = 0, hostSinds = 0, bewaker;
const opBericht = d => { if (!d || d.t !== "staat" || spelLos || !ik) return; if ((d.sinds || 0) < hostSinds) return; if ((d.sinds || 0) > hostSinds) { hostSinds = d.sinds; laatsteNu = 0; } if (d.nu < laatsteNu) return; laatsteNu = d.nu; laatsteBericht = Date.now(); opStaat(d); };
const sluitVerbinding = () => { clearInterval(bewaker); try { peer && peer.destroy(); } catch (e) {} peer = conn = null; if (relais) { relais.sluit(); relais = null; } if (spelLos) { clearInterval(spelLos.hart); clearTimeout(spelLos.timer); spelLos = null; } stuur = () => {}; };
const opnieuwP2P = () => { if (bezig || spelLos || !ik || !P2P) return; bezig = true; try { peer && peer.destroy(); } catch (e) {} setTimeout(() => { bezig = false; if (ik && !spelLos) maakP2P(); }, 4000); };
const maakP2P = () => { if (!P2P || typeof Peer === "undefined") return;
  peer = new Peer(undefined, { debug: 0 });
  peer.on("open", () => { conn = peer.connect(hostId, { reliable: true, serialization: "json" }); conn.on("open", () => conn.send({ t: "hallo", sp: ik })); conn.on("data", opBericht); conn.on("close", opnieuwP2P); conn.on("error", opnieuwP2P); });
  peer.on("error", opnieuwP2P); peer.on("disconnected", opnieuwP2P); };
const verbind = () => { sluitVerbinding(); laatsteBericht = Date.now(); laatsteNu = 0;
  stuur = m => { const b = Object.assign({ sp: ik }, m); if (conn && conn.open) { try { conn.send(b); } catch (e) {} } if (relais) relais.stuur(onderwerp("s"), b); };
  relais = new Relais(onderwerp("h"), opBericht, () => stuur({ t: "ping" })); maakP2P();
  bewaker = setInterval(() => { if (spelLos) return; stuur({ t: "ping" }); const stil = Date.now() - laatsteBericht; $("status").classList.toggle("aan", stil > 6500); if (stil > 15000 && (!st || st.fase === "lobby")) $("b-los").hidden = false; }, 3000); };
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && ik && !spelLos && !HOST) stuur({ t: "ping" }); });
$("b-los").onclick = () => { sluitVerbinding(); $("status").classList.remove("aan"); $("b-los").hidden = true; spelLos = new Spel(Q, s => opStaat(s), null, true); spelLos.gezienOp[ik] = Date.now() + 9e9; spelLos.kijk(); stuur = m => { if (m.t === "antwoord") spelLos.antwoord(ik, m.i, m.keuze); }; spelLos.start(); $("i-wacht").textContent = "Het examen begint zo"; setTimeout(() => spelLos && spelLos.begin(), 1000 + introStappen() * 1400 + 2500); };

/* ---------- spelleider op de laptop ---------- */
let spel, hSleutel = "", hOnline = "";
const beginHost = () => {
  const conns = new Map(), HID = Math.random().toString(36).slice(2), SINDS = Date.now(); let hRelais = null, gestopt = false;
  const overgenomen = () => { if (gestopt) return; gestopt = true; clearInterval(spel.hart); clearTimeout(spel.timer); spel.zend = () => {}; hRelais.sluit(); luister.sluit(); $("host").innerHTML = `<div class="h-intro"><div class="rkaart"><div class="ricoon">📺</div><h2>Deze spelleider is gestopt</h2><p style="animation-delay:0s">De quiz is op een ander scherm als spelleider geopend. Dat scherm heeft het overgenomen.</p><p style="animation-delay:.2s">Sluit dit tabblad, of ververs de pagina om het hier weer over te nemen.</p></div></div>`; };
  const luister = new Relais(onderwerp("h"), d => { if (d && d.hid && d.hid !== HID && d.sinds > SINDS) overgenomen(); });
  const ontvang = (sp, d) => { if (!d || !Q.spelers.some(x => x.id === sp)) return; spel.gezien(sp); if (d.t === "antwoord") spel.antwoord(sp, d.i, d.keuze); };
  hRelais = new Relais(onderwerp("s"), d => ontvang(d && d.sp, d), () => spel && hRelais.stuur(onderwerp("h"), spel.staat(), true));
  spel = new Spel(Q, s => { if (gestopt) return; s.hid = HID; s.sinds = SINDS; for (const c of conns.values()) if (c.open) { try { c.send(s); } catch (e) {} } if (hRelais) hRelais.stuur(onderwerp("h"), s, true); verschil = 0; st = s; tekenHost(s); }, "kq-spel");
  const open = () => { if (!P2P || typeof Peer === "undefined") return; const p = new Peer(hostId, { debug: 0 });
    p.on("connection", c => { c.on("data", d => { if (!d) return; if (d.t === "hallo" && Q.spelers.some(x => x.id === d.sp)) { const oud = conns.get(d.sp); if (oud && oud !== c) { try { oud.close(); } catch (e) {} } c.sp = d.sp; conns.set(d.sp, c); spel.gezien(d.sp); c.send(spel.staat()); } else ontvang(c.sp || d.sp, d); });
      c.on("close", () => { if (conns.get(c.sp) === c) conns.delete(c.sp); }); });
    p.on("disconnected", () => { try { p.reconnect(); } catch (e) {} });
    p.on("error", e => { if (["unavailable-id", "network", "server-error", "socket-error"].includes(e.type)) { try { p.destroy(); } catch (x) {} setTimeout(open, 2500); } }); };
  open();
  const sb = document.createElement("button"); sb.id = "h-stop"; sb.tabIndex = -1; sb.textContent = "■"; sb.title = "Quiz stoppen (Esc)"; document.body.appendChild(sb); let stopT = 0;
  const stopKlik = () => { sb.blur(); if (sb.style.display === "none") return; if (sb.classList.contains("zeker")) { clearTimeout(stopT); sb.classList.remove("zeker"); sb.textContent = "■"; spel.stop(); return; } sb.classList.add("zeker"); sb.textContent = "Stoppen? Tik nog een keer"; stopT = setTimeout(() => { sb.classList.remove("zeker"); sb.textContent = "■"; }, 4000); };
  sb.onclick = stopKlik; addEventListener("keydown", e => { if (e.key === "Escape") stopKlik(); });
  tekenHost(spel.staat());
  addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); const b = document.querySelector("#host .knop:not([disabled]):not(.stil)"); if (b) b.click(); } });
};
const spelersUrl = () => location.origin + location.pathname + "?v=" + (window.KQV || "0") + (ALLEEN ? "&alleen=" + encodeURIComponent(ALLEEN) : "");
const qrSvg = tekst => { const q = qrcode(0, "M"); q.addData(tekst); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); };
const hKop = s => `<div class="h-kop"><h1>⭐ ${esc(Q.titel)}</h1>${s.i < 0 || s.kaal ? `<div class="qm">quizmaster ${miniHtml(Q.host)} ${esc(Q.host.bijnaam)}</div>` : `<div class="voortgang"><i style="width:${((nrVan(s.i) - (s.fase === "vraag" ? 1 : 0)) / aantalVragen() * 100)}%"></i></div><span class="nr">${nrVan(s.i)} van ${aantalVragen()}</span>`}</div>`;
const hStand = (s, per) => `<div class="h-stand">${rangorde(s.scores).map(r => `<div>${bolHtml(r.p)}${esc(nm(r.p))}<span class="sc">${r.sc}</span><span class="plus">${per[r.p.id] && per[r.p.id].punten ? "+" + per[r.p.id].punten : ""}</span></div>`).join("")}</div>`;
const hVerder = s => `<div class="h-knoppen"><button class="knop" id="h-verder">${s.i + 1 < Q.vragen.length ? "Verder" : "Naar het podium"}</button><span class="klein">of druk op de spatiebalk</span></div>`;
const tekenHost = s => {
  { const sb = $("h-stop"); if (sb) sb.style.display = s.fase === "lobby" || s.fase === "eind" ? "none" : ""; }
  const sleutel = s.fase + ":" + s.i, nieuw = sleutel !== hSleutel, H = $("host"); hSleutel = sleutel;
  if (s.fase === "lobby") { const on = s.online, alle = on.length === Q.spelers.length; if (!nieuw && on.join() === hOnline) return; if (on.length > hOnline.split(",").filter(Boolean).length) klank.binnen(); hOnline = on.join();
    H.innerHTML = `${hKop({ i: -1 })}<div class="h-lobby"><div class="qr">${qrSvg(spelersUrl())}</div><div><h2>Pak je telefoon en scan de code</h2><div class="url">${esc(spelersUrl())}</div><div class="h-spelers">${Q.spelers.map(p => chipHtml(p, on.includes(p.id))).join("")}</div><div class="wachtzin">${esc(wachtZin(on))}</div>
      <div class="h-knoppen"><button class="knop" id="h-start" ${alle ? "" : "disabled"}>${alle ? "Iedereen is binnen: start" : "Wachten op " + (Q.spelers.length - on.length) + " van de " + Q.spelers.length}</button>${!alle && on.length ? '<button class="knop stil" id="h-toch" style="width:auto">Start toch</button>' : ""}</div></div></div>`;
    const go = () => spel.start(); if ($("h-start")) $("h-start").onclick = go; if ($("h-toch")) $("h-toch").onclick = go; return; }
  if (s.fase === "intro") { if (nieuw) { klank.binnen(); H.innerHTML = `${hKop({ i: -1 })}<div class="h-intro"><div class="examen">${introHtml()}</div></div><div class="h-knoppen" style="justify-content:center"><button class="knop" id="h-begin">${esc(Q.intro.knop)}</button><span class="klein">of druk op de spatiebalk</span></div>`; $("h-begin").onclick = () => spel.begin(); } return; }
  const q = Q.vragen[s.i];
  if (s.fase === "kaart") { if (nieuw) { klank.binnen(); confetti(60, .5, .3); H.innerHTML = `${hKop({ i: s.i, kaal: true })}<div class="h-intro">${kaartHtml(q, s.i)}</div><div class="h-knoppen" style="justify-content:center"><button class="knop" id="h-verder">Start de ronde</button><span class="klein">of druk op de spatiebalk</span></div>`; $("h-verder").onclick = () => spel.volgende(); } return; }
  if (s.fase === "uitleg") { if (nieuw) { klank.binnen(); H.innerHTML = `${hKop({ i: s.i, kaal: true })}<div class="h-intro">${uitlegHtml(q)}</div><div class="h-knoppen" style="justify-content:center"><button class="knop" id="h-verder">Iedereen snapt het: start het spel</button><span class="klein">of druk op de spatiebalk</span></div>`; $("h-verder").onclick = () => spel.volgende(); } return; }
  if (s.fase === "vraag") { const over = q.type === "keuze" ? q.over || [] : [];
    if (nieuw) { laatsteSec = null; const label = over.length ? `<span class="label">Over ${esc(Q.spelers.filter(p => over.includes(p.id)).map(nm).join(" en "))}: niet voorzeggen</span>` : q.type === "stem" ? (q.winnaar ? `<span class="label groen">Wie de meeste stemmen krijgt: +${q.winnaar} punten</span>` : '<span class="label groen">Stemronde: geen goed antwoord</span>') : q.dubbel ? '<span class="label goud">Dubbele punten</span>' : "";
      H.innerHTML = q.type === "spel"
        ? `${hKop(s)}<div class="h-vraag"><div class="h-kaart h-spel"><div class="ricoon">${q.icoon}</div><div><span class="label">Spel op je telefoon</span><h2 style="padding:0">${esc(q.titel)}</h2><p>${esc(q.uitleg)}</p></div></div><div class="tijdbalk groot"><i id="g-tijd"></i></div><div class="h-spelers" id="h-binnen" style="justify-content:center;margin:0"></div></div>`
        : `${hKop(s)}<div class="h-vraag"><div class="h-kaart">${label}<h2>${esc(q.v)}</h2>${klokHtml(46)}</div>${q.type === "stem" ? stemHtml("h-stem") : optiesHtml(q, "h-opties")}<div class="h-spelers" id="h-binnen" style="justify-content:center;margin:0"></div></div>`; }
    $("h-binnen").innerHTML = Q.spelers.filter(p => !over.includes(p.id)).map(p => chipHtml(p, s.binnen.includes(p.id))).join(""); return; }
  if (s.fase === "uitslag" && nieuw) { const u = s.uitslag; klank.goed(); confetti(70, .5, .3); let boven, links, eigen = "";
    if (q.type === "spel") { const rij = Q.spelers.map(p => ({ p, sc: (u.per[p.id] || {}).score || 0 })).sort((a, b) => b.sc - a.sc), max = Math.max(1, rij[0].sc);
      boven = `<div class="h-kaart"><h2 style="padding:0">${q.icoon} ${esc(q.titel)}</h2><p class="her">${esc(q.herinnering)}</p></div>`; eigen = `<div class="h-weetje kolom"><div class="kopje">Score in dit spel</div><div class="balkjes">${rij.map((r, n) => `<div>${bolHtml(r.p)}<b>${esc(nm(r.p))}</b><div class="bk"><i style="width:${r.sc / max * 100}%;--k:${r.p.kleur};animation-delay:${n * .15}s"></i></div><span>${r.sc}</span></div>`).join("")}</div></div>`; }
    else if (q.type === "stem") { const O = stemOpties(Q), S = u.stem || { tel: [], top: [] }; boven = `<div class="h-kaart"><h2 style="padding:0">${esc(q.v)}</h2></div>${stemHtml("h-stem dicht")}`; links = `<span>${S.top.length ? "De familie heeft gesproken: <b>" + esc(S.top.map(k => nm(O[k])).join(" en ")) + "</b>." : "Niemand stemde."}${(S.bonus || []).length ? ` Dat levert <b>+${q.winnaar}</b> punten op.` : ""}</span>`; }
    else { boven = `<div class="h-kaart"><h2 style="padding:0">${esc(q.v)}</h2></div>${optiesHtml(q, "h-opties dicht")}`; links = `${q.soort === "getal" ? '<div class="getalrol" id="h-rol"></div>' : ""}${q.foto ? `<img src="${esc(q.foto)}" alt="" onerror="this.remove()">` : ""}<span>${q.strik ? "<b>" + esc(Q.teksten.strik) + "</b> " : ""}${esc(q.weetje)}</span>`; }
    H.innerHTML = `${hKop(s)}<div class="h-vraag compact">${boven}<div class="h-onder">${eigen || `<div class="h-weetje">${mascHtml("dans")}${links}</div>`}${hStand(s, u.per)}</div>${hVerder(s)}</div>`;
    if (q.type === "keuze") { const kn = H.querySelectorAll(".h-opties .optie"); kn[u.goed].classList.add("goed"); Q.spelers.forEach(p => { const a = u.per[p.id]; if (a && a.keuze >= 0) kn[a.keuze].querySelector(".wie").innerHTML += miniHtml(p); }); const r = $("h-rol"); if (r) setTimeout(() => rol(r, q.opties[u.goed]), 600); }
    if (q.type === "stem") { const kn = H.querySelectorAll(".stemknop"), S = u.stem || { tel: [], top: [] }; kn.forEach((b, k) => { b.querySelector(".tel").textContent = S.tel[k] || ""; if (S.top.includes(k)) b.classList.add("goed"); }); Q.spelers.forEach(p => { const a = u.per[p.id]; if (a && a.keuze >= 0 && kn[a.keuze]) kn[a.keuze].querySelector(".wie").innerHTML += miniHtml(p); }); }
    $("h-verder").onclick = () => spel.volgende(); return; }
  if (s.fase === "eind" && nieuw) { const rij = rangorde(s.scores), top = [rij[1], rij[0], rij[2]], hoog = ["19vh", "27vh", "12vh"], plek = ["2", "1", "3"]; klank.eind(); [0, 500, 1000, 1500, 2000].forEach((w, n) => setTimeout(() => confetti(110, .15 + (n % 3) * .35, .3), w));
    H.innerHTML = `${hKop({ i: -1 })}<div class="h-podium">${top.map((r, n) => r ? `<div class="trede" style="animation-delay:${[.5, 1.1, 0][n]}s">${bolHtml(r.p)}<div class="naam">${esc(r.p.bijnaam || r.p.naam)}</div>${r.p.bijnaam ? `<div class="bijn">(${esc(r.p.naam)})</div>` : ""}<div class="sc">${r.sc} punten</div><div class="blok" style="height:${hoog[n]}"><span>${plek[n]}</span></div></div>` : "").join("")}</div>
      <div class="h-spelers" style="justify-content:center">${rij.slice(3).map((r, n) => `<div class="chip aan">${bolHtml(r.p)}${n + 4}. ${esc(r.p.bijnaam || r.p.naam)}${r.p.bijnaam ? ` (${esc(r.p.naam)})` : ""}: ${r.sc}</div>`).join("")}</div>
      <div class="h-knoppen" style="justify-content:center"><span class="klein">Kijk op je telefoon: er is post voor iedereen.</span><button class="knop stil" id="h-opnieuw" style="width:auto">Opnieuw beginnen</button></div>`;
    $("h-opnieuw").onclick = () => { if (confirm("Alle scores wissen en opnieuw beginnen?")) spel.opnieuw(); }; }
};

/* ---------- start ---------- */
const ALLEEN = new URLSearchParams(location.search).get("alleen");
const begin = () => { document.title = Q.titel; if (ALLEEN) Q.vragen = Q.vragen.filter(t => t.type === ALLEEN || t.spel === ALLEEN); if (HOST) { document.querySelectorAll(".scherm").forEach(s => s.classList.remove("aan")); $("host").classList.add("aan"); beginHost(); } else beginSpeler(); };
if (!window.isSecureContext || !crypto.subtle) $("code-tekst").textContent = "Deze pagina werkt alleen via een beveiligde link (https).";
const oudeCode = bewaar.get("kq-code"); if (oudeCode && oudeCode.length === LEN && /^\d+$/.test(oudeCode)) probeer(oudeCode);
})();
