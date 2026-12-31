"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CARTA = window.CARTA || { para: "você", de: "", texto: [], gifs: [] };
const GIFS = ["fogos","globo","gatinho","borboleta","coracao","estrela","brinde","carinha","cartinha","2027","beijos","feliz-ano-novo",
  ...["baloes","casal","dancarinos","cheers","garrafa","tacas","fogos1","fogos2","happy","welcome","email","construcao"].map(g => "epoca/" + g)];
let calmo = matchMedia("(prefers-reduced-motion:reduce)").matches; // padrão: o que o Windows pede; o botão "Efeitos" manda mais
try { calmo = JSON.parse(localStorage.getItem("calmo")) ?? calmo; } catch {}
const desk = $("#desktop");

// ---------- Som ----------
let ac, master, analisador, pan, bandas = [], balanco = 0, mudo = false;
const ganhosEq = Array(10).fill(0);
const volume = () => mudo ? 0 : $("#volume").value / 100;
function audio() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A(); master = ac.createGain(); analisador = ac.createAnalyser(); analisador.fftSize = 1024;
    master.gain.value = volume(); // equalizador de 10 faixas e balanço
    pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    bandas = [32,63,125,250,500,1000,2000,4000,8000,16000].map((f, i) => { const b = ac.createBiquadFilter(); b.type = "peaking"; b.frequency.value = f; b.Q.value = 1.1; b.gain.value = ganhosEq[i]; return b; });
    [master, ...bandas, pan, analisador].reduce((x, y) => { x.connect(y); return y; }); if (pan.pan) pan.pan.value = balanco; analisador.connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}
function nota(freq, t, dur, tipo = "square", vol = .12, saida = master) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(saida); o.start(t); o.stop(t + dur);
}
function estouro() {
  if (!ac || mudo) return;
  const n = ac.sampleRate * .5 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/n, 4);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = "lowpass"; f.frequency.value = 500 + Math.random()*900; g.gain.value = .35;
  s.connect(f).connect(g).connect(master); s.start();
}
const midi = m => 440 * 2 ** ((m - 69) / 12);
const plim = () => { if (audio()) [72,76,79,84].forEach((m, i) => nota(midi(m), ac.currentTime + i*.09, .3)); };
const ajusta = () => { if (master) master.gain.value = volume(); };
$("#volume").oninput = ajusta;
$("#som").onclick = () => { mudo = !mudo; rotulos(); ajusta(); };

// Sons do sistema: compostos aqui, só no espírito dos originais. [nota, atraso, duração]
const SONS = {
  entrar: [[63,0,2],[70,.05,2],[75,.3,1.6],[74,.62,1.4],[70,.95,1.4],[79,1.25,2.2],[67,1.25,2.2]],
  sair: [[79,0,1],[75,.28,1],[70,.56,1.2],[63,.86,2]],
  erro: [[60,0,.5],[61,0,.5],[48,0,.7]], balao: [[84,0,.18],[88,.09,.3]],
  msn: [[79,0,.16],[84,.1,.16],[88,.2,.4]], atencao: [[52,0,.09],[53,.09,.09],[52,.18,.09],[53,.27,.09],[52,.36,.12]]
};
function sistema(n) { if (audio()) SONS[n].forEach(([m, t, d]) => { nota(midi(m), ac.currentTime + t, d, "triangle", .15); nota(midi(m + 12), ac.currentTime + t, d*.6, "sine", .05); }); }
// Auld Lang Syne (domínio público): [nota, tempos]
const MELODIA = [[60,1],[65,1.5],[65,.5],[65,1],[69,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[65,.5],[69,1],[72,1],[74,3],[74,1],
  [72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[62,.5],[62,1],[60,1],[65,3],[74,1],
  [72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[74,1],[72,1.5],[69,.5],[69,1],[72,1],[74,3],[74,1],
  [72,1.5],[69,.5],[69,1],[65,1],[67,1.5],[65,.5],[67,1],[69,1],[65,1.5],[62,.5],[62,1],[60,1],[65,3]];
const F = [53,57,60], Dó = [48,52,55], Sib = [46,50,53];
const ACORDES = [F,Dó,F,Sib,F,Dó,Sib,F,F,Dó,F,Sib,F,Dó,Sib,F];
const Am = [57,64,69], Mi = [52,59,68];
const ODE = [[69,1],[69,1],[70,1],[72,1],[72,1],[70,1],[69,1],[67,1],[65,1],[65,1],[67,1],[69,1]], FIM = [[67,1.5],[65,.5],[65,2]];
const TEMA = [[76,.5],[75,.5],[76,.5],[71,.5],[74,.5],[72,.5],[69,1],[0,.5],[60,.5],[64,.5],[69,.5]], ELISA = [[76,.5],[75,.5],...TEMA,[71,1],[0,.5],[64,.5],[68,.5],[71,.5],[72,1],[0,.5],[64,.5],[76,.5],[75,.5],...TEMA,[71,1],[0,.5],[64,.5],[72,.5],[71,.5],[69,2]];
// Tudo em domínio público. T = segundos por tempo, puxa = tempos antes do 1º compasso
const FAIXAS = [
  { nome: "Valsa da Despedida", autor: "Tradicional (Auld Lang Syne)", T: .5, puxa: 1, comp: 4, mel: MELODIA, ac: ACORDES },
  { nome: "Ode à Alegria", autor: "Beethoven", T: .45, puxa: 0, comp: 4, mel: [...ODE,[69,1.5],[67,.5],[67,2],...ODE,...FIM,[67,1],[67,1],[69,1],[65,1],[67,1],[69,.5],[70,.5],[69,1],[65,1],[67,1],[69,.5],[70,.5],[69,1],[67,1],[65,1],[67,1],[60,2],...ODE,...FIM], ac: [F,Dó,F,Dó,F,Dó,F,F,Dó,F,Dó,Dó,F,Dó,F,F] },
  { nome: "Pour Elise (toque de celular)", autor: "Beethoven", T: .3, puxa: 1, comp: 3, mel: [...ELISA, ...ELISA], ac: [null,Am,Mi,Am,null,Am,Mi,Am,null,Am,Mi,Am,null,Am,Mi,Am] }
];
const dura = f => f.mel.reduce((s, n) => s + n[1], 0) * f.T;
let musica = null, repete, faixa = 0, inicioM = 0, posM = 0;
const posicao = () => musica ? Math.min(dura(FAIXAS[faixa]), Math.max(0, ac.currentTime - inicioM)) : posM;
function toca(i = faixa, de = posM) {
  if (!audio()) return;
  para(); faixa = i; const f = FAIXAS[i], T = f.T; musica = ac.createGain(); musica.connect(master);
  inicioM = ac.currentTime + .08 - de; let t = 0;
  const poe = (m, s, d, tipo, v) => { if (m && s >= de - .01) nota(midi(m), inicioM + s, d, tipo, v, musica); };
  for (const [m, d] of f.mel) { poe(m && m + 12, t, d*T*.95, "square", .09); t += d*T; }
  f.ac.forEach((a, c) => { if (a) for (let k = 0; k < f.comp*2; k++) poe(a[[0,1,2,1][k%4]], (f.puxa + c*f.comp + k*.5)*T, .3, "triangle", .16); });
  repete = setTimeout(() => pula(1), (t - de + .8) * 1000);
  $("#tocar").classList.add("tocando"); barras(); dispatchEvent(new Event("musica"));
}
function para() { clearTimeout(repete); if (musica) musica.disconnect(); musica = null; posM = 0; $("#tocar").classList.remove("tocando"); dispatchEvent(new Event("musica")); }
function pausa() { const p = posicao(); para(); posM = p; dispatchEvent(new Event("musica")); }
const pula = n => { const i = (faixa + n + FAIXAS.length) % FAIXAS.length; toca(i, 0); };

// ---------- Fogos ----------
const tela = $("#fogos"), ctx = tela.getContext("2d");
let foguetes = [], brilhos = [], rodando = false, ultimo = 0;
const mede = () => { tela.width = innerWidth; tela.height = innerHeight; };
mede();
function lanca(x = innerWidth*(.1 + Math.random()*.8)) {
  const alvo = innerHeight*(.1 + Math.random()*.4);
  foguetes.push({ x, y: innerHeight - 30, vx: (Math.random()-.5)*70, alvo, v: innerHeight*.95 });
  if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }
}
function explode(x, y) {
  estouro();
  const cor = Math.random()*360, forma = ["bola","anel","coracao","estrela"][Math.random()*4|0], n = 84, F = 130 + Math.random()*130;
  for (let i = 0; i < n; i++) {
    const a = i/n*Math.PI*2; let vx = Math.cos(a), vy = Math.sin(a);
    if (forma === "bola") { const r = Math.sqrt(Math.random()); vx *= r; vy *= r; }
    if (forma === "coracao") { vx = Math.sin(a)**3; vy = -(13*Math.cos(a) - 5*Math.cos(2*a) - 2*Math.cos(3*a) - Math.cos(4*a))/16; }
    if (forma === "estrela") { const r = .55 + .45*Math.cos(5*a); vx *= r; vy *= r; }
    brilhos.push({ x, y, vx: vx*F*1.5, vy: vy*F*1.5, vida: 1, gasta: .5 + Math.random()*.25, h: cor + (i%2)*45, t: 4 + Math.random()*3 });
  }
}
function quadro(agora) {
  const dt = Math.min(.04, (agora - ultimo)/1000); ultimo = agora;
  ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 1; ctx.fillStyle = "rgba(0,0,0,.13)"; ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.globalCompositeOperation = "source-over";
  foguetes = foguetes.filter(f => {
    f.y -= f.v*dt; f.x += f.vx*dt; ctx.fillStyle = "#ffe9a0"; ctx.fillRect(f.x-2, f.y, 4, 12);
    if (f.y <= f.alvo) { explode(f.x, f.y); return false; } return true;
  });
  brilhos = brilhos.filter(p => {
    const freio = Math.exp(-1.6*dt); p.vx *= freio; p.vy = p.vy*freio + 55*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vida -= p.gasta*dt;
    if (p.vida <= 0) return false;
    ctx.globalAlpha = Math.min(1, p.vida*1.8); ctx.fillStyle = `hsl(${p.h},100%,${Math.random() > .85 ? 95 : 62}%)`; ctx.fillRect(p.x, p.y, p.t, p.t); return true;
  });
  if (foguetes.length || brilhos.length) requestAnimationFrame(quadro);
  else { ctx.clearRect(0, 0, tela.width, tela.height); rodando = false; }
}
let agenda = [];
function show(seg = 6) {
  audio(); agenda.forEach(clearTimeout); agenda = [];
  const passo = 260;
  document.body.classList.add("show");
  agenda.push(setTimeout(() => document.body.classList.remove("show"), seg*1000 + 2500));
  for (let t = 0; t < seg*1000; t += passo) agenda.push(setTimeout(() => { lanca(); lanca(); }, t + Math.random()*150));
}
$("#mais-fogos").onclick = () => show(4);

// ---------- Explorer ----------
const exp = (id, titulo, ico, tarefas, grupos) => desk.insertAdjacentHTML("beforeend", `<section class="janela window explorer" id="${id}" data-titulo="${titulo}" data-i="${ico}" hidden>
  <div class="menus"><button data-menu="arquivo">Arquivo</button><button data-menu="exibir">Exibir</button><button data-menu="ajuda">Ajuda</button></div>
  <div class="ferramentas"><button data-volta ${id === "computador" ? "disabled" : ""}>${svg("voltar")}Voltar</button><button data-volta ${id === "computador" ? "disabled" : ""} aria-label="Acima">${svg("acima")}</button></div>
  <div class="endereco">Endereço<div>${svg(ico)}${titulo}</div></div>
  <div class="divide"><div class="painel">
    <div class="tarefa"><h4>${tarefas[0]}</h4><div>${tarefas[1].map(([t, i, d]) => `<button ${d}>${svg(i)}<span>${t}</span></button>`).join("")}</div></div>
    <div class="tarefa"><h4>Outros locais</h4><div>${[["Meu computador","pc","computador"],["Meus documentos","docs","docs"],["Minhas imagens","imagens","imagens"],["Painel de controle","painel","painel"]].filter(o => o[2] !== id).map(o => `<button data-abre="${o[2]}">${svg(o[1])}<span>${o[0]}</span></button>`).join("")}</div></div>
    <div class="tarefa"><h4>Detalhes</h4><div><b>${titulo}</b><br>Pasta do sistema</div></div>
  </div><div class="itens">${grupos.map(([t, itens]) => (t ? `<h3>${t}</h3>` : "") + `<section>${itens.map(([n, i, d, f]) => `<button class="item ${f || ""}" ${d}>${svg(i)}<span>${n}</span></button>`).join("")}</section>`).join("")}</div></div>
</section>`);
const nomeGif = g => g.replace("epoca/", "") + ".gif";
exp("computador", "Meu computador", "pc", ["Tarefas do sistema", [["Alterar uma configuração","painel",'data-abre="painel"'],["Soltar fogos","foguete",'data-acao="fogos"']]], [
  ["Arquivos armazenados neste computador", [["Meus documentos","docs",'data-abre="docs"'],["Minhas imagens","imagens",'data-abre="imagens"']]],
  ["Unidades de disco rígido", [["Disco local (C:)","hd",'data-acao="disco"']]],
  ["Dispositivos com armazenamento removível", [["Disquete de 3½ (A:)","disquete",'data-acao="disquete"']]]]);
exp("docs", "Meus documentos", "docs", ["Tarefas de arquivo e pasta", [["Abrir a cartinha","email",'data-abre="carta"'],["Tocar a música","musica",'data-abre="player"']]], [
  ["", [["Minhas imagens","imagens",'data-abre="imagens"'],["cartinha.eml","email",'data-abre="carta"'],["contagem_2027.exe","relogio",'data-abre="contagem"'],["valsa_da_despedida.mid","musica",'data-abre="player"'],["conversas do mensageiro","msn",'data-abre="contatos"'],["obra_de_arte.bmp","paint",'data-abre="paint"'],["metas_2027.txt","arquivo",'data-acao="metas"']]]]);
exp("imagens", "Minhas imagens", "imagens", ["Tarefas de imagem", [["Colar GIFs na cartinha","email",'data-abre="carta"']]], [
  ["", GIFS.map(g => [nomeGif(g), g, `data-gif="${g}"`, "foto"])]]);
exp("painel", "Painel de controle", "painel", ["Painel de controle", [["Voltar GIFs originais","imagens",'data-acao="gifs"']]], [
  ["Escolha uma opção", [["Ligar ou desligar os efeitos","brilho",'data-acao="efeitos"'],["Ligar ou desligar o som","audio",'data-acao="som"'],["Vídeo: temas e plano de fundo","tela",'data-abre="video"'],["Protetor de tela","monitor",'data-acao="descanso"']]]]);
exp("rede", "Meus locais de rede", "rede", ["Tarefas de rede", [["Abrir o Mensageiro","msn",'data-abre="contatos"']]], [
  ["Internet", [["Conexão discada (56 kbps)","rede",'data-acao="discada"'],["Mensageiro","msn",'data-abre="contatos"']]]]);
exp("lixeira", "Lixeira", "lixeira", ["Tarefas da Lixeira", [["Esvaziar a Lixeira","lixeira",'data-acao="esvaziar"']]], [
  ["", ["boletos_de_2026.xls","preguica.exe","corrente_repasse_para_10_amigos.eml","dieta_segunda_feira_v14_final.doc"].map(n => [n, "arquivo", 'data-acao="lixo"'])]]);

function msg(titulo, texto, ico = "info") {
  const m = $("#msg"); m.querySelector(".title-bar-text").textContent = titulo; m.dataset.titulo = titulo;
  m.querySelector("i").innerHTML = svg(ico); m.querySelector("i").className = ICO[ico] || XPI.has(ico) ? "" : "grande"; m.querySelector("p").textContent = texto;
  $("#tarefas [data-j=msg]")?.remove(); delete pos.msg; abre("msg"); m.querySelector(".ok").focus(); sistema(ico === "erro" ? "erro" : "balao");
}
const ACOES = {
  fogos: () => show(5), descanso: () => descansa(), efeitos: () => $("#efeitos").click(), som: () => $("#som").click(),
  gifs: () => { $("#limpar").click(); msg("Minhas imagens", "Os GIFs originais voltaram para a cartinha."); },
  disco: () => msg("Disco local (C:)", "O disco está cheio de lembranças de 2026.\nLibere espaço para 2027.", "erro"),
  disquete: () => msg("Insira um disco", "Insira um disco na unidade A:", "erro"),
  discada: () => msg("Conexão discada", "Linha ocupada.\nAlguém está no telefone. Tente de novo depois da meia-noite, que é mais barato.", "rede"),
  metas: () => msg("metas_2027.txt", "1. Ser feliz\n2. Beber água\n3. Responder as cartinhas", "arquivo"),
  lixo: () => msg("Lixeira", "Deixe isso em 2026!", "erro"),
  esvaziar: () => { $$("[data-ico=lixeira] img,#lixeira .titulo img,[data-j=lixeira] img").forEach(i => i.src = "icones/lixeiravazia.png"); $("#lixeira .itens").innerHTML = "<section>A Lixeira está vazia. 2027 começa limpinho.</section>"; },
  ajuda: () => msg("Ajuda e suporte", "Clique na cartinha para abrir.\nNos ícones, dê dois cliques.\nNa carta, cole GIFs do álbum e arraste."),
  sobre: () => msg("Sobre", "Windows XP, Edição Réveillon\nFeito com carinho para a virada de 2027.", "bandeira"),
  logoff: () => { para(); sistema("sair"); $("#aviso").hidden = true; mostraLogin(); },
  sair: () => { document.body.classList.add("cinza"); $("#sair").hidden = false; $("#sair [data-acao=desligar]").focus(); },
  cancelar: () => { document.body.classList.remove("cinza"); $("#sair").hidden = true; },
  espera: () => { ACOES.cancelar(); descansa(); },
  desligar: () => { $("#login").hidden = true; ACOES.cancelar(); para(); sistema("sair"); $("#fimdeano").hidden = false; $("#fimdeano").focus(); },
  reiniciar: () => { ACOES.cancelar(); para(); $$(".janela:not([hidden])").forEach(j => fecha(j.id)); liga(); }
};

// ---------- Janelas ----------
let z = 10, passoJ = 0;
const pos = {};
function foco(j) {
  if (j) j.style.zIndex = ++z;
  $$(".janela").forEach(o => o.classList.toggle("fora", o !== j));
  $$("#tarefas button").forEach(b => { if (b.classList.toggle("ativa", !!j && b.dataset.j === j.id)) b.classList.remove("pisca"); });
}
const focoTopo = () => foco($$(".janela:not([hidden])").sort((a, b) => b.style.zIndex - a.style.zIndex)[0]);
function prende(j) {
  if (j.classList.contains("max")) return;
  j.style.left = Math.max(0, Math.min(desk.clientWidth - j.offsetWidth, j.offsetLeft)) + "px";
  j.style.top = Math.max(0, Math.min(desk.clientHeight - 30, j.offsetTop)) + "px";
}
function fechaMenus() {
  $("#menu").hidden = true; $("#iniciar").setAttribute("aria-expanded", false); $("#contexto").hidden = true;
  $$(".menus .ativo").forEach(b => b.classList.remove("ativo"));
}
function minimiza(j) { j.hidden = true; focoTopo(); }
function maximiza(j) {
  const m = j.classList.toggle("max"), b = j.querySelector(".g"); b.setAttribute("aria-label", m ? "Restore" : "Maximize"); b.title = m ? "Restaurar" : "Maximizar"; prende(j);
}
function abre(id) {
  const j = $("#" + id); fechaMenus();
  if (id === "carta") $("#aviso").hidden = true;
  j.hidden = false;
  if (!pos[id]) {
    const d = id === "carta" || id === "msg" ? 0 : 24*(passoJ++ % 6) - 48;
    j.style.left = Math.max(0, (desk.clientWidth - j.offsetWidth)/2 + d) + "px";
    j.style.top = Math.max(0, (desk.clientHeight - j.offsetHeight)/2 + d) + "px"; pos[id] = true;
  }
  prende(j);
  if (!$(`#tarefas [data-j=${id}]`)) {
    const b = document.createElement("button"); b.dataset.j = id; b.innerHTML = svg(j.dataset.i) + "<span></span>"; b.lastChild.textContent = j.dataset.titulo;
    b.onclick = () => { if (!j.hidden && b.classList.contains("ativa")) minimiza(j); else abre(id); };
    $("#tarefas").append(b);
  }
  foco(j);
}
function fecha(id) {
  $("#" + id).hidden = true; $(`#tarefas [data-j=${id}]`)?.remove();
  if (id === "carta") guarda(); if (id === "player") { para(); capaP(""); } dispatchEvent(new CustomEvent("fechou", { detail: id }));
  focoTopo();
}
$$(".janela").forEach(j => {
  const t = document.createElement("div"), fixa = !j.querySelector(".menus") || "fixa" in j.dataset; t.className = "titulo title-bar";
  t.innerHTML = `${svg(j.dataset.i)}<div class="title-bar-text">${j.dataset.titulo}</div><div class="title-bar-controls"><button class="m" aria-label="Minimize" title="Minimizar"></button>${fixa ? "" : '<button class="g" aria-label="Maximize" title="Maximizar"></button>'}<button class="x" aria-label="Close" title="Fechar"></button></div>`;
  j.prepend(t); j.setAttribute("role", "dialog"); j.setAttribute("aria-label", j.dataset.titulo);
  t.querySelector(".m").onclick = () => minimiza(j);
  t.querySelector(".x").onclick = () => fecha(j.id);
  if (!fixa) { t.querySelector(".g").onclick = () => maximiza(j); t.ondblclick = e => { if (!e.target.closest("button")) maximiza(j); }; }
  j.addEventListener("pointerdown", () => foco(j));
  t.addEventListener("pointerdown", e => {
    if (e.target.closest("button") || j.classList.contains("max")) return;
    t.setPointerCapture(e.pointerId); const dx = e.clientX - j.offsetLeft, dy = e.clientY - j.offsetTop;
    t.onpointermove = m => { j.style.left = m.clientX - dx + "px"; j.style.top = m.clientY - dy + "px"; prende(j); };
    t.onpointerup = t.onpointercancel = () => t.onpointermove = null;
  });
});
$$(".janela .ok").forEach(b => b.onclick = () => fecha(b.closest(".janela").id));

// Ícones: um clique seleciona, dois abrem (no toque ou no teclado, um só basta)
function executa(b) {
  fechaMenus();
  if (b.dataset.gif) msg(nomeGif(b.dataset.gif), nomeGif(b.dataset.gif), b.dataset.gif);
  else if (b.dataset.abre) abre(b.dataset.abre);
  else if (b.dataset.acao) ACOES[b.dataset.acao]();
}
let toque = false;
addEventListener("pointerdown", e => toque = e.pointerType === "touch", true);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-abre],[data-acao],[data-gif]");
  if (b) {
    if (b.closest("#icones,.itens") && !toque && e.detail === 1) { $$(".sel").forEach(s => s.classList.remove("sel")); b.classList.add("sel"); }
    else if (e.detail < 2 || b.closest("#icones,.itens") && e.detail === 2) executa(b);
    return;
  }
  if (e.target.closest("[data-todos]")) {
    const r = $("#menu").getBoundingClientRect(), P = [["Campo Minado","campo"],["Cartinha","carta"],["Contagem 2027","contagem"],["Windows Media Player","player"],["Mensageiro","contatos"],["Paint","paint"],["Painel de controle","painel"],["Propriedades de Vídeo","video"]];
    return flutua(r.right - 4, r.bottom - 260, [...P.map(([n, i]) => [n, () => abre(i)]), null, ["Protetor de tela", descansa], ["Soltar fogos", ACOES.fogos]]);
  }
  const v = e.target.closest("[data-volta]"); if (v) { fecha(v.closest(".janela").id); abre("computador"); }
  const m = e.target.closest("[data-menu]"); if (m) menuJanela(m);
});
function flutua(x, y, itens) {
  const c = $("#contexto"); c.replaceChildren(); c.hidden = false;
  itens.forEach(i => { if (!i) return c.append(document.createElement("hr")); const b = document.createElement("button"); b.textContent = i[0]; b.onclick = () => { fechaMenus(); i[1](); }; c.append(b); });
  c.style.left = Math.min(x, innerWidth - c.offsetWidth - 2) + "px"; c.style.top = Math.max(0, Math.min(y, innerHeight - c.offsetHeight - 2)) + "px";
}
const MENUS = {
  arquivo: j => [["Fechar", () => fecha(j.id)]],
  exibir: j => [["Minimizar", () => minimiza(j)], [j.classList.contains("max") ? "Restaurar" : "Maximizar", () => maximiza(j)]],
  ajuda: () => [["Ajuda e suporte", ACOES.ajuda], null, ["Sobre", ACOES.sobre]]
};
function menuJanela(b) {
  const r = b.getBoundingClientRect(); b.classList.add("ativo");
  flutua(r.left, r.bottom, MENUS[b.dataset.menu](b.closest(".janela")));
}
desk.addEventListener("contextmenu", e => {
  e.preventDefault(); fechaMenus(); if (e.target.closest(".janela")) return;
  flutua(e.clientX, e.clientY, [["Abrir a cartinha", () => abre("carta")], ["Soltar fogos", ACOES.fogos], null, ["Protetor de tela", descansa], ["Propriedades", () => abre("video")]]);
});
$("#iniciar").onclick = () => { const f = $("#menu").hidden; fechaMenus(); $("#menu").hidden = !f; $("#iniciar").setAttribute("aria-expanded", f); };
document.addEventListener("pointerdown", e => {
  if (!e.target.closest("#menu,#iniciar,#contexto")) fechaMenus();
  if (!e.target.closest("#icones button,.itens button")) $$(".sel").forEach(s => s.classList.remove("sel"));
  if (e.target === desk || e.target.id === "noite") foco(null);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { fechaMenus(); if (!$("#sair").hidden) ACOES.cancelar(); } });
addEventListener("resize", () => { mede(); $$(".janela:not([hidden])").forEach(prende); });

// ---------- Inicialização ----------
let fimBoot, fimAviso;
function liga() { $("#boot").hidden = false; clearTimeout(fimBoot); fimBoot = setTimeout(boasVindas, 3800); }
function boasVindas() { clearTimeout(fimBoot); $("#boot").hidden = true; mostraLogin(); }
$("#boot").onclick = boasVindas;
function mostraLogin() {
  $("#login").hidden = false; $("#login").classList.remove("entrando", "indo"); $("#dica-nome").hidden = $("#escolha").hidden = true;
  if (matchMedia("(hover:hover)").matches) $("#nome").focus();
}
// Nome e foto de quem entra: vão para o menu, o mensageiro e a cartinha
const PERFIS = ["pato", "gato", "cachorro", "peixe", "carro", "guitarra", "neve", "karate"];
const PADRAO = CARTA.para || "você";
let nomeUsuario = "", fotoUsuario = "pato", avisado = false;
try {
  nomeUsuario = localStorage.getItem("xp-nome") || ""; const f = localStorage.getItem("xp-foto"); if (PERFIS.includes(f)) fotoUsuario = f;
} catch {}
if (!nomeUsuario && PADRAO !== "você") nomeUsuario = PADRAO;
function aplicaPerfil() {
  const n = nomeUsuario || PADRAO;
  $$(".para").forEach(e => e.textContent = n);
  $("#menu .para").textContent = $("#quem").textContent = nomeUsuario || "Convidado";
  $(".virg").textContent = nomeUsuario ? ", " + nomeUsuario : "";
  $$(".eu").forEach(i => i.src = `perfil/${fotoUsuario}.jpg`);
  $$("#texto p").forEach((p, i) => p.textContent = CARTA.texto[i].replaceAll("{nome}", n));
  dispatchEvent(new Event("perfil"));
}
PERFIS.forEach(p => {
  const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Imagem: " + p); b.innerHTML = `<img src="perfil/${p}.jpg" alt="">`;
  b.onclick = () => { fotoUsuario = p; try { localStorage.setItem("xp-foto", p); } catch {} aplicaPerfil(); $("#escolha").hidden = true; $("#nome").focus(); };
  $("#escolha div").append(b);
});
$("#avatar").onclick = () => { $("#dica-nome").hidden = true; $("#escolha").hidden = !$("#escolha").hidden; };
$("#nome").value = nomeUsuario;
$("#nome").oninput = e => { $("#quem").textContent = e.target.value.trim() || "Convidado"; $("#dica-nome").hidden = true; };
$("#conta").onsubmit = e => {
  e.preventDefault(); if ($("#login").classList.contains("indo")) return;
  const n = $("#nome").value.trim().replace(/\s+/g, " ");
  if (!n && !avisado) { avisado = true; $("#escolha").hidden = true; $("#dica-nome").hidden = false; sistema("balao"); return $("#nome").focus(); }
  nomeUsuario = n; try { localStorage.setItem("xp-nome", n); } catch {}
  $("#dica-nome").hidden = $("#escolha").hidden = true; aplicaPerfil(); $("#quem").textContent = n || "Convidado";
  $("#login").classList.add("indo"); $("#nome").blur(); sistema("entrar");
  setTimeout(() => $("#login").classList.add("entrando"), 800);
  setTimeout(() => {
    $("#login").hidden = true;
    clearTimeout(fimAviso); fimAviso = setTimeout(() => { if ($("#carta").hidden) { $("#aviso").hidden = false; sistema("balao"); } }, 1800);
  }, 2000);
};
$("#aviso").onclick = () => abre("carta");

// ---------- Cartinha ----------
$$(".de").forEach(e => e.textContent = CARTA.de);
CARTA.texto.forEach((t, i) => { const p = document.createElement("p"); p.style.animationDelay = .4 + i*.5 + "s"; $("#texto").append(p); });
aplicaPerfil();
const CHAVE = "cartinha-gifs";
let adesivos;
try { adesivos = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
if (!Array.isArray(adesivos)) adesivos = structuredClone(CARTA.gifs);
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(adesivos)); } catch {} };
function cola(a, atraso = 0) {
  const f = $("#folha"), i = new Image(); i.className = "adesivo"; i.src = a.img || `gifs/${a.gif}.gif`; i.alt = ""; i.draggable = false;
  i.style.cssText = `left:${a.x}%;top:${a.y}px;--g:${a.giro || 0}deg;animation-delay:${atraso}s`;
  i.onpointerdown = e => {
    e.preventDefault(); i.setPointerCapture(e.pointerId);
    const r = f.getBoundingClientRect(), dx = e.clientX - r.left - f.clientLeft - a.x/100*f.clientWidth, dy = e.clientY - r.top - f.clientTop - a.y;
    i.onpointermove = m => {
      const q = f.getBoundingClientRect();
      a.x = Math.max(3, Math.min(97, (m.clientX - q.left - f.clientLeft - dx)/f.clientWidth*100));
      a.y = Math.max(15, Math.min(f.clientHeight - 15, m.clientY - q.top - f.clientTop - dy));
      i.style.left = a.x + "%"; i.style.top = a.y + "px";
    };
    i.onpointerup = i.onpointercancel = () => { i.onpointermove = null; salva(); };
  };
  i.ondblclick = () => { adesivos = adesivos.filter(o => o !== a); i.remove(); salva(); };
  f.append(i);
}
function colaTodos() { $$(".adesivo").forEach(a => a.remove()); adesivos.forEach((a, i) => cola(a, .5 + i*.25)); }
GIFS.forEach(g => {
  const b = document.createElement("button"); b.setAttribute("aria-label", "Colar " + g); b.innerHTML = `<img src="gifs/${g}.gif" alt="">`;
  b.onclick = () => {
    const r = $("#rolagem"), a = { gif: g, x: 12 + Math.random()*76, y: r.scrollTop + r.clientHeight*(.2 + Math.random()*.6), giro: Math.random()*40 - 20 | 0 };
    adesivos.push(a); cola(a); salva(); if (audio()) nota(midi(84), ac.currentTime, .15);
  };
  $("#lista").append(b);
});
$("#limpar").onclick = () => { adesivos = structuredClone(CARTA.gifs); try { localStorage.removeItem(CHAVE); } catch {} colaTodos(); };
let abrindo;
$("#envelope").onclick = () => {
  if (abrindo) return;
  $("#palco").classList.add("abrindo"); tela.style.zIndex = ""; plim(); show(7);
  abrindo = setTimeout(() => { $("#palco").hidden = true; $("#leitura").hidden = false; $("#rolagem").scrollTop = 0; colaTodos(); }, 1900);
};
function guarda() { clearTimeout(abrindo); abrindo = null; $("#palco").classList.remove("abrindo"); $("#palco").hidden = false; $("#leitura").hidden = true; }
$("#guardar").onclick = guarda;

// ---------- Rastro do mouse (cursor-effects) ----------
function rotulos() {
  for (const [id, off, nome] of [["#efeitos", calmo, "Efeitos"], ["#som", mudo, "Som"]]) {
    const b = $(id), t = `${nome}: ${off ? "desligado" : "ligado"}`; b.classList.toggle("desl", off); b.title = t; b.setAttribute("aria-label", t);
  }
}
let rastro;
function efeitos() {
  document.documentElement.classList.toggle("calmo", calmo);
  rotulos();
  rastro?.destroy(); rastro = null;
  if (calmo || !window.cursoreffects) return;
  // a biblioteca se desliga sozinha com "reduzir animações"; aqui vale a escolha feita no botão
  const original = window.matchMedia; window.matchMedia = () => ({ matches: false });
  try { rastro = new cursoreffects.fairyDustCursor({ fairySymbol: "*", colors: ["#ff4fa3", "#ffe04a", "#5fd8ff", "#ffffff"] }); } finally { window.matchMedia = original; }
}
$("#efeitos").onclick = () => { calmo = !calmo; try { localStorage.setItem("calmo", calmo); } catch {} efeitos(); };
efeitos();

// ---------- Protetor de tela ----------
let parado, inicioProt = 0;
function descansa() {
  const p = $("#protetor"), voam = ["cartinha","cartinha","cartinha","carinha","coracao","epoca/baloes","epoca/garrafa"];
  fechaMenus(); p.replaceChildren();
  for (let i = 0; i < 20; i++) {
    const m = new Image(), d = 12 + i%3*6; m.src = `gifs/${voam[i%voam.length]}.gif`; m.alt = "";
    m.style.cssText = `left:${20 + i*37%130}vw;top:${-30 - i*23%50}vh;animation-duration:${d}s;animation-delay:-${i*5%d}s`;
    p.append(m);
  }
  p.hidden = false; inicioProt = Date.now();
}
function mexeu() {
  if (!$("#protetor").hidden && Date.now() - inicioProt > 700) { $("#protetor").hidden = true; $("#protetor").replaceChildren(); }
  clearTimeout(parado);
  // não interrompe quem está lendo a carta nem a virada do ano
  parado = setTimeout(() => !calmo && $("#carta").hidden && Math.abs(VIRADA - Date.now()) > 3e5 ? descansa() : mexeu(), 60000);
}
["pointermove","pointerdown","keydown"].forEach(e => addEventListener(e, mexeu)); 

// ---------- Relógio, contagem e avisos ----------
const VIRADA = new Date(2027, 0, 1).getTime(), dois = n => String(n).padStart(2, "0");
let antes = Date.now() < VIRADA;
function tique() {
  const d = new Date(), s = Math.max(0, Math.ceil((VIRADA - d)/1000));
  $("#relogio").textContent = dois(d.getHours()) + ":" + dois(d.getMinutes());
  [s/86400, s/3600%24, s/60%60, s%60].forEach((v, i) => $$("#lcd b")[i].textContent = dois(Math.floor(v)));
  if (!s) { $("#falta").textContent = "FELIZ 2027!!!"; if (antes) { antes = false; clearTimeout(fimBoot); ["#boot","#login","#protetor"].forEach(q => $(q).hidden = true); abre("contagem"); show(20); } }
}
tique(); setInterval(tique, 1000);
$("#fimdeano").onclick = () => { $("#fimdeano").hidden = true; liga(); };
$(".remete").textContent = "De: " + CARTA.de;
mexeu();
liga();
