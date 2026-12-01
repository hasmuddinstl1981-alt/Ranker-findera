/* XOLARA – script.js (vanilla JS, data saved in localStorage) */

/* ====== SETTINGS: change these two values ====== */
const ADMIN_PASSWORD = "99058";     // DEMO ONLY – visible to anyone via View Source
const WHATSAPP_NUMBER = "919905847357"; // country code + number, no + or spaces
/* =============================================== */

const KEY = "xolara_apps";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const store = a => localStorage.setItem(KEY, JSON.stringify(a));

/* ---------- Course data ---------- */
const JUNIOR = ["Mathematics","Science","English","Hindi","Social Science"];
const MID = ["Mathematics","Science","English","Social Science","Computer"];
const SENIOR = ["Physics","Chemistry","Mathematics","Biology","English","Computer Science"];
const COURSES = {6:JUNIOR,7:JUNIOR,8:JUNIOR,9:MID,10:MID,11:SENIOR,12:SENIOR};
const desc0 = c => c <= 8 ? "Strong basics, curiosity and good study habits." : c <= 10 ? "Board-focused concepts, tests and doubt classes." : "Deep concepts for boards and entrance exams.";
let CO = {}; try { CO = JSON.parse(localStorage.getItem("xolara_courses")) || {}; } catch (e) {}   // admin-edited course data
Object.keys(COURSES).forEach(c => { const s = CO[c] && CO[c].subjects; if (s) { const a = s.split(",").map(x => x.trim()).filter(Boolean); if (a.length) COURSES[c] = a; } });
const desc = c => (CO[c] && CO[c].desc) || desc0(c);

$("#courseGrid").innerHTML = Object.entries(COURSES).map(([c, s]) =>
  `<article class="glass reveal"><div class="course-num">${c}</div><h3>Class ${c}</h3><div class="tags">${s.map(x => `<span>${x}</span>`).join("")}</div><p>${desc(+c)}</p><button class="btn ghost" data-class="${c}">Explore</button></article>`).join("");
$("#cls").innerHTML += Object.keys(COURSES).map(c => `<option value="${c}">Class ${c}</option>`).join("");
$("#fcls").innerHTML += Object.keys(COURSES).map(c => `<option value="${c}">Class ${c}</option>`).join("");

function fillSubjects() {
  const s = COURSES[$("#cls").value];
  $("#subjects").innerHTML = s ? s.map(x => `<label><input type="checkbox" value="${x}"> ${x}</label>`).join("") : "<small>Choose a class first.</small>";
}
$("#cls").addEventListener("change", fillSubjects);
$("#courseGrid").addEventListener("click", e => {          // Explore → preselect class in form
  const b = e.target.closest("[data-class]"); if (!b) return;
  $("#cls").value = b.dataset.class; fillSubjects();
  $("#admission").scrollIntoView();
});

/* ---------- Admission form ---------- */
function newId(apps) {
  let id; do { id = "XOL-" + new Date().getFullYear() + "-" + Math.floor(10000 + Math.random() * 90000); } while (apps.some(a => a.id === id));
  return id;
}
function showReceipt(a) {
  $("#receipt").innerHTML = `<h3>XOLARA – Application Receipt</h3><p><b>Application ID:</b> ${esc(a.id)}</p><p><b>Student:</b> ${esc(a.name)}</p><p><b>Class:</b> ${esc(a.cls)}</p><p><b>Subjects:</b> ${esc(a.subjects.join(", "))}</p><p><b>Submitted:</b> ${esc(a.date)}</p><p><b>Status:</b> ${esc(a.status)}</p><p><i>This receipt only confirms that your application was received. Admission is not confirmed until the institute reviews and approves it.</i></p>`;
  $("#admForm").classList.add("hidden"); $("#success").classList.remove("hidden");
}
$("#admForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = id => $("#" + id).value.trim(), errs = [], bad = [];
  const need = (id, msg) => { if (!v(id)) { errs.push(msg); bad.push(id); } };
  need("name","Enter the student's full name."); need("father","Enter father's name."); need("mother","Enter mother's name.");
  need("school","Enter previous school name."); need("address","Enter the full address."); need("cls","Select a class.");
  if (!v("dob") || new Date(v("dob")) >= new Date()) { errs.push("Enter a valid date of birth in the past."); bad.push("dob"); }
  if (!/^[6-9]\d{9}$/.test(v("mobile"))) { errs.push("Mobile must be 10 digits."); bad.push("mobile"); }
  if (!/^[6-9]\d{9}$/.test(v("wa"))) { errs.push("WhatsApp must be 10 digits."); bad.push("wa"); }
  if (!/^\S+@\S+\.\S+$/.test(v("email"))) { errs.push("Enter a valid email."); bad.push("email"); }
  const subs = [...document.querySelectorAll("#subjects input:checked")].map(i => i.value);
  if (!subs.length) errs.push("Select at least one subject.");
  document.querySelectorAll(".bad").forEach(x => x.classList.remove("bad"));
  bad.forEach(id => $("#" + id).classList.add("bad"));
  $("#formErr").innerHTML = errs.map(m => `<li>• ${m}</li>`).join("");
  if (errs.length) return;
  const apps = load();
  const a = {id:newId(apps), name:v("name"), father:v("father"), mother:v("mother"), dob:v("dob"), mobile:v("mobile"), wa:v("wa"), email:v("email"),
    cls:v("cls"), subjects:subs, address:v("address"), school:v("school"), status:"Pending", date:new Date().toLocaleString()};
  apps.push(a); store(apps); showReceipt(a);
});
$("#printBtn").onclick = () => window.print();
$("#newApp").onclick = () => { $("#admForm").reset(); fillSubjects(); $("#success").classList.add("hidden"); $("#admForm").classList.remove("hidden"); };

/* ---------- Student portal ---------- */
$("#trackBtn").onclick = () => {
  const a = load().find(x => x.id.toLowerCase() === $("#trackId").value.trim().toLowerCase());
  const o = $("#trackOut"); o.classList.remove("hidden");
  o.innerHTML = a ? `<p><b>${esc(a.name)}</b> – Class ${esc(a.cls)}</p><p>Status: <span class="st ${esc(a.status)}">${esc(a.status)}</span></p><p class="note">Applications stay Pending until the institute reviews them.</p>` : "<p class='err'>No application found with this ID on this device.</p>";
};

/* ---------- Admin ---------- */
const open = id => $(id).classList.remove("hidden"), shut = id => $(id).classList.add("hidden");
$("#adminBtn").onclick = () => sessionStorage.getItem("xol_admin") ? showDash() : (open("#loginModal"), $("#adminPass").focus());
$("#loginX").onclick = () => shut("#loginModal");
$("#loginGo").onclick = () => {
  if ($("#adminPass").value === ADMIN_PASSWORD) { sessionStorage.setItem("xol_admin", "1"); $("#adminPass").value = ""; $("#loginErr").textContent = ""; shut("#loginModal"); showDash(); }
  else $("#loginErr").textContent = "Wrong password.";
};
$("#adminPass").addEventListener("keydown", e => e.key === "Enter" && $("#loginGo").click());
$("#logout").onclick = () => { sessionStorage.removeItem("xol_admin"); shut("#dash"); document.body.style.overflow = ""; };
function showDash() { open("#dash"); document.body.style.overflow = "hidden"; renderDash(); buildEditor(); adminAccounts(); heroEditor(); }

function renderDash() {
  const apps = load(), approved = apps.filter(a => a.status === "Approved");
  const byCls = Object.keys(COURSES).map(c => `<div class="glass"><b>${approved.filter(a => a.cls === c).length}</b><span>Class ${c} students</span></div>`).join("");
  $("#dStats").innerHTML = `<div class="glass"><b>${apps.length}</b><span>Total applications</span></div><div class="glass"><b>${approved.length}</b><span>Total students (approved)</span></div>${byCls}`;
  const q = $("#q").value.trim().toLowerCase(), f = $("#fcls").value;
  const list = apps.filter(a => (!f || a.cls === f) && (!q || a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)));
  $("#rows").innerHTML = list.length ? list.map(a => `<tr><td>${esc(a.id)}</td><td>${esc(a.name)}</td><td>${esc(a.cls)}</td><td>${a.fee ? "₹" + esc(a.fee) : "–"}</td><td><span class="st ${esc(a.status)}">${esc(a.status)}</span></td><td>
    <button data-a="view" data-id="${esc(a.id)}">View</button><button data-a="fee" data-id="${esc(a.id)}">Fee</button><button data-a="Approved" data-id="${esc(a.id)}">Approve</button><button data-a="Rejected" data-id="${esc(a.id)}">Reject</button><button data-a="del" data-id="${esc(a.id)}">Delete</button></td></tr>`).join("")
    : `<tr><td colspan="6">No applications found.</td></tr>`;
}
$("#q").oninput = $("#fcls").onchange = renderDash;
$("#rows").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  let apps = load(); const a = apps.find(x => x.id === b.dataset.id); if (!a) return;
  if (b.dataset.a === "view") {
    const rows = [["Application ID",a.id],["Name",a.name],["Father",a.father],["Mother",a.mother],["Date of birth",a.dob],["Mobile",a.mobile],["WhatsApp",a.wa],["Email",a.email],["Class",a.cls],["Subjects",a.subjects.join(", ")],["Address",a.address],["Previous school",a.school],["Submitted",a.date],["Status",a.status],["Fee",a.fee ? "₹" + a.fee + " (" + (a.feeType || "Monthly") + ")" : "Not set"]];
    $("#detailBody").innerHTML = "<h3>Student Details</h3>" + rows.map(r => `<p><b>${r[0]}:</b> ${esc(r[1])}</p>`).join("");
    open("#detailModal"); return;
  }
  if (b.dataset.a === "fee") {
    const v = prompt("Fee (₹) for " + a.name + " (numbers only):", a.fee || ""); if (v === null) return;
    if (v.trim() && !/^\d{1,7}$/.test(v.trim())) { alert("Enter numbers only."); return; }
    a.fee = v.trim(); if (a.fee && !a.feeType) a.feeType = "Monthly"; store(apps); renderDash(); return;
  }
  if (b.dataset.a === "del") { if (!confirm("Delete application " + a.id + "? This cannot be undone.")) return; apps = apps.filter(x => x.id !== a.id); }
  else a.status = b.dataset.a;
  store(apps); renderDash(); adminAccounts();
});
$("#detailX").onclick = () => shut("#detailModal");
$("#csvBtn").onclick = () => {                     // CSV export (cells starting with = + - @ are neutralised)
  const head = ["ID","Name","Father","Mother","DOB","Mobile","WhatsApp","Email","Class","Subjects","Address","School","Status","Date","Fee"];
  const cell = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const rows = load().map(a => [a.id,a.name,a.father,a.mother,a.dob,a.mobile,a.wa,a.email,a.cls,a.subjects.join("; "),a.address,a.school,a.status,a.date,a.fee ? a.fee + " " + (a.feeType || "") : ""].map(cell).join(","));
  const url = URL.createObjectURL(new Blob([head.join(",") + "\n" + rows.join("\n")], {type:"text/csv"}));
  const l = document.createElement("a"); l.href = url; l.download = "xolara_applications.csv"; l.click(); URL.revokeObjectURL(url);
};

/* ---------- Extras ---------- */
$("#waBtn").href = "https://wa.me/" + WHATSAPP_NUMBER;
const MISC = (() => { try { return JSON.parse(localStorage.getItem("xolara_misc")) || {}; } catch (e) { return {}; } })();
let subj = (MISC.slider || "").split(",").map(x => x.trim()).filter(Boolean); if (!subj.length) subj = ["Mathematics","Physics","Chemistry","Biology","English","Computer Science"]; let si = 0;
setInterval(() => { const t = $("#subjectText"); t.classList.add("out"); setTimeout(() => { si = (si + 1) % subj.length; t.textContent = subj[si]; t.classList.remove("out"); }, 300); }, 2200);

let quotes = (MISC.quotes || "").split("\n").map(l => l.split("|").map(x => x.trim())).filter(a => a[0]).map(a => [a[0], a[1] || "Student"]);
if (!quotes.length) quotes = [["“The doubt classes made physics easy for me.”","Demo student, Class 11"],["“Regular tests improved my confidence.”","Demo student, Class 10"],["“My child now enjoys studying maths.”","Demo parent"]]; let qi = 0;
const showQ = () => { $("#quote").textContent = quotes[qi][0]; $("#quoteBy").textContent = "– " + quotes[qi][1]; qi = (qi + 1) % quotes.length; };
showQ(); setInterval(showQ, 4000);

const io = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; en.target.classList.add("in");
  const n = en.target.querySelector("[data-count]");           // animated counter
  if (n && !n.dataset.done) { n.dataset.done = 1; const end = +n.dataset.count; const t0 = performance.now(), step = now => { const p = Math.min(1, (now - t0) / 1200); n.textContent = Math.round(end * p) + "+"; if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  io.unobserve(en.target);
}), {threshold:.2});
document.querySelectorAll(".reveal, .stats .glass, section.wrap h2").forEach(x => { x.classList.add("reveal"); io.observe(x); });

const setMenu = o => { $("#nav").classList.toggle("open", o); document.body.classList.toggle("menu-open", o); $("#burger").textContent = o ? "✕" : "☰"; $("#burger").setAttribute("aria-expanded", o); };
$("#burger").onclick = () => setMenu(!$("#nav").classList.contains("open"));
document.addEventListener("click", e => { if (!e.target.closest("header")) setMenu(false); });
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));
$("#nav").onclick = () => setMenu(false);
const root = document.documentElement; root.dataset.theme = localStorage.getItem("xol_theme") || "dark";
$("#themeBtn").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; localStorage.setItem("xol_theme", root.dataset.theme); };
let tick = false;
addEventListener("scroll", () => { if (tick) return; tick = true; requestAnimationFrame(() => { $("#toTop").classList.toggle("show", scrollY > 500); $("#top").classList.toggle("sc", scrollY > 10); $("#prog").style.transform = "scaleX(" + (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + ")"; tick = false; }); }, {passive:true});
const spy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id)); }), {rootMargin:"-45% 0px -50% 0px"});
document.querySelectorAll("main section[id]").forEach(s => spy.observe(s));
$("#toTop").onclick = () => scrollTo({top:0});
addEventListener("load", () => setTimeout(() => $("#loader").classList.add("off"), 500));

/* ---------- Teachers (photo + info added from Admin panel, saved in localStorage) ---------- */
const TKEY = "xolara_teachers";
const loadT = () => { try { return JSON.parse(localStorage.getItem(TKEY)) || []; } catch (e) { return []; } };
const AVATAR = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#26346b"/><circle cx="50" cy="38" r="18" fill="#9fb0d6"/><path d="M14 92c4-26 68-26 72 0z" fill="#9fb0d6"/></svg>');
const tCard = (t, admin) => `<article class="glass teacher"><img src="${t.photo && t.photo.startsWith("data:image/jpeg") ? esc(t.photo) : AVATAR}" alt="${esc(t.name)}"><h3>${esc(t.name)}</h3><p class="tags"><span>${esc(t.subject)}</span></p><p>${esc(t.info)}</p>${admin ? `<button class="btn ghost small" data-tdel="${esc(t.id)}">Delete</button>` : ""}</article>`;
function renderTeachers() {
  const t = loadT(), none = '<p class="empty">Teacher profiles will appear here.</p>';
  $("#teacherGrid").innerHTML = t.length ? t.map(x => tCard(x, false)).join("") : none;
  $("#tList").innerHTML = t.length ? t.map(x => tCard(x, true)).join("") : none;
}
function resizePhoto(file, max = 400, type = "image/jpeg") {                       // shrink to max 400px JPEG so localStorage doesn't fill up
  return new Promise((ok, fail) => {
    const r = new FileReader(); r.onerror = fail;
    r.onload = () => { const im = new Image(); im.onerror = fail;
      im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL(type, .8)); };
      im.src = r.result; };
    r.readAsDataURL(file);
  });
}
$("#tForm").addEventListener("submit", async e => {
  e.preventDefault();
  const name = $("#tName").value.trim(), subject = $("#tSubject").value.trim(), info = $("#tInfo").value.trim(), f = $("#tPhoto").files[0], err = $("#tErr");
  err.textContent = "";
  if (!name || !subject || !info) { err.textContent = "Enter name, subject and information."; return; }
  if (f && (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 3 * 1024 * 1024)) { err.textContent = "Photo must be JPG, PNG or WebP under 3 MB."; return; }
  try {
    const photo = f ? await resizePhoto(f) : "";
    const t = loadT(); t.push({id:"T" + Date.now(), name, subject, info, photo});
    localStorage.setItem(TKEY, JSON.stringify(t));
  } catch (x) { err.textContent = "Could not save (photo unreadable or browser storage full)."; return; }
  $("#tForm").reset(); renderTeachers();
});
$("#tList").addEventListener("click", e => {
  const b = e.target.closest("[data-tdel]"); if (!b || !confirm("Delete this teacher profile?")) return;
  localStorage.setItem(TKEY, JSON.stringify(loadT().filter(x => x.id !== b.dataset.tdel))); renderTeachers();
});
renderTeachers();

/* ---------- Editable website text (admin) – all edits stored in localStorage, applied with textContent (safe) ---------- */
const XKEY = "xolara_text";
let TX = {}; try { TX = JSON.parse(localStorage.getItem(XKEY)) || {}; } catch (e) {}
const EDIT = [];                                   // every editable text element: {el, key, g, orig}
(function () {
  const skip = "#courseGrid,#teacherGrid,#success,#trackOut,#quote,#quoteBy,#subjectText,#hwBox";
  const sel = "header nav a,header #adminBtn,header .hw-btn,.logo span:not(.mark),main h1,main h2,main h3,main p,main p span,main p b,main summary,main li,main .stats span,main .actions a,main a.wa,footer a,footer p";
  const cnt = {};
  document.querySelectorAll(sel).forEach(el => {
    if (el.children.length || !el.textContent.trim() || el.closest(skip)) return;
    const box = el.closest("section,header,footer"), g = box.id || box.tagName.toLowerCase();
    cnt[g] = (cnt[g] || 0) + 1;
    const key = g + "-" + cnt[g];
    EDIT.push({el, key, g, orig:el.textContent});
    if (TX[key] !== undefined) el.textContent = TX[key];
  });
})();
function buildEditor() {
  const names = {top:"Menu and header", home:"Hero", section:"Highlights", courses:"Courses heading", teachers:"Teachers heading", admission:"Admission", portal:"Student portal", about:"About and notices", contact:"Contact and FAQ", footer:"Footer"};
  const gs = {}; EDIT.forEach(e => (gs[e.g] = gs[e.g] || []).push(e));
  $("#xText").innerHTML = Object.entries(gs).map(([g, a]) => `<details><summary>${names[g] || g}</summary>${a.map(e => `<label>${esc(e.orig.slice(0, 50))}<textarea data-k="${e.key}" rows="${e.orig.length > 70 ? 3 : 1}">${esc(e.el.textContent)}</textarea></label>`).join("")}</details>`).join("");
  $("#xCourses").innerHTML = Object.keys(COURSES).map(c => `<label>Class ${c} subjects (comma separated)<input data-c="${c}" data-f="subjects" value="${esc(COURSES[c].join(", "))}"></label><label>Class ${c} description<input data-c="${c}" data-f="desc" value="${esc(desc(+c))}"></label>`).join("");
  $("#xSlider").value = subj.join(", ");
  $("#xQuotes").value = quotes.map(q => q.join(" | ")).join("\n");
}
$("#xForm").addEventListener("submit", e => {
  e.preventDefault();
  const tx = {}, co = {};
  document.querySelectorAll("#xText [data-k]").forEach(t => { const o = EDIT.find(x => x.key === t.dataset.k); if (o && t.value.trim() && t.value !== o.orig) tx[o.key] = t.value.trim(); });
  document.querySelectorAll("#xCourses [data-c]").forEach(i => { (co[i.dataset.c] = co[i.dataset.c] || {})[i.dataset.f] = i.value.trim(); });
  const misc = {slider:$("#xSlider").value.trim(), quotes:$("#xQuotes").value.trim()};
  try { localStorage.setItem(XKEY, JSON.stringify(tx)); localStorage.setItem("xolara_courses", JSON.stringify(co)); localStorage.setItem("xolara_misc", JSON.stringify(misc)); }
  catch (x) { $("#xMsg").textContent = "Could not save (browser storage full)."; return; }
  $("#xMsg").textContent = "Saved. Applying changes…"; sessionStorage.setItem("xol_dash", "1"); setTimeout(() => location.reload(), 500);
});
$("#xReset").onclick = () => {
  if (!confirm("Reset all website text to default?")) return;
  ["xolara_text", "xolara_courses", "xolara_misc"].forEach(k => localStorage.removeItem(k));
  sessionStorage.setItem("xol_dash", "1"); location.reload();
};

/* ---------- Homework portal: teacher/student logins + class-wise homework (all in localStorage) ---------- */
const AKEY = "xolara_accounts", HKEY = "xolara_hw";
const loadA = () => { try { return JSON.parse(localStorage.getItem(AKEY)) || []; } catch (e) { return []; } };
const loadH = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch (e) { return []; } };
const hash = async (u, p) => {                     // salted SHA-256 (still NOT real security – see note)
  const s = u.toLowerCase() + "|xolara|" + p;
  if (!(window.crypto && crypto.subtle)) return "p:" + btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
};
function curUser() {                               // student class is read live from the approved application
  const acc = loadA().find(a => a.id === sessionStorage.getItem("xol_user")); if (!acc) return null;
  if (acc.role === "student") { const a = load().find(x => x.id === acc.appId); return a && a.status === "Approved" ? {acc, cls:a.cls} : null; }
  return {acc};
}
function hwCard(h, del) {
  return `<article class="glass hw"><div class="tags"><span>Class ${esc(h.cls)}</span><span>${esc(h.subject)}</span><span>${esc(h.date)}</span></div><h3>${esc(h.title)}</h3>${h.text ? `<p>${esc(h.text)}</p>` : ""}${h.img && h.img.startsWith("data:image/jpeg") ? `<img src="${esc(h.img)}" alt="Homework image">` : ""}<p class="note">By ${esc(h.by)}</p>${del ? `<button class="btn ghost small" data-hdel="${esc(h.id)}">Delete</button>` : ""}</article>`;
}
function hwRender() {
  const box = $("#hwBox"), me = curUser();
  if (!me) {
    box.innerHTML = `<div class="inline"><input id="hwP" type="password" placeholder="Enter your password" autocomplete="current-password"><button class="btn" id="hwGo">Login</button></div><p id="hwErr" class="err"></p><p class="note">Login details are given by XOLARA after admission is approved. Forgot your password? Contact the institute.</p>`;
    return;
  }
  const out = `<button class="btn small ghost" id="hwOut">Logout</button>`;
  if (me.acc.role === "student") {
    const list = loadH().filter(h => h.cls === me.cls).sort((a, b) => b.ts - a.ts);
    box.innerHTML = `<div class="dhead"><h3>Class ${esc(me.cls)} Homework – ${esc(me.acc.name)}</h3>${out}</div>` + (list.length ? list.map(h => hwCard(h)).join("") : '<p class="empty">No homework has been posted for your class yet.</p>');
  } else {
    const mine = loadH().filter(h => h.tid === me.acc.id).sort((a, b) => b.ts - a.ts);
    box.innerHTML = `<div class="dhead"><h3>Welcome, ${esc(me.acc.name)}</h3>${out}</div>
    <form id="hwForm" class="form" style="margin-top:12px">
      <label>Class<select id="hwCls">${me.acc.classes.map(c => `<option value="${esc(c)}">Class ${esc(c)}</option>`).join("")}</select></label>
      <label>Subject<input id="hwSub" maxlength="40"></label>
      <label class="full">Title<input id="hwTitle" maxlength="80"></label>
      <label class="full">Homework text<textarea id="hwText" rows="4" maxlength="2000"></textarea></label>
      <label class="full">Image (optional, JPG/PNG/WebP, max 3 MB)<input id="hwImg" type="file" accept="image/png,image/jpeg,image/webp"></label>
      <p id="hwFErr" class="err full"></p><button class="btn full" type="submit">Upload homework</button>
    </form><h3 style="margin-top:22px">Your uploads</h3>` + (mine.length ? mine.map(h => hwCard(h, true)).join("") : '<p class="empty">Nothing uploaded yet.</p>');
  }
}
async function pwTaken(p, exceptId) {            // every password must be unique, because login uses the password alone
  for (const a of loadA()) if (a.id !== exceptId && a.hash === await hash(a.username, p)) return true;
  return false;
}
let tries = 0, lockUntil = 0;
async function hwLogin() {
  const p = $("#hwP").value, err = $("#hwErr"), hits = [];
  if (Date.now() < lockUntil) { err.textContent = "Too many wrong attempts. Wait 30 seconds and try again."; return; }
  if (p) for (const a of loadA()) if (a.hash === await hash(a.username, p)) hits.push(a);
  if (!hits.length) { err.textContent = "Wrong password."; if (++tries >= 5) { tries = 0; lockUntil = Date.now() + 30000; } return; }
  if (hits.length > 1) { err.textContent = "This password is used by more than one account. Ask XOLARA to change it."; return; }
  const acc = hits[0];
  if (acc.role === "student") { const a = load().find(x => x.id === acc.appId); if (!a || a.status !== "Approved") { err.textContent = "Your admission is not approved yet. Contact XOLARA."; return; } }
  tries = 0; sessionStorage.setItem("xol_user", acc.id); hwRender();
}
$("#hwBox").addEventListener("click", e => {
  if (e.target.id === "hwGo") hwLogin();
  else if (e.target.id === "hwOut") { sessionStorage.removeItem("xol_user"); hwRender(); }
  else if (e.target.dataset.hdel) {                // teachers can delete only their own homework
    const me = curUser(), h = loadH().find(x => x.id === e.target.dataset.hdel);
    if (!me || !h || h.tid !== me.acc.id || !confirm("Delete this homework?")) return;
    localStorage.setItem(HKEY, JSON.stringify(loadH().filter(x => x.id !== h.id))); hwRender();
  }
});
$("#hwBox").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "hwP") hwLogin(); });
$("#hwBox").addEventListener("submit", async e => {
  if (e.target.id !== "hwForm") return; e.preventDefault();
  const me = curUser(); if (!me || me.acc.role !== "teacher") return;
  const g = id => $("#" + id).value.trim(), err = $("#hwFErr"), f = $("#hwImg").files[0], cls = g("hwCls"); err.textContent = "";
  if (!me.acc.classes.includes(cls)) { err.textContent = "You cannot post to this class."; return; }
  if (!g("hwSub") || !g("hwTitle")) { err.textContent = "Enter subject and title."; return; }
  if (!g("hwText") && !f) { err.textContent = "Add homework text or an image."; return; }
  if (f && (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 3 * 1024 * 1024)) { err.textContent = "Image must be JPG, PNG or WebP under 3 MB."; return; }
  try {
    const img = f ? await resizePhoto(f, 900) : "", all = loadH();
    all.push({id:"H" + Date.now(), cls, subject:g("hwSub"), title:g("hwTitle"), text:g("hwText"), img, by:me.acc.name, tid:me.acc.id, date:new Date().toLocaleDateString(), ts:Date.now()});
    localStorage.setItem(HKEY, JSON.stringify(all));
  } catch (x) { err.textContent = "Could not save (image unreadable or browser storage full)."; return; }
  hwRender();
});

/* Admin: create teacher / student logins */
const STAT = {Approved:"✔ Approved", Pending:"⏳ Pending", Rejected:"✖ Rejected"};
function adminAccounts() {
  const acc = loadA(), apps = load(), keep = $("#aSApp").value;
  $("#aTCls").innerHTML = Object.keys(COURSES).map(c => `<label><input type="checkbox" value="${c}"> Class ${c}</label>`).join("");
  // every student without a login is listed with their approval status; only Approved ones can get a login
  const free = apps.filter(a => !acc.some(x => x.appId === a.id)).sort((a, b) => (b.status === "Approved") - (a.status === "Approved"));
  $("#aSApp").innerHTML = free.length ? free.map(a => `<option value="${esc(a.id)}">${STAT[a.status] || esc(a.status)} – ${esc(a.name)} – Class ${esc(a.cls)} (${esc(a.id)})</option>`).join("") : '<option value="">No student without a login</option>';
  if (free.some(a => a.id === keep)) $("#aSApp").value = keep;
  stuStatus();
  $("#aRows").innerHTML = acc.length ? acc.map(a => {
    const app = a.role === "student" ? apps.find(x => x.id === a.appId) : null, cls = a.role === "student" ? (app ? app.cls : "–") : a.classes.join(", ");
    const st = a.role === "student" ? (app ? app.status : "Missing") : "";
    return `<tr><td>${esc(a.role)}</td><td>${esc(a.name)}</td><td>${a.role === "student" ? esc(a.username) : "–"}</td><td>${esc(cls)}</td><td>${st ? `<span class="st ${esc(st)}">${esc(st)}</span>` : "–"}</td><td><button data-ar="${esc(a.id)}">Reset password</button><button data-ad="${esc(a.id)}">Delete</button></td></tr>`;
  }).join("") : '<tr><td colspan="6">No logins created yet.</td></tr>';
}
function stuStatus() {                              // shows the selected student's approval status under the dropdown
  const a = load().find(x => x.id === $("#aSApp").value), s = $("#aSStat"), b = $("#aSApprove");
  if (!a) { s.textContent = ""; b.classList.add("hidden"); return; }
  s.innerHTML = `Approval status: <span class="st ${esc(a.status)}">${esc(a.status)}</span>` + (a.status === "Approved" ? " – login can be created." : " – approve the admission first.");
  b.classList.toggle("hidden", a.status === "Approved");
}
$("#aSApp").onchange = stuStatus;
$("#aSApprove").onclick = () => {
  const apps = load(), a = apps.find(x => x.id === $("#aSApp").value); if (!a) return;
  a.status = "Approved"; store(apps); renderDash(); adminAccounts();
};
$("#tchForm").addEventListener("submit", async e => {
  e.preventDefault(); const err = $("#aTErr"), acc = loadA();
  const name = $("#aTName").value.trim(), pass = $("#aTPass").value, cl = [...document.querySelectorAll("#aTCls input:checked")].map(i => i.value);
  err.textContent = "";
  if (!name) { err.textContent = "Enter the teacher's name."; return; }
  if (pass.length < 6) { err.textContent = "Password must be at least 6 characters."; return; }
  if (!cl.length) { err.textContent = "Select at least one class."; return; }
  if (await pwTaken(pass)) { err.textContent = "This password is already used. Choose a different one."; return; }
  const user = "t" + Date.now().toString(36);        // internal id only – teachers log in with the password alone
  acc.push({id:"A" + Date.now(), role:"teacher", name, username:user, classes:cl, hash:await hash(user, pass)});
  localStorage.setItem(AKEY, JSON.stringify(acc)); e.target.reset(); adminAccounts();
});
$("#stuForm").addEventListener("submit", async e => {
  e.preventDefault(); const err = $("#aSErr"), acc = loadA(), id = $("#aSApp").value, pass = $("#aSPass").value;
  const app = load().find(a => a.id === id && a.status === "Approved"); err.textContent = "";
  if (!app) { err.textContent = id ? "This student is not approved yet. Use Approve now first." : "Select a student."; return; }
  if (pass.length < 6) { err.textContent = "Password must be at least 6 characters."; return; }
  if (acc.some(x => x.appId === id)) { err.textContent = "This student already has a login."; return; }
  if (await pwTaken(pass)) { err.textContent = "This password is already used. Choose a different one."; return; }
  acc.push({id:"A" + Date.now(), role:"student", name:app.name, username:app.id, appId:app.id, hash:await hash(app.id, pass)});
  localStorage.setItem(AKEY, JSON.stringify(acc)); e.target.reset(); adminAccounts();
});
$("#aRows").addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return; const acc = loadA();
  if (b.dataset.ad) { if (!confirm("Delete this login?")) return; localStorage.setItem(AKEY, JSON.stringify(acc.filter(x => x.id !== b.dataset.ad))); }
  else if (b.dataset.ar) {
    const a = acc.find(x => x.id === b.dataset.ar), p = prompt("New password for " + a.username + " (min 6 characters):");
    if (!p || p.length < 6) return; if (await pwTaken(p, a.id)) { alert("This password is already used. Choose a different one."); return; } a.hash = await hash(a.username, p); localStorage.setItem(AKEY, JSON.stringify(acc));
  }
  adminAccounts(); hwRender();
});
hwRender();


/* ---------- Hero orbit: topper names + custom logo (admin) ---------- */
const HERO = (() => { try { return JSON.parse(localStorage.getItem("xolara_hero")) || {}; } catch (e) { return {}; } })();
const okImg = s => typeof s === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(s);
function renderOrbit() {
  const lines = (HERO.toppers || "").split("\n").map(l => l.split("|").map(x => x.trim())).filter(a => a[0]).slice(0, 12);
  const items = lines.length ? lines.map(a => ({t:a[0], d:a[1] || ""})) : ["π","⚛","∑","DNA","{ }"].map(t => ({t, d:""}));
  const wrap = $("#orbitItems"); wrap.innerHTML = "";
  const ring = (arr, r, d, dir) => arr.forEach((it, k) => {
    const el = document.createElement("i"), b = document.createElement("b"); b.textContent = it.t; el.appendChild(b);
    if (it.d) { const s = document.createElement("small"); s.textContent = it.d; el.appendChild(s); }
    el.style.cssText = `--r:${r}px;--d:${d}s;animation-delay:${(-d * k / arr.length).toFixed(2)}s;animation-direction:${dir}`;
    wrap.appendChild(el);
  });
  const ni = items.length <= 4 ? items.length : Math.min(4, Math.floor(items.length / 2));
  ring(items.slice(0, ni), 120, 24, "normal"); ring(items.slice(ni), 165, 36, "reverse");
  $("#topCap").classList.toggle("hidden", !lines.length);
  const core = $(".core");
  if (okImg(HERO.logo)) { core.innerHTML = `<img alt="Logo" src="${HERO.logo}">`; core.classList.add("has-img"); }
  if (HERO.mark && okImg(HERO.logo)) document.querySelectorAll(".mark").forEach(m => { m.innerHTML = `<img alt="" src="${HERO.logo}">`; m.classList.add("has-img"); });
}
renderOrbit();
new IntersectionObserver(es => es.forEach(en => $(".orbit").classList.toggle("paused", !en.isIntersecting))).observe($(".orbit"));   // pause when off-screen
function heroEditor() {
  $("#hTop").value = HERO.toppers || ""; $("#hMark").checked = !!HERO.mark;
  const p = $("#hPrev"); if (okImg(HERO.logo)) { p.src = HERO.logo; p.classList.remove("hidden"); } else p.classList.add("hidden");
}
function heroSave(o) { localStorage.setItem("xolara_hero", JSON.stringify(o)); sessionStorage.setItem("xol_dash", "1"); location.reload(); }
$("#hForm").addEventListener("submit", async e => {
  e.preventDefault(); const msg = $("#hMsg"), f = $("#hLogo").files[0], next = {toppers:$("#hTop").value.trim(), logo:HERO.logo || "", mark:$("#hMark").checked};
  msg.textContent = "";
  if (f && (!/^image\/(png|jpeg|webp)$/.test(f.type) || f.size > 3 * 1024 * 1024)) { msg.textContent = "Logo must be JPG, PNG or WebP under 3 MB."; return; }
  try { if (f) next.logo = await resizePhoto(f, 256, "image/png"); heroSave(next); }
  catch (x) { msg.textContent = "Could not save (image unreadable or browser storage full)."; }
});
$("#hRemove").onclick = () => heroSave({...HERO, logo:"", mark:false});


/* Admin: add a new student directly (name, class, fee) and create their login */
$("#nCls").innerHTML = '<option value="">Choose class</option>' + Object.keys(COURSES).map(c => `<option value="${c}">Class ${c}</option>`).join("");
$("#nsForm").addEventListener("submit", async e => {
  e.preventDefault();
  const v = id => $("#" + id).value.trim(), err = $("#nErr"), out = $("#nOut"), pass = $("#nPass").value, errs = [];
  if (v("nName").length < 2) errs.push("Enter the student's name.");
  if (!v("nCls")) errs.push("Choose a class.");
  if (!/^\d{1,7}$/.test(v("nFee"))) errs.push("Enter the fee as a number.");
  if (v("nMob") && !/^[6-9]\d{9}$/.test(v("nMob"))) errs.push("Mobile must be 10 digits.");
  if (pass.length < 6) errs.push("Password must be at least 6 characters."); else if (await pwTaken(pass)) errs.push("This password is already used. Choose a different one.");
  err.innerHTML = errs.map(m => `<li>• ${m}</li>`).join(""); if (errs.length) return;
  try {
    const apps = load(), acc = loadA(), id = newId(apps);
    const a = {id, name:v("nName"), father:v("nFather"), mother:"", dob:"", mobile:v("nMob"), wa:"", email:"", cls:v("nCls"), subjects:[], address:"", school:"",
      status:"Approved", date:new Date().toLocaleString(), fee:v("nFee"), feeType:v("nFeeType"), source:"Added by admin"};
    const hs = await hash(id, pass);
    apps.push(a); acc.push({id:"A" + Date.now(), role:"student", name:a.name, username:id, appId:id, hash:hs});
    store(apps); localStorage.setItem(AKEY, JSON.stringify(acc));
    const txt = `XOLARA homework login\nStudent: ${a.name} (Class ${a.cls})\nPassword: ${pass}`;
    out.innerHTML = `<div class="glass cred"><b>Student added (Approved)</b><p>Homework login password: <b>${esc(pass)}</b></p><p>Student ID (for reference): <b>${esc(id)}</b></p><p class="note">The student logs in with this password only. It is stored only in hashed form, so note it down now.</p><button type="button" class="btn small ghost" id="nCopy">Copy details</button></div>`;
    out.classList.remove("hidden");
    $("#nCopy").onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => $("#nCopy").textContent = "Copied"); };
    e.target.reset(); renderDash(); adminAccounts();
  } catch (x) { err.innerHTML = "<li>• Could not save (browser storage full).</li>"; }
});

if (sessionStorage.getItem("xol_dash")) { sessionStorage.removeItem("xol_dash"); if (sessionStorage.getItem("xol_admin")) showDash(); }

/* Mobile menu: Admin Login inside the drawer */
$("#adminBtn2").textContent = $("#adminBtn").textContent;
$("#adminBtn2").onclick = () => $("#adminBtn").click();
