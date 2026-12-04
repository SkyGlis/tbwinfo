// Dados do mapa de crafts. x/y = coordenadas do jogo (as do vector3 / comando de coords).
// Clicar no mapa mostra as coordenadas desse ponto.

// Locais (blips). id é usado pelos crafts.
window.LOCAIS = [
  { id: 'craft-geral', nome: 'Craft Geral', x: 1030, y: -1990, icone: '🔑', cor: '#e0a526',
    notas: 'Station OX 15. Postal 174, em Tower Way junto ao El Rancho Blvd, East Los Santos.' },
  { id: 'apanha-erva-coca', nome: 'Apanha de Erva e Coca', x: 2830, y: 4590, icone: '🌿', cor: '#5a9e3c',
    notas: 'Zona de Plantação ilegal. Postal 1051, a leste da Senora Freeway, Grapeseed.' },
  { id: 'apanha-meta', nome: 'Apanha de Meta', x: 2115, y: 4980, icone: '🧪', cor: '#3f9fb8',
    notas: 'Postal 2025, nos campos de Grapeseed.' },
  { id: 'processo-cocaina', nome: 'Processo de Cocaína', x: 510, y: 6830, icone: '📦', cor: '#b8863f',
    notas: 'Crafting Station 12 (OX 12). Praia na ponta norte de Paleto Bay, junto ao postal 3026.' },
  { id: 'processo-minerios', nome: 'Processo de Minérios', x: 2655, y: 2890, icone: '⛏️', cor: '#8a7f73',
    notas: 'Crafting Station 21 (OX 21). Entrada da pedreira Davis Quartz, junto à Senora Freeway (postal 962).' },
];

// Uma entrada por receita. local = id de um local acima (ou null se ainda não se sabe onde).
// Sem ingredientes = apanha no local (qtd opcional).
window.CRAFTS = [
  { produto: '.44 Magnum',  qtd: 10, local: 'craft-geral', ingredientes: { 'Gunpowder': 65, 'Shells': 25 }, tempo: '10s' },
  { produto: 'Gasolina 2T', qtd: 30, local: 'craft-geral', ingredientes: { 'Gasolina': 1, 'Óleo': 1, 'Plástico': 1 }, tempo: '10s' },
  { produto: 'Carvão',      qtd: 20, local: 'craft-geral', ingredientes: { 'Madeira': 2 }, tempo: '3s' },
  { produto: 'Cobre',       qtd: 8,  local: 'craft-geral', ingredientes: { 'Carvão': 4, 'Pedra': 4 }, tempo: '3s' },
  { produto: 'Gunpowder',   qtd: 40, local: 'craft-geral', ingredientes: { 'Carvão': 4, 'Sulfur': 1 }, tempo: '3s' },
  { produto: 'Arrow Ammo',  qtd: 15, local: 'craft-geral', ingredientes: { 'Ferro': 5, 'Madeira': 5 }, tempo: '10s' },
  { produto: 'Ferro',       qtd: 8,  local: 'craft-geral', ingredientes: { 'Carvão': 4, 'Pedra': 4 }, tempo: '3s' },
  { produto: 'Lockpick',    qtd: 1,  local: 'craft-geral', ingredientes: { 'Scrap Metal': 60 }, tempo: '10s' },
  { produto: 'Shells',      qtd: 10, local: 'craft-geral', ingredientes: { 'Carvão': 1, 'Ferro': 2 }, tempo: '4s' },
  { produto: 'Sulfur',      qtd: 2,  local: 'craft-geral', ingredientes: { 'Carvão': 1, 'Pedra': 1 }, tempo: '3s' },
  { produto: 'Crossbow',    qtd: 1,  local: 'craft-geral', ingredientes: { 'Cobre': 75, 'Ferro': 150 }, tempo: '10s' },
  { produto: 'SNS Pistol',  qtd: 1,  local: 'craft-geral', ingredientes: { 'Cobre': 400, 'Ferro': 600 }, tempo: '60s' },

  { produto: 'Erva',    local: 'apanha-erva-coca', ingredientes: {} },
  { produto: 'Cocaína', local: 'apanha-erva-coca', ingredientes: {} },
  { produto: 'Meta',    local: 'apanha-meta',      ingredientes: {} },
  { produto: 'Embalagem de Cocaína', qtd: 1, local: 'processo-cocaina', ingredientes: { 'Cocaína': 5, 'Plástico': 2 }, tempo: '5s' },
  { produto: 'Chapa de Cobre', qtd: 1, local: 'processo-minerios', ingredientes: { 'Cobre': 3 }, tempo: '1s' },
  { produto: 'Chapa de Ferro', qtd: 1, local: 'processo-minerios', ingredientes: { 'Ferro': 3 }, tempo: '1s' },
];

// Imagem de cada item na lista (emoji). Itens sem imagem aqui mostram a inicial num quadrado.
window.ICONES = {
  '.44 Magnum': '🔫', 'SNS Pistol': '🔫', 'Crossbow': '🏹', 'Arrow Ammo': '🎯',
  'Gunpowder': '🧨', 'Shells': '💥', 'Lockpick': '🗝️', 'Scrap Metal': '🔩',
  'Gasolina': '⛽', 'Gasolina 2T': '🛢️', 'Óleo': '🫗', 'Plástico': '🧴',
  'Madeira': '🪵', 'Carvão': '⚫', 'Pedra': '🪨', 'Sulfur': '🟡',
  'Cobre': '🟠', 'Ferro': '⚙️', 'Chapa de Cobre': '🟧', 'Chapa de Ferro': '⬜',
  'Erva': '🌿', 'Cocaína': '❄️', 'Meta': '💎', 'Embalagem de Cocaína': '📦',
};
