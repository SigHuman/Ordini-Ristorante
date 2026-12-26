
const BAKERY_STORAGE_KEY = "ordiniRistoranteBakeryLists_v3";
let bakeryEditingHistoryId = null;
const BAKERY_DEFAULT_CORNETTI = ["Vuoto","Marmellata","Crema","Cioccolato"];
const BAKERY_DEFAULT_BREAD = ["Pane mix","Baguette","Filoni neri"];
const BAKERY_SECTIONS = {
  remain: {name:"Cornetti rimasti", list:"bakeryRemainList", empty:"bakeryRemainEmpty"},
  make: {name:"Cornetti da fare", list:"bakeryMakeList", empty:"bakeryMakeEmpty"},
  bread: {name:"Pane da infornare", list:"bakeryBreadList", empty:"bakeryBreadEmpty"}
};
let bakeryLists = {remain:[], make:[], bread:[]};
try {
  const saved = JSON.parse(localStorage.getItem(BAKERY_STORAGE_KEY) || "null");
  if (saved && typeof saved === "object") {
    Object.keys(BAKERY_SECTIONS).forEach(key => { if (Array.isArray(saved[key])) bakeryLists[key] = saved[key]; });
  } else {
    const old = JSON.parse(localStorage.getItem("ordiniRistoranteBakeryLists_v2") || "null");
    if (old && typeof old === "object") {
      Object.keys(BAKERY_SECTIONS).forEach(key => { if (Array.isArray(old[key])) bakeryLists[key] = old[key]; });
    } else {
      const legacy = JSON.parse(localStorage.getItem("ordiniRistoranteBakeryList_v1") || "[]");
      if (Array.isArray(legacy)) bakeryLists.make = legacy;
    }
  }
} catch (_) {}
// Inserisce i quattro gusti predefiniti senza azzerare eventuali quantità già salvate.
["remain","make"].forEach(section => {
  BAKERY_DEFAULT_CORNETTI.forEach(name => {
    if (!bakeryLists[section].some(item => item.name.toLowerCase() === name.toLowerCase())) {
      bakeryLists[section].push({name, qty:0, fixed:true});
    }
  });
  bakeryLists[section].forEach(item => { if (item.qty === undefined || item.qty === null) item.qty = 0; });
});
BAKERY_DEFAULT_BREAD.forEach(name => {
  if (!bakeryLists.bread.some(item => item.name.toLowerCase() === name.toLowerCase())) {
    bakeryLists.bread.push({name, qty:0, fixed:true});
  }
});
bakeryLists.bread.forEach(item => { if (item.qty === undefined || item.qty === null) item.qty = 0; });

// Sincronizzazione cloud indipendente per la scheda Forno.
let bakeryRemoteReady = false;
let applyingBakeryRemote = false;
let bakerySaveTimer = null;

function connectBakerySync() {
  if (!sharedDatabase || bakeryRemoteReady) return;

  const bakeryRef = sharedDatabase.ref("ordiniRistorante/bakeryState");

  bakeryRef.on("value", snapshot => {
    const remoteBakery = snapshot.val();

    if (remoteBakery && typeof remoteBakery === "object") {
      applyingBakeryRemote = true;
      ["remain", "make", "bread"].forEach(section => {
        if (Array.isArray(remoteBakery[section])) {
          bakeryLists[section] = remoteBakery[section].map(item => ({
            name: String(item.name || ""),
            qty: Math.max(0, Math.min(999, Number(item.qty) || 0)),
            ...(item.fixed ? {fixed:true} : {})
          }));
        }
      });
      try {
        localStorage.setItem(BAKERY_STORAGE_KEY, JSON.stringify(bakeryLists));
      } catch (error) {
        console.error("Salvataggio locale Forno non riuscito:", error);
      }
      renderBakeryList();
      renderBakeryTotals();
      applyingBakeryRemote = false;
      bakeryRemoteReady = true;
    } else {
      // Primo avvio cloud: importa le liste già presenti su questo dispositivo.
      bakeryRef.set(bakeryLists).then(() => {
        bakeryRemoteReady = true;
      }).catch(error => {
        console.error("Inizializzazione cloud Forno non riuscita:", error);
        toast("Sincronizzazione Forno non riuscita.");
      });
    }
  }, error => {
    console.error("Lettura cloud Forno non riuscita:", error);
    toast("Impossibile leggere la lista Forno da Firebase.");
  });
}

function queueBakeryRemoteSave() {
  if (!sharedDatabase || !bakeryRemoteReady || applyingBakeryRemote) return;
  clearTimeout(bakerySaveTimer);
  bakerySaveTimer = setTimeout(() => {
    sharedDatabase.ref("ordiniRistorante/bakeryState").set(bakeryLists).catch(error => {
      console.error("Scrittura cloud Forno non riuscita:", error);
      toast("Sincronizzazione Forno non riuscita. Verifica la connessione.");
    });
  }, 350);
}

function saveBakeryList() {
  localStorage.setItem(BAKERY_STORAGE_KEY, JSON.stringify(bakeryLists));
  queueBakeryRemoteSave();
}
function toggleBakeryTotals() {
  const content = document.getElementById("bakeryTotalsContent");
  const button = document.getElementById("bakeryTotalsToggle");
  const symbol = document.getElementById("bakeryTotalsSymbol");
  if (!content || !button) return;
  const expanded = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(expanded));
  content.hidden = !expanded;
  if (symbol) symbol.textContent = expanded ? "−" : "＋";
}
function renderBakeryTotals() {
  const totals = new Map();
  ["remain","make"].forEach(section => {
    bakeryLists[section].forEach(item => {
      const name = String(item.name || "").trim();
      if (!name) return;
      totals.set(name, (totals.get(name) || 0) + (Number(item.qty) || 0));
    });
  });
  const container = document.getElementById("bakeryCroissantTotals");
  if (container) {
    container.innerHTML = Array.from(totals.entries()).map(([name,qty]) =>
      `<div class="bakery-total-row"><span>${escapeHTML(name)}</span><strong>${qty}</strong></div>`
    ).join("") || '<div class="empty">Nessuna tipologia inserita.</div>';
  }
  const grand = Array.from(totals.values()).reduce((sum,qty) => sum + qty, 0);
  const grandNode = document.getElementById("bakeryCroissantGrandTotal");
  if (grandNode) grandNode.textContent = grand;
}
function renderBakeryList() {
  Object.entries(BAKERY_SECTIONS).forEach(([key, config]) => {
    const list = document.getElementById(config.list);
    const empty = document.getElementById(config.empty);
    if (!list || !empty) return;
    const items = bakeryLists[key];
    empty.style.display = items.length ? "none" : "block";
    list.innerHTML = items.map((item,index) => `
      <div class="bakery-row">
        <div class="bakery-row-name">${escapeHTML(item.name)}</div>
        <input type="number" inputmode="numeric" pattern="[0-9]*" min="0" max="999" step="1" value="${Number(item.qty)||0}" aria-label="Quantità ${escapeHTML(item.name)}" onfocus="if(this.value==='0')this.value=''" onblur="if(this.value===''){this.value='0';updateBakeryQty('${key}',${index},'0')}" onchange="updateBakeryQty('${key}',${index},this.value)">
        ${item.fixed ? '<span class="bakery-fixed-mark"></span>' : `<button type="button" class="danger" onclick="removeBakeryItem('${key}',${index})">Elimina</button>`}
      </div>`).join("");
  });
  renderBakeryTotals();
}
function addBakeryItem() {
  const section = document.getElementById("bakeryTargetSection").value;
  const nameInput = document.getElementById("bakerySharedName");
  const qtyInput = document.getElementById("bakerySharedQty");
  const name = nameInput.value.trim();
  const qty = Math.max(0, Math.min(999, parseInt(qtyInput.value,10)||0));
  if (!name) { nameInput.focus(); return; }
  bakeryLists[section].push({name,qty});
  saveBakeryList();
  nameInput.value = "";
  qtyInput.value = "0";
  renderBakeryList();
  document.getElementById("bakeryAddDialog").close();
}
function updateBakeryQty(section,index,value) {
  if (!bakeryLists[section] || !bakeryLists[section][index]) return;
  bakeryLists[section][index].qty = Math.max(0,Math.min(999,parseInt(value,10)||0));
  saveBakeryList();
  renderBakeryTotals();
}
function removeBakeryItem(section,index) {
  if (!bakeryLists[section]) return;
  bakeryLists[section].splice(index,1); saveBakeryList(); renderBakeryList();
}
function clearBakeryList() {
  if (!confirm("Vuoi azzerare tutte e tre le liste del forno?")) return;
  bakeryLists = {remain:[],make:[],bread:[]};
  ["remain","make"].forEach(section => BAKERY_DEFAULT_CORNETTI.forEach(name => bakeryLists[section].push({name,qty:0,fixed:true})));
  BAKERY_DEFAULT_BREAD.forEach(name => bakeryLists.bread.push({name,qty:0,fixed:true}));
  saveBakeryList(); renderBakeryList();
}
function buildBakeryPDF() {
  const pageW = 595, pageH = 842, margin = 48;
  const pages = [];
  let page = [], y = 770;
  function addPage() {
    if (page.length) pages.push(page);
    page = [{kind:"title", y:790, text:"PRODUZIONE CORNETTI E FORNO"},
            {kind:"date", y:766, text:"Data: " + new Date().toLocaleDateString("it-IT")}];
    y = 735;
  }
  addPage();
  let hasVisibleBakeryItems = false;
  Object.entries(BAKERY_SECTIONS).forEach(([key,config]) => {
    const visible = bakeryLists[key].filter(item => (Number(item.qty)||0) > 0);
    if (!visible.length) return;
    hasVisibleBakeryItems = true;
    if (y < 105) addPage();
    page.push({kind:"category", y, name:config.name.toUpperCase()}); y -= 28;
    if (key === "remain") {
      const noteText = "Ricordati che i cornetti rimasti li trovi nella cella frigo della sala e vanno riscaldati!";
      const noteLines = ["Ricordati che i cornetti","rimasti li trovi nella cella","frigo della sala e vanno","riscaldati!"];
      const noteHeight = 76;
      page.push({kind:"note", x:315, y:y-2, width:232, height:noteHeight, lines:noteLines});
      let itemY = y;
      visible.forEach(item => {
        const lines = String(item.name).match(/.{1,34}(?:\\s|$)/g) || [item.name];
        const h = Math.max(24, lines.length*14+8);
        if (itemY-h < 48) addPage();
        page.push({kind:"item", x:margin+8, width:245, y:itemY, lines, qty:String(Number(item.qty)||0), h});
        itemY -= h;
      });
      y = Math.min(y-noteHeight, itemY) - 10;
    } else {
      visible.forEach(item => {
        const lines = String(item.name).match(/.{1,76}(?:\\s|$)/g) || [item.name];
        const h = Math.max(24, lines.length*14+8);
        if (y-h < 48) addPage();
        page.push({kind:"item", x:margin+8, width:pageW-2*margin-16, y, lines, qty:String(Number(item.qty)||0), h});
        y -= h;
      });
      y -= 10;
    }
  });
  if (!hasVisibleBakeryItems) page.push({kind:"empty",y:720,text:"Nessun alimento con quantità maggiore di zero."});
  if (page.length) pages.push(page);
  const objects=[], reserve=()=>{objects.push("");return objects.length;}, add=v=>{objects.push(v);return objects.length;};
  const catalogId=reserve(), pagesId=reserve();
  const fontId=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const boldId=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const pageIds=[];
  pages.forEach(rows=>{
    let stream="";
    rows.forEach(row=>{
      if(row.kind==="title") stream+=`0.08 0.23 0.18 rg\nBT /F2 18 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
      if(row.kind==="date") stream+=`0.35 0.39 0.36 rg\nBT /F1 10 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
      if(row.kind==="category") stream+=`0.98 0.88 0.74 rg ${margin} ${row.y-6} ${pageW-2*margin} 22 re f\n0.55 0.30 0.10 rg\nBT /F2 10 Tf ${margin+8} ${row.y+1} Td (${pdfSafeText(row.name)}) Tj ET\n`;
      if(row.kind==="note"){
        stream+=`0.90 0.95 0.90 rg ${row.x} ${row.y-row.height+9} ${row.width} ${row.height} re f\n`;
        stream+=`0.66 0.78 0.68 RG 0.8 w ${row.x} ${row.y-row.height+9} ${row.width} ${row.height} re S\n`;
        stream+=`0.16 0.30 0.20 rg\n`;
        row.lines.forEach((line,i)=>stream+=`BT /F1 9 Tf ${row.x+10} ${row.y-12-i*13} Td (${pdfSafeText(line)}) Tj ET\n`);
      }
      if(row.kind==="item"){
        const itemX = row.x ?? margin+8;
        const itemWidth = row.width ?? pageW-2*margin-16;
        stream+=`0.16 0.19 0.17 rg\n`;
        row.lines.forEach((line,i)=>stream+=`BT /F1 10 Tf ${itemX} ${row.y-i*14} Td (${pdfSafeText(line)}) Tj ET\n`);
        const lastLine = row.lines[row.lines.length-1] || "";
        const qtyX = Math.min(itemX+itemWidth-24, itemX+lastLine.length*5.2+9);
        stream+=`BT /F2 10 Tf ${qtyX} ${row.y-(row.lines.length-1)*14} Td (x ${row.qty}) Tj ET\n`;
        stream+=`0.86 0.88 0.86 RG 0.5 w ${itemX-8} ${row.y-6} ${itemWidth+8} ${row.h} re S\n`;
      }
      if(row.kind==="empty") stream+=`0.35 0.39 0.36 rg\nBT /F1 11 Tf ${margin} ${row.y} Td (${pdfSafeText(row.text)}) Tj ET\n`;
    });
    const streamBytes = new TextEncoder().encode(stream);
    const streamId=add(`<< /Length ${streamBytes.length} >>\nstream\n${stream}\nendstream`);
    pageIds.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 ${fontId} 0 R /F2 ${boldId} 0 R >> >> /Contents ${streamId} 0 R >>`));
  });
  objects[catalogId-1]=`<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId-1]=`<< /Type /Pages /Kids [${pageIds.map(id=>id+" 0 R").join(" ")}] /Count ${pageIds.length} >>`;
  let pdf="%PDF-1.4\n"; const offsets=[0];
  objects.forEach((obj,i)=>{
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref=new TextEncoder().encode(pdf).length;
  pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach(o=>pdf+=`${String(o).padStart(10,"0")} 00000 n \n`);
  pdf+=`trailer\n<< /Size ${objects.length+1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([new TextEncoder().encode(pdf)],{type:"application/pdf"});
}
let bakeryPDFFile=null, bakeryPDFBlob=null, bakeryPDFUrl=null, bakeryPDFFileName="";
function getBakeryPDFFilename(date=new Date()) {
  const day=date.getDate();
  const month=date.toLocaleDateString("it-IT",{month:"long"});
  const capitalizedMonth=month.charAt(0).toLocaleUpperCase("it-IT")+month.slice(1);
  return `${day} ${capitalizedMonth} - Lista Forno.pdf`;
}
function buildBakeryPreviewHTML() {
  const sections = Object.entries(BAKERY_SECTIONS).map(([key,config]) => {
    const visible = bakeryLists[key].filter(item => (Number(item.qty)||0) > 0);
    if (!visible.length) return "";
    const items = visible.map(item => `<div class="item"><span>${escapeHTML(item.name)}</span><strong>x ${Number(item.qty)||0}</strong></div>`).join("");
    const content = key === "remain"
      ? `<div class="remain-layout"><div class="items">${items}</div><p class="remain-note">Ricordati che i cornetti rimasti li trovi nella cella frigo della sala e vanno riscaldati!</p></div>`
      : `<div class="items">${items}</div>`;
    return `<section><h2>${escapeHTML(config.name.toUpperCase())}</h2>${content}</section>`;
  }).join("");
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    *{box-sizing:border-box}body{margin:0;padding:14px;background:#e9eeea;font-family:Arial,sans-serif;color:#26352c}
    .paper{max-width:595px;min-height:760px;margin:0 auto;padding:34px 30px;background:#fff;box-shadow:0 2px 12px #20352a20}
    h1{font-size:19px;color:#183c32;margin:0 0 7px}.date{font-size:11px;color:#66756d;margin:0 0 25px}
    section{margin:0 0 20px;break-inside:avoid}h2{font-size:12px;letter-spacing:.3px;color:#87420d;background:#fbe7cf;padding:9px;margin:0 0 5px}
    .remain-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:12px;align-items:start}
    .item{display:flex;align-items:baseline;justify-content:flex-start;gap:10px;padding:9px 7px;border-bottom:1px solid #dfe7e1;font-size:13px;line-height:1.45}.item span{min-width:0}.item strong{flex:0 0 auto;color:#183c32;font-size:13px;background:#edf3ee;border-radius:5px;padding:2px 6px}
    .remain-note{margin:8px 0 0;padding:11px 12px;border:1px solid #a9c5ad;border-left:4px solid #527d5c;border-radius:7px;background:#e5f0e6;color:#294c32;font-size:11px;line-height:1.5}
    .empty{font-size:13px;color:#66756d;margin-top:22px}
    @media(max-width:480px){.paper{padding:24px 18px}.remain-layout{grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:8px}.item{font-size:11px;padding:7px 4px}.item strong{font-size:11px}.remain-note{font-size:10px;padding:8px}}
  </style></head><body><main class="paper"><h1>PRODUZIONE CORNETTI E FORNO</h1><p class="date">Data: ${new Date().toLocaleDateString("it-IT")}</p>${sections || '<p class="empty">Nessun alimento con quantità maggiore di zero.</p>'}</main></body></html>`;
}
function shareBakeryList() {
  try {
    const blob=buildBakeryPDF();
    if (!blob || blob.size < 300 || blob.type !== "application/pdf") throw new Error("PDF non valido o vuoto.");
    bakeryPDFBlob=blob;
    bakeryPDFFileName=getBakeryPDFFilename(new Date());
    bakeryPDFFile=new File([blob],bakeryPDFFileName,{type:"application/pdf",lastModified:Date.now()});
    if(bakeryPDFUrl) URL.revokeObjectURL(bakeryPDFUrl);
    bakeryPDFUrl=URL.createObjectURL(blob);
    document.getElementById("bakeryPdfFrame").srcdoc=buildBakeryPreviewHTML();
    document.getElementById("bakeryPdfPreviewDialog").showModal();
  } catch(error) {
    console.error("Creazione PDF forno fallita:",error);
    alert("Non è stato possibile creare l'anteprima PDF. Riprova.");
  }
}
function closeBakeryPdfPreview() {
  const dialog=document.getElementById("bakeryPdfPreviewDialog");
  if(dialog && dialog.open) dialog.close();
  const frame=document.getElementById("bakeryPdfFrame");
  if(frame) frame.srcdoc="";
}
async function shareBakeryPDF() {
  try {
    // Il nome viene calcolato al momento esatto in cui si condivide.
    bakeryPDFFileName = getBakeryPDFFilename(new Date());
    bakeryPDFBlob = buildBakeryPDF();
    bakeryPDFFile = new File([bakeryPDFBlob], bakeryPDFFileName, {
      type: "application/pdf", lastModified: Date.now()
    });
    if (navigator.share && navigator.canShare && navigator.canShare({files:[bakeryPDFFile]})) {
      await navigator.share({
        files:[bakeryPDFFile],
        title:"Produzione cornetti e forno",
        text:"Lista di produzione del forno in PDF"
      });
      return;
    }
    downloadBakeryPDF();
  } catch(error) {
    if (error && error.name === "AbortError") return;
    console.error("Condivisione PDF forno non riuscita:", error);
    try { downloadBakeryPDF(); }
    catch(downloadError) {
      console.error("Download PDF forno non riuscito:", downloadError);
      alert("Non riesco a condividere il PDF. Prova con «Stampa lista».");
    }
  }
}
function downloadBakeryPDF() {
  if (!bakeryPDFBlob) throw new Error("PDF non disponibile.");
  if (!bakeryPDFUrl) bakeryPDFUrl = URL.createObjectURL(bakeryPDFBlob);
  const link=document.createElement("a");
  link.href=bakeryPDFUrl;
  link.download=bakeryPDFFileName || getBakeryPDFFilename(new Date());
  link.type="application/pdf";
  link.target="_blank";
  document.body.appendChild(link);
  link.click();
  link.remove();
  alert("PDF pronto: se non si apre automaticamente, controlla i file scaricati e condividilo da lì.");
}
function printBakeryList() {
  const sections = Object.entries(BAKERY_SECTIONS).map(([key,config]) => {
    const visibleItems = bakeryLists[key].filter(item => (Number(item.qty) || 0) > 0);
    if (!visibleItems.length) return "";
    const rows = visibleItems.map(item => `<div class="print-item"><span>${escapeHTML(item.name)}</span><strong>x ${Number(item.qty)||0}</strong></div>`).join("");
    return `<h2>${config.name}</h2><div class="print-items">${rows}</div>`;
  }).join("");
  const html = `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Produzione cornetti e forno</title>
  <style>
  *{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#243129;padding:18px;margin:0;background:#f3f6f3}
  .toolbar{position:sticky;top:0;display:flex;gap:10px;padding:12px;background:#183c32;border-radius:0 0 14px 14px;margin:-18px -18px 22px;z-index:2}
  .toolbar button{border:0;border-radius:10px;padding:12px 16px;font-size:15px;font-weight:700;flex:1}
  .printbtn{background:#dcebdd;color:#183c32}.closebtn{background:#fff;color:#183c32}
  .sheet{background:#fff;border-radius:12px;padding:22px;max-width:760px;margin:0 auto}
  h1{font-size:21px;color:#183c32;margin:0 0 6px}h2{font-size:16px;color:#183c32;background:#e6eee8;padding:9px;border-radius:6px;margin:22px 0 8px}
  p{color:#66756d;margin:0 0 20px}table{width:100%;border-collapse:collapse}td{padding:10px 9px;border-bottom:1px solid #dfe7e1;font-size:15px}
  .print-item{display:flex;align-items:baseline;justify-content:flex-start;gap:10px;padding:10px 9px;border-bottom:1px solid #dfe7e1;font-size:15px}.print-item strong{font-weight:bold;color:#183c32;background:#edf3ee;border-radius:5px;padding:2px 7px}
  @media print{body{padding:0;background:#fff}.toolbar{display:none}.sheet{padding:0;border-radius:0}}
  </style></head>
  <body><div class="toolbar"><button class="printbtn" onclick="window.print()">Stampa</button><button class="closebtn" onclick="window.close()">Chiudi finestra</button></div>
  <main class="sheet"><h1>PRODUZIONE CORNETTI E FORNO</h1><p>Data: ${new Date().toLocaleDateString("it-IT")}</p>${sections || "<p>Nessun alimento con quantità maggiore di zero.</p>"}</main>
  </body></html>`;
  const win = window.open("", "_blank");
  if (!win) { alert("Consenti l'apertura della finestra per stampare la lista."); return; }
  win.document.open(); win.document.write(html); win.document.close();
  // Su iPhone l'utente può scegliere Stampa e poi Chiudi finestra.
  setTimeout(() => { try { win.focus(); win.print(); } catch(e) {} }, 500);
}

saveBakeryList();
renderBakeryList();
connectBakerySync();
