"use strict";
const $ = (s) => document.querySelector(s),
  tape = $("#tape"),
  modal = $("#modal"),
  panel = $("#panel"),
  native = window.Forge;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (k) => "<i>" + (icons[k] || "") + "</i>";
document
  .querySelectorAll("[data-i]")
  .forEach((i) => (i.textContent = icons[i.dataset.i]));
const base = {
  ...productDefaults,
  folder:"",tags:"",collection:"",layers:[],
  rotate: "Off",
  custom: "",
  name: "",
  headline: "TRAIL MIX",
  detail: "Packed {date}   •   Bag {n}",
  symbol: "mountain",
  art: "",
  code: "",
  type: "Icon",
  face: "Studio",
  length: 60,
  auto: "Fixed",
  margin: 3,
  size: 100,
  sub: 28,
  align: "Center",
  border: "Round",
  tone: "Black on white",
  side: "Left",
  offset: 0,
  lift: 0,
  scale: 100,
  threshold: 155,
  dither: "Off",
  flip: "Off",
  count: 1,
  repeat: 1,
  start: 1,
  digits: 2,
  rows: "",
  format: "MM/DD/YY",
  days: 0,
  tracking: 0,
};
const starters = [
  ["Snack bags", {}],
  [
    "Gift bags",
    {
      headline: "THANK YOU",
      detail: "Made for {name}",
      rows: "Guest 1\nGuest 2",
      symbol: "gift",
      face: "Lora",
    },
  ],
  [
    "Freezer bags",
    {
      headline: "SMOKED TURKEY",
      detail: "Frozen {date}   /   12 oz",
      symbol: "snowflake",
      face: "Oswald",
    },
  ],
  [
    "Parts bags",
    {
      headline: "M6 × 20 MM",
      detail: "Socket head   •   Qty 12",
      symbol: "wrench",
      border: "Square",
    },
  ],
  [
    "Gear bags",
    {
      headline: "CAMERA KIT 01",
      detail: "FIELD EQUIPMENT",
      symbol: "camera",
      face: "Oswald",
      tone: "White on black",
    },
  ],
  [
    "Batch & date",
    {
      headline: "HOUSE BLEND",
      detail: "Lot {n}   •   Use by {due}",
      days: 14,
      symbol: "coffee",
    },
  ],
  [
    "Name strips",
    {
      headline: "{name}",
      detail: "",
      rows: "Item A\nItem B",
      symbol: "tag",
      auto: "Fit content",
    },
  ],
  [
    "Cable ID",
    {
      headline: "HDMI  {n}",
      detail: "",
      symbol: "cable",
      length: 40,
      count: 5,
    },
  ],
  [
    "Plain tape",
    { headline: "LABEL", detail: "", type: "None", border: "None", length: 40 },
  ],
];
addCollection();extendPresets();addEditions();collections();addPrintCollections();typeBar();
// Give each category a place on the opening page.
const queues=groups().slice(1).map(g=>starters.filter(s=>(s[2]||"Essentials")===g));
const balanced=[];
while(queues.some(q=>q.length))for(const q of queues)if(q.length)balanced.push(q.shift());
function read(k, f) {
  try {
    return JSON.parse(localStorage[k]) ?? f;
  } catch {
    return f;
  }
}
function store(k, v) {
  try {
    const json=JSON.stringify(v);
    if(localStorage.getItem(k)===json)return true;
    localStorage.setItem(k,json);
    if(["draft","products","designs","recoveredDraft"].includes(k))scheduleBackup();
    return true;
  } catch {
    notice("Storage full. Export a backup before closing.");
    return false;
  }
}
let fontsReady=false;
let d = {...base,...read("draft", {})},
  shelf = read("designs", []),
  historyList = read("recent", []),
  tab = 0,
  idx = 0,
  past = [],
  future = [],
  ready = false,
  busy = false,
  log = "",
  art = new Image(),
  timer;
document.body.classList.toggle("dark", read("dark", false));
function notice(t) {
  if (modal.open) {
    $("#title").textContent = t;
    return;
  }
  let el = $("#toast");
  el.textContent = t;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 3000);
}
function dialog(t, html) {
  $("#title").textContent = t;
  $("#body").innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function back() {
  if (modal.open) {
    modal.close();
    return true;
  }
  if (tab) {
    switchTab(0);
    return true;
  }
  return false;
}
function remember() {
  past.push(d);
  if (past.length > 50) past.shift();
  future = [];
}
function load(obj) {
  remember();
  d = { ...base, ...obj };
  idx = 0;
  modal.close();
  switchTab(d.layers.length&&!productKeys(d).length?4:0);
  refresh();
}
function travel(a, b) {
  if (!a.length) return;
  b.push(d);
  d = a.pop();
  switchTab(d.layers.length && !tab ? 4 : tab);
  refresh();
}
function edit(k, v, redraw = false) {
  remember();
  d = { ...d, [k]: v };
  if (["rows", "count", "repeat"].includes(k)) idx = 0;
  if (["headline","detail","code"].includes(k)) {
    const before=productKeys(past[past.length-1]).join();
    if(before!==productKeys(d).join()) {
      const el=document.activeElement;
      if(el && panel.contains(el)) el.onblur=()=>setTimeout(()=>{if(tab===0)switchTab(0)},100);
    }
  }
  if (redraw) switchTab(tab);
  refresh();
}
function rows() {
  return d.rows.split(/\r?\n/).filter((t) => t.trim());
}
function total() {
  return (rows().length || d.count) * d.repeat;
}
function expand(t, n) {
  let j = Math.floor(n / d.repeat),
    values = (rows()[j] || "").split("\t");
  function date(days) {
    let z = new Date();
    z.setDate(z.getDate() + days);
    let [m, a, y] = [z.getMonth() + 1, z.getDate(), z.getFullYear()].map((x) =>
      String(x).padStart(2, "0"),
    );
    return d.format === "ISO"
      ? y + "-" + m + "-" + a
      : m + "/" + a + "/" + y.slice(-2);
  }
  let data = {
    name: values[0],
    note: values[1] || "",
    date: date(0),
    due: date(d.days),
    n: String(d.start + j).padStart(d.digits, "0"),
  };
  for(const k of Object.keys(productFields))data[k]=d[k]?.trim()||"["+productFields[k]+"]";
  return t.replace(/\{([a-z]+)\}/g, (token,k) => Object.hasOwn(data,k)?data[k]:token);
}
function bitmap(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function mono(c, threshold, dither) {
  let x = c.getContext("2d"),
    p = x.getImageData(0, 0, c.width, c.height),
    a = p.data,
    m = new Float32Array(a.length / 4),
    w = c.width;
  for (let i = 0; i < m.length; i++) {
    let j = i * 4,
      v = m[i] + 0.299 * a[j] + 0.587 * a[j + 1] + 0.114 * a[j + 2],
      u = v < threshold ? 0 : 255;
    a[j] = a[j + 1] = a[j + 2] = u;
    if (dither) {
      let e = (v - u) / 16;
      if (i % w < w - 1) {
        m[i + 1] += 7 * e;
        m[i + w + 1] += e;
      }
      if (i % w) m[i + w - 1] += 3 * e;
      m[i + w] += 5 * e;
    }
  }
  x.putImageData(p, 0, 0);
}
function graphic(n) {
  let sz = Math.round(((ornamental(d.border)&&!d.layers.length?56:70) * d.scale) / 100),
    c = bitmap(sz, sz),
    g = c.getContext("2d"),
    val = expand(d.code, n);
  g.fillStyle = "white";
  g.fillRect(0, 0, sz, sz);
  g.fillStyle = "black";
  if (d.type === "None") return null;
  if (d.type === "Icon") {
    paintSymbol(g,d.symbol,sz);
  }
  if (d.type === "Logo") {
    if (!d.art || !art.complete || !art.naturalWidth)
      throw Error("Choose a logo or switch to an icon");
    c.width = Math.max(
      1,
      Math.min(600, Math.round((sz * art.naturalWidth) / art.naturalHeight)),
    );
    g.fillStyle = "white";
    g.fillRect(0, 0, c.width, sz);
    g.drawImage(art, 0, 0, c.width, sz);
    mono(c, d.threshold, d.dither === "On");
  }
  if (d.type === "QR") {
    if (!val) throw Error("Enter QR content");
    let q = qrcode(0, "M");
    q.addData(val);
    q.make();
    let side = q.getModuleCount(),
      step = Math.floor(sz / (side + 8));
    if (step < 2) throw Error("Shorten QR data or enlarge graphic");
    c.width = c.height = (side + 8) * step;
    g.fillStyle = "white";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "black";
    for (let i = 0; i < side; i++)
      for (let j = 0; j < side; j++)
        if (q.isDark(i, j))
          g.fillRect((j + 4) * step, (i + 4) * step, step, step);
  }
  if (d.type === "Barcode") {
    if (!val || val.length > 80) throw Error("Enter 1–80 barcode characters");
    JsBarcode(c, val, {
      format: "CODE128",
      width: 2,
      height: sz,
      margin: 0,
      marginLeft: 20,
      marginRight: 20,
      displayValue: false,
    });
  }
  return c;
}
let clipped = false,
  fontSource = "",
  fontLoading = false,
  customFace;
async function importTypeface() {
  pick(".ttf,.otf,.woff,.woff2", async (file) => {
    if (file.size > 700000) throw Error("Choose a font under 700 KB");
    let buf = new Uint8Array(await file.arrayBuffer()),
      str = "";
    for (let i = 0; i < buf.length; i += 8192)
      str += String.fromCharCode(...buf.slice(i, i + 8192));
    let data = btoa(str);
    await new FontFace("Probe", buf).load();
    remember();
    d = { ...d, face: "Imported", custom: data };
    switchTab(0);
    refresh();
  });
}
async function prepareFace(source) {
  fontSource = source;
  fontLoading = true;
  try {
    let face = await new FontFace(
      "Imported",
      Uint8Array.from(atob(source), (c) => c.charCodeAt(0)),
      { weight: "700" },
    ).load();
    if (fontSource !== source) return;
    if (customFace) document.fonts.delete(customFace);
    document.fonts.add(face);
    customFace = face;
    fontLoading = false;
    refresh();
  } catch {
    notice("Unreadable font. Choose another typeface.");
  }
}
function render(n, c = bitmap(1, 96)) {
  c.minText=Infinity;
  clipped = false;
  if (
    !d.layers.length && d.face === "Imported" &&
    (!d.custom || fontLoading || d.custom !== fontSource)
  )
    throw Error("Load a custom font first");

  const free=d.layers.length>0;
  let a = free?"":expand(d.headline, n),
    b = free?"":expand(d.detail, n),
    pic = free?null:graphic(n),
    x = c.getContext("2d"),
    pad = sidePad(),
    slot = pic ? pic.width + (a || b ? 10 : 0) : 0;
  if (!free && !a.trim() && !b.trim() && !pic) throw Error("Empty label");
  const band=ornamental(d.border)?54:70;
  let h2 = b && a ? Math.min(d.sub,band-16) : 0,
    h1 = ((band - h2) * d.size) / 100;
  function font(h) {
    x.font = "700 " + h + "px " + d.face;
    x.letterSpacing = d.tracking + "px";
  }
  function width(t, h) {
    font(h);
    return x.measureText(t).width;
  }
  let natural = Math.ceil(
    Math.max(width(a || b, h1), width(b, h2 || h1)) + 2 * pad + slot + 6,
  );
  c.width =
    free || d.auto === "Fixed" ? 8 * d.length : Math.max(96, Math.min(2400, natural));
  c.height = 96;
  let w = c.width,
    avail = w - 2 * pad - slot;
  if ((avail < 10 && (a || b)) || (pic && pic.width > w - 2 * pad))
    throw Error("Increase tape length or reduce margins");
  x.fillStyle = "white";
  x.fillRect(0, 0, w, 96);
  x.fillStyle = "black";
  if(ornamental(d.border))decorate(x,w,d.border);
  else if (d.border !== "None") {
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(5, 5, w - 10, 78, d.border === "Round" ? 16 : 0);
    if(d.border==="Dashed")x.setLineDash([10,6]);
    x.stroke();
    x.setLineDash([]);
    if(d.border==="Double"){
      x.lineWidth=1;
      x.strokeRect(9.5,9.5,w-19,69);
    }
  }
  let left = pad + (d.side === "Left" ? slot : 0);
  if (pic)
    x.drawImage(
      pic,
      d.side === "Left" ? pad : w - pad - pic.width,
      Math.round(44 - pic.height / 2),
    );
  function line(t, h, y) {
    if (!t) return;
    let size = Math.min(h, (h * (avail - 3)) / Math.max(1, width(t, h)));
    c.minText=Math.min(c.minText,size);
    if (size < 9) throw Error("Text too small • increase length");
    font(size);
    let m = x.measureText(t),
      xx =
        d.align === "Left"
          ? left
          : d.align === "Right"
            ? left + avail - m.width
            : left + (avail - m.width) / 2;
    let yy = y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    let px = Math.round(xx + d.offset * 8),
      py = Math.round(yy + d.lift * 8);
    if (
      px - m.actualBoundingBoxLeft < 0 ||
      px + m.actualBoundingBoxRight > w ||
      py - m.actualBoundingBoxAscent < 0 ||
      py + m.actualBoundingBoxDescent > 88
    )
      clipped = true;
    x.fillText(t, px, py);
  }
  line(a || b, h1, 44 - h2 / 2);
  if (h2) line(b, h2, 44 + (band - h2) / 2);
  if(free)drawLayers(x,w,n);
  finishArtwork(c,d,profile());
  if (d.tone !== "Black on white") {
    x.globalCompositeOperation = "difference";
    x.fillStyle = "white";
    x.fillRect(0, 0, w, 88);
    x.globalCompositeOperation = "source-over";
  }
  if (d.rotate === "On") {
    let tmp = bitmap(w, 88);
    tmp.getContext("2d").drawImage(c, 0, 0);
    x.save();
    x.translate(w, 88);
    x.rotate(Math.PI);
    x.drawImage(tmp, 0, 0);
    x.restore();
  }
  if (d.flip === "On") {
    let copy = bitmap(w, 96);
    copy.getContext("2d").drawImage(c, 0, 0);
    x.scale(-1, 1);
    x.drawImage(copy, -w, 0);
  }
  const dx=profile().shift;
  if(dx){
    const data=x.getImageData(0,0,w,96);
    for(let y=0;y<88;y++)for(let i=0;i<Math.abs(dx);i++){
      if(!data.data[(w*y+(dx<0?i:w-1-i))*4])clipped=true;
    }
    x.resetTransform();x.fillStyle="white";x.fillRect(0,0,w,96);x.putImageData(data,dx,0);
  }
  return c;
}
function raster(c) {
  let a = c.getContext("2d").getImageData(0, 0, c.width, 96).data,
    bytes = new Uint8Array(c.width * 12);
  for (let i = 0; i < c.width; i++)
    for (let j = 0; j < 88; j++)
      if (a[4 * (j * c.width + i)] === 0)
        bytes[i * 12 + 11 - (j >> 3)] |= 1 << j % 8;
  if (!bytes.some(Boolean)) throw Error("Blank output");
  return btoa(String.fromCharCode(...bytes));
}
function page(step) {
  idx = (idx + total() + step) % total();
  refresh();
}
function refresh() {
  if ((d.face === "Imported"||d.layers.some(v=>v.face==="Imported")) && d.custom && d.custom !== fontSource)
    prepareFace(d.custom);
  if (d.art && art.src !== d.art) {
    art = new Image();
    art.onload = refresh;
    art.src = d.art;
  }
  idx = Math.min(idx, total() - 1);
  store("draft", d);
  $("#undo").disabled = !past.length;
  $("#redo").disabled = !future.length;
  $("#pager").hidden = total() === 1;
  $("#position").textContent = idx + 1 + " / " + total();
  $("#print").innerHTML =
    icon(busy ? "square" : "printer") +
    (busy ? "Stop" : "Print" + (total() > 1 ? " · " + total() : ""));
  try {
    render(idx, tape);
    tape.style.visibility = "visible";
    $("#measure").textContent =
      (clipped?"Check bounds or size • ":"")+tape.width / 8 + " × 12 mm   /   " + tape.width + " dots";
  } catch (e) {
    tape.style.visibility = "hidden";
    $("#measure").textContent = String(e.message || e);
  }
  selectionBox();
}
const fields = {};
function field(k, label, opts) {
  let value = d[k],
    html;
  if (Array.isArray(opts) && typeof opts[0] === "number") {
    let [min, max, step = 1, kind = "range"] = opts;
    fields[k] = opts;
    html =
      '<input type="' +
      kind +
      '" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      value +
      '" ' +
      (kind === "range" ? "oninput" : "onchange") +
      "=\"numeric(this,'" +
      k +
      "')\">";
    if (kind === "range") label += " <output>" + value + "</output>";
  } else if (opts) {
    fields[k] = opts;
    html =
      "<select onchange=\"edit('" +
      k +
      "',this.value,true)\">" +
      opts
        .map(
          (v) =>
            "<option " +
            (value === v ? "selected" : "") +
            ">" +
            (faces[v]||v) +
            "</option>",
        )
        .join("") +
      "</select>";
  } else
    html =
      '<input maxlength="300" value="' +
      esc(value) +
      '" oninput="edit(\'' +
      k +
      "',this.value)\">";
  return "<label>" + label + html + "</label>";
}
function numeric(el, k) {
  let v = Math.min(
    +el.max,
    Math.max(+el.min, Math.round(+el.value / +el.step) * +el.step),
  );
  el.value = v;
  if (el.previousElementSibling) el.previousElementSibling.textContent = v;
  edit(k, v);
}
function grid(...f) {
  return '<div class="grid">' + f.join("") + "</div>";
}
function btn(text, action, css = "") {
  return (
    '<button class="wide ' +
    css +
    '" onclick="' +
    action +
    '">' +
    text +
    "</button>"
  );
}
function switchTab(t) {
  if(d.layers.length&&t===1)t=4;
  tab = t;
  $("nav").innerHTML = (d.layers.length?["Fields", "", "Tape", "Batch","Layers"]:["Text", "Artwork", "Tape", "Batch","Layers"])
    .map(
      (x, i) => !x?"":
        '<button class="' +
        (t === i ? "active" : "") +
        '" onclick="switchTab(' +
        i +
        ')">' +
        x +
        "</button>",
    )
    .join("");
  if (!t)
    panel.innerHTML =
      (productKeys(d).length?'<h3>Product details</h3>'+grid(...productKeys(d).map(k=>field(k,productFields[k])))+
      '<p>Enter verified values, including units. Bracketed fields must be filled before printing.</p>':"")+
      field("headline", "Main line") +
      field("detail", "Second line") +
      grid(
        field("face", "Typeface", [
          "Studio",
          "Oswald",
          "Lora",
          ...Object.keys(faces),
          "sans-serif",
          "serif",
          "monospace",
          "Imported",
        ]),
        field("align", "Alignment", ["Center", "Left", "Right"]),
        field("size", "Main size %", [35, 100]),
        field("sub", "Second size", [14, 38]),
        field("tracking", "Spacing", [0, 6]),
        field("lift", "Vertical mm", [-2, 2, 0.25]),
      ) +
      field("offset", "Horizontal mm", [-10, 10, 0.25]) +
      grid(btn("Browse fonts", "chooseFace()"),btn("Import a font", "importTypeface()")) +
      "<p>Drag the preview to move text. Check the edges after moving it. Use {name}, {note}, {date}, {due} or {n} for batch fields.</p>" +
      btn(
        "Center text position",
        "remember();d={...d,lift:0,offset:0};switchTab(0);refresh()",
      );
  if (t === 1) {
    panel.innerHTML =
      grid(
        field("type", "Graphic", ["Icon", "Logo", "QR", "Barcode", "None"]),
        field("side", "Placement", ["Left", "Right"]),
      ) + field("scale", "Graphic size %", [35, 100]);
    if(d.type==="Icon")panel.innerHTML+=artPicker();
    if (d.type === "Logo")
      panel.innerHTML +=
        btn("Import PNG, JPEG or SVG", "picture()") +btn("Image studio","imageStudio(false)")+btn("Remove background","cleanImage(false)")+
        field("threshold", "Black threshold", [1, 254]) +
        field("dither", "Photo dithering", ["Off", "On"]);
    if (["QR", "Barcode"].includes(d.type))
      panel.innerHTML +=
        field("code", "Code content") +
        "<p>Use short values. Test a scan on printed tape before making copies. Use black on white.</p>";
    if(d.type==="Icon")searchIcons("");
  }
  if (t === 2)
    panel.innerHTML =
      grid(
        d.layers.length?"<p>Fixed length for layers</p>":field("auto", "Length mode", ["Fixed", "Fit content"]),
        field("length", "Fixed length mm", [12, 300, 1, "number"]),
        d.layers.length?"":field("margin", "Side margin mm", [1, 12]),
        field("border", "Frame", borders),
        field("tone", "Ink", ["Black on white", "White on black"]),
        field("flip", "Mirror", ["Off", "On"]),
        field("rotate", "Rotate 180°", ["Off", "On"]),
      ) +
      "<p>12 mm continuous tape • 203 dpi. Preview length excludes printer feed and cutter allowance. Fit content adjusts each label independently.</p>" +
      grid(btn("PNG · PDF · SVG", "exportMenu()"),btn("Printer settings","printerSettings()"));
  if (t === 3)
    panel.innerHTML =
      '<label>One name per line • optional second column after a tab<textarea rows="4" placeholder="Item A&#10;Item B" oninput="edit(\'rows\',this.value)">' +
      esc(d.rows) +
      "</textarea></label>" +
      btn("Map CSV columns","mappedCSV()")+btn("Import CSV • name, note", "csv()") +
      "<p>Use {name} and {note} in text or codes. A list overrides the sequence count. Use {n} for the number. Limit 50 labels per run.</p>" +
      grid(
        field("count", "Sequence count", [1, 50, 1, "number"]),
        field("repeat", "Copies of each", [1, 50, 1, "number"]),
        field("start", "First number", [0, 999999, 1, "number"]),
        field("digits", "Minimum digits", [1, 8, 1, "number"]),
        field("days", "{due} days from today", [0, 3650, 1, "number"]),
        field("format", "Date format", ["MM/DD/YY", "ISO"]),
      );
  if(t===4) layerPanel();
  if(!t && d.layers.length){
    const keys=productKeys(d);
    panel.innerHTML="<h3>Variable text</h3>"+grid(...keys.map(k=>field(k,productFields[k])))+
      "<p>Use {name}, {note}, {n}, {date} and {due} with Batch. Add {brand}, {weight}, {lot} or {packed} to a text layer to show its field here.</p>"+
      '<details><summary>Botanical fields</summary><p>{strain}, {kind}, {thc}, {cbd}, {harvest}, {terps}</p></details>'+
      btn("Edit layers","switchTab(4)");
  }
  if(!t)panel.innerHTML+=grid(btn("Product library","productMenu()"),btn("Favorites","favoritesMenu()"));
  selectionBox();
}
let drag;
tape.onpointerdown = (e) => {
  if(d.layers.length)return beginMove(e);
  tape.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, d.offset, d.lift];
  remember();
};
tape.onpointermove = (e) => {
  if(moving)return doMove(e);
  if (!drag) return;
  let f = Math.max(tape.width / tape.clientWidth, 96 / tape.clientHeight) / 8;
  d = {
    ...d,
    offset: Math.min(
      10,
      Math.max(-10, Math.round((drag[2] + (e.clientX - drag[0]) * f) * 4) / 4),
    ),
    lift: Math.min(
      2,
      Math.max(-2, Math.round((drag[3] + (e.clientY - drag[1]) * f) * 4) / 4),
    ),
  };
  refresh();
};
tape.onlostpointercapture = () => {
  drag = moving = null;
  switchTab(tab);
};
function pick(accept, fn) {
  let f = $("#file");
  f.value = "";
  f.accept = accept;
  f.onchange = async () => {
    if (!f.files.length) return;
    try {
      if (f.files[0].size > 12000000) throw Error("File exceeds 12 MB");
      await fn(f.files[0]);
    } catch (e) {
      notice(e.message || "Cannot open file");
    }
  };
  f.click();
}
function picture(asLayer=false) {
  pick("image/*", async (f) => {
    let img = new Image(),
      url = URL.createObjectURL(f);
    try {
      img.src = url;
      await img.decode();
      let scale = Math.min(600 / img.naturalWidth, 160 / img.naturalHeight),
        c = bitmap(
          Math.max(1, Math.round(img.naturalWidth * scale)),
          Math.max(1, Math.round(img.naturalHeight * scale)),
        );
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      if(asLayer)addLayer("Logo",{art:c.toDataURL(),w:Math.min(220,Math.max(8,Math.round(c.width*60/c.height)))});else edit("art", c.toDataURL(), true);
    } finally {
      URL.revokeObjectURL(url);
    }
  });
}
function csv() {
  pick(".csv,text/csv", async (f) => {
    let p = Papa.parse(await f.text(), {
      skipEmptyLines: "greedy",
      delimiter: ",",
    });
    if (p.errors.length) throw Error("Check CSV quoting");
    if (/^name$/i.test(p.data[0]?.[0])) p.data.shift();
    if (!p.data.length || p.data.length > 50) throw Error("Choose 1–50 rows");
    edit(
      "rows",
      p.data
        .map((r) =>
          r
            .slice(0, 2)
            .map((s) => s.replace(/[\t\r\n]/g, " "))
            .join("\t"),
        )
        .join("\n"),
      true,
    );
  });
}
function saveDesign() {
  dialog(
    "Save a copy",
    '<label>Design name<input id="newName" maxlength="80" value="' +
      esc(d.name || d.headline) +
      '"></label>' +
      '<label>Folder or template collection<input maxlength="60" id="folder" value="'+esc(d.folder)+'"></label><label>Tags<input id="tags" maxlength="120" value="'+esc(d.tags)+'"></label>'+
      btn("Save design", "commit()", "primary")+
      '<details><summary>Reusable template</summary><p>Clears product values and batch rows. Fixed text, codes, artwork and fonts remain. Check these before sharing.</p>'+btn("Save in template collection","commit(true)")+'</details>', 
  );
}
function commit(asTemplate=false) {
  let name = $("#newName").value.trim();
  if (!name) return;
  const folder=$("#folder").value.trim()||(asTemplate?"My templates":"");
  const item={...d,name,folder,tags:$("#tags").value.trim(),collection:asTemplate?folder:""};
  if(asTemplate)Object.assign(item,productDefaults,{rows:"",count:1,start:1,repeat:1});
  const list = [item,...shelf];
  if (list.length>=500)return notice("Backup limit reached. Export and remove older copies first.");
  if (store("designs", list)) {
    shelf = list;
    modal.close();
    notice("Saved on this device");
  }
}
function library() {
  dialog(
    "Designs",
    (read("recoveredDraft",null)?grid(btn("Open recovered backup draft","load(read('recoveredDraft',{}))","primary"),btn("Clear recovery slot","clearRecovered()")):"")+
    grid(btn("Favorites","favoritesMenu()"),btn("Versions","recovery()"),btn("Product profiles","productMenu()"),btn("Library sync","syncMenu()"))+
    "<h3>Saved on device</h3>" +
    '<select id="folderFilter" aria-label="Folder" onchange="filterShelf()"><option value="">All folders</option>'+[...new Set(shelf.map(s=>s.folder).filter(Boolean))].map(f=>'<option>'+esc(f)+'</option>').join("")+'</select>'+
      (shelf.length?'<input type="search" aria-label="Find saved design" placeholder="Find saved design" oninput="filterShelf(this.value)">':"")+
      (shelf
        .map(
          (v, i) =>
            '<div class="row entry"><button onclick="load(shelf[' +
            i +
            '])">' +
            esc(v.name)+(v.folder||v.tags?"<small> · "+esc([v.folder,v.tags].filter(Boolean).join(" · "))+"</small>":"") +
            '</button><button aria-label="Delete" onclick="removeDesign(' +
            i +
            ')">' +
            icon("trash-2") +
            "</button></div>",
        )
        .join("") || "<p>Save a design to reuse it here.</p>") +
      btn("Browse templates","openTemplates()") +
      "<h3>Recent print requests</h3>" +
      historyList
        .map((v, i) =>
          btn(
            esc(v.headline || v.detail || v.type),
            "load(historyList[" + i + "])",
          ),
        )
        .join(""),
  );
}
function filterShelf(value=$("#body input[type=search]")?.value||""){
  document.querySelectorAll("#body .entry").forEach((row,i)=>{
    const {folder,tags,name}=shelf[i];row.hidden=($("#folderFilter").value&&folder!==$("#folderFilter").value)||![name,folder,tags].join(" ").toLowerCase().includes(value.toLowerCase().trim());
  });
}
function removeDesign(i) {
  dialog(
    "Delete this copy?",
    btn(
      "Delete saved design",
      "shelf.splice(" + i + ",1);store('designs',shelf);library()",
    ) + btn("Keep", "library()"),
  );
}
function download(data, png) {
  if (native) native.save(data, png);
  else {
    let a = document.createElement("a");
    a.href =
      "data:" + (png ? "image/png" : "application/json") + ";base64," + data;
    a.download = png ? "Label.png" : "LabelForge.json";
    a.click();
  }
}
function png() {
  try {
    download(render(idx).toDataURL().split(",")[1], true);
  } catch (e) {
    notice(String(e));
  }
}
function backup() {
  let r = new FileReader();
  r.onload = () => download(r.result.split(",")[1], false);
  r.readAsDataURL(
    new Blob([
      JSON.stringify([{ ...d, name: d.name || "Current design" }, ...shelf.map(item=>({...base,...item}))]),
    ]),
  );
}
function restore() {
  pick(".json", async (f) => {
    let data = JSON.parse(await f.text());
    if (!Array.isArray(data) || data.length > 500)
      throw Error("Invalid backup");
    const safe = validateDesigns(data);
    importLibrary(safe);
  });
}
function validateDesigns(data){
  if(!Array.isArray(data)||data.length>500)throw Error("Invalid collection");
  return data.map((o) => {
      let obj = { ...base };
      for (let k in base) {
        if(k==="layers"){obj.layers=validateLayers(o.layers??[]);continue}
        let v = ["folder","tags","collection"].includes(k)||Object.hasOwn(productFields,k) ? (o[k] ?? "") : o[k],
          a = fields[k];
        if (
          typeof v !== typeof base[k] ||
          (typeof v === "number" &&
            (!Number.isFinite(v) ||
              !a ||
              v < a[0] ||
              v > a[1] ||
              (!Number.isInteger(v / a[2] || 0) && a[2] !== undefined) ||
              (!a[2] && !Number.isInteger(v)))) ||
          (a && typeof v === "string" && !a.includes(v))
        )
          throw Error("Invalid field " + k);
        obj[k] = v;
      }
      if (
        !Object.hasOwn(icons, obj.symbol) ||
        (obj.art && !/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(obj.art))
      )
        throw Error("Invalid graphic");
      return obj;
    });
}
// v1 stores the draft first. Never overwrite the active draft on import.
function importLibrary(safe){
  const merged=safe.concat(shelf);
  if(merged.length>500)throw Error("Import would exceed 499 saved designs. Export first or use library sync.");
  if(merged.length===500){
    const [draft,...saved]=merged;
    if(!safe.length)throw Error("Empty backup");
    const previous=read("recoveredDraft",null);
    if(previous&&JSON.stringify(previous)!==JSON.stringify(draft)){
      throw Error("Open and back up your recovered draft before replacing it. Clear its recovery slot in Designs.");
    }
    if(!store("recoveredDraft",draft))return;
    if(!store("designs",saved)){if(!previous)localStorage.removeItem("recoveredDraft");return}
    shelf=saved;
  }else{
    if(!store("designs",merged))return;
    shelf=merged;
  }
  library();
}
function toolsMenu() {
  dialog(
    "Studio tools",
    btn("Help & how-to · "+installedVersion,"helpMenu()","primary")+
    grid(btn("Design studio","proMenu()"),btn("Learn","tutorial()"),btn("Workspaces","workspaces()"),btn("Desktop link","linkMenu()"),btn("Printer & tape","printerSettings()"),btn("Tape inventory","tapeInventory()"))+btn("Print queue","queueMenu()")+
    btn(
      "Toggle dark mode",
      "document.body.classList.toggle('dark');store('dark',document.body.classList.contains('dark'));modal.close()",
    ) +
      (native?.linux ? "" : btn(
        "Paired P12 • Bluetooth Classic",
        "modal.close();if(native)native.classic()",
      )) +
      (native?.updates?btn("Check for updates · GitHub","checkUpdates()"):"")+
      grid(btn("Recovery & versions","recovery()"),btn("Library sync","syncMenu()"),btn("Favorites","favoritesMenu()"),btn("Products","productMenu()"))+
      btn("Export designs and draft", "backup()") +
      btn("Import designs from backup", "restore()") +
      btn("Export or use a system printer", "exportMenu()") +
      btn(
        "Load short P12 test strip",
        "load({headline:'TEST 123',detail:'',symbol:'arrow-right',length:40})",
      ) +
      '<h3>Bluetooth log</h3><pre id="log">' +
      esc(log || "No connection yet") +
      "</pre><p>LabelForge 1.1.1 • P12 profile. Close Print Master before connecting. On Android 8–11 enable Location for discovery. Keep the app open while sending. Check actual output before repeating a job.</p>",
  );
}
function stateBLE(msg, on, printing, report) {
  checkingDevice=msg==="Checking printer…";
  if(!on||checkingDevice)deviceStatus={};
  if($("#telemetry"))$("#telemetry").textContent=statusSummary()+" · "+msg;
  if(!printing)finishReceipt(msg);
  ready = on;
  busy = printing;
  log = report;
  $("#connection").textContent = ready ? "Disconnect" : "Connect P12";
  $("#connection").classList.toggle("on", ready);
  $("#status").textContent = msg;
  if(modal.open)$("#printAction")?.sync?.();
  if ($("#log")) $("#log").textContent = report;
  refresh();
}
function connect() {
  if (native) native.connect();
  else notice("Bluetooth is available in the Android APK");
}
function review(){
  if(busy){native.stop();return}
  if(!fontsReady)return notice("Waiting for typefaces");
  const unique=rows().length||d.count;
  if(total()>50)return notice("Limit each run to 50 labels");
  const designs=[];
  try{
    const missing=productKeys(d).filter(k=>!d[k]?.trim());
    if(missing.length)throw Error("Complete "+missing.map(k=>productFields[k]).join(", "));
    if(d.layers.length&&d.layers.every(v=>v.hidden))throw Error("Show at least one layer");
    for(let i=0;i<unique;i++){
      const c=render(i*d.repeat);
      if(clipped)throw Error("Label "+(i+1)+" needs adjustment. Check edges, text size and code dimensions.");
      const raw=raster(c);
      if(!atob(raw).split("").some(b=>b.charCodeAt(0)))throw Error("Blank label "+(i+1));
      designs.push({issues:inspectTape(c),raw,image:c.toDataURL(),mm:c.width/8});
    }
  }catch(e){notice(e.message);return}
  reviewItems(designs,d,d.repeat,null);
}
function reviewItems(designs,source,copies,heldIndex,comparison=false,pacing=profile().pace||6){
  const unique=designs.length,max=comparison?1:Math.floor(50/unique);
  dialog("Review print",
    '<p>'+esc(comparison?"One comparison strip":heldIndex===null?artSummary(d,profile()):"Saved pixels")+' · '+pacing+' ms BLE · Classic uses its own timing</p>'+
    '<label for="quantity">'+(unique===1?"Quantity":"Copies of each label")+'</label>'+
    '<div class="qty"><button id="minus" aria-label="Decrease quantity">−</button><input id="quantity" type="number" inputmode="numeric" step="1" min="1" max="'+max+'" value="'+copies+'"><button id="plus" aria-label="Increase quantity">+</button></div>'+
    '<div id="quality"></div><p id="estimate" role="status"></p><div id="printAction"></div><p id="printStatus"></p>'+
    (comparison?"":heldIndex===undefined?"<p>Exact reprint · original dates and codes</p>":heldIndex===null?btn("Hold in queue","queueCurrent()"):"<p>Held artwork · original raster, current tape rates</p>")+
    (comparison?"":heldIndex===null?grid(btn("View queue","queueMenu()"),btn("Other printers","exportMenu()")):btn("View queue","queueMenu()"))+
    '<p>Check the preview before sending. Bluetooth delivery does not confirm tape output.</p>'+
    designs.map((item,i)=>'<p>Label '+(i+1)+' • '+item.mm+' mm <b class="copies"></b></p><img style="max-width:100%" src="'+item.image+'">').join(""));
  qualityReport(designs);
  const q=$("#quantity"),action=$("#printAction");
  if(comparison)q.disabled=true;
  let sent=false;
  function valid(){return Number.isInteger(q.valueAsNumber)&&q.valueAsNumber>=1&&q.valueAsNumber<=max}
  window.queueCurrent=()=>{if(!comparison&&valid()&&!sent&&heldIndex===null)holdJob(designs,q.valueAsNumber)};
  function sync(){
    const n=q.valueAsNumber,ok=valid(),count=n*unique;
    $("#minus").disabled=!ok||n<=1;
    $("#plus").disabled=!ok||n>=max;
    $("#estimate").textContent=ok?
      unique+" × "+n+" = "+count+(count===1?" label":" labels")+" • "+designs.reduce((mm,v)=>mm+n*v.mm,0)+" mm"+tapeCost(designs.reduce((s,v)=>s+n*v.mm,0),count):
      "Enter a whole number from 1 to "+max+" (50 labels maximum).";
    document.querySelectorAll(".copies").forEach(b=>b.textContent=ok?"× "+n:"");
    const button=document.createElement("button");
    button.className="wide primary";button.disabled=!ok||busy||sent||checkingDevice;
    button.id=ready?"send":"reviewConnect";
    button.textContent=ready?(ok?"Send "+count+(count===1?" label":" labels")+" to P12":"Check quantity"):"Connect P12";
    const connected=ready;
    button.onclick=()=>{
      if(button.parentNode!==action||!modal.open||busy||sent||!valid()||n!==q.valueAsNumber)return;
      if(!connected){if(!ready)connect();return}
      if(!ready||!reserveJob(designs,n,heldIndex??null,source||{name:comparison?"Quality comparison":"Reprint"}))return;
      sent=true;button.disabled=true;
      const jobs=designs.flatMap(v=>Array(n).fill(v.raw));
      busy=true;modal.close();refresh();
      if(source)historyList=[{...source,repeat:n},...historyList].slice(0,10);
      store("recent",historyList);
      if(native.printPaced)native.printPaced(JSON.stringify(jobs),pacing);
      else native.print(JSON.stringify(jobs));
    };
    action.replaceChildren(button);
    $("#printStatus").textContent=$("#status").textContent+" · "+statusSummary();
  }
  q.oninput=sync;
  $("#plus").onclick=()=>{q.stepUp();sync()};
  $("#minus").onclick=()=>{q.stepDown();sync()};
  action.sync=sync;
  sync();
}
// Register all controls even when reopening a layered draft.
const initial=d;
d={...d,layers:[],type:"Icon"};
for (let i of [1,2,3,0])switchTab(i);
d=initial;switchTab(d.layers.length?4:0);
fields.threshold = [1, 254];
fields.dither = ["Off", "On"];
Promise.all(
  ["Icons","NewIcons","mdi","tabler", "Studio", "Lora", "Oswald",...Object.keys(faces)].map((f) =>
    document.fonts.load("700 32px " + f),
  ),
)
  .then(()=>{fontsReady=true;refresh();if($("#cards"))gallery();if($("#artSearch"))searchIcons($("#artSearch").value)})
  .catch(() => notice("Font loading failed"));
refresh();

new ResizeObserver(selectionBox).observe(tape);
