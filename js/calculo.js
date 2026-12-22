// Motor de cálculo: não toca no DOM, para se poder testar com `node --test`.
// Tudo recebe a lista de receitas (CRAFTS) e devolve números inteiros >= 0.

const inteiro = n => (Number.isFinite(+n) && +n > 0 ? Math.floor(+n) : 0);
export const segundos = tempo => { const s = parseFloat(tempo); return Number.isFinite(s) && s > 0 ? s : 0; };
const soma = (m, k, v) => m.set(k, (m.get(k) || 0) + v);

export function criarMotor(crafts) {
  // Primeira receita com ingredientes de cada produto (as apanhas não têm ingredientes).
  const receitas = new Map();
  for (const c of crafts) {
    // ponytail: Dinheiro nunca se "fabrica" no planeador (vendê-lo puxaria a cadeia toda para trás); fica matéria-prima.
    if (c.produto !== 'Dinheiro' && Object.keys(c.ingredientes || {}).length && !receitas.has(c.produto)) receitas.set(c.produto, c);
  }
  const receitaDe = p => receitas.get(p);
  const ings = r => Object.entries(r?.ingredientes || {});

  // Ordem topológica dos itens alcançáveis a partir dos pedidos: cada produto vem antes dos seus
  // ingredientes, para a procura de um item estar toda somada antes de se decidir quantos crafts fazer.
  // Itens em ciclo (A precisa de B que precisa de A) não se fazem: contam como matéria-prima.
  function ordem(raizes, cru) {
    const estado = new Map(), pos = [], ciclo = new Set();
    const visitar = p => {
      estado.set(p, 1);
      const r = cru.has(p) ? null : receitaDe(p);
      for (const [i] of ings(r)) {
        if (estado.get(i) === 1) ciclo.add(i);
        else if (!estado.has(i)) visitar(i);
      }
      estado.set(p, 2);
      pos.push(p);
    };
    for (const p of raizes) if (!estado.has(p)) visitar(p);
    return { topo: pos.reverse(), ciclo };
  }

  /**
   * Plano completo de produção.
   * pedidos: Map produto -> quantidade. tenho: { item: quantidade } (gasta-se primeiro).
   * cru: itens que nunca se fazem (o que faltar deles vai para `base`).
   * Devolve { base, passos, procura, usados, sobras }:
   *  base    = matérias-primas (ou itens crus) que faltam juntar
   *  passos  = produto -> nº de crafts, por ordem de fazer (ingredientes primeiro)
   *  procura = quantidade total pedida de cada item na cadeia
   *  usados  = quanto do teu stock é gasto; sobras = o que sobra dos lotes (ex.: Carvão vem 20 a 20)
   */
  function planear(pedidos, tenho = {}, cru = new Set()) {
    const procura = new Map();
    for (const [p, n] of pedidos) if (inteiro(n)) soma(procura, p, inteiro(n));
    const { topo, ciclo } = ordem([...procura.keys()], cru);
    const stock = new Map(Object.entries(tenho).map(([k, v]) => [k, inteiro(v)]));
    const base = new Map(), passos = new Map(), usados = new Map(), sobras = new Map();
    for (const p of topo) {
      let falta = procura.get(p) || 0;
      const usa = Math.min(stock.get(p) || 0, falta);
      if (usa) { usados.set(p, usa); stock.set(p, stock.get(p) - usa); falta -= usa; }
      if (!falta) continue;
      const r = receitaDe(p);
      if (!r || cru.has(p) || ciclo.has(p)) { soma(base, p, falta); continue; }
      const lote = inteiro(r.qtd) || 1, k = Math.ceil(falta / lote);
      passos.set(p, k);
      if (k * lote > falta) sobras.set(p, k * lote - falta);
      for (const [i, q] of ings(r)) soma(procura, i, inteiro(q) * k);
    }
    return { base, passos: new Map([...passos].reverse()), procura, usados, sobras };
  }

  // Materiais diretos: só os ingredientes das receitas pedidas, sem descer na cadeia.
  function diretos(pedidos) {
    const m = new Map();
    for (const [p, n] of pedidos) {
      const r = receitaDe(p);
      if (!r || !inteiro(n)) continue;
      const k = Math.ceil(inteiro(n) / (inteiro(r.qtd) || 1));
      for (const [i, q] of ings(r)) soma(m, i, inteiro(q) * k);
    }
    return m;
  }

  /**
   * MAX: a maior quantidade que dá para fazer com o que tens, mantendo a proporção entre os itens.
   * Só os itens escritos em `tenho` limitam; o resto conta como "a juntar".
   * Devolve Map produto -> quantidade, ou null se nada do que tens limita estes itens.
   */
  function maximo(pedidos, tenho) {
    const itens = [...pedidos].filter(([, n]) => inteiro(n));
    const cru = new Set(Object.keys(tenho).filter(p => inteiro(tenho[p]) && !pedidos.has(p)));
    if (!itens.length || !cru.size) return null;
    const mdc = (a, b) => (b ? mdc(b, a % b) : a);
    const g = itens.reduce((a, [, n]) => mdc(a, inteiro(n)), 0);
    const com = k => new Map(itens.map(([p, n]) => [p, inteiro(n) / g * k]));
    const chega = k => ![...planear(com(k), tenho, cru).base.keys()].some(m => cru.has(m));
    let lo = 0, hi = 1;
    while (chega(hi)) { lo = hi; hi *= 2; if (hi > 1e6) return null; }
    while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); chega(m) ? (lo = m) : (hi = m); }
    return com(lo);
  }

  // Árvore de dependências de um item (para expandir/recolher). Para nos ciclos.
  function arvore(produto, n, caminho = new Set()) {
    const r = receitaDe(produto);
    const no = { item: produto, n: inteiro(n), crafts: 0, filhos: [] };
    if (!r || caminho.has(produto)) return no;
    no.crafts = Math.ceil(no.n / (inteiro(r.qtd) || 1));
    const dentro = new Set(caminho).add(produto);
    no.filhos = ings(r).map(([i, q]) => arvore(i, inteiro(q) * no.crafts, dentro));
    return no;
  }

  const tempoTotal = passos => [...passos].reduce((s, [p, k]) => s + k * segundos(receitaDe(p)?.tempo), 0);

  return { receitaDe, planear, diretos, maximo, arvore, tempoTotal };
}
