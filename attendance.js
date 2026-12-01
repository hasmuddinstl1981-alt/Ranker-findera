(function () {
/* XOLARA – attendance.js | Attendance portal (data in localStorage, needs config.js) */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const APPS = "xolara_apps", ATT = "xolara_attendance", SENT = "xolara_att_sent";
const students = () => jget(APPS, []).filter(a => a.status === "Approved");
const att = () => jget(ATT, {});            // { "2026-12-02": { "XOL-..": "Y" | "N" } }
const phoneOf = a => [a.mobile, a.wa].find(p => /^[6-9]\d{9}$/.test(p || "")) || "";
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const niceDate = d => { const [y, m, dd] = d.split("-"); return dd + "/" + m + "/" + y; };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { alert("Browser storage is full. Could not save."); } };


/* login */
function gate() {
  const ok = !!sessionStorage.getItem("xol_admin");
  $("#attLogin").classList.toggle("hidden", ok); $("#attApp").classList.toggle("hidden", !ok); $("#attLogout").classList.toggle("hidden", !ok);
  if (ok) { if (!$("#attDate").value) $("#attDate").value = today(); fillClasses(); render(); }
}
$("#attLoginGo").onclick = () => {
  if ($("#attPass").value === ADMIN_PASSWORD) { sessionStorage.setItem("xol_admin", "1"); $("#attPass").value = ""; $("#attLoginErr").textContent = ""; gate(); }
  else $("#attLoginErr").textContent = "Wrong password.";
};
$("#attPass").addEventListener("keydown", e => e.key === "Enter" && $("#attLoginGo").click());
$("#attLogout").onclick = () => { sessionStorage.removeItem("xol_admin"); gate(); };

function fillClasses() {
  const cur = $("#attCls").value, cls = [...new Set(students().map(a => a.cls))].sort((a, b) => a - b);
  $("#attCls").innerHTML = '<option value="">All classes</option>' + cls.map(c => `<option value="${esc(c)}">Class ${esc(c)}</option>`).join("");
  $("#attCls").value = cls.includes(cur) ? cur : "";
}

/* percentage over all days this student was marked */
function stat(id, A) {
  let p = 0, t = 0;
  for (const d in A) { const v = A[d][id]; if (v === "Y") { p++; t++; } else if (v === "N") t++; }
  return {p, t, pct: t ? Math.round(p / t * 100) : null};
}
const msgFor = (a, day, A) => {
  const st = stat(a.id, A), v = (A[day] || {})[a.id];
  return (v === "Y" ? REPORT_PRESENT : REPORT_ABSENT).replace("{parent}", a.father ? a.father : "Parent").replace("{name}", a.name)
    .replace("{cls}", a.cls).replace("{date}", niceDate(day)).replace("{pct}", st.pct === null ? "0" : st.pct);
};

function visible() {
  const c = $("#attCls").value, q = $("#attQ").value.trim().toLowerCase();
  return students().filter(a => (!c || a.cls === c) && (!q || a.name.toLowerCase().includes(q))).sort((a, b) => a.cls - b.cls || a.name.localeCompare(b.name));
}

function render() {
  const day = $("#attDate").value || today(), A = att(), S = jget(SENT, {}), list = visible(), all = students();
  const dayRec = A[day] || {};
  const cnt = v => all.filter(a => dayRec[a.id] === v).length;
  $("#attStats").innerHTML = `<div class="glass"><b>${all.length}</b><span>Total students</span></div><div class="glass"><b>${cnt("Y")}</b><span>Present</span></div><div class="glass"><b>${cnt("N")}</b><span>Absent</span></div><div class="glass"><b>${all.length - cnt("Y") - cnt("N")}</b><span>Not marked</span></div>`;
  $("#attRows").innerHTML = list.length ? list.map((a, i) => {
    const st = stat(a.id, A), v = dayRec[a.id], ph = phoneOf(a), sent = (S[day] || {})[a.id];
    const pct = st.pct === null ? "–" : `<span class="pct ${st.pct < 75 ? "low" : "ok"}">${st.pct}%</span> <small class="muted">${st.p}/${st.t} days</small>`;
    return `<tr><td>${i + 1}</td><td><b>${esc(a.name)}</b><br><small class="muted">Class ${esc(a.cls)}${a.father ? " · S/o " + esc(a.father) : ""}</small></td>
      <td>${ph ? "+" + COUNTRY_CODE + " " + esc(ph) : '<span class="err">No number</span>'} <button data-a="phone" data-id="${esc(a.id)}" title="Edit phone">✎</button></td>
      <td>${pct}</td>
      <td class="yn"><button class="yes ${v === "Y" ? "on" : ""}" data-a="Y" data-id="${esc(a.id)}">Yes</button><button class="no ${v === "N" ? "on" : ""}" data-a="N" data-id="${esc(a.id)}">No</button></td>
      <td>${v && ph ? `<button data-a="sms" data-id="${esc(a.id)}">SMS</button><button data-a="wa" data-id="${esc(a.id)}">WhatsApp</button>${sent ? ' <small class="muted">✔ sent</small>' : ""}` : '<small class="muted">' + (v ? "Add phone" : "Mark first") + "</small>"}</td></tr>`;
  }).join("") : `<tr><td colspan="6">No approved students yet. Add or approve students from the Admin Dashboard on the website.</td></tr>`;
}

function setMark(id, val) {
  const day = $("#attDate").value || today(), A = att(); A[day] = A[day] || {};
  if (val === null || A[day][id] === val) delete A[day][id]; else A[day][id] = val;   // tapping the same button again un-marks
  save(ATT, A);
}

function markSent(day, id) { const S = jget(SENT, {}); (S[day] = S[day] || {})[id] = 1; save(SENT, S); }
function links(a, day, A) {
  const m = encodeURIComponent(msgFor(a, day, A)), ph = phoneOf(a), wa = /^[6-9]\d{9}$/.test(a.wa || "") ? a.wa : ph;
  return {sms: `sms:+${COUNTRY_CODE}${ph}?&body=${m}`, wa: `https://wa.me/${COUNTRY_CODE}${wa}?text=${m}`};
}
async function autoSend(a, day, A) {                       // only when SMS_API_URL is configured
  const r = await fetch(SMS_API_URL, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({to: "+" + COUNTRY_CODE + phoneOf(a), message: msgFor(a, day, A)})});
  return r.ok;
}

$("#attRows").addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  const day = $("#attDate").value || today(), a = students().find(x => x.id === b.dataset.id); if (!a) return;
  const act = b.dataset.a;
  if (act === "Y" || act === "N") {
    setMark(a.id, act); render();
    if (!(att()[day] || {})[a.id] || !$("#attAuto").checked) return;          // un-marked, or auto-open is off
    if (!phoneOf(a)) { $("#attMsg").textContent = "No parent number saved for " + a.name + ". Tap ✎ to add it."; return; }
    window.open(links(a, day, att()).wa, "_blank", "noopener"); markSent(day, a.id); render();   // WhatsApp opens on the parent's number with the message typed
    $("#attMsg").textContent = "WhatsApp opened for " + a.name + "'s parent. Press Send there."; return;
  }
  if (act === "phone") {
    const v = prompt("Parent's 10-digit mobile number for " + a.name + ":", phoneOf(a)); if (v === null) return;
    if (!/^[6-9]\d{9}$/.test(v.trim())) { alert("Enter a valid 10-digit mobile number."); return; }
    const apps = jget(APPS, []), t = apps.find(x => x.id === a.id); t.mobile = v.trim(); save(APPS, apps); render(); return;
  }
  const A = att();
  if (act === "sms" && SMS_API_URL) {
    b.disabled = true;
    try { if (await autoSend(a, day, A)) { markSent(day, a.id); $("#attMsg").textContent = "SMS sent to " + a.name + "'s parent."; } else $("#attMsg").textContent = "SMS gateway returned an error."; }
    catch (x) { $("#attMsg").textContent = "Could not reach the SMS gateway."; }
    render(); return;
  }
  window.open(links(a, day, A)[act], act === "wa" ? "_blank" : "_self", "noopener"); markSent(day, a.id); render();
});

["#attDate", "#attCls"].forEach(s => $(s).onchange = render); $("#attQ").oninput = render;
$("#allYes").onclick = () => { const day = $("#attDate").value || today(), A = att(); A[day] = A[day] || {}; visible().forEach(a => A[day][a.id] = "Y"); save(ATT, A); render(); };
$("#allClear").onclick = () => { if (!confirm("Clear attendance of the shown students for this date?")) return; const day = $("#attDate").value || today(), A = att(); visible().forEach(a => A[day] && delete A[day][a.id]); save(ATT, A); render(); };

/* send reports to all marked students of the shown list */
let Q = [], qi = 0;
function qShow() {
  const day = $("#attDate").value || today(), A = att();
  if (qi >= Q.length) { $("#qCount").textContent = ""; $("#qBody").innerHTML = "<p><b>All done.</b> Reports were opened for every marked student.</p>"; $("#qSkip").classList.add("hidden"); render(); return; }
  const a = Q[qi], l = links(a, day, A);
  $("#qCount").textContent = `(${qi + 1}/${Q.length})`;
  $("#qBody").innerHTML = `<p><b>${esc(a.name)}</b> – +${COUNTRY_CODE} ${esc(phoneOf(a))}</p><p class="note">${esc(msgFor(a, day, A))}</p>
    <div class="actions"><a class="btn small" id="qSms" href="${l.sms}">Send SMS</a><a class="btn small wa" id="qWa" href="${l.wa}" target="_blank" rel="noopener">Send WhatsApp</a></div>`;
  const done = () => { markSent(day, a.id); qi++; setTimeout(qShow, 400); };
  $("#qSms").onclick = $("#qWa").onclick = done;
}
$("#sendAll").onclick = async () => {
  const day = $("#attDate").value || today(), A = att(), rec = A[day] || {};
  const marked = visible().filter(a => rec[a.id]), noPh = marked.filter(a => !phoneOf(a)).length;
  Q = marked.filter(a => phoneOf(a));
  if (!Q.length) { $("#attMsg").textContent = marked.length ? "No parent phone numbers saved for the marked students." : "Mark attendance first, then send reports."; return; }
  if (SMS_API_URL) {                                        // fully automatic mode
    let ok = 0; $("#attMsg").textContent = "Sending...";
    for (const a of Q) { try { if (await autoSend(a, day, A)) { ok++; markSent(day, a.id); } } catch (x) {} }
    $("#attMsg").textContent = `Sent ${ok} of ${Q.length} reports.` + (noPh ? ` ${noPh} student(s) have no phone number.` : ""); render(); return;
  }
  qi = 0; $("#qSkip").classList.remove("hidden"); $("#qModal").classList.remove("hidden"); qShow();
  $("#attMsg").textContent = noPh ? `${noPh} marked student(s) skipped: no phone number.` : "";
};
$("#qSkip").onclick = () => { qi++; qShow(); };
$("#qClose").onclick = () => { $("#qModal").classList.add("hidden"); render(); };

$("#attCsv").onclick = () => {
  const A = att(), days = Object.keys(A).sort(), cell = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const rows = students().map(a => { const s = stat(a.id, A); return [a.name, a.cls, phoneOf(a), s.pct === null ? "" : s.pct + "%", ...days.map(d => A[d][a.id] === "Y" ? "P" : A[d][a.id] === "N" ? "A" : "")].map(cell).join(","); });
  const url = URL.createObjectURL(new Blob([["Name", "Class", "Parent phone", "Attendance %", ...days].map(cell).join(",") + "\n" + rows.join("\n")], {type: "text/csv"}));
  const l = document.createElement("a"); l.href = url; l.download = "xolara_attendance.csv"; l.click(); URL.revokeObjectURL(url);
};

$("#attAuto").checked = localStorage.getItem("xol_att_auto") !== "0";
$("#attAuto").onchange = () => localStorage.setItem("xol_att_auto", $("#attAuto").checked ? "1" : "0");

function route() {
  const on = location.hash === "#attendance";
  $("#attPage").classList.toggle("hidden", !on); document.body.style.overflow = on ? "hidden" : "";
  if (on) { $("#attPage").scrollTop = 0; gate(); }
}
addEventListener("hashchange", route); route();
})();
