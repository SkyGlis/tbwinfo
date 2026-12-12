// Crafts TBW: interface. Dados em dados.js / oficinas.js (globais), contas em calculo.js, pesquisa em pesquisa.js.
import { criarMotor, segundos } from './calculo.js';
import { norm, realce, procurar, pontuar } from './pesquisa.js';
import { montarMapa, selecionarNoMapa } from './mapa.js';

const { LOCAIS, CRAFTS, ICONES, CATEGORIAS, TIPOS } = window;
const IMAGENS = window.IMAGENS || {};
const motor = criarMotor(CRAFTS);
const locais = Object.fromEntries(LOCAIS.map(l => [l.id, l]));
const cats = Object.fromEntries(CATEGORIAS.map(c => [c.id, c]));

// ---------- Utilitários ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = n => Math.round(n).toLocaleString('pt-PT');
const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
const duracao = t => {
  const s = Math.round(t);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}s` : ''}`;
  return `${Math.floor(s / 3600)} h ${Math.round(s % 3600 / 60)} min`;
};
const ings = c => Object.entries(c.ingredientes || {});
const lerNum = v => { const n = parseInt(String(v).replace(/\D/g, ''), 10); return Number.isFinite(n) ? Math.min(n, 9999999) : 0; };
const temReceita = p => !!motor.receitaDe(p);
const receitasDe = p => CRAFTS.filter(c => c.produto === p);
const usadoEm = p => CRAFTS.filter(c => p in (c.ingredientes || {}));
const PRODUTOS = [...new Set(CRAFTS.map(c => c.produto))].sort((a, b) => a.localeCompare(b, 'pt'));
const MATERIAIS = [...new Set(CRAFTS.flatMap(c => Object.keys(c.ingredientes || {})))].sort((a, b) => a.localeCompare(b, 'pt'));
const SOLTOS = MATERIAIS.filter(m => !PRODUTOS.includes(m)); // matérias-primas que não têm receita nenhuma

const SVG = {
  estrela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  menos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  fechar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  grelha: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg>',
  lista: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/></svg>',
  pino: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  copiar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  lixo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  seta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
  filtro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
};

// Imagem do item: emoji de ICONES, ou a inicial num quadrado com cor tirada do nome.
function ico(nome, classe = '') {
  if (IMAGENS[nome]) return `<span class="ico img ${classe}" aria-hidden="true"><img src="${IMAGENS[nome]}" alt="" loading="lazy" decoding="async"></span>`;
  if (ICONES[nome]) return `<span class="ico ${classe}" aria-hidden="true">${ICONES[nome]}</span>`;
  const h = [...nome].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 360;
  return `<span class="ico mono ${classe}" aria-hidden="true" style="--h:${h}">${esc(nome.trim()[0] || '?').toUpperCase()}</span>`;
}
const tile = (nome, classe = '') => `<span class="tile ${classe}" aria-hidden="true">${ico(nome)}</span>`;

// ---------- Estado guardado neste browser ----------
const ler = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado: fica só em memória */ } };
const plano = {};
for (const [p, n] of Object.entries(ler('tbw-plano', {}))) if (temReceita(p) && lerNum(n) >= 0) plano[p] = lerNum(n);
const tenho = {};
for (const [p, n] of Object.entries(ler('tbw-tenho', {}))) if (lerNum(n) > 0) tenho[p] = lerNum(n);
const favoritos = new Set(ler('tbw-favoritos', []).filter(p => PRODUTOS.includes(p)));
let recentes = ler('tbw-recentes', []).filter(p => PRODUTOS.includes(p));
const prefs = Object.assign({ vista: 'grelha', modo: 'diretos' }, ler('tbw-prefs', {}));
const guardarPlano = () => { gravar('tbw-plano', plano); gravar('tbw-tenho', tenho); contarPlano(); };
const guardarPrefs = () => gravar('tbw-prefs', prefs);
function contarPlano() { const n = Object.keys(plano).length; $('#contaPlano').textContent = n || ''; }

// ---------- Avisos (notificações discretas) ----------
function avisar(texto, acao) {
  const el = document.createElement('div');
  el.className = 'aviso';
  el.innerHTML = `<span>${esc(texto)}</span>${acao ? `<a href="${acao.href}">${esc(acao.texto)}</a>` : ''}`;
  $('#avisos').append(el);
  setTimeout(() => el.classList.add('sai'), 2800);
  setTimeout(() => el.remove(), 3200);
}

// ---------- Rotas ----------
// #/inicio · #/receitas?q=&cat=&estacao=&material=&ordem= · #/receita/<nome> · #/planeador · #/mapa?estacao=
// Links antigos (#q=..&local=..&aba=.., #calculadora, #mapa, #receitas) continuam a funcionar.
const VISTAS = ['inicio', 'receitas', 'receita', 'planeador', 'mapa'];
export const ligacao = (nome, arg = '', params) => {
  const qs = params ? String(new URLSearchParams(Object.entries(params).filter(([, v]) => v))) : '';
  return `#/${nome}${arg ? '/' + encodeURIComponent(arg) : ''}${qs ? '?' + qs : ''}`;
};
function lerRota() {
  const h = decodeURI(location.hash.slice(1));
  if (!h) return { nome: 'inicio', p: new URLSearchParams() };
  if (!h.startsWith('/')) {
    const curtos = { receitas: 'receitas', calculadora: 'planeador', mapa: 'mapa', plano: 'planeador' };
    if (curtos[h]) return { nome: curtos[h], p: new URLSearchParams(), antigo: true };
    const a = new URLSearchParams(location.hash.slice(1)), p = new URLSearchParams();
    if (a.get('q')) p.set('q', a.get('q'));
    if (a.get('local')) p.set('estacao', a.get('local'));
    const aba = a.get('aba');
    return { nome: aba === 'plano' ? 'planeador' : aba === 'mapa' ? 'mapa' : 'receitas', p, antigo: true };
  }
  const [caminho, qs = ''] = location.hash.slice(2).split('?');
  const [nome, ...resto] = caminho.split('/');
  return { nome: VISTAS.includes(nome) ? nome : 'inicio', arg: resto.length ? decodeURIComponent(resto.join('/')) : '', p: new URLSearchParams(qs) };
}
const substituir = url => history.replaceState(null, '', url);

let rotaAtual = null, primeira = true, navegacoes = 0;
const scrolls = {};
function mostrarRota() {
  const r = lerRota();
  if (r.antigo) substituir(ligacao(r.nome, r.arg, Object.fromEntries(r.p)));
  if (rotaAtual) scrolls[rotaAtual] = scrollY;
  const chave = location.hash;
  for (const v of VISTAS) $('#v-' + v).hidden = v !== r.nome;
  for (const a of document.querySelectorAll('.nav [data-rota]')) {
    const ativo = a.dataset.rota === r.nome || (r.nome === 'receita' && a.dataset.rota === 'receitas');
    ativo ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }
  document.body.dataset.pagina = r.nome;
  ({ inicio: vistaInicio, receitas: vistaReceitas, receita: vistaReceita, planeador: vistaPlaneador, mapa: vistaMapa })[r.nome](r);
  const titulos = { inicio: 'Crafts TBW', receitas: 'Receitas', receita: r.arg, planeador: 'Planeador', mapa: 'Mapa' };
  document.title = r.nome === 'inicio' ? 'Crafts TBW' : `${titulos[r.nome]} · Crafts TBW`;
  if (r.nome !== 'mapa') scrollTo(0, scrolls[chave] || 0);
  // Leitores de ecrã: ao mudar de página, o foco vai para o título.
  if (!primeira) $('#v-' + r.nome + ' h1')?.focus({ preventScroll: true });
  primeira = false;
  rotaAtual = chave;
}
addEventListener('hashchange', () => { navegacoes++; mostrarRota(); });

// ---------- Pesquisa com sugestões (caixa reutilizável) ----------
const INDICE = [
  ...PRODUTOS.map(p => ({ tipo: 'item', nome: p, textos: [cats[receitasDe(p)[0].categoria]?.nome] })),
  ...SOLTOS.map(m => ({ tipo: 'material', nome: m })),
  ...LOCAIS.map(l => ({ tipo: 'estacao', nome: l.nome, id: l.id, textos: [TIPOS[l.tipo]] })),
  ...CATEGORIAS.map(c => ({ tipo: 'categoria', nome: c.nome, id: c.id })),
];
const INDICE_PLANO = PRODUTOS.filter(temReceita).map(p => ({ tipo: 'item', nome: p }));
const GRUPOS = { item: 'Itens', material: 'Matérias-primas', estacao: 'Estações', categoria: 'Categorias' };

function caixaPesquisa(id, rotulo, valor = '') {
  return `<div class="pesquisa" data-pesquisa="${id}">
    ${SVG.lupa}
    <input type="search" id="pq-${id}" role="combobox" aria-expanded="false" aria-controls="sg-${id}" aria-autocomplete="list"
      autocomplete="off" spellcheck="false" placeholder="${esc(rotulo)}" aria-label="${esc(rotulo)}" value="${esc(valor)}">
    <button type="button" class="limpar" data-limpar-pesquisa aria-label="Limpar pesquisa"${valor ? '' : ' hidden'}>${SVG.fechar}</button>
    <div class="sugestoes" id="sg-${id}" role="listbox" aria-label="Sugestões" hidden></div>
  </div>`;
}

function metaSugestao(e) {
  if (e.tipo === 'item') { const c = receitasDe(e.nome)[0]; return `${cats[c.categoria]?.nome || ''} · ${locais[c.local]?.nome || 'Sem estação'}`; }
  if (e.tipo === 'material') return `Usada em ${plural(usadoEm(e.nome).length, 'receita', 'receitas')}`;
  if (e.tipo === 'estacao') return `${TIPOS[locais[e.id].tipo]} · ${plural(CRAFTS.filter(c => c.local === e.id).length, 'receita', 'receitas')}`;
  return plural(CRAFTS.filter(c => c.categoria === e.id).length, 'receita', 'receitas');
}

function atualizarSugestoes(caixa) {
  const input = $('input', caixa), lista = $('.sugestoes', caixa), id = caixa.dataset.pesquisa, q = input.value;
  $('.limpar', caixa).hidden = !q;
  const achados = procurar(id === 'planeador' ? INDICE_PLANO : INDICE, q, 8);
  if (!q.trim()) { fecharSugestoes(caixa); return; }
  let html = '', grupo = '';
  achados.forEach((e, i) => {
    if (e.tipo !== grupo) { grupo = e.tipo; html += `<div class="sg-grupo" role="presentation">${GRUPOS[grupo]}</div>`; }
    const icone = e.tipo === 'estacao' ? `<span class="ico" aria-hidden="true">${locais[e.id].icone}</span>`
      : e.tipo === 'categoria' ? `<span class="ico" aria-hidden="true">${cats[e.id].icone}</span>` : ico(e.nome);
    html += `<div class="sg-opcao" role="option" id="sg-${id}-${i}" aria-selected="false" data-tipo="${e.tipo}" data-nome="${esc(e.nome)}" data-id="${esc(e.id || '')}">
      ${icone}<span class="sg-txt"><span>${realce(e.nome, q)}</span><small>${esc(id === 'planeador' ? 'Juntar ao plano' : metaSugestao(e))}</small></span></div>`;
  });
  if (!achados.length) html = `<div class="sg-vazio">Nada encontrado para “${esc(q)}”. Experimenta parte do nome, ex.: “chapa” ou “ak”.</div>`;
  lista.innerHTML = html;
  lista.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  input.removeAttribute('aria-activedescendant');
}
function fecharSugestoes(caixa) {
  const lista = $('.sugestoes', caixa);
  lista.hidden = true; lista.innerHTML = '';
  $('input', caixa).setAttribute('aria-expanded', 'false');
  $('input', caixa).removeAttribute('aria-activedescendant');
}
function moverSugestao(caixa, d) {
  const ops = [...caixa.querySelectorAll('.sg-opcao')];
  if (!ops.length) return;
  const i = ops.findIndex(o => o.getAttribute('aria-selected') === 'true');
  const j = (i + d + ops.length) % ops.length;
  ops.forEach((o, k) => o.setAttribute('aria-selected', String(k === j)));
  ops[j].scrollIntoView({ block: 'nearest' });
  $('input', caixa).setAttribute('aria-activedescendant', ops[j].id);
}
function escolherSugestao(caixa, op) {
  const id = caixa.dataset.pesquisa, { tipo, nome } = op.dataset, sid = op.dataset.id;
  fecharSugestoes(caixa);
  if (id === 'planeador') { $('input', caixa).value = ''; $('.limpar', caixa).hidden = true; return juntarAoPlano(nome, { ficar: true }); }
  if (tipo === 'item') return (location.hash = ligacao('receita', nome));
  if (tipo === 'material') return (location.hash = ligacao('receitas', '', { material: nome }));
  if (tipo === 'categoria') return (location.hash = ligacao('receitas', '', { cat: sid }));
  location.hash = locais[sid]?.x != null ? ligacao('mapa', '', { estacao: sid }) : ligacao('receitas', '', { estacao: sid });
}

document.addEventListener('input', e => {
  const caixa = e.target.closest?.('.pesquisa');
  if (!caixa || e.target.tagName !== 'INPUT') return;
  atualizarSugestoes(caixa);
  if (caixa.dataset.pesquisa === 'receitas') filtrarCatalogo({ q: e.target.value });
});
document.addEventListener('keydown', e => {
  const caixa = e.target.closest?.('.pesquisa');
  if (caixa && e.target.tagName === 'INPUT') {
    const aberta = !$('.sugestoes', caixa).hidden;
    if (e.key === 'ArrowDown') { e.preventDefault(); aberta ? moverSugestao(caixa, 1) : atualizarSugestoes(caixa); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moverSugestao(caixa, -1); }
    else if (e.key === 'Escape') {
      if (aberta) fecharSugestoes(caixa);
      else if (e.target.value) { e.target.value = ''; atualizarSugestoes(caixa); if (caixa.dataset.pesquisa === 'receitas') filtrarCatalogo({ q: '' }); }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const op = $('.sg-opcao[aria-selected="true"]', caixa) || (caixa.dataset.pesquisa === 'planeador' && $('.sg-opcao', caixa));
      if (op) return escolherSugestao(caixa, op);
      fecharSugestoes(caixa);
      if (caixa.dataset.pesquisa === 'inicio' && e.target.value.trim()) location.hash = ligacao('receitas', '', { q: e.target.value.trim() });
    }
    return;
  }
  // "/" vai para a pesquisa da página (ou para a do início).
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) {
    const visivel = [...document.querySelectorAll('.vista:not([hidden]) .pesquisa input')][0];
    e.preventDefault();
    if (visivel) visivel.focus(); else { location.hash = '#/inicio'; setTimeout(() => $('#pq-inicio')?.focus(), 0); }
  }
});
document.addEventListener('mousedown', e => {
  const op = e.target.closest('.sg-opcao');
  if (op) { e.preventDefault(); escolherSugestao(op.closest('.pesquisa'), op); }
});
document.addEventListener('focusout', e => {
  const caixa = e.target.closest?.('.pesquisa');
  if (caixa) setTimeout(() => { if (!caixa.contains(document.activeElement)) fecharSugestoes(caixa); }, 120);
});

// ---------- Ações comuns: favoritos, planeador ----------
function alternarFavorito(p) {
  favoritos.has(p) ? favoritos.delete(p) : favoritos.add(p);
  gravar('tbw-favoritos', [...favoritos]);
  for (const b of document.querySelectorAll(`[data-fav="${CSS.escape(p)}"]`)) b.setAttribute('aria-pressed', String(favoritos.has(p)));
  avisar(favoritos.has(p) ? `${p} adicionado aos favoritos` : `${p} saiu dos favoritos`);
}
function juntarAoPlano(p, { ficar = false } = {}) {
  const r = motor.receitaDe(p);
  if (!r) return;
  const lote = r.qtd || 1;
  plano[p] = (plano[p] || 0) + lote;
  guardarPlano();
  avisar(`${p} no plano (${num(plano[p])})`, ficar ? null : { href: '#/planeador', texto: 'Ver plano' });
  if (ficar || lerRota().nome === 'planeador') desenharPlano();
}
const botaoFav = p => `<button type="button" class="btn-icone fav" data-fav="${esc(p)}" aria-pressed="${favoritos.has(p)}" aria-label="Favorito: ${esc(p)}" title="Favorito">${SVG.estrela}</button>`;
const botaoAdd = (p, classe = 'btn btn-sm') => temReceita(p)
  ? `<button type="button" class="${classe}" data-add="${esc(p)}" aria-label="Adicionar ${esc(p)} ao planeador">${SVG.mais}<span>Planeador</span></button>` : '';

document.addEventListener('click', e => {
  const fav = e.target.closest('[data-fav]');
  if (fav) return alternarFavorito(fav.dataset.fav);
  const add = e.target.closest('[data-add]');
  if (add) return juntarAoPlano(add.dataset.add);
  const limpar = e.target.closest('[data-limpar-pesquisa]');
  if (limpar) {
    const caixa = limpar.closest('.pesquisa'), input = $('input', caixa);
    input.value = ''; fecharSugestoes(caixa); limpar.hidden = true; input.focus();
    if (caixa.dataset.pesquisa === 'receitas') filtrarCatalogo({ q: '' });
  }
  const voltar = e.target.closest('[data-voltar]');
  if (voltar && navegacoes > 0) { e.preventDefault(); history.back(); }
});

// ---------- Início ----------
function miniLista(lista, vazio) {
  if (!lista.length) return `<p class="vazio-curto">${vazio}</p>`;
  return `<ul class="mini-lista">${lista.map(p => {
    const c = receitasDe(p)[0];
    return `<li><a href="${ligacao('receita', p)}">${tile(p, 'pq')}<span><b>${esc(p)}</b><small>${esc(locais[c.local]?.nome || 'Sem estação')}</small></span></a></li>`;
  }).join('')}</ul>`;
}
function vistaInicio() {
  const n = Object.keys(plano).length;
  const comSitio = LOCAIS.filter(l => l.x != null).length;
  $('#v-inicio').innerHTML = `<div class="pagina inicio">
    <header class="cab-inicio">
      <h1 tabindex="-1">Crafts TBW</h1>
      <p class="lead">Receitas, planeador de produção e mapa das estações do servidor.</p>
    </header>
    ${caixaPesquisa('inicio', 'Procura um item, material ou estação')}
    <p class="dica">Escreve parte do nome, ex.: <a href="${ligacao('receitas', '', { q: 'chapa' })}">chapa</a>, <a href="${ligacao('receita', 'AK-47')}">AK-47</a> ou <a href="${ligacao('receitas', '', { material: 'Scrap Metal' })}">Scrap Metal</a>. Atalho: tecla <kbd>/</kbd>.</p>
    <div class="atalhos">
      <a class="atalho" href="#/receitas"><b>Receitas</b><span>${plural(CRAFTS.length, 'receita', 'receitas')} em ${plural(LOCAIS.length, 'estação', 'estações')}</span></a>
      <a class="atalho" href="#/planeador"><b>Planeador</b><span>${n ? `${plural(n, 'item', 'itens')} no plano` : 'Calcula materiais e passos'}</span></a>
      <a class="atalho" href="#/mapa"><b>Mapa</b><span>${plural(comSitio, 'estação', 'estações')} no mapa e Cayo Perico</span></a>
    </div>
    <section class="secao" aria-labelledby="h-cats">
      <h2 id="h-cats">Categorias</h2>
      <ul class="categorias">${CATEGORIAS.map(c => `<li><a href="${ligacao('receitas', '', { cat: c.id })}">
        <span class="ico" aria-hidden="true">${c.icone}</span><span>${esc(c.nome)}</span><span class="n">${CRAFTS.filter(x => x.categoria === c.id).length}</span></a></li>`).join('')}</ul>
    </section>
    <div class="duas">
      <section class="secao" aria-labelledby="h-fav"><h2 id="h-fav">Favoritas</h2>
        ${miniLista([...favoritos], 'Ainda não tens favoritas. Carrega na estrela de uma receita para a guardares aqui.')}</section>
      <section class="secao" aria-labelledby="h-rec"><h2 id="h-rec">Vistas recentemente</h2>
        ${miniLista(recentes, 'As receitas que abrires aparecem aqui.')}</section>
    </div>
    ${n ? `<section class="secao resumo-plano"><div><h2>O teu plano</h2><p>${Object.entries(plano).map(([p, q]) => `${num(q)}× ${esc(p)}`).join(' · ')}</p></div>
      <a class="btn btn-pri" href="#/planeador">Abrir planeador</a></section>` : ''}
  </div>`;
}

// ---------- Catálogo de receitas ----------
const ORDENS = { relevancia: 'Relevância', az: 'Nome (A–Z)', za: 'Nome (Z–A)', estacao: 'Estação', ingredientes: 'Menos ingredientes', tempo: 'Mais rápidas' };
let filtros = {};

function aplicarFiltros(f, ignorar) {
  const q = (f.q || '').trim();
  let lista = CRAFTS.map(c => {
    if (!q) return { c, s: 1 };
    const s = Math.max(pontuar(c.produto, q), pontuar(locais[c.local]?.nome, q) - 20, pontuar(cats[c.categoria]?.nome, q) - 20,
      ...ings(c).map(([i]) => pontuar(i, q) - 30));
    return { c, s };
  }).filter(x => x.s > 0);
  if (f.cat && ignorar !== 'cat') lista = lista.filter(x => x.c.categoria === f.cat);
  if (f.estacao) lista = lista.filter(x => x.c.local === f.estacao);
  if (f.material) lista = lista.filter(x => f.material in (x.c.ingredientes || {}));
  const nome = (a, b) => a.c.produto.localeCompare(b.c.produto, 'pt');
  const ord = {
    relevancia: (a, b) => b.s - a.s || nome(a, b), az: nome, za: (a, b) => -nome(a, b),
    estacao: (a, b) => (locais[a.c.local]?.nome || '').localeCompare(locais[b.c.local]?.nome || '', 'pt') || nome(a, b),
    ingredientes: (a, b) => ings(a.c).length - ings(b.c).length || nome(a, b),
    tempo: (a, b) => (segundos(a.c.tempo) || 1e9) - (segundos(b.c.tempo) || 1e9) || nome(a, b),
  }[f.ordem] || nome;
  return lista.sort(ord).map(x => x.c);
}

function statsReceita(c) {
  if (!ings(c).length) return 'Apanha no local';
  return [`Faz ×${c.qtd || 1}`, plural(ings(c).length, 'ingrediente', 'ingredientes'), c.tempo].filter(Boolean).join(' · ');
}
function cartao(c, q) {
  const l = locais[c.local], lista = ings(c), mostrar = lista.slice(0, 4);
  return `<article class="cartao">
    <div class="cartao-topo">
      ${tile(c.produto)}
      <div class="cartao-nome">
        <h3><a class="estica" href="${ligacao('receita', c.produto)}">${realce(c.produto, q)}</a></h3>
        <p class="meta">${esc(cats[c.categoria]?.nome)} · ${l ? `${l.icone} ${realce(l.nome, q)}` : 'Sem estação'}</p>
      </div>
      ${botaoFav(c.produto)}
    </div>
    ${lista.length ? `<ul class="ings-mini" aria-label="Ingredientes">${mostrar.map(([i, n]) => `<li>${ico(i)}<span><b>${num(n)}</b> ${realce(i, q)}</span></li>`).join('')}
      ${lista.length > mostrar.length ? `<li class="mais">+${lista.length - mostrar.length}</li>` : ''}</ul>` : ''}
    <div class="cartao-pe"><span class="stats">${esc(statsReceita(c))}</span>${botaoAdd(c.produto)}</div>
  </article>`;
}
function linha(c, q) {
  const l = locais[c.local];
  return `<li class="linha">
    ${tile(c.produto, 'pq')}
    <div class="linha-nome"><a class="estica" href="${ligacao('receita', c.produto)}">${realce(c.produto, q)}</a>
      <small>${esc(cats[c.categoria]?.nome)} · ${l ? esc(l.nome) : 'Sem estação'}</small></div>
    <span class="linha-stats">${esc(statsReceita(c))}</span>
    ${botaoFav(c.produto)}${botaoAdd(c.produto, 'btn-icone add')}
  </li>`;
}

function vistaReceitas(r) {
  filtros = { q: r.p.get('q') || '', cat: r.p.get('cat') || '', estacao: r.p.get('estacao') || '', material: r.p.get('material') || '', ordem: r.p.get('ordem') || '' };
  if (!cats[filtros.cat]) filtros.cat = '';
  if (!locais[filtros.estacao]) filtros.estacao = '';
  $('#v-receitas').innerHTML = `<div class="pagina catalogo">
    <header class="cab"><h1 tabindex="-1">Receitas</h1><p class="lead" id="cat-conta" aria-live="polite"></p></header>
    <div class="cat-barra">
      ${caixaPesquisa('receitas', 'Filtrar por nome, material ou estação', filtros.q)}
      <button type="button" class="btn filtros-btn" aria-expanded="false" aria-controls="cat-filtros">${SVG.filtro}<span>Filtros</span><b class="conta" id="cat-nfiltros"></b></button>
      <div class="seg" role="group" aria-label="Vista">
        <button type="button" data-vista="grelha" aria-pressed="${prefs.vista === 'grelha'}" aria-label="Grelha" title="Grelha">${SVG.grelha}</button>
        <button type="button" data-vista="lista" aria-pressed="${prefs.vista === 'lista'}" aria-label="Lista compacta" title="Lista compacta">${SVG.lista}</button>
      </div>
    </div>
    <div class="chips" id="cat-chips" role="group" aria-label="Categoria"></div>
    <div class="filtros" id="cat-filtros">
      <label>Estação<select data-filtro="estacao"><option value="">Todas</option>
        ${LOCAIS.map(l => `<option value="${l.id}"${filtros.estacao === l.id ? ' selected' : ''}>${esc(l.nome)}</option>`).join('')}</select></label>
      <label>Usa o material<select data-filtro="material"><option value="">Qualquer</option>
        ${MATERIAIS.map(m => `<option${filtros.material === m ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      <label>Ordenar por<select data-filtro="ordem">${Object.entries(ORDENS).map(([k, v]) => `<option value="${k}"${(filtros.ordem || 'az') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>
    <div class="ativos" id="cat-ativos"></div>
    <div id="cat-resultados"></div>
  </div>`;
  desenharCatalogo();
}

function filtrarCatalogo(mudar) {
  Object.assign(filtros, mudar);
  if ('q' in mudar && !filtros.ordem && mudar.q) filtros.ordem = '';
  substituir(ligacao('receitas', '', filtros));
  desenharCatalogo();
}

function desenharCatalogo() {
  const f = { ...filtros, ordem: filtros.ordem || (filtros.q ? 'relevancia' : 'az') };
  const lista = aplicarFiltros(f), q = f.q;
  const base = aplicarFiltros(f, 'cat');
  const conta = id => base.filter(c => c.categoria === id).length;
  const chip = (id, txt, n) => `<button type="button" class="chip" data-cat="${id}" aria-pressed="${filtros.cat === id}"${n ? '' : ' disabled'}>${txt}<span class="n">${n}</span></button>`;
  $('#cat-chips').innerHTML = chip('', 'Todas', base.length) + CATEGORIAS.map(c => chip(c.id, `${c.icone} ${esc(c.nome)}`, conta(c.id))).join('');
  $('#cat-conta').textContent = `${plural(lista.length, 'receita', 'receitas')}${q || filtros.cat || filtros.estacao || filtros.material ? ' encontradas' : ''}`;
  const ativos = [
    filtros.estacao && ['estacao', `Estação: ${locais[filtros.estacao].nome}`],
    filtros.material && ['material', `Usa: ${filtros.material}`],
  ].filter(Boolean);
  $('#cat-nfiltros').textContent = ativos.length || '';
  const sel = locais[filtros.estacao];
  $('#cat-ativos').innerHTML = (ativos.length ? ativos.map(([k, t]) => `<button type="button" class="pilula" data-tirar-filtro="${k}" aria-label="Tirar filtro ${esc(t)}">${esc(t)} ${SVG.fechar}</button>`).join('')
      + `<button type="button" class="ligacao" data-tirar-filtro="todos">Limpar filtros</button>` : '')
    + (sel ? `<p class="nota-estacao">${esc(sel.notas || '')} ${sel.x != null ? `<a href="${ligacao('mapa', '', { estacao: sel.id })}">Ver no mapa</a>` : ''}</p>` : '');
  const res = $('#cat-resultados');
  if (!lista.length) {
    res.className = '';
    res.innerHTML = `<div class="vazio"><p><b>Nenhuma receita encontrada.</b></p>
      <p>${q ? `Não há nada com “${esc(q)}”${filtros.cat || ativos.length ? ' com estes filtros' : ''}.` : 'Não há receitas com estes filtros.'}</p>
      <p><button type="button" class="btn" data-tirar-filtro="tudo">Ver todas as receitas</button></p></div>`;
    return;
  }
  res.className = prefs.vista === 'lista' ? 'lista-compacta' : 'cartoes';
  res.innerHTML = prefs.vista === 'lista' ? `<ul>${lista.map(c => linha(c, q)).join('')}</ul>` : lista.map(c => cartao(c, q)).join('');
}

document.addEventListener('click', e => {
  if (!e.target.closest('#v-receitas')) return;
  const cat = e.target.closest('[data-cat]');
  if (cat) return filtrarCatalogo({ cat: cat.dataset.cat === filtros.cat ? '' : cat.dataset.cat });
  const vista = e.target.closest('[data-vista]');
  if (vista) {
    prefs.vista = vista.dataset.vista; guardarPrefs();
    for (const b of document.querySelectorAll('[data-vista]')) b.setAttribute('aria-pressed', String(b.dataset.vista === prefs.vista));
    return desenharCatalogo();
  }
  const tirar = e.target.closest('[data-tirar-filtro]');
  if (tirar) {
    const k = tirar.dataset.tirarFiltro;
    if (k === 'tudo') { location.hash = '#/receitas'; return; }
    const mudar = k === 'todos' ? { estacao: '', material: '' } : { [k]: '' };
    for (const [c] of Object.entries(mudar)) { const s = $(`[data-filtro="${c}"]`); if (s) s.value = ''; }
    return filtrarCatalogo(mudar);
  }
  const fb = e.target.closest('.filtros-btn');
  if (fb) { const aberto = fb.getAttribute('aria-expanded') === 'true'; fb.setAttribute('aria-expanded', String(!aberto)); $('#cat-filtros').classList.toggle('aberto', !aberto); }
});
document.addEventListener('change', e => {
  const s = e.target.closest('#v-receitas [data-filtro]');
  if (s) filtrarCatalogo({ [s.dataset.filtro]: s.value });
});

// ---------- Detalhe de uma receita ----------
function slots(c) {
  const lista = ings(c);
  const entrada = lista.length ? lista.map(([i, n]) => {
    const alvo = temReceita(i) ? ligacao('receita', i) : ligacao('receitas', '', { material: i });
    return `<a class="slot" href="${alvo}" title="${temReceita(i) ? `Ver a receita de ${esc(i)}` : `Receitas que usam ${esc(i)}`}">
      <span class="q">${num(n)}</span>${ico(i)}<span>${esc(i)}</span></a>`;
  }).join('') : `<div class="slot">${ico('Apanha')}<span>Apanha</span></div>`;
  return `<div class="slots">${entrada}<span class="seta" aria-label="dá">➜</span>
    <div class="slot saida">${c.qtd ? `<span class="q">${num(c.qtd)}</span>` : ''}${ico(c.produto)}<span>${esc(c.produto)}</span></div></div>`;
}
function linhasMaterial(mapa, extra = () => '') {
  return `<ul class="mats-lista">${[...mapa].map(([m, n]) => `<li>${ico(m)}<span class="nm">${temReceita(m) ? `<a href="${ligacao('receita', m)}">${esc(m)}</a>` : esc(m)}</span>
    <span class="qt">${num(n)}</span>${extra(m, n)}</li>`).join('')}</ul>`;
}
function vistaReceita(r) {
  const p = r.arg, todas = receitasDe(p), v = $('#v-receita');
  if (!todas.length) {
    v.innerHTML = `<div class="pagina"><a class="voltar" href="#/receitas" data-voltar>${SVG.seta} Receitas</a>
      <div class="vazio"><h1 tabindex="-1">Receita não encontrada</h1><p>Não há nenhuma receita com o nome “${esc(p)}”.</p>
      <p><a class="btn" href="${ligacao('receitas', '', { q: p })}">Procurar “${esc(p)}”</a></p></div></div>`;
    return;
  }
  recentes = [p, ...recentes.filter(x => x !== p)].slice(0, 8);
  gravar('tbw-recentes', recentes);
  const c = todas[0], l = locais[c.local], feita = motor.receitaDe(p);
  const plan = feita ? motor.planear(new Map([[p, feita.qtd || 1]])) : null;
  const inter = plan ? [...plan.passos].filter(([x]) => x !== p) : [];
  const usos = usadoEm(p);
  v.innerHTML = `<div class="pagina detalhe">
    <a class="voltar" href="#/receitas" data-voltar>${SVG.seta} Receitas</a>
    <header class="det-cab">
      ${tile(p, 'gr')}
      <div class="det-titulo">
        <p class="selo">${cats[c.categoria]?.icone} ${esc(cats[c.categoria]?.nome)}</p>
        <h1 tabindex="-1">${esc(p)}</h1>
        <p class="meta">${l ? `${l.icone} ${esc(l.nome)}` : 'Sem estação'}${feita ? ` · Faz ×${feita.qtd || 1} por craft` : ''}${c.tempo ? ` · ${esc(c.tempo)}` : ''}</p>
      </div>
      <div class="det-acoes">
        ${botaoFav(p)}
        ${l?.x != null ? `<a class="btn" href="${ligacao('mapa', '', { estacao: l.id })}">${SVG.pino}<span>Ver no mapa</span></a>` : ''}
        ${feita ? `<button type="button" class="btn btn-pri" data-add="${esc(p)}">${SVG.mais}<span>Adicionar ao planeador</span></button>` : ''}
      </div>
    </header>
    <div class="det-grelha">
      <section class="bloco" aria-labelledby="h-rc">
        <h2 id="h-rc">${todas.length > 1 ? 'Receitas' : 'Receita'}</h2>
        ${todas.map(x => `${todas.length > 1 ? `<p class="meta">${esc(locais[x.local]?.nome || '')}</p>` : ''}${slots(x)}`).join('')}
        ${feita ? `<table class="tabela"><caption class="sr">Ingredientes de ${esc(p)}</caption>
          <thead><tr><th scope="col">Ingrediente</th><th scope="col">Qtd.</th><th scope="col">Tipo</th></tr></thead><tbody>
          ${ings(feita).map(([i, n]) => {
            const ri = motor.receitaDe(i);
            return `<tr><td>${ico(i)} ${ri ? `<a href="${ligacao('receita', i)}">${esc(i)}</a>` : esc(i)}</td><td>${num(n)}</td>
              <td>${ri ? `Intermédio · ${esc(locais[ri.local]?.nome || '')}` : 'Matéria-prima'}</td></tr>`;
          }).join('')}</tbody></table>` : `<p class="meta">${l?.notas ? esc(l.notas) : 'Apanha-se no local.'}</p>`}
        ${l && !l.x && l.notas ? `<p class="nota">${esc(l.notas)}</p>` : ''}
      </section>
      ${plan ? `<section class="bloco" aria-labelledby="h-base">
        <h2 id="h-base">Desde o início</h2>
        <p class="explica">Matérias-primas para 1 craft (${num(feita.qtd || 1)}× ${esc(p)}), contando os lotes dos intermédios.</p>
        ${linhasMaterial(plan.base)}
        ${inter.length ? `<h3>Materiais intermédios</h3>
          <ul class="mats-lista">${inter.map(([x, k]) => { const rx = motor.receitaDe(x); return `<li>${ico(x)}<span class="nm"><a href="${ligacao('receita', x)}">${esc(x)}</a>
            <small>${plural(k, 'craft', 'crafts')} em ${esc(locais[rx.local]?.nome || '?')}</small></span><span class="qt">${num(k * (rx.qtd || 1))}</span></li>`; }).join('')}</ul>` : ''}
        <p class="meta">Tempo total: ${duracao(motor.tempoTotal(plan.passos))}</p>
      </section>` : ''}
      <section class="bloco" aria-labelledby="h-usos">
        <h2 id="h-usos">Usado em</h2>
        ${usos.length ? `<ul class="mini-lista">${usos.map(u => `<li><a href="${ligacao('receita', u.produto)}">${tile(u.produto, 'pq')}<span><b>${esc(u.produto)}</b>
          <small>precisa de ${num(u.ingredientes[p])} · ${esc(locais[u.local]?.nome || '')}</small></span></a></li>`).join('')}</ul>`
          : '<p class="vazio-curto">Não é ingrediente de nenhuma outra receita.</p>'}
      </section>
    </div>
  </div>`;
}

// ---------- Planeador ----------
const abertos = new Set(); // <details> abertos (dependências, intermédios, passos), para não fecharem ao atualizar
document.addEventListener('toggle', e => {
  const k = e.target.dataset?.chave;
  if (k) e.target.open ? abertos.add(k) : abertos.delete(k);
}, true);
const aberto = k => (abertos.has(k) ? ' open' : '');
let avisoMax = '', confirmarLimpar = null;

function vistaPlaneador() {
  $('#v-planeador').innerHTML = `<div class="pagina planeador">
    <header class="cab"><h1 tabindex="-1">Planeador</h1>
      <p class="lead">Junta o que queres fazer: os materiais e os passos atualizam-se na hora e ficam guardados neste browser.</p></header>
    <div class="pl-grelha">
      <section class="bloco pl-plano" aria-labelledby="h-plano">
        <h2 id="h-plano">Plano de produção</h2>
        ${caixaPesquisa('planeador', 'Juntar item ao plano…')}
        <div id="pl-itens"></div>
      </section>
      <section class="bloco pl-mats" aria-labelledby="h-mats" id="pl-resumo"></section>
    </div>
  </div>`;
  desenharPlano();
}

function arvoreHTML(no, chave) {
  const r = motor.receitaDe(no.item);
  const txt = `${ico(no.item)}<span class="nm">${esc(no.item)}</span><span class="qt">${num(no.n)}</span>${r ? `<small>${plural(no.crafts, 'craft', 'crafts')} · ${esc(locais[r.local]?.nome || '')}</small>` : '<small>matéria-prima</small>'}`;
  if (!no.filhos.length) return `<li><div class="no">${txt}</div></li>`;
  const k = `${chave}/${no.item}`;
  return `<li><details data-chave="${esc(k)}"${aberto(k)}><summary class="no">${txt}</summary><ul>${no.filhos.map(f => arvoreHTML(f, k)).join('')}</ul></details></li>`;
}

function comFoco(fn) {
  const a = document.activeElement, chave = a?.dataset?.foco, pos = a?.selectionStart;
  fn();
  if (!chave) return;
  const el = document.querySelector(`[data-foco="${CSS.escape(chave)}"]`);
  if (el && el !== document.activeElement) { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos); } catch { /* sem cursor */ } }
}

function calcularPlano() {
  const pedidos = new Map(Object.entries(plano).filter(([, n]) => n > 0));
  const inter = Object.fromEntries(Object.entries(tenho).filter(([p]) => temReceita(p)));
  const total = motor.planear(pedidos, tenho);
  const precisa = prefs.modo === 'diretos' ? motor.diretos(pedidos) : motor.planear(pedidos, inter).base;
  const linhas = [...precisa].map(([m, n]) => {
    const tens = tenho[m] || 0;
    return { m, n, tens, falta: Math.max(0, n - tens), sobra: Math.max(0, tens - n) };
  });
  return { pedidos, total, linhas };
}

function desenharPlano() {
  if (lerRota().nome !== 'planeador' || !$('#pl-itens')) return;
  comFoco(() => {
    const itens = Object.keys(plano);
    $('#pl-itens').innerHTML = itens.length ? `<ul class="pl-lista">${itens.map(p => {
      const r = motor.receitaDe(p), l = locais[r.local];
      return `<li class="pl-item">
        <div class="pl-linha">
          ${tile(p, 'pq')}
          <div class="pl-nome"><a href="${ligacao('receita', p)}">${esc(p)}</a><small>${l ? esc(l.nome) : 'Sem estação'}${r.tempo ? ` · ${esc(r.tempo)} por craft` : ''}</small></div>
          <div class="passo" role="group" aria-label="Quantidade de ${esc(p)}">
            <button type="button" class="btn-icone" data-mais="-1" data-p="${esc(p)}" aria-label="Menos ${esc(p)}">${SVG.menos}</button>
            <input type="text" inputmode="numeric" pattern="[0-9]*" value="${plano[p]}" data-pq="${esc(p)}" data-foco="pq:${esc(p)}" aria-label="Quantidade de ${esc(p)}">
            <button type="button" class="btn-icone" data-mais="1" data-p="${esc(p)}" aria-label="Mais ${esc(p)}">${SVG.mais}</button>
          </div>
          <button type="button" class="btn-icone tirar" data-tira="${esc(p)}" aria-label="Tirar ${esc(p)} do plano" title="Tirar do plano">${SVG.lixo}</button>
        </div>
        ${plano[p] ? `<details class="deps" data-chave="dep:${esc(p)}"${aberto('dep:' + p)}><summary>Dependências</summary>
          <ul class="arvore">${motor.arvore(p, plano[p]).filhos.map(f => arvoreHTML(f, 'dep:' + p)).join('')}</ul></details>` : ''}
      </li>`;
    }).join('')}</ul>
    <div class="pl-acoes">
      <button type="button" class="btn" data-max title="Sobe todos os itens na mesma proporção até onde chega o que escreveste em Tens">MAX com o que tens</button>
      <button type="button" class="btn btn-perigo${confirmarLimpar ? ' confirmar' : ''}" data-limpar-plano>${confirmarLimpar ? 'Confirmar: limpar plano' : 'Limpar plano'}</button>
      ${confirmarLimpar ? '<button type="button" class="ligacao" data-cancelar-limpar>Cancelar</button>' : ''}
    </div>
    <p class="pl-aviso" role="status">${esc(avisoMax)}</p>`
      : `<div class="vazio"><p><b>O plano está vazio.</b></p><p>Procura um item acima, ou usa <b>Planeador</b> numa receita.</p>
        <p class="sugere">Experimenta: ${['Pistola', 'Mola', 'Chapa de Ferro'].map(p => `<button type="button" class="pilula" data-add="${p}">${ico(p)} ${p}</button>`).join(' ')}</p></div>`;

    const resumo = $('#pl-resumo');
    if (!itens.length) { resumo.innerHTML = `<h2 id="h-mats">Materiais</h2><p class="vazio-curto">Os materiais aparecem aqui quando juntares itens ao plano.</p>`; return; }
    const { pedidos, total, linhas } = calcularPlano();
    const faltam = linhas.filter(x => x.falta), prontos = linhas.filter(x => !x.falta);
    const inter = [...total.passos].filter(([p]) => !pedidos.has(p));
    const porEstacao = new Map();
    for (const [p, k] of total.passos) {
      const r = motor.receitaDe(p), id = r.local || '?';
      const e = porEstacao.get(id) || { crafts: 0, seg: 0, itens: [] };
      e.crafts += k; e.seg += k * segundos(r.tempo); e.itens.push(p);
      porEstacao.set(id, e);
    }
    const seg = motor.tempoTotal(total.passos);
    const linhaMat = x => `<li class="mat${x.falta ? '' : ' ok'}">
      <input type="checkbox" class="recolhido" data-recolhido="${esc(x.m)}" data-n="${x.n}" ${x.falta ? '' : 'checked'} aria-label="${esc(x.m)} recolhido">
      ${ico(x.m)}
      <span class="nm">${esc(x.m)}${prefs.modo === 'diretos' && temReceita(x.m) ? ' <span class="tag">intermédio</span>' : ''}</span>
      <span class="cel"><small>Precisas</small><b>${num(x.n)}</b></span>
      <label class="cel tens"><small>Tens</small><input type="text" inputmode="numeric" pattern="[0-9]*" placeholder="0" value="${x.tens || ''}"
        data-tem="${esc(x.m)}" data-foco="tem:${esc(x.m)}" aria-label="Quanto ${esc(x.m)} tens"></label>
      <span class="cel estado">${x.falta ? `<small>Em falta</small><b class="falta">${num(x.falta)}</b>` : `<small>Pronto</small><b class="pronto">✓${x.sobra ? ` +${num(x.sobra)}` : ''}</b>`}</span>
    </li>`;
    resumo.innerHTML = `
      <div class="pl-mats-cab"><h2 id="h-mats">Materiais</h2>
        <button type="button" class="btn btn-sm" data-copiar>${SVG.copiar}<span>Copiar lista</span></button></div>
      <div class="seg largo" role="group" aria-label="Que materiais mostrar">
        <button type="button" data-modo="diretos" aria-pressed="${prefs.modo === 'diretos'}">Diretos</button>
        <button type="button" data-modo="base" aria-pressed="${prefs.modo === 'base'}">Base</button>
      </div>
      <p class="explica">${prefs.modo === 'diretos'
        ? '<b>Diretos:</b> só os ingredientes das receitas do plano (ex.: as chapas para as peças).'
        : '<b>Base:</b> desce a cadeia toda até às matérias-primas (madeira, pedra…), já contando os intermédios que tens.'}</p>
      <div class="progresso" role="progressbar" aria-label="Materiais prontos" aria-valuemin="0" aria-valuemax="${linhas.length}" aria-valuenow="${prontos.length}">
        <div style="width:${linhas.length ? prontos.length / linhas.length * 100 : 0}%"></div></div>
      <p class="progresso-txt">${prontos.length} de ${plural(linhas.length, 'material pronto', 'materiais prontos')}</p>
      ${faltam.length ? `<h3>Em falta <span class="n">${faltam.length}</span></h3><ul class="mats">${faltam.map(linhaMat).join('')}</ul>` : ''}
      ${prontos.length ? `<h3>Já tens <span class="n">${prontos.length}</span></h3><ul class="mats">${prontos.map(linhaMat).join('')}</ul>` : ''}
      <p class="nota">O inventário é o que escreves aqui (fica neste browser, não está ligado ao servidor). Marca a caixa quando já tiveres o material todo.</p>
      ${inter.length ? `<details class="sub" data-chave="inter"${aberto('inter')}><summary>Materiais intermédios <span class="n">${inter.length}</span></summary>
        <ul class="mats-lista">${inter.map(([p, k]) => { const r = motor.receitaDe(p); return `<li>${ico(p)}<span class="nm"><a href="${ligacao('receita', p)}">${esc(p)}</a>
          <small>${plural(k, 'craft', 'crafts')} em ${esc(locais[r.local]?.nome || '?')} · ${ings(r).map(([i, n]) => `${num(n * k)} ${esc(i)}`).join(', ')}</small></span>
          <span class="qt">${num(k * (r.qtd || 1))}</span></li>`; }).join('')}</ul></details>` : ''}
      ${porEstacao.size ? `<h3>Estações necessárias</h3><ul class="estacoes">${[...porEstacao].map(([id, e]) => { const l = locais[id];
        const destino = l?.x != null ? ligacao('mapa', '', { estacao: id }) : ligacao('receitas', '', { estacao: id });
        return `<li><a href="${destino}"><span class="ico" aria-hidden="true">${l?.icone || '📍'}</span><span class="nm">${esc(l?.nome || 'Sem estação')}
          <small>${plural(e.crafts, 'craft', 'crafts')}${e.seg ? ` · ${duracao(e.seg)}` : ''}${l?.x == null ? ' · mesa sem sítio fixo' : ''}</small></span></a></li>`; }).join('')}</ul>` : ''}
      ${total.passos.size ? `<details class="sub" data-chave="passos"${aberto('passos')}><summary>Passos por ordem <span class="n">${total.passos.size}</span>${seg ? ` · ${duracao(seg)}` : ''}</summary>
        <ol class="passos">${[...total.passos].map(([p, k]) => { const r = motor.receitaDe(p);
          return `<li>Faz <b>${num(k * (r.qtd || 1))}</b> ${ico(p)} ${esc(p)} <small>${plural(k, 'craft', 'crafts')} em ${esc(locais[r.local]?.nome || '?')}</small></li>`; }).join('')}</ol></details>`
        : '<p class="pronto-tudo">✓ Já tens tudo o que precisas.</p>'}`;
  });
}

function textoLista() {
  const { pedidos, total, linhas } = calcularPlano();
  const faltam = linhas.filter(x => x.falta);
  return [
    'Crafts TBW — plano',
    'Fazer: ' + [...pedidos].map(([p, n]) => `${num(n)}× ${p}`).join(', '),
    '',
    `Em falta (${prefs.modo === 'diretos' ? 'materiais diretos' : 'matérias-primas'}):`,
    ...(faltam.length ? faltam.map(x => `- ${num(x.falta)}× ${x.m}`) : ['- nada, já tens tudo']),
    '',
    `Tempo total: ${duracao(motor.tempoTotal(total.passos))}`,
  ].join('\n');
}
async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {
    const t = Object.assign(document.createElement('textarea'), { value: texto });
    document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

document.addEventListener('input', e => {
  const t = e.target;
  if (!t.closest?.('#v-planeador')) return;
  if (t.dataset.pq != null) { plano[t.dataset.pq] = lerNum(t.value); avisoMax = ''; }
  else if (t.dataset.tem != null) { const n = lerNum(t.value); n ? (tenho[t.dataset.tem] = n) : delete tenho[t.dataset.tem]; avisoMax = ''; }
  else return;
  guardarPlano();
  desenharPlano();
});
document.addEventListener('change', e => {
  const c = e.target.closest?.('[data-recolhido]');
  if (!c) return;
  const m = c.dataset.recolhido;
  if (c.checked) { tenho[m] = Math.max(tenho[m] || 0, +c.dataset.n); avisar(`${m} marcado como recolhido`); }
  else delete tenho[m];
  guardarPlano(); desenharPlano();
});
document.addEventListener('click', async e => {
  if (!e.target.closest('#v-planeador')) return;
  const mais = e.target.closest('[data-mais]');
  if (mais) { const p = mais.dataset.p; plano[p] = Math.max(0, (plano[p] || 0) + +mais.dataset.mais); avisoMax = ''; guardarPlano(); return desenharPlano(); }
  const tira = e.target.closest('[data-tira]');
  if (tira) { delete plano[tira.dataset.tira]; guardarPlano(); avisar(`${tira.dataset.tira} saiu do plano`); return desenharPlano(); }
  const modo = e.target.closest('[data-modo]');
  if (modo) { prefs.modo = modo.dataset.modo; guardarPrefs(); return desenharPlano(); }
  if (e.target.closest('[data-copiar]')) { avisar(await copiar(textoLista()) ? 'Lista de materiais copiada' : 'Não foi possível copiar'); return; }
  if (e.target.closest('[data-cancelar-limpar]')) { clearTimeout(confirmarLimpar); confirmarLimpar = null; return desenharPlano(); }
  if (e.target.closest('[data-limpar-plano]')) {
    if (!confirmarLimpar) { confirmarLimpar = setTimeout(() => { confirmarLimpar = null; desenharPlano(); }, 5000); return desenharPlano(); }
    clearTimeout(confirmarLimpar); confirmarLimpar = null;
    for (const p in plano) delete plano[p];
    avisoMax = ''; guardarPlano(); desenharPlano(); avisar('Plano limpo');
    return;
  }
  if (e.target.closest('[data-max]')) {
    const r = motor.maximo(new Map(Object.entries(plano)), tenho);
    if (!r) avisoMax = Object.keys(tenho).length ? 'Nada do que escreveste em Tens limita estes itens.' : 'Escreve primeiro em Tens quanto tens dos materiais.';
    else if (![...r.values()].some(Boolean)) avisoMax = 'Com o que tens não dá para nenhum.';
    else {
      for (const [p, n] of r) plano[p] = n;
      const ns = [...r.values()];
      avisoMax = ns.length === 1 ? `Dá para ${num(ns[0])}.` : ns.every(x => x === ns[0]) ? `Dá para ${num(ns[0])} de cada.` : 'É o máximo com o que tens.';
      guardarPlano();
    }
    desenharPlano();
  }
});

// ---------- Mapa ----------
function vistaMapa(r) {
  const v = $('#v-mapa');
  if (!v.dataset.montado) {
    v.dataset.montado = '1';
    v.innerHTML = `<div class="mapa-pagina">
      <aside class="mapa-painel" aria-label="Estações">
        <h1 tabindex="-1">Mapa</h1>
        <div class="pesquisa simples">${SVG.lupa}<input type="search" id="mp-busca" placeholder="Procurar estação" aria-label="Procurar estação" autocomplete="off"></div>
        <div class="chips" id="mp-filtros" role="group" aria-label="Mostrar no mapa"></div>
        <ul class="mp-lista" id="mp-lista"></ul>
      </aside>
      <div class="mapa-area"><div id="map" role="application" aria-label="Mapa do GTA V com as estações"></div><div class="mp-info" id="mp-info" hidden></div></div>
    </div>`;
  }
  montarMapa({ esc, ico, ligacao, plural, num, LOCAIS, CRAFTS, TIPOS, OFICINAS: window.OFICINAS || [], PONTOS: window.PONTOS || [], substituir })
    .then(() => selecionarNoMapa(r.p.get('estacao')));
}

// ---------- Arranque ----------
contarPlano();
mostrarRota();
