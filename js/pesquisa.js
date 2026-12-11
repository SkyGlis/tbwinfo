// Pesquisa: sem maiúsculas nem acentos, partes de palavras e pequenos erros de escrita.

export const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const palavras = s => norm(s).split(/[^a-z0-9.]+/).filter(Boolean);

// Distância de edição (com troca de letras vizinhas), parando cedo acima do limite.
export function distancia(a, b, limite = 2) {
  if (Math.abs(a.length - b.length) > limite) return limite + 1;
  let ant2 = null, ant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(ant[j] + 1, cur[j - 1] + 1, ant[j - 1] + custo);
      if (ant2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, ant2[j - 2] + 1);
      cur.push(v);
      menor = Math.min(menor, v);
    }
    if (menor > limite) return limite + 1;
    ant2 = ant; ant = cur;
  }
  return ant[b.length];
}

// Uma palavra da pesquisa "bate" numa palavra do texto: começo, parte, ou com 1-2 letras trocadas.
function bate(q, w) {
  if (w.startsWith(q)) return 3;
  if (q.length >= 3 && w.includes(q)) return 2;
  if (q.length < 4) return 0;
  const lim = q.length >= 7 ? 2 : 1;
  // Compara também com o início da palavra do mesmo tamanho ("scarp" ~ "scrap").
  return distancia(q, w, lim) <= lim || distancia(q, w.slice(0, q.length), lim) <= lim ? 1 : 0;
}

/** Pontuação de 0 (não bate) a 100 (igual). */
export function pontuar(texto, consulta) {
  const q = norm(consulta).trim(), t = norm(texto);
  if (!q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  const ws = palavras(texto);
  if (ws.some(w => w.startsWith(q))) return 80;
  if (t.includes(q)) return 65;
  const qs = palavras(consulta);
  if (!qs.length) return 0;
  let total = 0;
  for (const p of qs) {
    const melhor = Math.max(0, ...ws.map(w => bate(p, w)));
    if (!melhor) return 0;
    total += melhor;
  }
  return 20 + Math.round(30 * total / (3 * qs.length)); // 30 a 50
}

const escHTML = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Texto em HTML com os bocados que batem na pesquisa dentro de <mark>. */
export function realce(texto, consulta) {
  const original = String(texto ?? '');
  const qs = palavras(consulta).filter(q => q.length >= 1);
  if (!qs.length) return escHTML(original);
  // Mapa letra a letra entre o texto original e o normalizado (os acentos não mudam o tamanho).
  const letras = [...original];
  const n = letras.map(ch => norm(ch)[0] || ch).join('');
  const marcar = new Array(letras.length).fill(false);
  for (const q of qs) {
    let i = n.indexOf(q);
    while (i !== -1) { for (let k = i; k < i + q.length; k++) marcar[k] = true; i = n.indexOf(q, i + q.length); }
  }
  let html = '', dentro = false;
  letras.forEach((ch, i) => {
    if (marcar[i] && !dentro) { html += '<mark>'; dentro = true; }
    if (!marcar[i] && dentro) { html += '</mark>'; dentro = false; }
    html += escHTML(ch);
  });
  return html + (dentro ? '</mark>' : '');
}

/**
 * Procura num índice de entradas { tipo, nome, textos?: [] }.
 * Devolve as entradas que batem, da mais relevante para a menos.
 */
export function procurar(indice, consulta, limite = Infinity) {
  if (!norm(consulta).trim()) return [];
  const prioridade = { item: 0, material: 1, estacao: 2, categoria: 3 };
  return indice
    .map(e => ({ e, p: Math.max(pontuar(e.nome, consulta), ...(e.textos || []).map(t => pontuar(t, consulta) - 25)) }))
    .filter(r => r.p > 0)
    .sort((a, b) => b.p - a.p || (prioridade[a.e.tipo] ?? 9) - (prioridade[b.e.tipo] ?? 9) || a.e.nome.localeCompare(b.e.nome, 'pt'))
    .slice(0, limite)
    .map(r => r.e);
}
