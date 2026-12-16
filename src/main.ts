// main.ts — CLI do ARA 193 Programação para Crianças.
import { readFileSync, writeFileSync } from "node:fs";
import { ErroBlocos, executar, validarMundo, validarPrograma } from "./blocos.ts";
import { relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, VERSAO } from "./servidor.ts";

function uso(): void {
  console.log(`ARA 193 — Programação para Crianças (blocos, jogos e lógica para os pequenos)

Uso:
  ara193 demo                        demonstração determinística offline
  ara193 executar <arquivo.json>     roda {"mundo": {...}, "programa": [blocos]}
  ara193 grafico [saida.svg]         gráfico de pontos por desafio
  ara193 serve                       página local em http://127.0.0.1:1930
  ara193 --version`);
}

const [comando, arg] = process.argv.slice(2);
try {
  switch (comando) {
    case undefined:
    case "ajuda":
    case "--help":
      uso();
      break;
    case "--version":
    case "version":
      console.log("ara193", VERSAO);
      break;
    case "demo":
      console.log(relatorioDemo());
      break;
    case "executar": {
      if (!arg) { console.error("uso: ara193 executar <arquivo.json>"); process.exit(2); }
      const dados = JSON.parse(readFileSync(arg, "utf-8")) as Record<string, unknown>;
      const mundo = validarMundo(dados.mundo);
      const programa = validarPrograma(dados.programa);
      const r = executar(programa, mundo);
      console.log(`Mundo "${mundo.nome}" — ${r.blocosUsados} blocos`);
      for (const p of r.passos) {
        console.log(`  ${p.acao} → (${p.x}, ${p.y}) olhando para ${p.direcao}` +
          (p.pegouEstrela ? " ★ pegou estrela!" : "") + (p.bateu ? " (ai!)" : ""));
      }
      console.log(`Estrelas ${r.estrelasPegadas}/${r.estrelasTotal} · batidas ${r.batidas} · ` +
        `venceu: ${r.venceu ? "sim" : "não"} · ${r.pontos} pontos`);
      break;
    }
    case "grafico": {
      const saida = arg ?? "assets/grafico.svg";
      writeFileSync(saida, gerarGrafico());
      console.log("gráfico escrito em", saida);
      break;
    }
    case "serve":
      servir();
      break;
    default:
      uso();
      process.exit(2);
  }
} catch (e) {
  console.error("erro:", e instanceof ErroBlocos ? e.message : e);
  process.exit(1);
}
