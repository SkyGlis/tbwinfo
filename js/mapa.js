// Mapa interativo (Leaflet). O Leaflet só é carregado quando se abre o mapa pela primeira vez.
let ctx, map, L, pronto;
const marcadores = {};
let selecionada = null, oficinas, pontos;
const visiveis = { craft: true, processo: true, apanha: true, mesa: true, loja: true, oficinas: true, vendas: true };
const VISTA_INICIAL = [[-4000, -3800], [8000, 4500]];
const CAYO = [[-6150, 3700], [-4150, 5700]];

function carregarLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise((ok, falha) => {
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css' });
    const js = Object.assign(document.createElement('script'), { src: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js' });
    js.onload = () => ok(window.L);
    js.onerror = falha;
    document.head.append(css, js);
  });
}

export function montarMapa(contexto) {
  ctx = contexto;
  if (pronto) { map?.invalidateSize(); return pronto; }
  pronto = carregarLeaflet().then(l => { L = l; criar(); }).catch(() => {
    document.getElementById('map').innerHTML = '<div class="vazio"><p><b>Não foi possível carregar o mapa.</b></p><p>Verifica a ligação à internet e recarrega a página.</p></div>';
    pronto = null;
  });
  desenharPainel();
  return pronto;
}

const receitasDe = id => ctx.CRAFTS.filter(c => c.local === id);

function criar() {
  const { esc, LOCAIS, OFICINAS, PONTOS } = ctx;
  // Coordenadas do jogo direto no mapa: latLng = [y, x]. Calibrado com a grelha de 100 unidades dos tiles.
  const crs = L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(0.020625, 117.3125, -0.020625, 172.6) });
  map = L.map('map', { crs, minZoom: 1, maxZoom: 7, zoomSnap: 0.5, zoomControl: true });
  map.fitBounds(VISTA_INICIAL);

  // ponytail: tiles remotos (github.com/VIRUXE/gtav-map-tiles); copiar para local se o site cair.
  const tiles = estilo => L.tileLayer(`https://viruxe.github.io/gtav-map-tiles/${estilo}/{z}/{x}-{y}.webp`, {
    maxNativeZoom: 5, maxZoom: 7, noWrap: true, bounds: [[-4040, -5680], [8360, 6720]], attribution: 'Mapa © Rockstar Games',
  });
  const bases = { 'Satélite': tiles('satelite'), 'Estradas': tiles('atlas') };
  const oceano = { 'Satélite': '#143c6a', 'Estradas': '#0fa8d2' };
  // Cayo Perico: imagens à parte nas coordenadas do jogo (github.com/dongdongbonkbonk/Cayo-Perico-Map).
  const ilha = { 'Satélite': L.imageOverlay('cayo-satelite.webp', CAYO), 'Estradas': L.imageOverlay('cayo-estradas.webp', CAYO) };
  bases['Satélite'].addTo(map); ilha['Satélite'].addTo(map);
  L.control.layers(bases, null, { collapsed: true, position: 'topright' }).addTo(map);
  map.on('baselayerchange', e => {
    map.getContainer().style.background = oceano[e.name];
    for (const k in ilha) k === e.name ? ilha[k].addTo(map) : ilha[k].remove();
  });

  // Botões: repor vista e ir ao Cayo Perico.
  const Botoes = L.Control.extend({ options: { position: 'topleft' }, onAdd() {
    const d = L.DomUtil.create('div', 'leaflet-bar mp-botoes');
    d.innerHTML = `<a href="#" role="button" data-repor title="Repor vista" aria-label="Repor vista">⟲</a>
      <a href="#" role="button" data-cayo title="Ir para Cayo Perico" aria-label="Ir para Cayo Perico">🏝️</a>`;
    L.DomEvent.disableClickPropagation(d);
    d.addEventListener('click', e => {
      e.preventDefault();
      const anim = { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches };
      if (e.target.closest('[data-repor]')) map.fitBounds(VISTA_INICIAL, anim);
      if (e.target.closest('[data-cayo]')) map.flyToBounds(CAYO, { padding: [20, 20], ...anim });
    });
    return d;
  } });
  new Botoes().addTo(map);

  for (const l of LOCAIS.filter(l => l.x != null)) {
    const icon = L.divIcon({ className: '', html: `<div class="blip" style="--cor:${esc(l.cor)}">${esc(l.icone)}</div>`, iconSize: [36, 36], iconAnchor: [18, 18] });
    marcadores[l.id] = L.marker([l.y, l.x], { icon, title: l.nome, alt: l.nome, riseOnHover: true })
      .bindTooltip(esc(l.nome), { direction: 'top', offset: [0, -18] })
      .on('click', () => selecionarNoMapa(l.id, { voar: false }))
      .addTo(map);
  }
  const peq = (cor, html) => L.divIcon({ className: '', html: `<div class="blip peq" style="--cor:${cor}">${html}</div>`, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12] });
  const chave = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5a3 3 0 0 0-2.8 4.1L2.5 11.8a1.2 1.2 0 0 0 1.7 1.7l5.2-5.2a3 3 0 0 0 4.1-2.8l-1.8 1.8-1.7-.4-.4-1.7z"/></svg>';
  oficinas = L.layerGroup(OFICINAS.map(o => L.marker([o.y, o.x], { icon: peq('#3d7fb8', chave), title: o.nome, zIndexOffset: -100 })
    .bindTooltip(esc(o.nome), { direction: 'top', offset: [0, -12] })
    .bindPopup(`<b>${esc(o.nome)}</b><br>${esc(o.zona)}<br><small>Oficina de veículos</small>`))).addTo(map);
  pontos = L.layerGroup(PONTOS.map(p => L.marker([p.y, p.x], { icon: peq(esc(p.cor), esc(p.icone)), title: p.nome })
    .bindTooltip(esc(p.nome), { direction: 'top', offset: [0, -12] })
    .bindPopup(`<b>${esc(p.nome)}</b><br><small>${esc(p.notas || '')}</small>`))).addTo(map);

  // Botão direito (toque longo no telemóvel): coordenadas desse ponto, para registar novas estações.
  map.on('contextmenu', e => L.popup().setLatLng(e.latlng).setContent(`X ${Math.round(e.latlng.lng)}, Y ${Math.round(e.latlng.lat)}`).openOn(map));
  aplicarFiltros();
}

function desenharPainel() {
  const { esc, LOCAIS, TIPOS, plural, OFICINAS, PONTOS } = ctx;
  const conta = t => LOCAIS.filter(l => l.tipo === t).length;
  const chip = (k, txt, cor) => `<button type="button" class="chip" data-camada="${k}" aria-pressed="${visiveis[k]}">${cor ? `<span class="leg" style="--cor:${cor}"></span>` : ''}${txt}</button>`;
  document.getElementById('mp-filtros').innerHTML =
    Object.entries(TIPOS).filter(([t]) => conta(t)).map(([t, nome]) => chip(t, `${nome} <span class="n">${conta(t)}</span>`)).join('')
    + chip('oficinas', `Oficinas <span class="n">${OFICINAS.length}</span>`, '#3d7fb8')
    + (PONTOS.length ? chip('vendas', `Vendas <span class="n">${PONTOS.length}</span>`, '#7b4fa3') : '');
  const q = norm(document.getElementById('mp-busca').value);
  const lista = LOCAIS.filter(l => visiveis[l.tipo] && (!q || norm(`${l.nome} ${TIPOS[l.tipo]} ${l.notas || ''}`).includes(q)));
  document.getElementById('mp-lista').innerHTML = lista.length ? lista.map(l => `<li>
    <button type="button" class="mp-estacao" data-estacao="${l.id}" aria-current="${l.id === selecionada}">
      <span class="blip mini" style="--cor:${esc(l.cor)}" aria-hidden="true">${esc(l.icone)}</span>
      <span class="nm">${esc(l.nome)}<small>${TIPOS[l.tipo]} · ${plural(receitasDe(l.id).length, 'receita', 'receitas')}${l.x == null ? ' · sem sítio fixo' : ''}</small></span>
    </button></li>`).join('') : '<li class="vazio-curto">Nenhuma estação com esse nome.</li>';
}

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function aplicarFiltros() {
  if (!map) return;
  for (const l of ctx.LOCAIS) {
    const m = marcadores[l.id];
    if (m) visiveis[l.tipo] || l.id === selecionada ? m.addTo(map) : m.remove();
  }
  visiveis.oficinas ? oficinas.addTo(map) : oficinas.remove();
  visiveis.vendas ? pontos.addTo(map) : pontos.remove();
}

export function selecionarNoMapa(id, { voar = true } = {}) {
  const { esc, LOCAIS, TIPOS, ligacao, plural, num, substituir } = ctx;
  const l = LOCAIS.find(x => x.id === id);
  const info = document.getElementById('mp-info');
  for (const [k, m] of Object.entries(marcadores)) m.getElement()?.querySelector('.blip')?.classList.toggle('ativo', k === id);
  selecionada = l ? id : null;
  substituir(ligacao('mapa', '', { estacao: selecionada }));
  desenharPainel();
  if (!l) { info.hidden = true; return; }
  const rs = receitasDe(id);
  info.hidden = false;
  info.innerHTML = `<button type="button" class="btn-icone mp-fechar" data-fechar-info aria-label="Fechar">✕</button>
    <div class="mp-info-cab"><span class="blip" style="--cor:${esc(l.cor)}" aria-hidden="true">${esc(l.icone)}</span>
      <div><h2>${esc(l.nome)}</h2><p class="meta">${TIPOS[l.tipo]} · ${l.x != null ? `X ${num(l.x)}, Y ${num(l.y)}` : 'mesa sem sítio fixo no mapa'}</p></div></div>
    ${l.notas ? `<p class="notas">${esc(l.notas)}</p>` : ''}
    ${rs.length ? `<ul class="mp-receitas">${rs.slice(0, 6).map(c => `<li><a href="${ligacao('receita', c.produto)}">${ctx.ico(c.produto)} ${esc(c.produto)}</a></li>`).join('')}</ul>
      <a class="btn btn-pri btn-bloco" href="${ligacao('receitas', '', { estacao: id })}">Ver as ${plural(rs.length, 'receita', 'receitas')}</a>`
      : '<p class="vazio-curto">Ainda sem receitas registadas.</p>'}`;
  const m = marcadores[id];
  if (m && map) {
    m.addTo(map).setZIndexOffset(1000);
    m.getElement()?.querySelector('.blip')?.classList.add('ativo');
    if (voar) map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 4), { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches });
  }
}

document.addEventListener('click', e => {
  if (!e.target.closest('#v-mapa')) return;
  const est = e.target.closest('[data-estacao]');
  if (est) return selecionarNoMapa(est.dataset.estacao);
  const camada = e.target.closest('[data-camada]');
  if (camada) { const k = camada.dataset.camada; visiveis[k] = !visiveis[k]; desenharPainel(); return aplicarFiltros(); }
  if (e.target.closest('[data-fechar-info]')) selecionarNoMapa(null);
});
document.addEventListener('input', e => { if (e.target.id === 'mp-busca') desenharPainel(); });
