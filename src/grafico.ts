// grafico.ts — SVG determinístico: pontos e passos por desafio.
import { executarDemo } from "./demo.ts";

export function gerarGrafico(): string {
  const dados = executarDemo();
  const maxPontos = Math.max(...dados.map((d) => d.pontos), 1);
  const larg = 820, alt = 420, margem = 70;
  const areaL = larg - margem - 30;
  const areaA = alt - 140;
  const base = 90 + areaA;
  const passo = Math.floor(areaL / dados.length);
  const cores = ["#f59e0b", "#38bdf8", "#a3e635"];
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${larg}" height="${alt}" viewBox="0 0 ${larg} ${alt}">`,
    `<rect width="${larg}" height="${alt}" fill="#0b1020"/>`,
    `<text x="${margem}" y="48" font-family="sans-serif" font-size="24" font-weight="bold" fill="#f8fafc">Pontos em cada desafio de blocos</text>`,
    `<text x="${margem}" y="74" font-family="sans-serif" font-size="14" fill="#94a3b8">ARA 193 · Programação para Crianças — solução de exemplo de cada mundo</text>`,
  ];
  dados.forEach((d, i) => {
    const h = Math.max(4, Math.round((d.pontos * areaA) / maxPontos));
    const x = margem + i * passo + 30;
    const largBarra = passo - 60;
    partes.push(
      `<rect x="${x}" y="${base - h}" width="${largBarra}" height="${h}" rx="14" fill="${cores[i % cores.length]}"/>`,
      `<text x="${x + largBarra / 2}" y="${base - h - 10}" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="#f8fafc">${d.pontos}</text>`,
      `<text x="${x + largBarra / 2}" y="${base + 26}" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#f8fafc">${d.desafio}</text>`,
      `<text x="${x + largBarra / 2}" y="${base + 48}" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#94a3b8">${d.blocos} blocos · ${d.passos} passos · estrelas ${d.estrelas}</text>`,
    );
  });
  partes.push(
    `<line x1="${margem}" y1="${base}" x2="${larg - 30}" y2="${base}" stroke="#334155" stroke-width="2"/>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
