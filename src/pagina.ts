// pagina.ts — UI escura com blocos coloridos de encaixe arredondados.
export const paginaHtml = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 193 · Programação para Crianças</title>
<style>
:root{--fundo:#0b1020;--vidro:rgba(30,41,70,.55);--borda:rgba(148,163,184,.25);
--texto:#f8fafc;--muted:#94a3b8;--ambar:#f59e0b;--ceu:#38bdf8;--lima:#a3e635;
--rosa:#fb7185;--roxo:#a78bfa}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);
background:radial-gradient(820px 460px at 90% -10%,#1e3a5f 0,transparent 60%),
radial-gradient(640px 420px at -10% 110%,#3b2a10 0,transparent 55%),var(--fundo);min-height:100vh}
main{max-width:1120px;margin:0 auto;padding:28px 20px 48px}
nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}
.pilula{padding:7px 16px;border-radius:999px;border:1px solid var(--borda);
background:var(--vidro);color:var(--muted);font-size:14px}
.pilula.ativa{background:linear-gradient(135deg,#f59e0b,#f97316);color:#1c1206;font-weight:700;border-color:transparent}
h1{font-size:40px;margin:0 0 4px}h1 .n{color:var(--ambar)}
.sub{color:var(--muted);margin:0 0 24px;font-size:17px}
.grade{display:grid;grid-template-columns:1fr 380px;gap:22px}
@media(max-width:880px){.grade{grid-template-columns:1fr}}
.cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:24px;
padding:20px;backdrop-filter:blur(14px);box-shadow:0 18px 50px rgba(0,0,0,.45)}
#mundo{display:grid;gap:5px}
.celula{aspect-ratio:1;border-radius:12px;background:rgba(15,23,42,.8);
border:1px solid rgba(148,163,184,.14);display:flex;align-items:center;justify-content:center;font-size:26px}
.celula.parede{background:repeating-linear-gradient(45deg,#334155 0 8px,#1e293b 8px 16px)}
.celula.estrela{color:var(--ambar)}
.celula.robo{background:linear-gradient(135deg,var(--ceu),#2563eb);color:#fff;font-weight:800}
.celula.visitada{border-color:rgba(56,189,248,.55)}
.bloco{position:relative;border-radius:14px;padding:11px 16px 11px 26px;margin:0 0 7px;
font-weight:700;font-size:15px;color:#14100a;cursor:pointer;border:none;text-align:left;width:100%}
.bloco::before{content:"";position:absolute;left:14px;top:-6px;width:34px;height:10px;
border-radius:5px 5px 0 0;background:inherit}
.bloco.mover{background:var(--ceu)}.bloco.esquerda{background:var(--roxo)}
.bloco.direita{background:var(--rosa)}.bloco.repetir{background:var(--ambar)}
.bloco.se{background:var(--lima)}
.paleta .bloco{margin-bottom:9px}
#pilha{min-height:120px}
#pilha .bloco{cursor:default}
#pilha .bloco button{float:right;border:none;background:rgba(0,0,0,.22);color:#fff;
border-radius:999px;width:24px;height:24px;cursor:pointer;font-weight:800}
.vazio{color:var(--muted);border:2px dashed var(--borda);border-radius:16px;
padding:22px;text-align:center}
.botoes{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
button.acao{padding:11px 20px;border-radius:999px;border:1px solid var(--borda);cursor:pointer;
background:rgba(30,41,70,.8);color:var(--texto);font-size:15px;font-weight:700}
button.primario{background:linear-gradient(135deg,#a3e635,#22c55e);color:#0c1a05;border-color:transparent;
box-shadow:0 8px 26px rgba(163,230,53,.35)}
.numeros{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:14px}
.num{background:rgba(15,23,42,.65);border:1px solid var(--borda);border-radius:18px;padding:14px}
.num b{display:block;font-size:32px;line-height:1.05;color:var(--ambar)}
.num span{color:var(--muted);font-size:13px}
#mensagem{color:var(--muted);min-height:22px}
select{background:rgba(15,23,42,.9);color:var(--texto);border:1px solid var(--borda);
border-radius:10px;padding:9px 12px;font-size:15px}
h2{margin:0 0 14px;font-size:19px}
</style></head><body><main>
<nav><span class="pilula ativa">Blocos</span><span class="pilula">Desafios</span>
<span class="pilula">Estrelas</span><span class="pilula">127.0.0.1:1930 · só local</span></nav>
<h1>ARA <span class="n">193</span> · Programação para Crianças</h1>
<p class="sub">Encaixe os blocos, aperte o play e guie o robozinho até as estrelas.</p>
<div class="grade">
<section>
<div class="numeros">
<div class="num"><b id="estrelas">–</b><span>estrelas</span></div>
<div class="num"><b id="pontos">–</b><span>pontos</span></div>
<div class="num"><b id="batidas">–</b><span>batidas</span></div></div>
<div class="cartao">
<p style="margin-top:0"><label>Desafio <select id="desafio"></select></label></p>
<div id="mundo"></div>
<div class="botoes">
<button class="acao primario" id="rodar">▶ Rodar programa</button>
<button class="acao" id="solucao">Ver solução</button>
<button class="acao" id="limpar">Limpar blocos</button></div>
<p id="mensagem">Clique nos blocos coloridos para montar o programa.</p>
</div></section>
<aside>
<section class="cartao paleta"><h2>Blocos para encaixar</h2>
<button class="bloco mover" data-add="mover">➜ mover para a frente</button>
<button class="bloco esquerda" data-add="esquerda">↩ virar à esquerda</button>
<button class="bloco direita" data-add="direita">↪ virar à direita</button>
<button class="bloco repetir" data-add="repetir">↻ repetir 3× [ mover ]</button>
<button class="bloco se" data-add="se">▦ se houver parede [ virar à direita ]</button>
</section>
<section class="cartao" style="margin-top:18px"><h2>Seu programa</h2>
<div id="pilha"><div class="vazio">Nenhum bloco ainda.<br>Encaixe o primeiro!</div></div>
</section></aside></div>
<script>
let desafios=[],atual=0,programa=[];
const $=id=>document.getElementById(id);
const ROTULOS={mover:['mover','➜ mover para a frente'],
esquerda:['esquerda','↩ virar à esquerda'],direita:['direita','↪ virar à direita'],
repetir:['repetir','↻ repetir 3× [ mover ]'],se:['se','▦ se houver parede [ virar à direita ]']};
const BLOCOS={mover:{tipo:'mover'},esquerda:{tipo:'virar',lado:'esquerda'},
direita:{tipo:'virar',lado:'direita'},
repetir:{tipo:'repetir',vezes:3,blocos:[{tipo:'mover'}]},
se:{tipo:'se-parede',blocos:[{tipo:'virar',lado:'direita'}]}};
function desenharMundo(passos){
const m=desafios[atual].mundo,grade=$('mundo');
grade.style.gridTemplateColumns='repeat('+m.largura+',1fr)';grade.innerHTML='';
const paredes=new Set(m.paredes.map(p=>p.join(',')));
const estrelas=new Set(m.estrelas.map(p=>p.join(',')));
const visitadas=new Set((passos||[]).map(p=>p.x+','+p.y));
const ultimo=passos&&passos.length?passos[passos.length-1]:m.inicio;
const setas={norte:'↑',leste:'➜',sul:'↓',oeste:'←'};
for(let y=0;y<m.altura;y++)for(let x=0;x<m.largura;x++){
const c=document.createElement('div');c.className='celula';const chave=x+','+y;
if(paredes.has(chave))c.classList.add('parede');
else if(estrelas.has(chave)){c.classList.add('estrela');c.textContent='★'}
if(visitadas.has(chave))c.classList.add('visitada');
if(ultimo.x===x&&ultimo.y===y){c.classList.add('robo');c.textContent=setas[ultimo.direcao]}
grade.appendChild(c)}}
function desenharPilha(){
const pilha=$('pilha');pilha.innerHTML='';
if(!programa.length){pilha.innerHTML='<div class="vazio">Nenhum bloco ainda.<br>Encaixe o primeiro!</div>';return}
programa.forEach((chave,i)=>{const[classe,rotulo]=ROTULOS[chave];
const d=document.createElement('div');d.className='bloco '+classe;
d.innerHTML=rotulo+' <button aria-label="tirar bloco">×</button>';
d.querySelector('button').onclick=()=>{programa.splice(i,1);desenharPilha()};
pilha.appendChild(d)})}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{
programa.push(b.dataset.add);desenharPilha()});
async function rodar(blocos){
const r=await fetch('/api/executar',{method:'POST',headers:{'Content-Type':'application/json'},
body:JSON.stringify({mundo:desafios[atual].mundo,programa:blocos})});
const d=await r.json();
if(d.erro){$('mensagem').textContent=d.erro;return}
desenharMundo(d.passos);
$('estrelas').textContent=d.estrelasPegadas+'/'+d.estrelasTotal;
$('pontos').textContent=d.pontos;$('batidas').textContent=d.batidas;
$('mensagem').textContent=d.venceu?'Você pegou todas as estrelas! 🎉':
'Pegou '+d.estrelasPegadas+' de '+d.estrelasTotal+' estrelas. Dica: '+desafios[atual].dica}
$('rodar').onclick=()=>rodar(programa.map(c=>BLOCOS[c]));
$('solucao').onclick=()=>rodar(desafios[atual].programa);
$('limpar').onclick=()=>{programa=[];desenharPilha();desenharMundo(null)};
$('desafio').onchange=e=>{atual=Number(e.target.value);programa=[];
desenharPilha();desenharMundo(null);
$('mensagem').textContent='Dica: '+desafios[atual].dica};
(async()=>{const d=await (await fetch('/api/desafios')).json();desafios=d.desafios;
desafios.forEach((des,i)=>{const o=document.createElement('option');
o.value=i;o.textContent=des.mundo.nome;$('desafio').appendChild(o)});
desenharMundo(null);$('mensagem').textContent='Dica: '+desafios[0].dica})();
</script></main></body></html>
`;
