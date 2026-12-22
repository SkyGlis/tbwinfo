// Dados do mapa de crafts. x/y = coordenadas do jogo (as do vector3 / comando de coords).
// Clicar no mapa mostra as coordenadas desse ponto.

// Locais (blips). id é usado pelos crafts. Sem x/y = mesa de craft sem sítio fixo no mapa.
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
  { id: 'mesa-cozinha', nome: 'Mesa de Cozinha', icone: '🍳', cor: '#c0703a',
    notas: 'Crafting Station 23 (OX 23). Mesa de craft sem sítio fixo no mapa; precisa de energia ligada.' },
  { id: 'serracao', nome: 'Serração', x: -530, y: 5320, icone: '🪚', cor: '#8a5a2b',
    notas: 'Crafting Station 22 (OX 22). Lumber Yard de Paleto Forest, junto ao postal 3002.' },
  { id: 'craft-armas', nome: 'Craft de Armas', x: 2790, y: -740, icone: '🔫', cor: '#b03a3a',
    notas: 'Costa de Palomino Highlands, na zona da Gruta (estrada de terra em S junto ao mar). Faz as armas, as peças (Mola, Gatilho, Cano, Corpo de arma), a Folha de papel e as Blueprints.' },
  { id: 'mesa-acessorios', nome: 'Acessórios de Armas', x: 85, y: 3725, icone: '🎯', cor: '#a04a5a',
    notas: 'Em Stab City. Acessórios, Colete e todas as balas. Receitas tiradas de tabelas da comunidade (sem tempos).' },
  { id: 'processo-petroleo', nome: 'Processo de Petróleo', x: 7350, y: 7440, icone: '🛢️', cor: '#c0392b',
    notas: 'Crafting Station 27 (OX 27). No mar, ao largo da costa nordeste (Mount Gordo). Posição estimada pelo mapa do jogo.' },
  { id: 'loja-ilegal', nome: 'Loja Ilegal', x: -330, y: 6085, icone: '🛒', cor: '#b03a3a',
    notas: 'Paleto Bay, na Ammu-Nation (postal 3020). Compra-se com dinheiro.' },
  { id: 'venda-petroleo', nome: 'Venda de Petróleo', x: -432, y: -2710, icone: '💰', cor: '#3a3d42',
    notas: 'Crafting Station 29 (OX 29), no cais de Elysian Island. Vende-se o Petróleo Refinado.' },
];

// Uma entrada por receita. local = id de um local acima (ou null se ainda não se sabe onde).
// Sem ingredientes = apanha no local (qtd opcional).
window.CRAFTS = [
  { produto: '.44 Magnum',  qtd: 10, local: 'mesa-acessorios', ingredientes: { 'Gunpowder': 65, 'Shells': 25 }, tempo: '10s' },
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
  // Balas: tabela "para fazer 1.000 balas" (pólvora + 1000 shells), aqui dividida por 100.
  // Todas as balas são no Acessórios de Armas. ponytail: lote de 10 assumido (como a .44); corrigir qtd/tempo quando houver print da receita.
  ...Object.entries({ '5.56x45': 20, '7.62x39': 20, '9mm': 10, '.50 AE': 15, '12 Gauge': 12, '.45 ACP': 17, '.38 LC': 30, '.50 Ball': 15 })
    .map(([produto, polvora]) => ({ produto, qtd: 10, local: 'mesa-acessorios', ingredientes: { 'Gunpowder': polvora, 'Shells': 10 } })),
  { produto: 'SNS Pistol',  qtd: 1,  local: 'craft-geral', ingredientes: { 'Cobre': 400, 'Ferro': 600 }, tempo: '60s' },

  { produto: 'Erva',    local: 'apanha-erva-coca', ingredientes: {} },
  { produto: 'Cocaína', local: 'apanha-erva-coca', ingredientes: {} },
  { produto: 'Meta',    local: 'apanha-meta',      ingredientes: {} },
  { produto: 'Embalagem de Cocaína', qtd: 1, local: 'processo-cocaina', ingredientes: { 'Cocaína': 5, 'Plástico': 2 }, tempo: '5s' },
  { produto: 'Chapa de Cobre', qtd: 1, local: 'processo-minerios', ingredientes: { 'Cobre': 3 }, tempo: '1s' },
  { produto: 'Chapa de Ferro', qtd: 1, local: 'processo-minerios', ingredientes: { 'Ferro': 3 }, tempo: '1s' },

  { produto: 'Lulas com Batata',     qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Batata': 2, 'Cebola': 1, 'Lulas Enlatadas': 1 }, tempo: '5s' },
  { produto: 'Caldeirada',           qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Anchova': 1, 'Atum': 1, 'Batata': 3, 'Cebola': 1, 'Cenoura': 1, 'Tomate': 2, 'Truta': 1 }, tempo: '5s' },
  { produto: 'Carne Assada',         qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Batata': 2, 'Carne Cozinhada': 1 }, tempo: '5s' },
  { produto: 'Guisado',              qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Batata': 3, 'Carne Cozinhada': 1, 'Cebola': 1, 'Cenoura': 1, 'Tomate': 2 }, tempo: '5s' },
  { produto: 'Salada de Atum',       qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Atum Enlatado': 2, 'Cebola': 1, 'Lata de Feijões': 1, 'Tomate': 1 }, tempo: '5s' },
  { produto: 'Salada',               qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Cebola': 1, 'Pepino': 1, 'Tomate': 2 }, tempo: '5s' },
  { produto: 'Salmão Assado',        qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Batata': 2, 'Cenoura': 1, 'Pepino': 1, 'Salmão': 1, 'Tomate': 1 }, tempo: '5s' },
  { produto: 'Sardinha com Batata',  qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Batata': 2, 'Cebola': 1, 'Sardinha Enlatada': 2, 'Tomate': 1 }, tempo: '5s' },
  { produto: 'Salsichas com Feijão', qtd: 1, local: 'mesa-cozinha', ingredientes: { 'Lata de Feijões': 2, 'Salsichas Enlatadas': 2 }, tempo: '5s' },

  { produto: 'Mola',          qtd: 1, local: 'craft-armas', ingredientes: { 'Chapa de Cobre': 3, 'Scrap Metal': 2, 'Chapa de Ferro': 3 }, tempo: '5.5s' },
  { produto: 'Corpo de arma', qtd: 1, local: 'craft-armas', ingredientes: { 'Chapa de Cobre': 6, 'Scrap Metal': 2, 'Chapa de Ferro': 3 }, tempo: '5.5s' },
  { produto: 'Cano',          qtd: 1, local: 'craft-armas', ingredientes: { 'Chapa de Cobre': 3, 'Scrap Metal': 2, 'Chapa de Ferro': 6 }, tempo: '5.5s' },
  { produto: 'Gatilho',       qtd: 1, local: 'craft-armas', ingredientes: { 'Chapa de Cobre': 3, 'Scrap Metal': 2, 'Chapa de Ferro': 3 }, tempo: '5.5s' },

  { produto: 'Barril de Petróleo', qtd: 1, local: 'processo-petroleo', ingredientes: { 'Barril': 1 }, tempo: '25s' },

  // Compras e vendas: Dinheiro conta como ingrediente/produto (o motor de cálculo não "fabrica" Dinheiro).
  { produto: 'Lockpick',   qtd: 1, local: 'loja-ilegal', ingredientes: { 'Dinheiro': 1000 } },
  { produto: 'Barril',     qtd: 1, local: 'loja-ilegal', ingredientes: { 'Dinheiro': 350 } },
  { produto: 'Comprimido', qtd: 1, local: 'loja-ilegal', ingredientes: { 'Dinheiro': 90000 } },
  { produto: 'Dinheiro',   qtd: 2500, local: 'venda-petroleo', ingredientes: { 'Petróleo Refinado': 1 }, tempo: '9s' },

  { produto: 'Tabua', qtd: 1, local: 'serracao', ingredientes: { 'Madeira': 7 }, tempo: '2s' },
  { produto: 'Folha de papel', qtd: 1, local: 'craft-armas', ingredientes: { 'Tabua': 3 }, tempo: '2.5s' },
];

// Blueprints: todas no Craft de Armas, só Folha de papel, 30s.
// Acessórios: Chapa de Ferro, Chapa de Cobre, Scrap Metal por unidade.
for (const [nome, [fe, cu, scrap]] of Object.entries({
  'Mira': [4, 4, 15], 'Silenciador Tático': [4, 4, 15], 'Silenciador': [3, 3, 10],
  'Carregador Pistola': [3, 3, 10], 'Carregador SMG': [3, 3, 10], 'Carregador Rifle': [3, 3, 12],
  'Carregador MG Clip': [3, 3, 16], 'Extended Shotgun Clip': [3, 3, 15], 'Drum (Carregador Tambor)': [3, 3, 12],
  'Grip': [3, 3, 10], 'Lanterna Tática': [3, 3, 12], 'Lanterna Peito': [3, 3, 20],
})) CRAFTS.push({ produto: nome, qtd: 1, local: 'mesa-acessorios', ingredientes: { 'Chapa de Cobre': cu, 'Scrap Metal': scrap, 'Chapa de Ferro': fe } });
CRAFTS.push({ produto: 'Colete', qtd: 1, local: 'mesa-acessorios', ingredientes: { 'Chapa de Cobre': 20, 'Chapa de Ferro': 20, 'Couro': 20, 'Tecido': 40 } });

// Armas: N de cada peça (Mola, Gatilho, Cano, Corpo de arma) + 1 Blueprint, 60s.
for (const [arma, [n, bp]] of Object.entries({
  'Advanced Rifle': [20, 'Advanced Rifle'], 'AK-47': [18, 'AK-47'], 'AP Pistol': [10, 'Ap Pistol'],
  'Assault Shotgun': [24, 'Assault Shotgun'], 'Assault SMG': [12, 'Assault SMG'], 'Bullpup Rifle': [20, 'Bullpup'],
  'Combat PDW': [14, 'PDW'], 'Compact Rifle': [12, 'Compact Rifle'], 'Deagle': [8, 'Deagle'],
  'Double Action Revolver': [16, 'Double Action Revolver'], 'Gusenberg': [12, 'Gusenberg'], 'Heavy Rifle': [18, 'Heavy Rifle'],
  'Machine Pistol': [10, 'Tec-9'], 'Micro SMG': [8, 'Micro Smg'], 'Military Rifle': [18, 'Military Rifle'],
  'Mini SMG': [10, 'Mini SMG'], 'Pistola': [4, 'Pistola'], 'Pump Shotgun': [22, 'Pump Shotgun'],
  'Revolver': [18, 'Revolver'], 'SMG': [10, 'SMG'], 'Special Carbine': [20, 'Special Carbine'], 'Tactical Rifle': [18, 'Tatical Rifle'],
})) CRAFTS.push({ produto: arma, qtd: 1, local: 'craft-armas', tempo: '60s',
  ingredientes: { 'Mola': n, 'Gatilho': n, 'Cano': n, 'Corpo de arma': n, [`Blueprint ${bp}`]: 1 } });

for (const [arma, folhas] of Object.entries({
  'Advanced Rifle': 40, 'AK-47': 40, 'Ap Pistol': 20, 'Assault Shotgun': 70, 'Assault SMG': 30,
  'Bullpup': 30, 'Compact Rifle': 30, 'Deagle': 20, 'Double Action Revolver': 50, 'Gusenberg': 30,
  'Heavy Rifle': 40, 'Micro Smg': 40, 'Military Rifle': 40, 'Mini SMG': 20, 'PDW': 30,
  'Pistola': 10, 'Pump Shotgun': 50, 'Revolver': 50, 'Special Carbine': 50, 'Tatical Rifle': 40, 'Tec-9': 20,
})) CRAFTS.push({ produto: `Blueprint ${arma}`, qtd: 1, local: 'craft-armas', ingredientes: { 'Folha de papel': folhas }, tempo: '30s' });

// Categoria de cada receita (para filtrar o catálogo). Não muda nenhuma receita.
window.CATEGORIAS = [
  { id: 'armas', nome: 'Armas', icone: '🔫' },
  { id: 'pecas', nome: 'Peças de arma', icone: '⚙️' },
  { id: 'blueprints', nome: 'Blueprints', icone: '📘' },
  { id: 'acessorios', nome: 'Acessórios', icone: '🎯' },
  { id: 'municao', nome: 'Munição', icone: '💥' },
  { id: 'materiais', nome: 'Materiais', icone: '🪨' },
  { id: 'drogas', nome: 'Drogas', icone: '🌿' },
  { id: 'comida', nome: 'Comida', icone: '🍲' },
  { id: 'utilidades', nome: 'Utilidades', icone: '🧰' },
];
{
  const por = {
    municao: ['.44 Magnum', 'Shells', 'Gunpowder', 'Arrow Ammo', '5.56x45', '7.62x39', '9mm', '.50 AE', '12 Gauge', '.45 ACP', '.38 LC', '.50 Ball'],
    materiais: ['Barril', 'Barril de Petróleo', 'Carvão', 'Cobre', 'Ferro', 'Sulfur', 'Chapa de Cobre', 'Chapa de Ferro', 'Tabua', 'Folha de papel'],
    utilidades: ['Lockpick', 'Gasolina 2T'],
    drogas: ['Erva', 'Cocaína', 'Meta', 'Embalagem de Cocaína'],
    pecas: ['Mola', 'Gatilho', 'Cano', 'Corpo de arma'],
    armas: ['SNS Pistol', 'Crossbow'],
  };
  const de = {};
  for (const [cat, lista] of Object.entries(por)) for (const p of lista) de[p] = cat;
  for (const c of CRAFTS) {
    c.categoria = de[c.produto]
      || (c.produto.startsWith('Blueprint ') ? 'blueprints'
      : c.local === 'mesa-cozinha' ? 'comida'
      : c.local === 'mesa-acessorios' ? 'acessorios'
      : c.local === 'craft-armas' ? 'armas' : 'utilidades');
  }
}

// Tipo de cada estação (para a legenda e os filtros do mapa).
window.TIPOS = { craft: 'Craft', processo: 'Processamento', apanha: 'Apanha', mesa: 'Mesa portátil', loja: 'Loja / Venda' };
for (const l of LOCAIS) {
  l.tipo = l.id.startsWith('loja') || l.id.startsWith('venda') ? 'loja' : l.id.startsWith('apanha') ? 'apanha' : l.id.startsWith('processo') || l.id === 'serracao' ? 'processo'
    : l.x == null ? 'mesa' : 'craft';
}

// Imagem de cada item na lista (emoji). Itens sem imagem aqui mostram a inicial num quadrado.
window.ICONES = {
  '.44 Magnum': '🔫', '.38 LC': '🔫', '.50 Ball': '🔫', 'SNS Pistol': '🔫', 'Crossbow': '🏹', 'Arrow Ammo': '🎯',
  'Gunpowder': '🧨', 'Shells': '💥', 'Lockpick': '🗝️', 'Scrap Metal': '🔩',
  'Gasolina': '⛽', 'Gasolina 2T': '🛢️', 'Óleo': '🫗', 'Plástico': '🧴',
  'Madeira': '🪵', 'Carvão': '⚫', 'Pedra': '🪨', 'Sulfur': '🟡',
  'Cobre': '🟠', 'Ferro': '⚙️', 'Chapa de Cobre': '🟧', 'Chapa de Ferro': '⬜',
  'Erva': '🌿', 'Cocaína': '❄️', 'Meta': '💎', 'Embalagem de Cocaína': '📦',
  'Batata': '🥔', 'Cebola': '🧅', 'Cenoura': '🥕', 'Tomate': '🍅', 'Pepino': '🥒',
  'Anchova': '🐟', 'Atum': '🐟', 'Truta': '🐠', 'Salmão': '🐟', 'Carne Cozinhada': '🥩',
  'Lulas Enlatadas': '🦑', 'Atum Enlatado': '🥫', 'Sardinha Enlatada': '🥫', 'Salsichas Enlatadas': '🌭', 'Lata de Feijões': '🫘',
  'Lulas com Batata': '🦑', 'Caldeirada': '🍲', 'Carne Assada': '🍖', 'Guisado': '🥘', 'Salada de Atum': '🥗',
  'Salada': '🥗', 'Salmão Assado': '🍣', 'Sardinha com Batata': '🐟', 'Salsichas com Feijão': '🌭',
  'Mola': '🌀', 'Corpo de arma': '🔫', 'Cano': '🔩', 'Gatilho': '☝️',
  'Tabua': '📏', 'Folha de papel': '📄', 'Barril': '🛢️', 'Barril de Petróleo': '🛢️',
  'Dinheiro': '💵', 'Comprimido': '💊', 'Petróleo Refinado': '🛢️',
  'Mira': '🎯', 'Silenciador Tático': '🔇', 'Silenciador': '🔇', 'Carregador Pistola': '🔋', 'Carregador SMG': '🔋',
  'Carregador Rifle': '🔋', 'Carregador MG Clip': '🔋', 'Extended Shotgun Clip': '🔋', 'Drum (Carregador Tambor)': '🥁',
  'Grip': '✊', 'Lanterna Tática': '🔦', 'Lanterna Peito': '🔦', 'Colete': '🦺', 'Couro': '🟫', 'Tecido': '🧵',
};
for (const c of CRAFTS) if (c.produto.startsWith('Blueprint ')) ICONES[c.produto] = '📘';
for (const c of CRAFTS) if (c.local === 'craft-armas') ICONES[c.produto] ??= '🔫';

// Imagens recortadas dos prints do inventário (img/itens/<nome sem acentos>.webp). Quem não tem imagem fica com o emoji.
// 'Carregador Rifle' = "Extended Rifle Clip" no jogo; 'Drum (Carregador Tambor)' = "Rifle Drum"; 'Silenciador Tático' = "Tactical Suppressor".
window.IMAGENS = {};
const ficheiro = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const n of [
  'Anchova', 'Atum', 'Atum Enlatado', 'Batata', 'Caldeirada', 'Cano', 'Carne Assada', 'Carne Cozinhada', 'Carregador Rifle',
  'Cebola', 'Cenoura', 'Chapa de Cobre', 'Chapa de Ferro', 'Cobre', 'Cocaína', 'Colete', 'Corpo de arma', 'Couro', 'Deagle',
  'Drum (Carregador Tambor)', 'Embalagem de Cocaína', 'Ferro', 'Folha de papel', 'Gasolina', 'Gasolina 2T', 'Gatilho', 'Grip',
  'Guisado', 'Heavy Rifle', 'Lata de Feijões', 'Lulas Enlatadas', 'Lulas com Batata', 'Madeira', 'Mola', 'Pedra', 'Pepino',
  'Plástico', 'Salada', 'Salada de Atum', 'Salmão', 'Salmão Assado', 'Salsichas Enlatadas', 'Salsichas com Feijão',
  'Sardinha Enlatada', 'Sardinha com Batata', 'Scrap Metal', 'Silenciador Tático', 'Special Carbine', 'Tabua',
  'Tactical Rifle', 'Tecido', 'Tomate', 'Truta', '.45 ACP', '.50 AE', '12 Gauge', '5.56x45', '7.62x39', '9mm',
  'Carregador MG Clip', 'Bala de Carro', 'Barril', 'Barril de Petróleo', // Bala de Carro ainda sem receita no site
]) IMAGENS[n] = `img/itens/${ficheiro(n)}.webp`;
for (const c of CRAFTS) if (c.produto.startsWith('Blueprint ')) IMAGENS[c.produto] = 'img/itens/blueprint.webp';

// Outros pontos no mapa (sem receitas). Posições aproximadas, tiradas do mapa do Crafts_TBW.
window.PONTOS = [
  { nome: 'Venda de droga',    x: -1263, y: 4924,  icone: '💊', cor: '#7b4fa3', notas: 'Posição aproximada.' },
];
