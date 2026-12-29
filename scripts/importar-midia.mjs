// Copia para public/uploads as fotos e os PDFs que ainda estão no site antigo e troca os links no conteúdo.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
const re = /https:\/\/astecconsultoria\.com\.br\/ws\/media-library\/([0-9a-f]+)\/([^"\s]+)/g;
const arqs = readdirSync('conteudo').map(f => 'conteudo/' + f);
const feitos = new Map(), usados = new Set(existsSync('public/uploads') ? readdirSync('public/uploads') : []);
let falhas = 0;
mkdirSync('public/uploads', { recursive: true });
for (const a of arqs) for (const [url, id, nome] of readFileSync(a, 'utf8').matchAll(re)) {
  if (feitos.has(url)) continue;
  const p = decodeURIComponent(nome).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), i = p.lastIndexOf('.');
  const ext = p.slice(i), raiz = p.slice(0, i).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let novo = raiz + ext; if (usados.has(novo) || raiz.length < 3) novo = `${raiz}-${id.slice(0, 6)}${ext}`;
  try {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    const tipo = r.headers.get('content-type') || '';
    if (!b.length || (tipo.includes('text/html'))) throw new Error('não veio um arquivo');
    writeFileSync('public/uploads/' + novo, b); usados.add(novo); feitos.set(url, '/uploads/' + novo);
    console.log('ok', novo);
  } catch (e) { falhas++; feitos.set(url, null); console.error('FALHOU', url, e.message); }
}
for (const a of arqs) {
  const t = readFileSync(a, 'utf8'), n = t.replace(re, u => feitos.get(u) || u);
  if (n !== t) writeFileSync(a, n);
}
console.log(`${[...feitos.values()].filter(Boolean).length} copiados, ${falhas} falhas`);
if (falhas) process.exitCode = 1;
