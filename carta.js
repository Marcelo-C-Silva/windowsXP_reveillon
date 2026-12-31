// ===== EDITE SUA CARTINHA AQUI =====
// Mude só o que está entre aspas, salve e recarregue a página.
window.CARTA = {
  // A pessoa digita o próprio nome na tela de entrada. Se preferir já deixar
  // preenchido, troque "você" pelo nome dela. No texto, {nome} vira o nome.
  para: "você",
  de: "Marcelo",
  texto: [
    "Oieee, {nome}! Se você está lendo isso, é porque clicou na cartinha :)",
    "2026 está indo embora e eu queria te deixar um recado do jeito que a gente fazia antigamente: com muito brilho, gif piscando e carinho de verdade.",
    "Que 2027 venha com saúde, risada alta, conexão que não cai e só notícia boa na caixa de entrada.",
    "Obrigado por fazer parte do meu ano. Feliz Ano Novo!!!"
  ],
  // GIFs que já vêm colados na carta. Nomes disponíveis: os arquivos da pasta "gifs"
  // (para os da época, escreva "epoca/nome").
  // x = posição na largura (0 a 100), y = distância do topo em pixels, giro = inclinação
  gifs: [
    { gif: "fogos",     x: 9,  y: 90,  giro: 0 },
    { gif: "globo",     x: 91, y: 90,  giro: 0 },
    { gif: "gatinho",   x: 9,  y: 235, giro: -8 },
    { gif: "epoca/baloes", x: 91, y: 230, giro: 0 },
    { gif: "coracao",   x: 9,  y: 365, giro: 10 },
    { gif: "epoca/casal", x: 91, y: 365, giro: 0 }
  ]
};
