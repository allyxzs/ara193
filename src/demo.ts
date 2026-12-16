// demo.ts — demonstração determinística (referência 2026-12-16).
import { DESAFIOS, executar } from "./blocos.ts";

export function executarDemo() {
  return DESAFIOS.map((d) => {
    const r = executar(d.programa, d.mundo);
    return {
      desafio: d.mundo.nome,
      dica: d.dica,
      estrelas: `${r.estrelasPegadas}/${r.estrelasTotal}`,
      batidas: r.batidas,
      passos: r.passos.length,
      blocos: r.blocosUsados,
      venceu: r.venceu,
      pontos: r.pontos,
    };
  });
}

export function relatorioDemo(): string {
  const linhas = [
    "ARA 193 · Programação para Crianças — demonstração (referência 2026-12-16)",
    "",
  ];
  for (const d of executarDemo()) {
    linhas.push(
      `${d.desafio}: estrelas ${d.estrelas} · batidas ${d.batidas} · ` +
      `${d.passos} passos com ${d.blocos} blocos · venceu: ${d.venceu ? "sim" : "não"} · ${d.pontos} pontos`,
      `  dica: ${d.dica}`,
    );
  }
  return linhas.join("\n");
}
