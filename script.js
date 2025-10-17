document.addEventListener("DOMContentLoaded", () => {
  gerarGraficoGeral();
});

function gerarGraficoGeral() {
  let conforme = 0, naoConforme = 0, naoAplica = 0;

  // Percorre todos os princípios (1 a 10)
  for (let i = 1; i <= 10; i++) {
    const dados = JSON.parse(localStorage.getItem(`principio${i}`)) || [];
    dados.forEach(item => {
      if (item.conforme) conforme++;
      if (item.naoConforme) naoConforme++;
      if (item.naoAplica) naoAplica++;
    });
  }

  const ctx = document.getElementById("graficoConformidade").getContext("2d");

  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Conforme ✅", "Não Conforme ❌", "Não se Aplica ⚪"],
      datasets: [{
        data: [conforme, naoConforme, naoAplica],
        backgroundColor: ["#2e7d32", "#c62828", "#f9a825"],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" },
        title: { display: true, text: "Resumo de Conformidade Geral" }
      }
    }
  });
}

// === BOTÕES DO PAINEL PRINCIPAL ===
document.querySelector(".btn.success").addEventListener("click", salvarAuditoria);
document.querySelector(".btn.secondary").addEventListener("click", exportarExcelGeral);
document.querySelector(".btn.primary").addEventListener("click", exportarPDFGeral);

// === Função para salvar dados gerais da auditoria ===
function salvarAuditoria() {
  const auditoria = {
    auditor: document.getElementById("auditor").value,
    area: document.getElementById("area").value,
    data: document.getElementById("data").value,
  };
  localStorage.setItem("dadosAuditoria", JSON.stringify(auditoria));
  alert("✅ Dados da auditoria salvos com sucesso!");
}

// === Exportar Excel com resumo ===
function exportarExcelGeral() {
  const resumo = gerarResumo();
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(resumo);
  XLSX.utils.book_append_sheet(wb, ws, "Resumo FSC");
  XLSX.writeFile(wb, "resumo_fsc.xlsx");
}

// === Exportar PDF com resumo ===
async function exportarPDFGeral() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const auditoria = JSON.parse(localStorage.getItem("dadosAuditoria")) || {};

  doc.text("Relatório Geral - Auditoria FSC", 10, 10);
  doc.text(`Auditor: ${auditoria.auditor || "—"}`, 10, 20);
  doc.text(`Área: ${auditoria.area || "—"}`, 10, 30);
  doc.text(`Data: ${auditoria.data || "—"}`, 10, 40);

  let y = 60;
  const resumo = gerarResumo();
  resumo.forEach((linha, index) => {
    doc.text(`${index + 1}. ${linha.Princípio} → Conforme: ${linha.Conforme}, Não Conforme: ${linha["Não Conforme"]}, Não se Aplica: ${linha["Não se Aplica"]}`, 10, y);
    y += 10;
  });

  doc.save("resumo_fsc.pdf");
}

// === Gera resumo por princípio ===
function gerarResumo() {
  const resumo = [];

  for (let i = 1; i <= 10; i++) {
    const dados = JSON.parse(localStorage.getItem(`principio${i}`)) || [];
    let conforme = 0, naoConforme = 0, naoAplica = 0;
    dados.forEach(item => {
      if (item.conforme) conforme++;
      if (item.naoConforme) naoConforme++;
      if (item.naoAplica) naoAplica++;
    });
    resumo.push({
      "Princípio": `Princípio ${i}`,
      "Conforme": conforme,
      "Não Conforme": naoConforme,
      "Não se Aplica": naoAplica
    });
  }

  return resumo;
}
