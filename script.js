// script.js - versão consistente para princípio1
// Usa localStorage com a chave "principio1"

const STORAGE_KEY = "principio1";

document.addEventListener("DOMContentLoaded", () => {
  // elementos
  const btnAdd = document.getElementById("btnAdd");
  const fabAdd = document.getElementById("fabAdd");
  const btnRemove = document.getElementById("btnRemove");
  const btnSave = document.getElementById("btnSave");
  const btnExcel = document.getElementById("btnExcel");
  const btnPDF = document.getElementById("btnPDF");

  // eventos
  if (btnAdd) btnAdd.addEventListener("click", addRow);
  if (fabAdd) fabAdd.addEventListener("click", addRow);
  if (btnRemove) btnRemove.addEventListener("click", removeSelectedRows);
  if (btnSave) btnSave.addEventListener("click", saveTable);
  if (btnExcel) btnExcel.addEventListener("click", exportExcel);
  if (btnPDF) btnPDF.addEventListener("click", exportPDF);

  // carregar tabela armazenada
  loadTable();
});

// Adiciona uma linha vazia ao corpo da tabela #auditTable
function addRow() {
  const tbody = document.querySelector("#auditTable tbody");
  if (!tbody) {
    console.error("Tabela não encontrada: #auditTable tbody");
    return;
  }

  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td contenteditable="true"></td>
    <td contenteditable="true"></td>
    <td contenteditable="true"></td>
    <td contenteditable="true"></td>
    <td><input type="file" /></td>
    <td contenteditable="true"></td>
    <td contenteditable="true"></td>
    <td><input type="checkbox" class="conf"></td>
    <td><input type="checkbox" class="nao-conf"></td>
    <td><input type="checkbox" class="na"></td>
    <td><input type="checkbox" class="select-row"></td>
  `;
  tbody.appendChild(tr);
}

// Remove linhas que tenham o checkbox 'select-row' marcado
function removeSelectedRows() {
  const tbody = document.querySelector("#auditTable tbody");
  if (!tbody) return;
  const checks = tbody.querySelectorAll("input.select-row:checked");
  checks.forEach(chk => {
    const tr = chk.closest("tr");
    if (tr) tr.remove();
  });
  saveTable(); // atualiza armazenamento
}

// Salva conteúdo da tabela no localStorage (sem arquivos)
function saveTable() {
  const tbody = document.querySelector("#auditTable tbody");
  if (!tbody) return;
  const rows = Array.from(tbody.querySelectorAll("tr"));
  const data = rows.map(r => {
    const cells = r.querySelectorAll("td");
    return {
      criterio: cells[0].innerText.trim(),
      texto: cells[1].innerText.trim(),
      interpretacao: cells[2].innerText.trim(),
      base: cells[3].innerText.trim(),
      // campo de arquivo: não é possível salvar arquivo no localStorage, colocar placeholder
      evidencia: "", 
      responsavel: cells[5].innerText.trim(),
      comentario: cells[6].innerText.trim(),
      conforme: !!cells[7].querySelector("input") && cells[7].querySelector("input").checked,
      naoConforme: !!cells[8].querySelector("input") && cells[8].querySelector("input").checked,
      naoAplica: !!cells[9].querySelector("input") && cells[9].querySelector("input").checked
    };
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  alert("Tabela salva no navegador (localStorage).");
}

// Carrega a tabela do localStorage
function loadTable() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const tbody = document.querySelector("#auditTable tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  if (!raw) {
    // cria uma linha vazia padrão para o usuário começar
    addRow();
    return;
  }

  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data) || data.length === 0) {
      addRow();
      return;
    }

    data.forEach(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td contenteditable="true">${escapeHtml(item.criterio || "")}</td>
        <td contenteditable="true">${escapeHtml(item.texto || "")}</td>
        <td contenteditable="true">${escapeHtml(item.interpretacao || "")}</td>
        <td contenteditable="true">${escapeHtml(item.base || "")}</td>
        <td><input type="file" /></td>
        <td contenteditable="true">${escapeHtml(item.responsavel || "")}</td>
        <td contenteditable="true">${escapeHtml(item.comentario || "")}</td>
        <td><input type="checkbox" class="conf" ${item.conforme ? "checked" : ""}></td>
        <td><input type="checkbox" class="nao-conf" ${item.naoConforme ? "checked" : ""}></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    console.error("Erro ao carregar dados:", e);
    addRow();
  }
}

// Exporta a tabela (dados salvos) para Excel usando SheetJS
function exportExcel() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const data = raw ? JSON.parse(raw) : [];
  if (!data || data.length === 0) {
    alert("Não há dados salvos para exportar.");
    return;
  }

  // converte em worksheet
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Princípio1");
  XLSX.writeFile(wb, "Principio1.xlsx");
}

// Exporta para PDF (simples) usando jsPDF
async function exportPDF() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const data = raw ? JSON.parse(raw) : [];
  if (!data || data.length === 0) {
    alert("Não há dados salvos para exportar.");
    return;
  }

  // inicializa jsPDF
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFontSize(12);
  doc.text("Relatório - Princípio 1", 40, 40);

  let y = 70;
  data.forEach((row, i) => {
    if (y > 740) { // nova página
      doc.addPage();
      y = 40;
    }
    doc.text(`${i+1}. Critério: ${row.criterio || ""}`, 40, y);
    y += 16;
    doc.text(`   Texto: ${row.texto || ""}`, 50, y);
    y += 16;
    doc.text(`   Conforme: ${row.conforme ? "Sim" : "Não"}  |  Não Conforme: ${row.naoConforme ? "Sim" : "Não"}  |  N/A: ${row.naoAplica ? "Sim" : "Não"}`, 50, y);
    y += 20;
  });

  doc.save("Principio1.pdf");
}

// util: evita injeção ao injetar texto dentro da célula
function escapeHtml(text) {
  if (!text) return "";
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
