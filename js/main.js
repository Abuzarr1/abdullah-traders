(function(){
"use strict";
var C = window.SITE, PRODUCTS = window.PRODUCTS, CATS = window.CATEGORIES;
var KEY = "abdullah_traders_quote_v1";
var $ = function(id){ return document.getElementById(id); };

/* ---------- contact details from config ---------- */
function fillContact(){
  document.querySelectorAll("[data-cfg]").forEach(function(el){
    var v = C[el.getAttribute("data-cfg")];
    if(v){ el.textContent = v; }
  });
  if(C.phone){ $("phoneRow").hidden = false; }
  document.querySelectorAll("[data-mail]").forEach(function(a){ a.href = "mailto:" + C.email; });
  document.querySelectorAll("[data-wa]").forEach(function(a){ a.href = "https://wa.me/" + C.whatsapp; });
  $("fab").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Hello, I would like a quotation.");
  $("year").textContent = new Date().getFullYear();
}

/* ---------- quote state ---------- */
var quote = loadQuote();
function blankRow(){ return {brand:C.brands[0], part:"", qty:1}; }
function loadQuote(){
  try{
    var v = JSON.parse(localStorage.getItem(KEY));
    if(Array.isArray(v) && v.length){ return v; }
  }catch(e){}
  return [blankRow()];
}
function saveQuote(){ try{ localStorage.setItem(KEY, JSON.stringify(quote)); }catch(e){} }

var rowsEl = $("rows"), statusEl = $("status");
var BRAND_OPTS = C.brands.concat(["Other"]);

function render(){
  rowsEl.innerHTML = "";
  quote.forEach(function(q, i){
    var r = document.createElement("div");
    r.className = "row";
    r.innerHTML =
      '<div class="field f-brand"><label for="b'+i+'">Brand</label><select id="b'+i+'"></select></div>'+
      '<div class="field"><label for="p'+i+'">Part number</label><input id="p'+i+'" placeholder="e.g. 3RT2026-1BB40" autocomplete="off"></div>'+
      '<div class="field"><label for="q'+i+'">Qty</label><input id="q'+i+'" type="number" min="1" inputmode="numeric"></div>'+
      '<button type="button" class="rm" aria-label="Remove part '+(i+1)+'">&times;</button>';
    var sel = r.querySelector("select"), part = r.querySelectorAll("input")[0], qty = r.querySelectorAll("input")[1];
    BRAND_OPTS.forEach(function(b){
      var o = document.createElement("option"); o.textContent = b; sel.appendChild(o);
    });
    sel.value = BRAND_OPTS.indexOf(q.brand) >= 0 ? q.brand : "Other";
    part.value = q.part; qty.value = q.qty;
    sel.addEventListener("change", function(){ q.brand = sel.value; changed(); });
    part.addEventListener("input", function(){ q.part = part.value; part.removeAttribute("aria-invalid"); $("errParts").textContent = ""; changed(); });
    qty.addEventListener("input", function(){ q.qty = Math.max(1, parseInt(qty.value, 10) || 1); changed(); });
    r.querySelector(".rm").addEventListener("click", function(){
      if(quote.length > 1){ quote.splice(i, 1); } else { quote[0] = blankRow(); }
      render(); changed();
    });
    rowsEl.appendChild(r);
  });
}

function filled(){ return quote.filter(function(q){ return q.part.trim(); }); }

function buildText(){
  var lines = filled().map(function(q, i){ return (i+1)+". "+q.brand+" "+q.part.trim()+" x "+q.qty; });
  var name = $("name").value.trim(), co = $("company").value.trim();
  var phone = $("phone").value.trim(), email = $("email").value.trim(), notes = $("notes").value.trim();
  var t = "Request for quotation\n";
  var from = [name, co].filter(Boolean).join(", ");
  if(from){ t += "From: "+from+"\n"; }
  var reach = [phone, email].filter(Boolean).join(" | ");
  if(reach){ t += "Contact: "+reach+"\n"; }
  t += "\n" + (lines.length ? lines.join("\n") : "(no parts listed yet)");
  if(notes){ t += "\n\nNotes: "+notes; }
  return t;
}

function changed(){
  saveQuote();
  $("wa").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(buildText());
  var n = filled().length, badge = $("navCount");
  badge.textContent = n; badge.hidden = n === 0;
}

function addToQuote(brand, part){
  var key = part.toLowerCase(), hit = null;
  quote.forEach(function(q){ if(q.brand === brand && q.part.toLowerCase() === key){ hit = q; } });
  if(hit){ hit.qty += 1; }
  else if(!filled().length){ quote = [{brand:brand, part:part, qty:1}]; }
  else { quote.push({brand:brand, part:part, qty:1}); }
  render(); changed();
  toast("Added: " + part, true);
}

var toastTimer;
function toast(msg, link){
  var t = $("toast");
  t.textContent = msg;
  if(link){
    var a = document.createElement("a"); a.href = "#rfq"; a.textContent = "View request";
    t.appendChild(a);
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.hidden = true; }, 3500);
}

$("addRow").addEventListener("click", function(){
  quote.push(blankRow()); render(); changed();
  var last = rowsEl.querySelectorAll("input[id^=p]"); last[last.length-1].focus();
});
["name","company","phone","email","notes"].forEach(function(id){
  $(id).addEventListener("input", function(){
    $(id).removeAttribute("aria-invalid");
    var e = $("err"+id.charAt(0).toUpperCase()+id.slice(1)); if(e){ e.textContent = ""; }
    changed();
  });
});

/* ---------- copy ---------- */
$("copy").addEventListener("click", function(){
  function ok(){ say("Request copied. Paste it into an email or message.", "good"); }
  function fail(){ say("Copy was blocked by the browser. Use Send on WhatsApp instead.", "bad"); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(buildText()).then(ok, fail);
  } else { fail(); }
});
function say(msg, kind){ statusEl.className = "status " + (kind || ""); statusEl.textContent = msg; }

/* ---------- validation + submit ---------- */
function setErr(inputId, errId, msg){
  $(errId).textContent = msg;
  if(msg){ $(inputId).setAttribute("aria-invalid", "true"); } else { $(inputId).removeAttribute("aria-invalid"); }
  return !msg;
}
function validate(){
  var firstBad = null;
  function track(ok, el){ if(!ok && !firstBad){ firstBad = el; } }
  track(setErr("name", "errName", $("name").value.trim() ? "" : "Enter your name."), $("name"));
  var phone = $("phone").value.trim(), email = $("email").value.trim();
  var phoneOk = /^[+\d][\d\s\-()]{6,}$/.test(phone);
  var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if(!phone && !email){
    track(setErr("phone", "errPhone", "Enter a phone number or an email."), $("phone"));
    $("email").removeAttribute("aria-invalid"); $("errEmail").textContent = "";
  } else {
    track(setErr("phone", "errPhone", phone && !phoneOk ? "Check the phone number." : ""), $("phone"));
    track(setErr("email", "errEmail", email && !emailOk ? "Check the email address." : ""), $("email"));
  }
  var partsOk = filled().length > 0;
  $("errParts").textContent = partsOk ? "" : "Add at least one part number.";
  if(!partsOk){ var p = rowsEl.querySelector("input[id^=p]"); p.setAttribute("aria-invalid","true"); track(false, p); }
  if(firstBad){ firstBad.focus(); }
  return !firstBad;
}

$("rfq").addEventListener("submit", function(e){
  e.preventDefault();
  say("", "");
  if(!validate()){ say("Fix the highlighted fields and send again.", "bad"); return; }
  $("parts").value = filled().map(function(q){ return q.brand+" "+q.part.trim()+" x "+q.qty; }).join("\n");
  var btn = $("send"); btn.disabled = true; btn.textContent = "Sending...";
  var req;
  if(C.formEndpoint){
    // Hosts other than Netlify: send to an external form service (Web3Forms, Formspree).
    var fd = new FormData($("rfq"));
    if(C.accessKey){ fd.append("access_key", C.accessKey); }
    fd.append("subject", "New quote request from " + ($("name").value.trim() || "website"));
    req = fetch(C.formEndpoint, {method:"POST", headers:{"Accept":"application/json"}, body:fd});
  } else {
    var body = new URLSearchParams(new FormData($("rfq")));
    req = fetch("/", {method:"POST", headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:body.toString()});
  }
  req
    .then(function(r){ if(!r.ok){ throw new Error("status "+r.status); } showDone(); })
    .catch(function(){
      btn.disabled = false; btn.textContent = "Send request";
      statusEl.className = "status bad";
      statusEl.textContent = "The request could not be sent from here. ";
      var a = document.createElement("a");
      a.href = $("wa").href; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Send it on WhatsApp instead.";
      statusEl.appendChild(a);
    });
});

function showDone(){
  var summary = buildText();
  $("formBody").innerHTML = '<div class="done"><h2>Request received</h2>'+
    '<p>Thank you. We will reply with price, availability and lead time.</p><pre id="sum"></pre>'+
    '<div class="actions"><button type="button" class="btn" id="again">Start a new request</button></div></div>';
  $("sum").textContent = summary;
  $("again").addEventListener("click", function(){ location.reload(); });
  quote = [blankRow()]; saveQuote();
  $("navCount").hidden = true;
  $("rfq").scrollIntoView({block:"nearest"});
}

/* ---------- catalog ---------- */
var state = {q:"", cat:"", brand:""};
var chipsEl = $("chips"), prodsEl = $("prods");
function buildChips(){
  [{id:"", name:"All"}].concat(CATS).forEach(function(c){
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = c.name; b.dataset.cat = c.id;
    b.setAttribute("aria-pressed", c.id === state.cat ? "true" : "false");
    b.addEventListener("click", function(){ setCat(c.id); });
    chipsEl.appendChild(b);
  });
  var seen = {};
  PRODUCTS.forEach(function(p){
    if(!seen[p.brand]){ seen[p.brand] = 1; var o = document.createElement("option"); o.textContent = p.brand; $("brandSel").appendChild(o); }
  });
}
function setCat(id){
  state.cat = id;
  chipsEl.querySelectorAll(".chip").forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.cat === id ? "true" : "false"); });
  renderProducts();
}
function renderProducts(){
  var q = state.q.trim().toLowerCase();
  var list = PRODUCTS.filter(function(p){
    return (!state.cat || p.cat === state.cat) && (!state.brand || p.brand === state.brand) &&
      (!q || (p.name+" "+p.desc+" "+p.brand).toLowerCase().indexOf(q) >= 0);
  });
  prodsEl.innerHTML = "";
  $("found").textContent = list.length + (list.length === 1 ? " product family" : " product families");
  if(!list.length){
    var d = document.createElement("div"); d.className = "empty";
    d.innerHTML = '<p>No product family matches. Send the part number anyway and we will source it.</p>';
    var b = document.createElement("button"); b.type = "button"; b.className = "btn";
    b.textContent = "Add a custom part to my request";
    b.addEventListener("click", function(){
      if(filled().length === quote.length){ quote.push(blankRow()); render(); changed(); }
      $("rfq").scrollIntoView({behavior:"smooth", block:"start"});
    });
    d.appendChild(b); prodsEl.appendChild(d); return;
  }
  list.forEach(function(p){
    var c = document.createElement("article"); c.className = "prod";
    var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = p.brand;
    var h = document.createElement("h3"); h.textContent = p.name;
    var d = document.createElement("p"); d.textContent = p.desc;
    var b = document.createElement("button"); b.type = "button"; b.className = "btn sm"; b.textContent = "Add to request";
    b.setAttribute("aria-label", "Add " + p.name + " to request");
    b.addEventListener("click", function(){ addToQuote(p.brand, p.name); });
    c.appendChild(tag); c.appendChild(h); c.appendChild(d); c.appendChild(b);
    prodsEl.appendChild(c);
  });
}
$("q").addEventListener("input", function(e){ state.q = e.target.value; renderProducts(); });
$("brandSel").addEventListener("change", function(e){ state.brand = e.target.value; renderProducts(); });
document.querySelectorAll(".cat[data-cat]").forEach(function(a){
  a.addEventListener("click", function(){ setCat(a.dataset.cat); });
});

/* ---------- mobile menu ---------- */
var nav = $("nav"), menuBtn = $("menuBtn");
function closeMenu(){ nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "Menu"; }
menuBtn.addEventListener("click", function(){
  var open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.textContent = open ? "Close" : "Menu";
});
nav.addEventListener("click", function(e){ if(e.target.closest("a")){ closeMenu(); } });
document.addEventListener("keydown", function(e){ if(e.key === "Escape"){ closeMenu(); } });

/* ---------- start ---------- */
fillContact(); buildChips(); renderProducts(); render(); changed();
})();

/* ---------- animated tool-carrying robot ---------- */
(function(){
"use strict";
var stage = document.getElementById("botStage");
var actor = document.getElementById("botActor");
var closeBtn = document.getElementById("botClose");
if(!stage || !actor || !closeBtn){ return; }

var BOT_KEY = "abdullah_traders_bot_hidden_v1";
var dismissed = false;
try{ dismissed = localStorage.getItem(BOT_KEY) === "1"; }catch(e){}
if(dismissed){ return; }

var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
if(mq && mq.matches){ return; }

var fab = document.getElementById("fab");
var x = -60, speed = 52, rafId = 0, lastTs = 0;
var paused = false, busy = false, dropTimer = 0, pickTimer = 0;
var bounds = { maxX: 600, fade: false };

function updateBounds(){
  var sr = stage.getBoundingClientRect();
  var fr = fab ? fab.getBoundingClientRect() : null;
  var overlap = fr && fr.width > 0 && fr.top < sr.bottom && fr.bottom > sr.top;
  bounds = { maxX: overlap ? Math.max(80, fr.left - 66) : sr.width + 12, fade: !!overlap };
}

function tick(ts){
  rafId = 0;
  if(dismissed || document.hidden || (mq && mq.matches)){ return; }
  if(!lastTs){ lastTs = ts; }
  var dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;

  if(!paused){
    x += speed * dt;
    if(x > bounds.maxX){ x = -60; }
  }
  actor.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
  if(bounds.fade && x > bounds.maxX - 24){
    actor.style.opacity = Math.max(0, (bounds.maxX - x) / 24).toFixed(2);
  } else {
    actor.style.opacity = "1";
  }
  rafId = window.requestAnimationFrame(tick);
}

function startLoop(){
  if(!rafId && !dismissed && !document.hidden && !(mq && mq.matches)){
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  }
}

actor.addEventListener("click", function(){
  if(busy || dismissed){ return; }
  busy = true; paused = true;
  actor.classList.remove("is-walking", "is-picking");
  void actor.offsetWidth;
  actor.classList.add("is-dropping");
  dropTimer = window.setTimeout(function(){
    actor.classList.remove("is-dropping");
    actor.classList.add("is-picking");
    pickTimer = window.setTimeout(function(){
      actor.classList.remove("is-picking");
      actor.classList.add("is-walking");
      paused = false; busy = false; lastTs = 0;
    }, 850);
  }, 900);
});

closeBtn.addEventListener("click", function(){
  dismissed = true;
  stage.hidden = true;
  if(rafId){ window.cancelAnimationFrame(rafId); rafId = 0; }
  window.clearTimeout(dropTimer);
  window.clearTimeout(pickTimer);
  try{ localStorage.setItem(BOT_KEY, "1"); }catch(e){}
});

document.addEventListener("visibilitychange", function(){
  if(document.hidden){
    stage.classList.add("is-tab-hidden");
    if(rafId){ window.cancelAnimationFrame(rafId); rafId = 0; }
  } else {
    stage.classList.remove("is-tab-hidden");
    startLoop();
  }
});

if(mq && mq.addEventListener){
  mq.addEventListener("change", function(e){
    if(e.matches){
      if(rafId){ window.cancelAnimationFrame(rafId); rafId = 0; }
      stage.hidden = true;
    } else if(!dismissed){
      stage.hidden = false;
      startLoop();
    }
  });
}

window.addEventListener("resize", updateBounds);
stage.hidden = false;
updateBounds();
startLoop();
})();
