"use strict";
// ---------- Mensageiro (contatos de mentirinha, respostas automáticas) ----------
const guardado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const cria = (tag, classe = "", texto = "") => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };

const rosto = d => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><radialGradient id="a" cx=".35" cy=".3"><stop offset="0" stop-color="#fffbb0"/><stop offset=".6" stop-color="#ffd42a"/><stop offset="1" stop-color="#e89a00"/></radialGradient></defs><circle cx="12" cy="12" r="10.500" fill="url(#a)" stroke="#a86400"/><g fill="none" stroke="#5a3200" stroke-width="1.700" stroke-linecap="round">${d}</g></svg>`);
const OLHOS = '<path d="M8.500 8v2M15.500 8v2"/>';
const EMO = {
  ":)": rosto(OLHOS + '<path d="M7 14q5 5 10 0"/>'), ":d": rosto(OLHOS + '<path d="M6.500 13h11q-1 6-5.500 6t-5.500-6z" fill="#fff"/>'), ";)": rosto('<path d="M8.500 8v2M14 9.500h3.500M7 14q5 5 10 0"/>'),
  ":p": rosto(OLHOS + '<path d="M7 13.500h10"/><path d="M11 14v4q2.500 2 4 0v-4" fill="#f55" stroke="#a22"/>'), ":(": rosto(OLHOS + '<path d="M7.500 17q4.500-5 9 0"/>'), ":o": rosto(OLHOS + '<circle cx="12" cy="16" r="2.500" fill="#7a2b00"/>'),
  ":'(": rosto(OLHOS + '<path d="M7.500 17q4.500-5 9 0"/><path d="M17 11v5" stroke="#28f" stroke-width="3"/>'), "(h)": rosto('<path d="M4 8h16l-1 4h-5l-2-3-2 3H5z" fill="#111" stroke="#111"/><path d="M8 16q4 3 8 0"/>'),
  "(l)": "gifs/coracao.gif", "(k)": "gifs/beijos.gif", "(*)": "gifs/estrela.gif", "(b)": "gifs/brinde.gif", "(gato)": "gifs/gatinho.gif", "(bf)": "gifs/borboleta.gif", "(balao)": "gifs/globo.gif", "(fogos)": "gifs/fogos.gif",
  ...guardado("xp-emo", {})
};
$("#ico-emo").src = EMO[":)"];
// Texto com emoticons; "doido" troca letras por letrinhas coloridas, como nos plugins da época
const LETRAS = { m: 0, s: 1, t: 2, a: 3, o: 4 };
function rico(texto, doido) {
  const f = document.createDocumentFragment(), r = new RegExp("(" + Object.keys(EMO).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "i");
  texto.split(r).forEach((t, i) => {
    if (i % 2) { const g = new Image(); g.src = EMO[t.toLowerCase()]; g.alt = t; return f.append(g); }
    if (!doido) return f.append(t);
    [...t].forEach(l => { const k = LETRAS[l.toLowerCase()]; f.append(k === undefined ? l : cria("span", "l" + k, l)); });
  });
  return f;
}

const ESTADOS = { online: "Online", ocupado: "Ocupado", volto: "Volto logo", ausente: "Ausente", telefone: "Ao telefone", almoco: "Em horário de almoço", offline: "Offline" };
const boneco = e => `<svg class="boneco" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 23q0-10 9-10t9 10z" fill="${{ online: "#4cb52e", offline: "#a9a9a9" }[e] || "#6fae5a"}" stroke="#3a5a34"/><circle cx="12" cy="7.500" r="5.500" fill="${e === "offline" ? "#c4c4c4" : "#8fdc6d"}" stroke="#3a5a34"/>${/online|offline/.test(e) ? "" : /ocupado|telefone/.test(e) ? '<circle cx="18" cy="18" r="5.500" fill="#d42a1a" stroke="#fff"/><path d="M15 18h6" stroke="#fff" stroke-width="2"/>' : '<circle cx="18" cy="18" r="5.500" fill="#f79a1c" stroke="#fff"/><path d="M18 15v3h2.500" stroke="#fff" stroke-width="1.500" fill="none"/>'}</svg>`;

const CONTATOS = [
  { id: "dono", grupo: "Amigos", nome: CARTA.de, nick: `${CARTA.de} (l) 2027 chegando!!!`, recado: "abre a cartinha que eu te mandei", foto: "gifs/gatinho.gif", estado: "online", cor: "#000080", fonte: "Comic Sans MS",
    falas: ["kkkkkkk", "tô ausente, fui ver os fogos (fogos)", "add seus gifs na carta :)", "bjos e feliz 2027!!! (b)", "manda um chamar atenção aí pra ver", "vc por aqui {nome}! (h)"] },
  { id: "gatinha", grupo: "Amigos", nome: "GaTiNhA_2OO3", nick: "°º¤ø GaTiNhA_2OO3 ø¤º° (k)", recado: "miguxos s2 forever", foto: "perfil/gato.jpg", estado: "ausente", cor: "#d01ca0", fonte: "Comic Sans MS", doido: true,
    falas: ["oiee {nome} tudu bem? :D", "naum acreditu!!! :o", "te dolu mtu miguxu (l)", "add meu fotolog", "rsrsrs ;)", "meu irmaum quer usar o pc, ja volto :("] },
  { id: "skatista", grupo: "Amigos", nome: "sk8er_boy", nick: "sk8er_boy [formatando o pc]", recado: "se eu sumir foi a internet discada", foto: "perfil/karate.jpg", estado: "ocupado", cor: "#0a7a2a", fonte: "Impact",
    falas: ["fala ae {nome}", "blz", "to baixando uma musica, falta 3 horas :p", "bora campo minado?", "aff caiu a conexao", "flw vlw"] },
  { id: "vovo", grupo: "Família", nome: "Vovó Lourdes", nick: "Vovó Lourdes", recado: "COMO TIRA A LETRA GRANDE", foto: "perfil/peixe.jpg", estado: "online", cor: "#800000", fonte: "Times New Roman",
    falas: ["OI MEU BEM", "VOCE JA COMEU? :)", "FELIZ ANO NOVO {nome} QUE DEUS TE ABENCOE (l)", "APERTEI UM BOTAO E SUMIU TUDO", "TEM LENTILHA NA GELADEIRA", "COMO DESLIGA ISSO"] },
  { id: "dj", grupo: "Amigos", nome: "DJ Virada", nick: "(*) DJ Virada - só as melhores (*)", recado: "", foto: "perfil/guitarra.jpg", estado: "offline", cor: "#5a00c8", fonte: "Verdana",
    falas: ["tuts tuts tuts", "te mandei uma musica, aceita ai", "essa toca na virada (h)", "qual musica vc ta ouvindo?", "aumenta o som!!!"] }
];
const REGRAS = [[/feliz|2027|ano novo/i, "feliz ano novo {nome}!!! (b)(fogos)"], [/cart(a|inha)/i, "a cartinha tá no meio da área de trabalho, clica nela (l)"], [/^(oi+e*|ol[aá]|e a[ií]|opa|bom dia|boa (tarde|noite))\b/i, "oieee {nome}! :D"], [/tchau|flw|falou|xau|vou sair/i, "já vai?? :( bjosss"], [/k{3,}|rsrs|haha/i, "kkkkkkkkkk :d"], [/te amo|saudade|(\(l\))/i, "own (l)(k)"], [/m[uú]sica|som\b/i, "põe no Media Player que aparece no seu nome"]];
CONTATOS.forEach(c => { c.log = cria("div"); c.vez = 0; c.juntos = [c]; });
const contato = id => CONTATOS.find(c => c.id === id);
let atual = CONTATOS[0], meuEstado = "online", fundoM = guardado("xp-fundo-m", ""), fonteM = guardado("xp-fonte", { f: "Tahoma", c: "#000000", doido: false }), trocas = [], ultimoChamado = 0;
const agoraM = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const comNome = t => t.replaceAll("{nome}", nomeUsuario || "miguxo");
const nick = () => $("#apelido").value.trim() || nomeUsuario || "Convidado";
const desceM = c => { if (c === atual) $("#papo").scrollTop = 1e6; };
const visivel = c => c === atual && !$("#msn").hidden;

function linha(c, no) { c.log.append(no); desceM(c); return no; }
const avisoM = (c, t) => linha(c, cria("p", "av", t));
function fala(c, quem, texto, est) {
  const p = cria("p"), s = cria("small"), m = cria("span", "m"); s.append(rico(quem), " diz:"); m.append(rico(texto, est.doido)); m.style.color = est.cor || est.c; m.style.fontFamily = `"${est.fonte || est.f}",Tahoma,sans-serif`;
  p.append(s, m); linha(c, p);
}
function recebe(c, texto, de = c) {
  texto = comNome(texto); fala(c, de.nick, texto, de); c.ultima = `Última mensagem recebida em ${new Date().toLocaleDateString("pt-BR")} às ${agoraM()}.`; rodape(); sistema("msn");
  if (!visivel(c)) { toast(c, "diz: " + texto); $("#tarefas [data-j=msn]")?.classList.add("pisca"); }
}
function rodape() { $("#digitando").textContent = atual.digita ? `${atual.digita} está digitando uma mensagem...` : atual.ultima || "Respostas automáticas: ninguém lê esta conversa."; }
function responde(c, texto, de = c, espera = 1100 + Math.random()*1500) {
  clearTimeout(c.t); c.t = setTimeout(() => { c.digita = de.nome; rodape(); c.t = setTimeout(() => { c.digita = ""; recebe(c, texto, de); }, espera); }, 500);
}
function conversa(c) {
  if (c !== atual) { atual = c; paraCam(); }
  if (!c.log.childElementCount) { linha(c, cria("p", "dica", "Nunca informe sua senha em uma conversa. Este contato responde sozinho.")); if (c.estado !== "offline") responde(c, c.id === "dono" ? "oieee {nome}!! já viu a cartinha que te mandei? (l)" : c.falas[c.vez++]); }
  $("#papo").replaceChildren(c.log); $("#foto-c").src = c.foto; $("#para-quem").replaceChildren(rico(c.nick), c.recado ? cria("i", "", " - " + c.recado) : "", ` (${ESTADOS[c.estado]})`);
  const t = c.nome + " - Conversa", j = $("#msn"); j.dataset.titulo = t; j.querySelector(".title-bar-text").textContent = t; j.setAttribute("aria-label", t); const b = $("#tarefas [data-j=msn] span"); if (b) b.textContent = t;
  abre("msn"); rodape(); desceM(c); if (!toque) $("#recado").focus();
}

// Avisos "acabou de entrar", empilhados como no original
function toast(c, texto) {
  const t = cria("div", "toast"), x = cria("button", "x", "✕"), b = cria("button", "abre-t"), g = new Image(), s = cria("span"); x.setAttribute("aria-label", "Fechar aviso"); g.src = c.foto; g.alt = "";
  const n = cria("b"); n.append(rico(c.nick)); s.append(n, " ", rico(texto)); b.append(g, s); t.append(cria("p", "", "Mensageiro"), x, b); t.firstChild.insertAdjacentHTML("afterbegin", svg("borboleta"));
  x.onclick = () => t.remove(); b.onclick = () => { t.remove(); conversa(c); };
  $("#toasts").append(t); while ($("#toasts").childElementCount > 4) $("#toasts").firstChild.remove(); setTimeout(() => t.remove(), 6000);
}
function muda(c, e) {
  const antes = c.estado; c.estado = e; listaM(); if (c === atual && !$("#msn").hidden) $("#para-quem").lastChild.textContent = ` (${ESTADOS[e]})`;
  if (antes === "offline" && e !== "offline" && !$("#contatos").hidden) { toast(c, "acabou de entrar."); sistema("msn"); }
}

// Lista de contatos
function listaM() {
  const busca = $("#busca").value.toLowerCase(), l = $("#lista-m"), fechados = $$("#lista-m details:not([open])").map(d => d.dataset.g); l.replaceChildren();
  const todos = CONTATOS.filter(c => (c.nick + c.nome).toLowerCase().includes(busca));
  [["Amigos", c => c.grupo === "Amigos" && c.estado !== "offline"], ["Família", c => c.grupo === "Família" && c.estado !== "offline"], ["Offline", c => c.estado === "offline"]].forEach(([g, f]) => {
    const d = cria("details"), v = todos.filter(f); d.dataset.g = g; d.open = !fechados.includes(g); d.append(cria("summary", "", `${g} (${v.length})`));
    v.forEach(c => { const b = cria("button", "contato"), s = cria("span"); b.innerHTML = boneco(c.estado); s.append(rico(c.nick)); if (c.estado !== "online" && c.estado !== "offline") s.append(` (${ESTADOS[c.estado]})`); if (c.recado) s.append(cria("i", "", " - " + c.recado)); b.append(s); b.title = "Dois cliques para conversar";
      b.onclick = e => { $$(".contato").forEach(o => o.classList.toggle("sel", o === b)); if (toque || e.detail !== 1) conversa(c); }; d.append(b); });
    if (!v.length) d.append(cria("p", "", "Ninguém aqui agora")); l.append(d);
  });
  if (!todos.length) l.replaceChildren(cria("p", "", "Nenhum contato encontrado"));
}
$("#busca").oninput = listaM;
function euM() {
  $("#estado").innerHTML = boneco(meuEstado); $("#estado").append(`(${meuEstado === "offline" ? "Aparecer offline" : ESTADOS[meuEstado]}) ▾`);
  const o = $("#ouvindo"); o.innerHTML = svg("musica"); o.append(musica ? `${FAIXAS[faixa].nome} - ${FAIXAS[faixa].autor}` : "Mostrar o que estou ouvindo"); o.classList.toggle("toca", !!musica);
}
const perfilM = () => { const n = guardado("xp-nick", {}); $("#apelido").value = n.de === nomeUsuario && n.nick ? n.nick : nomeUsuario || "Convidado"; };
$("#apelido").onchange = () => { guardar("xp-nick", { de: nomeUsuario, nick: $("#apelido").value.trim() }); perfilM(); };
$("#recado-p").value = guardado("xp-recado", ""); $("#recado-p").onchange = e => guardar("xp-recado", e.target.value);
[$("#apelido"), $("#recado-p")].forEach(i => i.onkeydown = e => { if (e.key === "Enter") i.blur(); });
addEventListener("perfil", perfilM); perfilM(); addEventListener("musica", euM);
$("#ouvindo").onclick = () => { if (musica) abre("player"); else { toca(); setTimeout(() => $("#contatos").hidden || responde(contato("dj").estado === "offline" ? CONTATOS[0] : contato("dj"), "adorei a música que vc tá ouvindo (h)"), 2500); } };
function meu(e) {
  const antes = meuEstado; if (e === antes) return; meuEstado = e; euM(); sistema(e === "offline" ? "sair" : "msn");
  if (antes === "offline") { const t = Date.now(); trocas = [...trocas, t].filter(x => t - x < 60000); if (trocas.length === 3) { trocas = []; responde(CONTATOS[0], "kkkk para de entrar e sair {nome}, eu já vi que vc tá aí :p"); } }
}
const abaixo = b => { const r = b.getBoundingClientRect(); return [r.left, r.bottom]; };
const menuEstado = () => Object.entries(ESTADOS).map(([k, n]) => [(k === meuEstado ? "✓ " : "") + (k === "offline" ? "Aparecer offline" : n), () => meu(k)]);
$("#estado").onclick = e => flutua(...abaixo(e.currentTarget), menuEstado());
Object.assign(MENUS, {
  "m-arquivo": j => [...menuEstado(), null, ["Fechar", () => fecha(j.id)]],
  "m-contatos": () => CONTATOS.map(c => [c.nome, () => conversa(c)]),
  "m-acoes": () => [["Entrar e sair várias vezes", () => { let n = 0; const t = setInterval(() => { meu(n % 2 ? "online" : "offline"); if (++n === 6) clearInterval(t); }, 450); }], ["Tocar música no meu nome", () => musica || toca()], ["Parar a música", para]]
});
let entrouM = false;
new MutationObserver(() => {
  if ($("#contatos").hidden || entrouM) return; entrouM = true; $("#entrando-m").hidden = false;
  setTimeout(() => { $("#entrando-m").hidden = true; sistema("msn"); }, 1500);
  setTimeout(() => muda(contato("dj"), "online"), 5000);
  // a clássica: entrar e sair até alguém reparar
  [16, 18, 20].forEach(s => { setTimeout(() => muda(contato("gatinha"), "offline"), s*1000); setTimeout(() => muda(contato("gatinha"), "online"), s*1000 + 900); });
  setTimeout(() => { const d = contato("dj"); if (!$("#contatos").hidden) oferece(d); }, 45000);
}).observe($("#contatos"), { attributes: true, attributeFilter: ["hidden"] });

// Enviar mensagem
function podeM() { if (meuEstado !== "offline") return true; avisoM(atual, "Você está aparecendo offline. Mude o seu status para enviar mensagens."); return false; }
function envia() {
  const t = $("#recado").value.trim(), c = atual; if (!t || !podeM()) return;
  fala(c, nick(), t, fonteM); $("#recado").value = ""; $("#emoticons").hidden = true;
  if (c.estado === "offline") return avisoM(c, `${c.nome} está offline e vai receber a mensagem quando entrar.`);
  const de = c.juntos[Math.random()*c.juntos.length|0], r = REGRAS.find(([x]) => x.test(t));
  responde(c, r && de.id !== "vovo" ? r[1] : de.falas[de.vez++ % de.falas.length], de);
}
$("#escreve").onsubmit = e => { e.preventDefault(); envia(); };
$("#recado").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); envia(); } };
const vestir = () => { Object.assign($("#recado").style, { color: fonteM.c, fontFamily: `"${fonteM.f}",Tahoma,sans-serif` }); $("#papo").className = fundoM; };
const mudaFonte = m => { Object.assign(fonteM, m); guardar("xp-fonte", fonteM); vestir(); };
vestir();

// Emoticons, inclusive os criados com GIF da pessoa
function gradeEmo() {
  const g = $("#emoticons div"); g.replaceChildren();
  Object.entries(EMO).forEach(([c, s]) => { const b = cria("button"), i = new Image(); b.type = "button"; b.title = c; b.setAttribute("aria-label", c); i.src = s; i.alt = ""; b.append(i); b.onclick = () => { $("#recado").value += c; $("#emoticons").hidden = true; $("#recado").focus(); }; g.append(b); });
}
gradeEmo();
$("#novo-emo").onclick = () => $("#gif-emo").click();
$("#gif-emo").onchange = e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  if (!f.type.startsWith("image/") || f.size > 400000) return msg("Emoticons", "Escolha uma imagem de até 400 KB.", "erro");
  const r = new FileReader(); r.onload = () => { $("#form-emo img").src = r.result; $("#form-emo").hidden = false; $("#form-emo input").focus(); }; r.readAsDataURL(f);
};
$("#form-emo").onsubmit = e => {
  e.preventDefault(); const k = $("#form-emo input").value.trim().toLowerCase(); if (!k) return $("#form-emo input").focus();
  const meus = guardado("xp-emo", {}); EMO[k] = meus[k] = $("#form-emo img").src; if (!guardar("xp-emo", meus)) msg("Emoticons", "O emoticon funciona agora, mas não coube na memória do navegador.");
  $("#form-emo").hidden = true; $("#form-emo input").value = ""; gradeEmo();
};

const treme = () => { const j = $("#msn"); j.classList.remove("treme"); void j.offsetWidth; j.classList.add("treme"); setTimeout(() => j.classList.remove("treme"), 800); };
function wink(c, g) {
  $("#wink")?.remove(); const w = cria("div"), i = new Image(); w.id = "wink"; i.src = `gifs/${g}.gif`; i.alt = ""; w.append(i); document.body.append(w); sistema("msn"); setTimeout(() => w.remove(), 2300);
}
// Transferência de arquivo no ritmo da internet discada (nada é enviado de verdade)
let envios = 0;
function transfere(c, arq, verbo, falha, fim) {
  const p = linha(c, cria("div", "envio")), t = cria("span"), b = cria("div", "barra-e"), i = cria("i"), x = cria("button", "elo", "Cancelar"); let n = 0; b.append(i); p.append(t, b, x);
  const passo = () => {
    n = Math.min(100, n + 3 + Math.random()*9); if (falha && n > 98) n = 99; i.style.width = n + "%"; t.textContent = `${verbo} ${arq}: ${n|0}% (${n > 80 ? "falta 1 minuto há 20 minutos" : `faltam ${Math.ceil((100 - n)*.9)} minutos`})`;
    if (falha && n === 99) return acabou(`A transferência de ${arq} falhou em 99%. A conexão caiu.`);
    if (n >= 100) { acabou(`Transferência de ${arq} concluída.`); return fim?.(); }
    p.t = setTimeout(passo, 450);
  }, acabou = m => { clearTimeout(p.t); b.remove(); x.remove(); t.textContent = m; desceM(c); };
  x.onclick = () => acabou(`Você cancelou a transferência de ${arq}.`); passo(); desceM(c);
}
function oferece(c) {
  const arq = "so_as_melhores_da_virada.mid", p = linha(c, cria("p", "av", `${c.nome} envia: ${arq} `)), s = cria("button", "elo", "Aceitar"), n = cria("button", "elo", "Recusar"), tira = () => { s.remove(); n.remove(); }; p.append(s, " ", n);
  s.onclick = () => { tira(); transfere(c, arq, "Recebendo", false, () => { abre("player"); toca(); }); }; n.onclick = () => { tira(); avisoM(c, `Você recusou ${arq}.`); responde(c, "poxa, demorei 3 dias pra baixar :("); };
  recebe(c, "aceita minha musica ai {nome}"); desceM(c);
}
// Jogo da velha dentro da conversa
function velha(c) {
  const LIN = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]], t = Array(9).fill(""), g = cria("div", "velha"); let fim = false, vez = true;
  const ganha = j => LIN.some(l => l.every(i => t[i] === j)), joga = (i, j) => { t[i] = j; g.children[i].textContent = j; g.children[i].dataset.j = j; };
  const acaba = () => { const v = ganha("X") ? "x" : ganha("O") ? "o" : t.every(Boolean) ? "e" : ""; if (!v) return false; fim = true; avisoM(c, { x: "Você ganhou o Jogo da Velha!", o: `${c.nome} ganhou o Jogo da Velha.`, e: "Deu velha! Ninguém ganhou." }[v]); responde(c, { x: "vc roubou!!! :o", o: "ganhei ganhei :D", e: "revanche?" }[v]); return true; };
  for (let i = 0; i < 9; i++) { const b = cria("button"); b.setAttribute("aria-label", "Casa " + (i + 1)); b.onclick = () => {
    if (fim || !vez || t[i]) return; joga(i, "X"); if (acaba()) return; vez = false;
    setTimeout(() => { const l = [...t.keys()].filter(k => !t[k]), ve = j => l.find(k => { t[k] = j; const r = ganha(j); t[k] = ""; return r; }); joga(ve("O") ?? (Math.random() < .75 ? ve("X") : undefined) ?? l[Math.random()*l.length|0], "O"); vez = !acaba(); }, 600);
  }; g.append(b); }
  avisoM(c, `${c.nome} aceitou o convite para o Jogo da Velha. Você é o X.`); linha(c, g);
}
// Webcam: a imagem fica só nesta tela, não vai para lugar nenhum
let camera = null, pedeCam = 0;
function paraCam() { pedeCam++; camera?.getTracks().forEach(t => t.stop()); camera = null; $("#cam").srcObject = null; $("#cam").hidden = true; }
async function ligaCam() {
  const c = atual; if (camera) { paraCam(); return avisoM(c, "Você desligou a webcam."); }
  const n = ++pedeCam; avisoM(c, "Abrindo a webcam. A imagem aparece só para você e não é enviada.");
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120, frameRate: 8 } });
    if (n !== pedeCam || $("#msn").hidden) return s.getTracks().forEach(t => t.stop());
    camera = s; $("#cam").srcObject = s; $("#cam").hidden = false; await $("#cam").play(); responde(c, "que imagem ruim kkkk parece tijolo :p");
  } catch { if (n === pedeCam) { paraCam(); avisoM(c, "Não foi possível abrir a webcam."); } }
}
addEventListener("fechou", e => { if (e.detail === "msn") { paraCam(); $("#emoticons").hidden = true; } });
["logoff", "desligar"].forEach(a => { const f = ACOES[a]; ACOES[a] = () => { paraCam(); f(); }; });

const BOTOES = {
  convidar: () => CONTATOS.filter(c => !atual.juntos.includes(c)).map(c => [c.nome, () => { if (c.estado === "offline") return avisoM(atual, `${c.nome} está offline.`); atual.juntos.push(c); avisoM(atual, `${c.nome} entrou na conversa.`); responde(atual, c.falas[0], c); }]),
  arquivos: () => ["valsa_da_despedida.mid", "fotos_da_praia_2003.zip", "papel_de_parede.bmp"].map(a => [a, () => { const c = atual; if (!podeM()) return; if (c.estado === "offline") return avisoM(c, `${c.nome} está offline.`); const f = envios++ % 2 === 0; transfere(c, a, "Enviando", f, () => responde(c, "chegou!!! valeu {nome} (l)")); }]),
  jogos: () => [["Jogo da Velha", () => { const c = atual; if (!podeM()) return; if (c.estado === "offline") return avisoM(c, `${c.nome} está offline.`); avisoM(c, "Você enviou um convite para o Jogo da Velha."); setTimeout(() => velha(c), 1000); }], ["Campo Minado", () => abre("campo")]],
  winks: () => [["Gatinho", "gatinho"], ["Coração", "coracao"], ["Beijos", "beijos"], ["Borboleta", "borboleta"], ["Brinde", "brinde"], ["Feliz 2027", "2027"]].map(([n, g]) => [n, () => { const c = atual; if (!podeM()) return; avisoM(c, `Você enviou um wink: ${n}`); wink(c, g); if (c.estado !== "offline" && Math.random() < .5) setTimeout(() => { if (!visivel(c)) return; avisoM(c, `${c.nome} enviou um wink para você.`); wink(c, "beijos"); }, 3500); }]),
  fundos: () => [["Nenhum", ""], ["Céu", "f-ceu"], ["Corações", "f-coracoes"], ["Estrelas", "f-estrelas"], ["Rosa miguxa", "f-rosa"]].map(([n, k]) => [(k === fundoM ? "✓ " : "") + n, () => { fundoM = k; guardar("xp-fundo-m", k); vestir(); }]),
  fonte: () => [...["Tahoma", "Comic Sans MS", "Impact", "Courier New", "Times New Roman"].map(f => [(f === fonteM.f ? "✓ " : "") + f, () => mudaFonte({ f })]), null, ...[["Preto", "#000000"], ["Azul", "#0000ff"], ["Rosa", "#e0159a"], ["Verde", "#008000"], ["Roxo", "#800080"]].map(([n, c]) => [(c === fonteM.c ? "✓ " : "") + n, () => mudaFonte({ c })]), null, [(fonteM.doido ? "✓ " : "") + "Letrinhas malucas", () => mudaFonte({ doido: !fonteM.doido })]]
};
$$("[data-m]").forEach(b => b.onclick = e => {
  const m = b.dataset.m; if (m !== "emoticons") $("#emoticons").hidden = true;
  if (m === "emoticons") $("#emoticons").hidden = !$("#emoticons").hidden;
  else if (m === "webcam") ligaCam();
  else if (m === "atencao") {
    const c = atual; if (!podeM()) return; if (Date.now() - ultimoChamado < 4000) return avisoM(c, "Você não pode chamar a atenção de alguém com tanta frequência.");
    ultimoChamado = Date.now(); avisoM(c, "Você acabou de chamar a atenção."); sistema("atencao"); treme();
    if (c.estado !== "offline" && Math.random() < .6) setTimeout(() => { avisoM(c, `${c.nome} acabou de chamar a sua atenção.`); sistema("atencao"); if (visivel(c)) treme(); }, 2600);
  } else flutua(...abaixo(b), BOTOES[m]());
});
listaM(); euM();

// ---------- Windows Media Player ----------
// Visualizações desenhadas para este projeto, no espírito das do player do XP
const tv = $("#barras"), tx = tv.getContext("2d"), LV = tv.width, AV = tv.height;
const espec = new Uint8Array(512), onda = new Uint8Array(1024), picos = Array(40).fill(0); let gotas = [], quadroV = 0, rodandoV = false;
const banda = i => { const a = 2 + i*i*.11 | 0; return Math.max(espec[a], espec[a + 1], espec[a + 2]) / 255; }; // graves à esquerda
const forca = () => (banda(6) + banda(12) + banda(18) + banda(24)) / 4;
function eco(gira, cresce, apaga) { // redesenha o quadro anterior torcido: o rastro hipnótico
  tx.save(); tx.globalCompositeOperation = "source-over"; tx.translate(LV/2, AV/2); tx.rotate(gira); tx.scale(cresce, cresce); tx.drawImage(tv, -LV/2, -AV/2); tx.restore();
  tx.fillStyle = `rgba(0,0,0,${apaga})`; tx.fillRect(0, 0, LV, AV);
}
const colunas = (cor, topo) => {
  tx.fillStyle = "#000"; tx.fillRect(0, 0, LV, AV); const w = LV/40;
  for (let i = 0; i < 40; i++) { const v = banda(i), h = v*AV*.86; picos[i] = Math.max(picos[i] - 1.6, h); tx.fillStyle = cor(i, h); tx.fillRect(i*w + 1, AV - h, w - 2, h); tx.fillStyle = topo; tx.fillRect(i*w + 1, AV - picos[i] - 4, w - 2, 3); }
};
const VIZ = [
  ["Ambiência: Redemoinho", () => {
    eco(.012, 1.025, .045); tx.lineWidth = 2.500; tx.globalCompositeOperation = "lighter";
    for (let v = 0; v < 3; v++) { tx.strokeStyle = `hsl(${quadroV*1.1 + v*110},100%,55%)`; tx.beginPath(); for (let i = 0; i <= 90; i++) { const a = i/90*Math.PI*2 + quadroV*.01*(v % 2 ? -1 : 1), r = 34 + v*26 + (onda[i%90*8] - 128)*.7 + forca()*40; tx.lineTo(LV/2 + Math.cos(a)*r*1.3, AV/2 + Math.sin(a)*r); } tx.stroke(); }
  }],
  ["Barras e ondas: Barras", () => { const g = tx.createLinearGradient(0, AV, 0, 0); g.addColorStop(0, "#0a4bd6"); g.addColorStop(.5, "#22c3e8"); g.addColorStop(1, "#c9f7ff"); colunas(() => g, "#fff"); }],
  ["Barras e ondas: Tempestade de fogo", () => {
    eco(0, 1.03, .08); tx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 40; i++) { const h = banda(i)*AV*.7, g = tx.createLinearGradient(0, AV, 0, AV - h - 1); g.addColorStop(0, "#b01800"); g.addColorStop(.6, "#ff7a00"); g.addColorStop(1, "#ffe26a"); tx.fillStyle = g; tx.globalAlpha = .5; tx.fillRect(i*12, AV - h, 11, h); } tx.globalAlpha = 1;
  }],
  ["Barras e ondas: Osciloscópio", () => { const ganho = 95/Math.max(4, ...onda.map(v => Math.abs(v - 128))); eco(0, 1, .35); tx.strokeStyle = "#3dff6a"; tx.lineWidth = 2; tx.beginPath(); for (let x = 0; x <= LV; x += 3) tx.lineTo(x, AV/2 + (onda[x*2] - 128)*ganho); tx.stroke(); }],
  ["Bateria: Caleidoscópio", () => {
    eco(-.02, .97, .05); tx.save(); tx.translate(LV/2, AV/2); tx.globalCompositeOperation = "lighter"; const f = forca();
    for (let k = 0; k < 8; k++) { tx.rotate(Math.PI/4); tx.save(); if (k % 2) tx.scale(1, -1); tx.fillStyle = `hsla(${quadroV*2 + k%2*70},100%,55%,.55)`; tx.beginPath(); tx.moveTo(30, 0); tx.quadraticCurveTo(110 + f*130, 20 + Math.sin(quadroV*.04)*60, 170 + f*90, Math.cos(quadroV*.03)*40); tx.quadraticCurveTo(100, 5, 30, 14); tx.fill(); tx.restore(); }
    tx.restore();
  }],
  ["Alquimia: Aleatório", () => {
    eco(Math.sin(quadroV*.006)*.035, 1.015, .03); tx.globalCompositeOperation = "lighter"; const f = forca(), t = quadroV*.021;
    for (let k = 0; k < 6; k++) { const n = [t*1.3 + k, t + k*2.1, t*.7 + k*.6, t*1.7 + k*1.4]; tx.strokeStyle = `hsla(${quadroV*.7 + k*28},100%,60%,.6)`; tx.lineWidth = 1 + f*5; tx.beginPath(); tx.moveTo(LV/2 + Math.sin(n[0])*190, AV/2 + Math.cos(n[1])*110); tx.bezierCurveTo(LV/2 + Math.cos(n[2])*230, AV/2 + Math.sin(n[3])*150, LV/2 + Math.sin(n[3])*130, AV/2 + Math.cos(n[0])*150, LV/2 + Math.cos(n[1])*190, AV/2 + Math.sin(n[2])*110); tx.stroke(); }
  }],
  ["Partículas: Galáxia", () => {
    eco(.02, 1, .13); tx.globalCompositeOperation = "lighter"; const f = forca();
    for (let k = 0; k < 2 + f*14 && gotas.length < 420; k++) gotas.push({ a: Math.random()*6.3, r: 6, v: .8 + Math.random()*2 + f*4, h: quadroV + Math.random()*70 });
    gotas = gotas.filter(g => { g.r += g.v; g.a += .025; tx.fillStyle = `hsl(${g.h},100%,68%)`; const s = 1.500 + g.r/75; tx.fillRect(LV/2 + Math.cos(g.a)*g.r*1.4, AV/2 + Math.sin(g.a)*g.r, s, s); return g.r < 230; });
  }],
  ["Espinhos: Estrela", () => {
    eco(0, 1, .22); tx.globalCompositeOperation = "lighter"; tx.lineWidth = 3;
    for (let i = 0; i < 80; i++) { const v = banda(Math.abs(i%20 - 10)*3), a = i/80*Math.PI*2 - Math.PI/2 + quadroV*.004, r = 24 + v*135; tx.strokeStyle = `hsl(${i*4.500 + quadroV},100%,${45 + v*30}%)`; tx.beginPath(); tx.moveTo(LV/2 + Math.cos(a)*22, AV/2 + Math.sin(a)*22); tx.lineTo(LV/2 + Math.cos(a)*r*1.25, AV/2 + Math.sin(a)*r); tx.stroke(); }
  }]
];
VIZ.splice(1, 0,
  ["Ambiência: Água", () => { // espelhada ao meio, como uma paisagem na água
    eco(0, 1.03, .16); tx.globalCompositeOperation = "lighter"; const pk = Math.max(10, ...onda.map(v => Math.abs(v - 128))), t = quadroV*.03;
    for (const s of [-1, 1]) { const g = tx.createLinearGradient(0, AV/2, 0, AV/2 + s*150); g.addColorStop(0, "rgba(190,255,220,.2)"); g.addColorStop(.35, "rgba(30,170,105,.13)"); g.addColorStop(1, "rgba(0,60,40,0)"); tx.fillStyle = g; tx.beginPath(); tx.moveTo(0, AV/2);
      for (let x = 0; x <= LV; x += 6) { const m = Math.abs(x - LV/2); tx.lineTo(x, AV/2 + s*(14 + 38*Math.exp(-(((m - 90)/60) ** 2))*(1.2 + Math.sin(t)) + Math.abs(onda[m*3 | 0] - 128)/pk*46 + Math.sin(m*.035 - t)*10)); } tx.lineTo(LV, AV/2); tx.fill(); }
  }],
  ["Ambiência: X marca o local", () => { // raios dourados
    eco(.004, 1.02, .07); tx.globalCompositeOperation = "lighter"; const f = forca(), g = tx.createRadialGradient(LV/2, AV/2, 4, LV/2, AV/2, 260); g.addColorStop(0, "rgba(255,190,20,.12)"); g.addColorStop(1, "rgba(150,80,0,.02)"); tx.fillStyle = g; tx.fillRect(0, 0, LV, AV);
    for (let k = 0; k < 4; k++) { const a = Math.PI/4 + k*Math.PI/2 + Math.sin(quadroV*.01)*.4; tx.strokeStyle = `rgba(255,${190 + f*60},${70 + f*120},.65)`; tx.lineWidth = 1.500 + f*4; tx.beginPath(); tx.moveTo(LV/2, AV/2); for (let r = 14; r < 310; r += 15) { const d = (Math.random() - .5)*.13 + Math.sin(r*.03 + quadroV*.03)*.1; tx.lineTo(LV/2 + Math.cos(a + d)*r, AV/2 + Math.sin(a + d)*r); } tx.stroke(); }
  }],
  ["Bateria: Aleatório", () => { // poeira dourada vindo na direção da tela
    eco(Math.sin(quadroV*.01)*.006, 1.045, .035); const f = forca();
    for (let i = 0; i < 80; i += 2) { const v = banda(i/2), x = LV/2 + (i - 40)*3.2, y = AV*.56 - v*60; tx.fillStyle = `rgba(${196 + v*59},${176 + v*70},${128 + v*110},.5)`; tx.beginPath(); tx.arc(x, y + Math.random()*18, 2 + v*6, 0, 7); tx.fill(); }
    for (let k = 0; k < 14 + f*30; k++) { tx.fillStyle = `rgba(255,248,220,${.3 + Math.random()*.6})`; tx.fillRect(LV/2 + (Math.random() - .5)*330, AV*.52 + (Math.random() - .35)*110, 2, 2); }
  }],
  ["Partículas: Montanha 3D", () => { // plano de pontos girando, vermelho embaixo e azul em cima
    tx.fillStyle = "rgba(0,0,0,.5)"; tx.fillRect(0, 0, LV, AV); const a = quadroV*.012, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < 30; i++) for (let k = 0; k < 30; k++) { const X = i - 14.5, Z = k - 14.5, d = Math.hypot(X, Z), v = banda(Math.min(39, d*1.9 | 0))*(1 - d/26), xr = X*c - Z*s, zr = X*s + Z*c, e = 300/(34 - zr); for (let n = 0; n < 2; n++) { const al = v*13*(n ? Math.random() : 1); tx.fillStyle = `hsl(${360 - Math.min(130, al*13)},100%,${54 + al*2}%)`; tx.fillRect(LV/2 + xr*e, AV*.62 + zr*e*.42 - al*e*.9, 2.200, 2.200); } }
  }]);
let vizAtual = Math.min(VIZ.length - 1, Math.max(0, guardado("xp-viz", 0) | 0));
function barras() {
  if (rodandoV) return; rodandoV = true;
  (function q() {
    if (!musica) { tx.globalCompositeOperation = "source-over"; tx.globalAlpha = 1; tx.fillStyle = "#000"; tx.fillRect(0, 0, LV, AV); rodandoV = false; return; }
    if (!$("#player").hidden) { quadroV += calmo ? .4 : 1; analisador.getByteFrequencyData(espec); analisador.getByteTimeDomainData(onda); tx.save(); VIZ[vizAtual][1](); tx.restore(); tx.globalCompositeOperation = "source-over"; tx.globalAlpha = 1; }
    requestAnimationFrame(q);
  })();
}
function mudaViz(i) { vizAtual = (i + VIZ.length) % VIZ.length; guardar("xp-viz", vizAtual); gotas = []; tx.fillStyle = "#000"; tx.fillRect(0, 0, LV, AV); $("#viz-nome").textContent = VIZ[vizAtual][0]; }
mudaViz(vizAtual);
const menuViz = () => VIZ.map(([n], i) => [(i === vizAtual ? "✓ " : "") + n, () => { mudaViz(i); paginaP("tocando"); if (!musica) toca(); }]);
$$("[data-v]").forEach(b => b.onclick = () => mudaViz(vizAtual + +b.dataset.v));
$("#viz-nome").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); flutua(r.left, r.top - VIZ.length*21 - 8, menuViz()); };
const cheiaP = () => { if (document.fullscreenElement) document.exitFullscreen(); else tv.requestFullscreen?.().catch(() => {}); };
$("#viz-cheia").onclick = tv.ondblclick = cheiaP;

const relogioM = s => `${s/60|0}:${String(s%60|0).padStart(2, "0")}`;
$$(".lista-p ol,.cab-lista").forEach(o => FAIXAS.forEach((f, i) => { const l = cria("li"), b = cria("button"); b.append(cria("span", "", f.nome), cria("small", "", relogioM(dura(f)))); b.title = f.autor + " (dois cliques para tocar)"; b.ondblclick = () => toca(i, 0); b.onclick = e => { if (toque || e.detail === 0) toca(i, 0); }; l.append(b); o.append(l); }));
$("#p-total").textContent = `Tempo total: ${relogioM(FAIXAS.reduce((s, f) => s + dura(f), 0))}`; $("#p-album").textContent = $(".cab-album").textContent = "Virada 2027";
let arrastaP = false;
function painelP() {
  const f = FAIXAS[faixa], p = posicao(), v = p/dura(f)*1000; $("#p-nome").textContent = `"${f.nome}"`; $("#p-autor").textContent = f.autor; $$(".lista-p li").forEach((l, i) => l.classList.toggle("toca", i === faixa)); $$(".cab-lista li").forEach((l, i) => l.classList.toggle("toca", i === faixa));
  $("#p-tempo").textContent = relogioM(p).padStart(5, "0"); $("#p-linha").textContent = musica ? "Álbum: Virada 2027" : p ? "Pausado" : "Pronto"; $(".wmp").classList.toggle("tocando", !!musica);
  if (!arrastaP) { $("#p-pos-m").value = $(".cab-pos").value = v; $("#p-pos-m").style.setProperty("--v", v/10 + "%"); }
  const b = $("#tocar"); b.title = musica ? "Pausar" : "Tocar"; b.setAttribute("aria-label", b.title); $("#p-mudo").classList.toggle("desl", mudo);
}
addEventListener("musica", painelP); setInterval(() => $("#player").hidden || painelP(), 250); painelP();
$("#tocar").onclick = () => musica ? pausa() : toca(); $("#parar").onclick = para; $("#ante").onclick = () => pula(-1); $("#prox").onclick = () => pula(1);
$("#p-mudo").onclick = () => { ACOES.som(); painelP(); };
const vaiPara = s => { s = Math.max(0, Math.min(dura(FAIXAS[faixa]) - .1, s)); if (musica) toca(faixa, s); else { posM = s; painelP(); } };
[$("#p-pos-m"), $(".cab-pos")].forEach(r => { r.oninput = () => { arrastaP = true; $("#p-pos-m").style.setProperty("--v", r.value/10 + "%"); }; r.onchange = () => { arrastaP = false; vaiPara(r.value/1000*dura(FAIXAS[faixa])); }; });
$$("[data-s]").forEach(b => b.onclick = () => vaiPara(posicao() + +b.dataset.s));
$$("[data-c]").forEach(b => b.onclick = () => $("#" + b.dataset.c).click());
$$("[data-mini]").forEach(b => b.onclick = () => b.dataset.mini === "min" ? minimiza($("#player")) : fecha("player"));

// Equalizador: mexe no som de verdade (dentro da capa Cabeça e no botão da janela)
function montaEq(lugar) {
  const d = cria("div", "eq"), t = cria("div", "eq-t"); lugar.append(d);
  const barra = (classe, nome, min, max, v, passo, f) => { const l = cria("label", classe), i = document.createElement("input"); i.type = "range"; i.min = min; i.max = max; i.step = passo; i.value = v; i.setAttribute("aria-label", nome); i.oninput = () => f(+i.value); l.append(i, cria("span", "", nome)); return [l, i]; };
  const [b, bi] = barra("eq-h", "Balanço", -1, 1, balanco, .1, v => { balanco = v; if (pan?.pan) pan.pan.value = v; }), [v, vi] = barra("eq-h", "Volume", 0, 100, $("#volume").value, 1, x => { $("#volume").value = x; $("#volume").oninput(); }); t.append(b, v); d.append(t);
  const g = cria("div", "eq-g"), is = ["32","63","125","250","500","1K","2K","4K","8K","16K"].map((n, k) => { const [l, i] = barra("eq-v", n, -12, 12, ganhosEq[k], 1, x => { ganhosEq[k] = x; if (bandas[k]) bandas[k].gain.value = x; }); g.append(l); return i; });
  const z = cria("button", "eq-z", "restaurar"); z.type = "button"; z.onclick = () => { is.forEach(i => { i.value = 0; i.oninput(); }); bi.value = 0; bi.oninput(); }; d.append(g, z);
  d.sincroniza = () => { is.forEach((i, k) => i.value = ganhosEq[k]); bi.value = balanco; vi.value = $("#volume").value; }; return d;
}
const eqCab = montaEq($(".eq-caixa")); $("#p-eq").onclick = () => paginaP($("#p-pagina .eq") ? "tocando" : "eq");

// Capas: "Cabeça" usa a imagem do print enviado; "Windows XP" e "Coração" são desenhadas aqui
const CAPAS = {
  cabeca: ["Headspace (cabeça)"], xp8: ["Windows XP"],
  coracao: ["Coração", "0 0 300 290", `<defs><radialGradient id="co" cx=".3" cy=".22" r=".9"><stop offset="0" stop-color="#ffc0cf"/><stop offset=".35" stop-color="#f0305a"/><stop offset="1" stop-color="#7a0322"/></radialGradient></defs><path d="M150 284C60 214 6 164 6 92 6 36 44 6 84 6c32 0 54 18 66 44 12-26 34-44 66-44 40 0 78 30 78 86 0 72-54 122-144 192z" fill="url(#co)" stroke="#5a0016" stroke-width="3"/><rect x="56" y="62" width="188" height="112" rx="40" fill="#3a0010"/><path d="M28 78Q34 32 80 24" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".65"/>`]
};
function capaP(k) {
  const j = $("#player"), centro = j.offsetLeft + j.offsetWidth/2, topo = j.offsetTop; if (j.classList.contains("max") && k) maximiza(j); paginaP("tocando");
  j.classList.remove("capa", ...Object.keys(CAPAS)); $(".cab").hidden = k !== "cabeca"; ($(k === "cabeca" ? ".visor" : ".tela")).append(tv);
  if (k) { j.classList.add("capa", k); guardar("xp-capa", k); if (CAPAS[k][1]) { const s = $(".capa-fundo"); s.setAttribute("viewBox", CAPAS[k][1]); s.innerHTML = CAPAS[k][2]; } }
  if (k === "cabeca") { eqCab.sincroniza(); $$(".asa").forEach(a => a.classList.toggle("fechada", desk.clientWidth < 840)); }
  $("#p-capa").title = k ? "Voltar ao modo completo" : "Mudar para o modo de capa"; if (!j.hidden) { j.style.left = centro - j.offsetWidth/2 + "px"; j.style.top = topo + "px"; prende(j); }
}
$$("[data-asa]").forEach(b => b.onclick = () => { const a = $(".asa." + b.dataset.asa), abre = a.classList.contains("fechada"); if (abre && desk.clientWidth < 700) $$(".asa").forEach(o => o.classList.add("fechada")); a.classList.toggle("fechada", !abre); });
$(".cab-album").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); flutua(r.left, r.bottom, FAIXAS.map((f, i) => [f.nome, () => toca(i, 0)])); };
$("#p-capa").onclick = () => { const u = guardado("xp-capa", ""); capaP($("#player").classList.contains("capa") ? "" : CAPAS[u] ? u : "cabeca"); };
$$("[data-arrasta]").forEach(s => s.addEventListener("pointerdown", e => { // sem barra de título: arrasta pelo desenho
  const j = $("#player"); if (!j.classList.contains("capa") || e.target.closest("button,input")) return; e.preventDefault(); const dx = e.clientX - j.offsetLeft, dy = e.clientY - j.offsetTop; s.setPointerCapture(e.pointerId);
  s.onpointermove = m => { j.style.left = m.clientX - dx + "px"; j.style.top = m.clientY - dy + "px"; prende(j); }; s.onpointerup = s.onpointercancel = () => s.onpointermove = null;
}));
function musicasP(d) { FAIXAS.forEach((f, i) => { const b = cria("button", "linha-b"); b.append(cria("span", "", f.nome), cria("span", "", f.autor), cria("span", "", relogioM(dura(f)))); b.onclick = () => { paginaP("tocando"); toca(i, 0); }; d.append(b); }); }
function paginaP(n) {
  const d = $("#p-pagina"); $$("[data-p]").forEach(b => { const on = b.dataset.p === n; b.classList.toggle("on", on); if (on) $("#p-aba span").textContent = b.textContent; }); d.hidden = n === "tocando"; d.replaceChildren(); d.className = n;
  if (n === "biblioteca") { d.append(cria("h4", "", "Todas as músicas")); musicasP(d); }
  if (n === "guia") { d.append(cria("h4", "", "Guia de mídia: destaques da virada")); musicasP(d); const b = cria("button", "elo-p", "Ver os fogos ao som da Valsa da Despedida"); b.onclick = () => { paginaP("tocando"); toca(0, 0); show(6); }; d.append(b); }
  if (n === "radio") { d.append(cria("h4", "", "Estações")); ["Rádio Virada FM 20,27", "Clássicos do Toque de Celular", "Só Saudade AM"].forEach(r => { const b = cria("button", "linha-b"); b.append(cria("span", "", r), cria("span", "", "56 Kbps"), cria("span", "", "►")); b.onclick = () => { paginaP("tocando"); toca(Math.random()*FAIXAS.length | 0, 0); }; d.append(b); }); }
  if (n === "eq") { d.append(cria("h4", "", "Equalizador")); montaEq(d); }
  if (n === "capas") { d.append(cria("h4", "", "Escolha uma capa")); const g = cria("div", "grade-c"); Object.entries(CAPAS).forEach(([k, c]) => { const b = cria("button"); b.innerHTML = k === "cabeca" ? '<img src="capas/cabeca.png" alt="">' : k === "xp8" ? '<i class="mini-xp"><i></i></i>' : `<svg viewBox="${c[1]}" aria-hidden="true">${c[2].replace('"co"', '"co2"').replace("#co)", "#co2)")}</svg>`; b.append(c[0]); b.onclick = () => capaP(k); g.append(b); }); d.append(g); }
}
const AVISOS = { cd: ["Copiar do CD", "Insira um CD de música na unidade.\nDe preferência, um gravado por um amigo e escrito com caneta."], gravar: ["Copiar para CD ou dispositivo", "Nenhum CD virgem encontrado.\nAlguém usou o último para gravar joguinhos."], premium: ["Serviços Premium", "O melhor serviço premium já está incluído:\num feliz 2027!"] };
$$("[data-p]").forEach(b => b.onclick = () => AVISOS[b.dataset.p] ? msg(...AVISOS[b.dataset.p], "musica") : paginaP(b.dataset.p));
$("#p-info").onclick = () => msg("Informações do álbum", "Virada 2027\nTrês músicas de domínio público, tocadas pelo seu navegador como toque de celular.", "musica");
$("#p-aba").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); flutua(r.left, r.bottom, [["tocando", "Em execução"], ["biblioteca", "Biblioteca de mídia"], ["radio", "Sintonizador de rádio"], ["eq", "Equalizador"], ["capas", "Seletor de capa"]].map(([k, n]) => [n, () => paginaP(k)])); };
Object.assign(MENUS, {
  "w-arquivo": j => [["Biblioteca de mídia", () => paginaP("biblioteca")], ["Equalizador", () => paginaP("eq")], null, ["Sair", () => fecha(j.id)]],
  "w-exibir": () => [["Tela inteira", cheiaP], null, ...menuViz(), null, ...Object.entries(CAPAS).map(([k, c]) => ["Capa: " + c[0], () => capaP(k)])],
  "w-tocar": () => [[musica ? "Pausar" : "Tocar", () => $("#tocar").click()], ["Parar", para], null, ["Anterior", () => pula(-1)], ["Próxima", () => pula(1)]]
});

// ---------- Paint ----------
Object.assign(ICO, {
  lasso: `<path d="M24 5l5 12 14-2-9 11 8 14-15-5-9 9-2-14L5 25l12-5z" fill="none" stroke="#222" stroke-width="3" stroke-dasharray="4 3"/>`,
  selecao: `<rect x="6" y="11" width="36" height="26" fill="none" stroke="#222" stroke-width="3" stroke-dasharray="5 4"/>`,
  contagotas: `<path d="M8 41l3-9 16-16 6 6-16 16z" fill="#9cf" stroke="#222" stroke-width="2.500"/><path d="M24 13l12 12M30 17l7-9c5-4 9 1 5 6l-8 7z" fill="#222" stroke="#222" stroke-width="3"/>`,
  lupa: `<path d="M28 29l13 13" stroke="#960" stroke-width="7" stroke-linecap="round"/><circle cx="19" cy="19" r="13" fill="#cfe8ff" stroke="#222" stroke-width="3"/>`,
  spray: `<path d="M19 20h17v22H19z" fill="#36c" stroke="#222" stroke-width="2"/><path d="M22 13h11v7H22z" fill="#ccc" stroke="#222" stroke-width="2"/><path d="M15 8h.1M8 6h.1M9 13h.1M4 10h.1M15 16h.1M5 18h.1" stroke="#222" stroke-width="4" stroke-linecap="round"/>`,
  texto: `<path d="M24 5l14 34h4v3H28v-3h4l-3-8H17l-3 8h4v3H6v-3h4L22 5zM18 27h10l-5-13z" fill="#111"/>`,
  curva: `<path d="M16 6c26 10-10 22 14 36" fill="none" stroke="#222" stroke-width="4"/>`,
  poligono: `<path d="M12 10h12v14h16L34 39H8z" fill="none" stroke="#222" stroke-width="4"/>`,
  arredondado: `<rect x="6" y="12" width="36" height="24" rx="9" fill="none" stroke="#222" stroke-width="4"/>`
});
const quadro2 = $("#quadro"), px = quadro2.getContext("2d", { willReadFrequently: true });
let ferramenta = "lapis", cor = "#000000", corFundo = "#ffffff", espessura = 1, zoom = 1, desfaz = [], sel = null, poli = null, curva = null;
const foto = () => px.getImageData(0, 0, quadro2.width, quadro2.height);
const guardaP = () => { desfaz.push(foto()); if (desfaz.length > 20) desfaz.shift(); };
const limpaP = () => { px.fillStyle = "#fff"; px.fillRect(0, 0, quadro2.width, quadro2.height); };
limpaP();
const LIVRES = ["lapis", "pincel", "borracha", "spray"];
[["lasso","Selecionar forma livre"],["selecao","Selecionar"],["borracha","Apagador"],["balde","Preencher com cor"],["contagotas","Selecionar cor"],["lupa","Ampliar"],["lapis","Lápis"],["pincel","Pincel"],["spray","Spray"],["texto","Texto"],["linha","Linha"],["curva","Curva"],["retangulo","Retângulo"],["poligono","Polígono"],["elipse","Elipse"],["arredondado","Retângulo arredondado"]].forEach(([f, n]) => {
  const b = document.createElement("button"); b.innerHTML = svg(f); b.title = n; b.dataset.f = f; b.setAttribute("aria-label", n);
  b.onclick = () => usa(f); $("#ferr").append(b);
});
function usa(f) {
  solta(); poli = curva = null; ferramenta = f;
  $$("#ferr button").forEach(o => o.classList.toggle("on", o.dataset.f === f));
  $("#p-dica").textContent = { curva: "Arraste uma linha e depois arraste de novo para curvar.", poligono: "Arraste o primeiro lado e clique nos outros pontos. Dois cliques para fechar.", lasso: "Contorne a parte que quer mover e arraste.", selecao: "Selecione uma área e arraste para mover." }[f] || "Para obter ajuda, clique no menu Ajuda.";
}
[1, 2, 4, 7].forEach(n => {
  const b = document.createElement("button"); b.innerHTML = `<i style="height:${n}px"></i>`; b.setAttribute("aria-label", `Espessura ${n}`); b.classList.toggle("on", n === 1);
  b.onclick = () => { espessura = n; $$("#opcoes button").forEach(o => o.classList.toggle("on", o === b)); }; $("#opcoes").append(b);
});
const pintaCor = () => { $("#cor").style.background = cor; $("#cor2").style.background = corFundo; };
["#000000","#808080","#800000","#808000","#008000","#008080","#000080","#800080","#808040","#004040","#0080ff","#004080","#4000ff","#804000","#ffffff","#c0c0c0","#ff0000","#ffff00","#00ff00","#00ffff","#0000ff","#ff00ff","#ffff80","#00ff80","#80ffff","#8080ff","#ff0080","#ff8040"].forEach(c => {
  const b = document.createElement("button"); b.style.background = c; b.setAttribute("aria-label", "Cor " + c);
  b.onclick = () => { cor = c; pintaCor(); }; b.oncontextmenu = e => { e.preventDefault(); corFundo = c; pintaCor(); }; $("#cores .amostras").append(b);
});
pintaCor(); usa("lapis");
function balde(x, y, c) {
  const im = foto(), d = new Uint32Array(im.data.buffer), W = im.width, H = im.height, n = parseInt(c.slice(1), 16), novo = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0, velho = d[y*W + x], p = [y*W + x];
  if (velho === novo) return;
  while (p.length) { const i = p.pop(); if (d[i] !== velho) continue; d[i] = novo; const k = i % W; if (k) p.push(i-1); if (k < W-1) p.push(i+1); if (i >= W) p.push(i-W); if (i < W*(H-1)) p.push(i+W); }
  px.putImageData(im, 0, 0);
}
function solta() { sel = null; $("#selecao").hidden = true; }
function moldura() { Object.assign($("#selecao").style, { left: sel.x*zoom + "px", top: sel.y*zoom + "px", width: sel.w*zoom + "px", height: sel.h*zoom + "px" }); $("#selecao").hidden = false; }
// recorta a área (retângulo ou laço) e deixa um buraco com a cor de fundo
function seleciona(pts) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x + 1, h = Math.max(...ys) - y + 1;
  if (w < 4 || h < 4) return;
  const c = document.createElement("canvas"), k = c.getContext("2d"); c.width = w; c.height = h;
  k.beginPath(); pts.forEach(p => k.lineTo(p[0] - x, p[1] - y)); k.closePath(); k.clip(); k.drawImage(quadro2, -x, -y);
  guardaP(); px.fillStyle = corFundo; px.beginPath(); pts.forEach(p => px.lineTo(...p)); px.closePath(); px.fill();
  const base = foto(); px.drawImage(c, x, y); sel = { x, y, w, h, c, base }; moldura();
}
function escreve([x, y], c) {
  const i = document.createElement("input"), alto = 14 + espessura*4; i.type = "text"; i.className = "p-texto"; i.setAttribute("aria-label", "Texto");
  i.style.cssText = `left:${x*zoom}px;top:${y*zoom}px;color:${c};font:${alto*zoom}px Tahoma,sans-serif!important`; $("#folha-p").append(i); setTimeout(() => i.focus());
  let feito = false;
  i.onblur = () => { if (feito) return; feito = true; if (i.value) { guardaP(); px.fillStyle = c; px.font = alto + "px Tahoma,sans-serif"; px.textBaseline = "top"; px.fillText(i.value, x + 3, y + 3); } i.remove(); };
  i.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") i.blur(); if (e.key === "Escape") { i.value = ""; i.blur(); } };
}
const ponto = m => { const r = quadro2.getBoundingClientRect(); return [Math.max(0, Math.min(quadro2.width-1, (m.clientX - r.left)/zoom | 0)), Math.max(0, Math.min(quadro2.height-1, (m.clientY - r.top)/zoom | 0))]; };
quadro2.oncontextmenu = e => e.preventDefault();
quadro2.addEventListener("pointermove", e => $("#p-pos").textContent = ponto(e).join(","));
quadro2.onpointerleave = () => $("#p-pos").textContent = "";
quadro2.onpointerdown = e => {
  const f = ferramenta, dir = e.button === 2, c = dir ? corFundo : cor, [x0, y0] = ponto(e); let x = x0, y = y0, timer;
  const fim = g => { quadro2.setPointerCapture(e.pointerId); quadro2.onpointerup = quadro2.onpointercancel = m => { quadro2.onpointermove = quadro2.onpointerup = quadro2.onpointercancel = null; clearInterval(timer); g?.(ponto(m)); }; };
  if (f === "balde") { guardaP(); return balde(x0, y0, c); }
  if (f === "contagotas") { const d = px.getImageData(x0, y0, 1, 1).data, h = "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join(""); if (dir) corFundo = h; else cor = h; pintaCor(); return usa("lapis"); }
  if (f === "lupa") { zoom = dir ? Math.max(1, zoom/2) : zoom >= 4 ? 1 : zoom*2; quadro2.style.width = quadro2.width*zoom + "px"; return; }
  if (f === "texto") { e.preventDefault(); document.activeElement?.blur(); return escreve([x0, y0], c); }
  if (f === "selecao" || f === "lasso") {
    if (sel && x0 >= sel.x && x0 <= sel.x + sel.w && y0 >= sel.y && y0 <= sel.y + sel.h) {
      const dx = x0 - sel.x, dy = y0 - sel.y; fim();
      quadro2.onpointermove = m => { const [a, b] = ponto(m); sel.x = a - dx; sel.y = b - dy; px.putImageData(sel.base, 0, 0); px.drawImage(sel.c, sel.x, sel.y); moldura(); };
      return;
    }
    solta(); const base = foto(), pts = [[x0, y0]];
    quadro2.onpointermove = m => {
      const q = ponto(m); if (f === "lasso") pts.push(q); else pts.splice(1, 9, [q[0], y0], q, [x0, q[1]]);
      px.putImageData(base, 0, 0); px.save(); px.setLineDash([4, 3]); px.lineWidth = 1; px.strokeStyle = "#000"; px.beginPath(); pts.forEach(p => px.lineTo(...p)); if (f === "selecao") px.closePath(); px.stroke(); px.restore();
    };
    return fim(() => { px.putImageData(base, 0, 0); if (pts.length > 2) seleciona(pts); });
  }
  const estilo = () => { px.strokeStyle = f === "borracha" ? corFundo : c; px.lineCap = px.lineJoin = "round"; px.lineWidth = f === "lapis" ? 1 : f === "pincel" ? 3 + espessura*2 : f === "borracha" ? 6 + espessura*3 : espessura; };
  if (f === "curva" && curva) {
    const k = curva; curva = null; const dobra = m => { const [a, b] = ponto(m); px.putImageData(k.base, 0, 0); estilo(); px.strokeStyle = k.c; px.beginPath(); px.moveTo(...k.a); px.quadraticCurveTo(a*2 - (k.a[0] + k.b[0])/2, b*2 - (k.a[1] + k.b[1])/2, ...k.b); px.stroke(); };
    dobra(e); quadro2.onpointermove = dobra; return fim();
  }
  if (f === "poligono" && poli) {
    const p0 = poli.pts[0], fecho = e.detail > 1 || Math.hypot(x0 - p0[0], y0 - p0[1]) < 7, ult = poli.pts.at(-1), dobro = Math.hypot(x0 - ult[0], y0 - ult[1]) < 4;
    estilo(); px.strokeStyle = poli.c; px.beginPath(); px.moveTo(...ult); if (!fecho && !dobro) { px.lineTo(x0, y0); poli.pts.push([x0, y0]); } else { px.lineTo(...p0); poli = null; } px.stroke(); return;
  }
  guardaP(); const base = foto(); estilo();
  const risca = m => {
    const [a, b] = ponto(m);
    if (f === "spray") { x = a; y = b; return; }
    if (!LIVRES.includes(f)) px.putImageData(base, 0, 0);
    const X = Math.min(x0, a), Y = Math.min(y0, b), w = Math.abs(a - x0), h = Math.abs(b - y0); px.beginPath();
    if (LIVRES.includes(f)) { px.moveTo(x + .5, y + .5); px.lineTo(a + .5, b + .5); x = a; y = b; }
    else if (f === "retangulo") px.rect(X + .5, Y + .5, w, h);
    else if (f === "arredondado") px.roundRect(X + .5, Y + .5, w, h, Math.min(14, w/2, h/2));
    else if (f === "elipse") px.ellipse(X + w/2, Y + h/2, w/2, h/2, 0, 0, 7);
    else { px.moveTo(x0, y0); px.lineTo(a, b); }
    px.stroke();
  };
  if (f === "spray") { const r = 6 + espessura*3, jato = () => { px.fillStyle = c; for (let i = 0; i < 14; i++) { const t = Math.random()*6.3, q = Math.sqrt(Math.random())*r; px.fillRect(x + Math.cos(t)*q | 0, y + Math.sin(t)*q | 0, 1, 1); } }; jato(); timer = setInterval(jato, 25); }
  risca(e); quadro2.onpointermove = risca;
  fim(q => { if (f === "curva") curva = { base, a: [x0, y0], b: q, c }; if (f === "poligono") poli = { pts: [[x0, y0], q], c }; });
};
const desfazP = () => { solta(); poli = curva = null; if (desfaz.length) px.putImageData(desfaz.pop(), 0, 0); };
const transforma = g => { solta(); guardaP(); const t = document.createElement("canvas"); t.width = quadro2.width; t.height = quadro2.height; t.getContext("2d").drawImage(quadro2, 0, 0); px.save(); g(t); px.restore(); };
MENUS["p-arquivo"] = j => [["Novo", () => { solta(); guardaP(); limpaP(); }], ["Salvar como imagem", () => { const a = document.createElement("a"); a.download = "desenho.png"; a.href = quadro2.toDataURL(); a.click(); }], ["Colar na cartinha", () => $("#p-cola").click()], null, ["Sair", () => fecha(j.id)]];
MENUS["p-editar"] = () => [["Desfazer (Ctrl+Z)", desfazP], ["Limpar seleção", () => { if (sel) { px.putImageData(sel.base, 0, 0); solta(); } }], ["Selecionar tudo", () => { usa("selecao"); const W = quadro2.width - 1, H = quadro2.height - 1; seleciona([[0, 0], [W, 0], [W, H], [0, H]]); }]];
MENUS["p-imagem"] = () => [["Virar horizontalmente", () => transforma(t => { px.translate(t.width, 0); px.scale(-1, 1); px.drawImage(t, 0, 0); })], ["Virar verticalmente", () => transforma(t => { px.translate(0, t.height); px.scale(1, -1); px.drawImage(t, 0, 0); })], ["Inverter cores", () => { solta(); guardaP(); const m = foto(); for (let i = 0; i < m.data.length; i++) if (i % 4 < 3) m.data[i] = 255 - m.data[i]; px.putImageData(m, 0, 0); }], ["Limpar imagem", () => { solta(); guardaP(); limpaP(); }]];
MENUS["p-cores"] = () => [["Editar cores...", () => { const i = document.createElement("input"); i.type = "color"; i.value = cor; i.oninput = () => { cor = i.value; pintaCor(); }; i.click(); }]];
document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !$("#paint").hidden && !$("#paint").classList.contains("fora") && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); desfazP(); } });
$("#p-cola").onclick = () => {
  // recorta o desenho e deixa o branco transparente
  const im = foto(), d = im.data, W = im.width; let a = W, b = im.height, c = -1, e = -1;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > 250 && d[i+1] > 250 && d[i+2] > 250) { d[i+3] = 0; continue; }
    const x = i/4 % W, y = i/4/W | 0; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y);
  }
  if (c < 0) return msg("Paint", "A folha está em branco. Desenhe alguma coisa antes de colar.", "erro");
  const t = document.createElement("canvas"), s = document.createElement("canvas"), k = Math.min(1, 170/Math.max(c-a+1, e-b+1));
  t.width = W; t.height = im.height; t.getContext("2d").putImageData(im, 0, 0);
  s.width = Math.max(1, (c-a+1)*k); s.height = Math.max(1, (e-b+1)*k); s.getContext("2d").drawImage(t, a, b, c-a+1, e-b+1, 0, 0, s.width, s.height);
  const n = { img: s.toDataURL(), x: 50, y: 230, giro: 0 }; adesivos.push(n); salva(); if (!$("#leitura").hidden) cola(n);
  msg("Paint", "Seu desenho foi colado na cartinha. Abra a carta para arrastar.", "paint");
};

// ---------- Campo Minado ----------
const pixels = (linhas, cores, w = linhas[0].length, h = linhas.length) => `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${linhas.map((l, y) => [...l].map((c, x) => cores[c] ? `<path fill="${cores[c]}" d="M${x} ${y}h1v1h-1z"/>` : "").join("")).join("")}</svg>`;
const DIGITOS = ["", "..##..|.###..|####..|..##..|..##..|..##..|######", ".####.|##..##|....##|..###.|.##...|##....|######", "#####.|....##|....##|..###.|....##|....##|#####.", "..###.|.####.|##.##.|##.##.|######|...##.|...##.", "######|##....|##....|#####.|....##|....##|#####.", ".####.|##....|##....|#####.|##..##|##..##|.####.", "######|....##|....##|...##.|...##.|..##..|..##..", ".####.|##..##|##..##|.####.|##..##|##..##|.####."];
const NUM = DIGITOS.map((d, i) => d && pixels(d.split("|"), { "#": ["", "#0000ff", "#008000", "#ff0000", "#000080", "#800000", "#008080", "#000000", "#808080"][i] }));
const M = "......#......|......#......|..#.#####.#..|...#######...|..##oo#####..|..##oo#####..|#############|..#########..|..#########..|...#######...|..#.#####.#..|......#......|......#......".split("|");
const MINA = pixels(M, { "#": "#000", o: "#fff" }), ERRADA = MINA.replace("</svg>", '<path d="M0 0l13 13M13 0L0 13" stroke="#f00" stroke-width="1.500"/></svg>');
const BANDEIRA = pixels("....rr...|..rrrr...|rrrrrr...|..rrrr...|....rr...|.....#...|.....#...|...####..|.########".split("|"), { r: "#f00", "#": "#000" });
const CARAS = {
  normal: '<path d="M8 9.500h2v2.500H8zM15 9.500h2v2.500h-2z"/><path d="M7.500 15.500q5 5 10 0" fill="none" stroke="#000" stroke-width="1.300"/>',
  opa: '<path d="M8 9h2v2.500H8zM15 9h2v2.500h-2z"/><circle cx="12.500" cy="17" r="2.300" fill="none" stroke="#000" stroke-width="1.300"/>',
  morto: '<path d="M7 8.500l3 3m0-3l-3 3M15 8.500l3 3m0-3l-3 3M7.500 18.500q5-5 10 0" fill="none" stroke="#000" stroke-width="1.200"/>',
  venceu: '<path d="M4 9h17v1.200h-1.500q-.5 3.500-3.500 3.500t-3.200-3.500h-.6q-.2 3.500-3.200 3.500T5.500 10.200H4z"/><path d="M8 17q4.500 3.500 9 0" fill="none" stroke="#000" stroke-width="1.300"/>'
};
const cara = c => $("#cara").innerHTML = `<svg viewBox="0 0 25 25" aria-hidden="true"><circle cx="12.500" cy="12.500" r="10" fill="#ff0" stroke="#000" stroke-width="1.200"/>${CARAS[c]}</svg>`;
// visor de 7 segmentos; os apagados ficam vermelho-escuro, como no original
const SEG = ["M2 1h9L9 3H4z", "M12 2v9l-2-1V4z", "M12 12v9l-2-2v-6z", "M2 22h9l-2-2H4z", "M1 12v9l2-2v-6z", "M1 2v9l2-1V4z", "M3 11.500L4 10.500h5l1 1-1 1H4z"];
const LIGA = { 0: "012345", 1: "12", 2: "01346", 3: "01236", 4: "1256", 5: "02356", 6: "023456", 7: "012", 8: "0123456", 9: "012356", "-": "6" };
const visor = (id, n) => { const t = n < 0 ? "-" + String(Math.min(99, -n)).padStart(2, "0") : String(Math.min(999, n)).padStart(3, "0"); $(id).innerHTML = [...t].map(c => `<svg viewBox="0 0 13 23" aria-hidden="true">${SEG.map((d, i) => `<path d="${d}" fill="${LIGA[c].includes(i) ? "#f00" : "#500"}"/>`).join("")}</svg>`).join(""); $(id).setAttribute("aria-label", t); };
const NIVEIS = { Iniciante: [9, 9, 10], "Intermediário": [16, 16, 40], Especialista: [30, 16, 99] };
let nivel = "Iniciante", LG, AL, MINAS, celas, pronto, fimJogo, tempo, cron, segura, longo = false;
const viz = i => { const r = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = i%LG + x, b = (i/LG|0) + y; if ((x || y) && a >= 0 && a < LG && b >= 0 && b < AL) r.push(b*LG + a); } return r; };
function novoJogo(n = nivel) {
  nivel = n; [LG, AL, MINAS] = NIVEIS[n]; clearInterval(cron); pronto = fimJogo = false; tempo = 0; celas = Array.from({ length: LG*AL }, () => ({}));
  visor("#tempo", 0); visor("#minas", MINAS); cara("normal"); $("#grade").replaceChildren(); $("#grade").style.gridTemplateColumns = `repeat(${LG},22px)`;
  celas.forEach((c, i) => { const b = c.b = document.createElement("button"); b.dataset.i = i; b.setAttribute("aria-label", `Casa ${i%LG + 1}, ${(i/LG|0) + 1}`); $("#grade").append(b); });
  if (!$("#campo").hidden) prende($("#campo"));
}
const casa = e => { const b = e.target.closest("#grade button"); return b ? +b.dataset.i : -1; };
$("#grade").onclick = e => { const i = casa(e); if (i < 0) return; if (longo) { longo = false; return; } celas[i].ab ? abreViz(i) : cava(i); };
$("#grade").oncontextmenu = e => { e.preventDefault(); const i = casa(e); if (i >= 0 && !toque) marca(i); };
$("#grade").onpointerdown = e => {
  const i = casa(e); longo = false; if (i < 0 || fimJogo) return; if (e.button === 0) cara("opa");
  if (e.pointerType === "touch") segura = setTimeout(() => { longo = true; marca(i); cara("normal"); navigator.vibrate?.(30); }, 400);
};
$("#grade").onpointercancel = () => clearTimeout(segura);
addEventListener("pointerup", () => { clearTimeout(segura); if (!fimJogo) cara("normal"); });
function marca(i) {
  const c = celas[i]; if (fimJogo || c.ab) return;
  c.f = !c.f; c.b.innerHTML = c.f ? BANDEIRA : ""; visor("#minas", MINAS - celas.filter(c => c.f).length);
}
function abreViz(i) { const v = viz(i); if (celas[i].n && v.filter(k => celas[k].f).length === celas[i].n) v.forEach(cava); }
function cava(i) {
  if (fimJogo || celas[i].f || celas[i].ab) return;
  if (!pronto) {
    pronto = true; const livre = [i, ...viz(i)]; let n = MINAS;
    while (n) { const c = Math.random()*LG*AL|0; if (!celas[c].m && !livre.includes(c)) { celas[c].m = true; n--; } }
    visor("#tempo", tempo = 1); cron = setInterval(() => visor("#tempo", ++tempo), 1000);
  }
  if (celas[i].m) return acaba(false, i);
  const p = [i];
  while (p.length) {
    const k = p.pop(), c = celas[k]; if (c.ab || c.f) continue;
    c.ab = true; c.b.classList.add("ab"); c.n = viz(k).filter(v => celas[v].m).length;
    if (c.n) { c.b.innerHTML = NUM[c.n]; c.b.setAttribute("aria-label", c.n + " minas em volta"); } else p.push(...viz(k));
  }
  if (celas.every(c => c.ab || c.m)) acaba(true);
}
function acaba(venceu, i) {
  fimJogo = true; clearInterval(cron); cara(venceu ? "venceu" : "morto");
  if (venceu) { celas.forEach(c => { if (c.m) c.b.innerHTML = BANDEIRA; }); visor("#minas", 0); show(5); return msg("Campo Minado", `Você venceu em ${tempo} ${tempo === 1 ? "segundo" : "segundos"}! Os fogos são seus.`, "estrela"); }
  celas.forEach((c, k) => { if (c.m && !c.f) { c.b.innerHTML = MINA; c.b.classList.add("ab"); } if (c.f && !c.m) { c.b.innerHTML = ERRADA; c.b.classList.add("ab"); } if (k === i) c.b.classList.add("boom"); });
  sistema("erro");
}
MENUS.jogo = j => [["Novo", () => novoJogo()], null, ...Object.keys(NIVEIS).map(n => [(n === nivel ? "✓ " : "") + n, () => novoJogo(n)]), null, ["Como marcar bandeiras", () => msg("Campo Minado", "Clique com o botão direito para marcar uma mina.\nNo celular, segure o dedo na casa.", "mina")], ["Sair", () => fecha(j.id)]];
$("#cara").onclick = () => novoJogo(); novoJogo();

// ---------- Propriedades de Vídeo ----------
[["tema", ["oliva", "prata", "zune"]], ["fundo", ["c2021", "colina", "noitada", "liso"]]].forEach(([id, op]) => {
  const s = $("#" + id), aplica = () => op.forEach(o => document.body.classList.toggle(o, s.value === o));
  try { const v = localStorage.getItem("xp-" + id); if (op.includes(v)) s.value = v; } catch {}
  s.onchange = () => { aplica(); try { localStorage.setItem("xp-" + id, s.value); } catch {} }; aplica();
});
