const $ = (id) => document.getElementById(id);
const categories = [
  "Mobile Map Application",
  "Logistics Application",
  "E-Commerce Application",
  "Social Media Application",
];
const methods = [
  ["Tap", "Touch a control once"],
  ["Double tap", "Touch twice quickly"],
  ["Long press", "Hold a touch"],
  ["Swipe", "Move a finger across the screen"],
  ["Pinch", "Move two fingers together or apart"],
  ["Drag", "Move an item or view with a finger"],
  ["Shake", "Move the device quickly"],
  ["Tilt / rotate", "Change the device orientation"],
  ["Voice command", "Speak a command"],
  ["Biometric interaction", "Use fingerprint or facial authentication"],
  ["Camera interaction", "Capture or scan using the camera"],
  ["Haptic feedback", "Receive tactile vibration feedback"],
];
const drafts = {};
let selected = new Set();
const key = "interaction-lab-v1";
function node(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function choice(type, name, value, description) {
  const l = node("label", undefined, "choice");
  const input = node("input");
  input.type = type;
  input.name = name;
  input.value = value;
  const wrap = node("span", value);
  if (description) wrap.append(node("small", description));
  l.append(input, wrap);
  return l;
}
categories.forEach((c) => {
  $("categories").append(choice("radio", "category", c));
});
$("categories").querySelector("input").required = true;
methods.forEach(([m, d]) =>
  $("methods").append(choice("checkbox", "method", m, d)),
);
function render() {
  const holder = $("answers");
  holder.replaceChildren();
  for (const [m] of methods) {
    if (!selected.has(m)) continue;
    const div = node("div", undefined, "answer");
    div.append(node("h3", m));
    const label = node("label", "Explain its use in your selected application");
    const t = node("textarea");
    t.required = true;
    t.rows = 3;
    t.value = drafts[m] || "";
    t.placeholder = "What does the user do? What happens? Why is it useful?";
    t.addEventListener("input", () => {
      drafts[m] = t.value;
      save();
    });
    label.append(t);
    div.append(label);
    holder.append(div);
  }
  $("count").textContent =
    `${selected.size} interaction method(s) selected · Minimum: 3`;
}
function data() {
  return {
    name: $("name").value,
    section: $("section").value,
    appName: $("appName").value,
    category:
      document.querySelector("input[name=category]:checked")?.value || "",
    selected: [...selected],
    drafts: { ...drafts },
    reflection: $("reflection").value,
  };
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data()));
    $("status").textContent = "Draft saved on this browser.";
  } catch {
    $("status").textContent = "Local draft storage is unavailable.";
  }
}
$("methods").addEventListener("change", (e) => {
  if (e.target.checked) selected.add(e.target.value);
  else selected.delete(e.target.value);
  render();
  save();
});
$("activity").addEventListener("input", save);
try {
  const d = JSON.parse(localStorage.getItem(key) || "null");
  if (d) {
    for (const id of ["name", "section", "appName", "reflection"])
      $(id).value = d[id] || "";
    Object.assign(drafts, d.drafts || {});
    for (const i of document.querySelectorAll("input[name=category]"))
      i.checked = i.value === d.category;
    for (const i of document.querySelectorAll("input[name=method]"))
      if ((d.selected || []).includes(i.value)) {
        i.checked = true;
        selected.add(i.value);
      }
  }
} catch {}
render();
function entry(parent, title, value) {
  const e = node("div", undefined, "entry");
  e.append(node("h3", title), node("p", value));
  parent.append(e);
}
$("activity").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = data();
  if (selected.size < 3) {
    $("status").textContent =
      "Please select at least three interaction methods.";
    $("methods").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (
    !d.name.trim() ||
    !d.section.trim() ||
    !d.reflection.trim() ||
    d.selected.some((m) => !d.drafts[m]?.trim())
  ) {
    $("status").textContent =
      "Please complete all required fields with meaningful text.";
    return;
  }
  const r = $("report");
  r.replaceChildren(
    node("div", "MOBILE COMPUTING / STUDENT OUTPUT", "step"),
    node("h2", "Mobile Application Interaction Design"),
    node(
      "p",
      `Name: ${d.name}\nSection: ${d.section}\nApplication category: ${d.category}\nApplication name: ${d.appName.trim() || d.category}\nDate: ${new Date().toLocaleDateString()}\nInteractions selected: ${d.selected.length}`,
    ),
  );
  for (const [m] of methods) if (selected.has(m)) entry(r, m, d.drafts[m]);
  entry(r, "Reflection", d.reflection);
  save();
  $("activity").hidden = true;
  $("result").hidden = false;
  window.scrollTo(0, 0);
});
$("edit").onclick = () => {
  $("result").hidden = true;
  $("activity").hidden = false;
};
$("print").onclick = () => window.print();
$("reset").onclick = () => {
  if (!confirm("Clear all your answers from this browser?")) return;
  $("activity").reset();
  selected.clear();
  for (const m in drafts) delete drafts[m];
  try {
    localStorage.removeItem(key);
  } catch {}
  render();
  $("status").textContent = "Answers cleared.";
};

// Visual enhancements: category icons and live completion indicator.
const iconPaths = [
  '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  '<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7M5 17v2m14-2v2"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  '<path d="M3 3h2l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
  '<path d="M20 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 14-4Z"/><path d="M9 10h6M9 13h4"/>',
];
Array.from($("categories").children).forEach((el, i) => {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.6");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  icon.setAttribute("class", "app-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = iconPaths[i];
  el.append(icon);
});
function progressUpdate() {
  const d = data();
  const done = [
    !!(d.name.trim() && d.section.trim()),
    !!d.category,
    d.selected.length >= 3 && d.selected.every((m) => !!d.drafts[m]?.trim()),
    !!d.reflection.trim(),
  ].filter(Boolean).length;
  const value = done * 25;
  $("progress").value = value;
  $("percent").textContent = value + "%";
  $("progressHint").textContent = done + " of 4 sections completed";
  $("count").classList.toggle("pending", selected.size < 3);
}
$("activity").addEventListener("input", progressUpdate);
$("activity").addEventListener("change", progressUpdate);
$("reset").addEventListener("click", progressUpdate);
$("activity").addEventListener("submit", () => {
  if (!$("result").hidden) document.body.classList.add("report-mode");
});
$("edit").addEventListener("click", () => {
  document.body.classList.remove("report-mode");
  window.scrollTo(0, 0);
});
progressUpdate();
