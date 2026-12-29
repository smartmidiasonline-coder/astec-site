// Monta o site em dist/ juntando os modelos (HTML) com o conteúdo (JSON editado no painel).
import { readFileSync as ler, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
const cfg = JSON.parse(ler('site.config.json', 'utf8'));
const icones = JSON.parse(ler('scripts/icones.json', 'utf8'));
const dados = n => JSON.parse(ler(`conteudo/${n}.json`, 'utf8'));
const esc = s => String(s ?? '').trim().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const avisos = [];

// Aceita link completo, arquivo enviado pelo painel ou página do site; o resto vira vazio.
const link = v => {
  const s = String(v ?? '').trim();
  if (/^https?:\/\//i.test(s)) return esc(s);
  if (/^\/?uploads\//.test(s)) return esc(s.replace(/^\//, '').split('/').map(p => encodeURIComponent(decodeURIComponent(p))).join('/'));
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s)) return esc('https://' + s);
  if (s) avisos.push(`Link ignorado: ${s}`);
  return '';
};
const abre = 'target="_blank" rel="noopener"';
const lista = (arq, chave, obrig) => (dados(arq)[chave] || []).filter(i => {
  const ok = obrig.every(k => String(i?.[k] ?? '').trim());
  if (!ok) avisos.push(`${arq}: item incompleto não foi publicado (${i?.titulo || i?.nome || 'sem nome'})`);
  return ok;
});

const livros = lista('livros', 'livros', ['titulo', 'capa']).map(l => {
  const h = link(l.link), ed = esc(l.edicao);
  const fim = h ? '<strong>Comprar</strong>' : 'Consulte disponibilidade';
  return `<a class="book" href="${h || 'contato.html'}"${h ? ' ' + abre : ''}><div class="cover img"><img src="${link(l.capa)}" alt="Capa do livro ${esc(l.titulo)}" loading="lazy"></div><div class="meta"><span class="bt">${esc(l.titulo)}</span>${ed ? ed + ' · ' : ''}${fim}</div></a>`;
}).join('');

const ead = lista('cursos-ead', 'cursos', ['nome', 'link']).map((c, i) => `<a class="ec ec${i % 3}" href="${link(c.link)}" ${abre}>
 <div class="ec-top"><span class="ec-tag">Curso online · EAD</span><svg class="ec-ic" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icones[c.icone] || icones.alerta}</svg></div>
 <div class="ec-body"><small>${esc(c.chamada) || 'Curso online de'}</small><b>${esc(c.nome)}</b></div>
 <ul class="ec-meta">${c.carga ? `<li><span>Carga horária</span>${esc(c.carga)}</li>` : ''}${c.instrutor ? `<li><span>Instrutor</span>${esc(c.instrutor)}</li>` : ''}</ul>
 <span class="ec-cta">Quero este curso →</span></a>`).join('');

const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const turmas = lista('turmas', 'turmas', ['nome', 'data']).filter(t => /^\d{4}-\d{2}-\d{2}/.test(t.data)).sort((a, b) => a.data.localeCompare(b.data));
const vazio = `<p class="eyebrow">Próximas turmas</p><h2>Novas turmas em breve</h2>
 <p class="lead" style="margin-top:14px">No momento não há turmas abertas. <a href="contato.html">Fale com a gente</a> para ser avisado da próxima.</p>`;
const blocoTurmas = !turmas.length ? vazio : `<div id="sem-turmas" hidden>${vazio}</div>
 <div id="com-turmas"><p class="eyebrow">Próximas turmas</p><h2>Turmas abertas</h2><div class="turmas">${turmas.map(t => {
  const [, m, d] = t.data.slice(0, 10).split('-'), h = link(t.link);
  const info = [t.horario, t.local].filter(Boolean).map(esc).join(' · ');
  return `<article class="turma" data-dia="${esc(t.data.slice(0, 10))}"><div class="date"><b>${d}</b><small>${meses[m - 1] || ''}</small></div><div class="tx"><h3>${esc(t.nome)}</h3>${info ? `<p>${info}</p>` : ''}${t.descricao ? `<p>${esc(t.descricao)}</p>` : ''}</div><a class="btn dark" href="${h || 'contato.html'}"${h ? ' ' + abre : ''}>Quero participar</a></article>`;
}).join('')}</div></div>
 <script>{const h=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),t=[...document.querySelectorAll('.turma')];t.forEach(e=>{if(e.dataset.dia<h)e.remove()});if(!document.querySelector('.turma')){document.getElementById('com-turmas').hidden=true;document.getElementById('sem-turmas').hidden=false}}</script>`;

const docs = n => lista(n, 'itens', ['titulo', 'arquivo']).filter(i => link(i.arquivo));
const itens = l => l.map(i => {
  const h = link(i.arquivo), ext = (h.match(/\.(pdf|docx?|xlsx?|pptx?)(?:$|\?)/i)?.[1] || 'link').toUpperCase();
  return `<li><a href="${h}" ${abre}><span class="t">${esc(i.titulo)}</span><span class="k">${ext}</span></a></li>`;
}).join('');

const servicos = lista('servicos', 'servicos', ['titulo']).map((s, i) => `<article class="svc"><div class="ic">${String(i + 1).padStart(2, '0')}</div><h3>${esc(s.titulo)}</h3><p>${esc(s.descricao)}</p></article>`).join('');
const contato = dados('contato'), inicio = dados('inicio'), sobre = dados('sobre');
const fone = s => { const d = String(s ?? '').replace(/\D/g, ''); return d.startsWith('55') && d.length > 11 ? d : '55' + d; };
const enc = s => encodeURIComponent(String(s ?? '').trim());

const base = {
  livros, ead, servicos, turmas: blocoTurmas,
  destaques: (sobre.destaques || []).filter(Boolean).map(d => `<li>${esc(d)}</li>`).join(''),
  tel1: '+' + fone(contato.telefone1), tel2: '+' + fone(contato.telefone2), zap: fone(contato.whatsapp),
  endereco_url: enc(contato.endereco), form_email: esc(cfg.email_dos_formularios), url: cfg.url.replace(/\/$/, ''),
  robots: cfg.publicado ? '' : '<meta name="robots" content="noindex, nofollow, noarchive">\n',
  'inicio.foto': link(inicio.foto), 'sobre.foto': link(sobre.foto)
};
for (const [n, o] of Object.entries({ contato, inicio, sobre })) for (const [k, v] of Object.entries(o)) base[`${n}.${k}`] ??= esc(v);
const paginasDoc = ['artigos', 'legislacao', 'jurisprudencia'];
for (const p of paginasDoc) base['n_' + p] = String(docs(p).length);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/admin', { recursive: true });
cpSync('public', 'dist', { recursive: true });
cpSync('admin', 'dist/admin', { recursive: true });
const cms = 'node_modules/decap-cms/dist/decap-cms.js';
if (existsSync(cms)) cpSync(cms, 'dist/admin/decap-cms.js'); else avisos.push('Painel sem o Decap: rode npm install');
let antigos = 0;
for (const f of readdirSync('modelos')) {
  const p = f.replace('.html', ''), v = { ...base, itens: paginasDoc.includes(p) ? itens(docs(p)) : '' };
  const out = ler(`modelos/${f}`, 'utf8').replace(/\{\{([\w.]+)\}\}/g, (_, k) => {
    if (!(k in v)) throw new Error(`Campo sem conteúdo: ${k} em ${f}`);
    return v[k];
  });
  antigos += (out.match(/astecconsultoria\.com\.br\/ws\//g) || []).length;
  writeFileSync(`dist/${f}`, out);
}
if (antigos) {
  const msg = `${antigos} fotos/arquivos ainda vêm do site antigo. Rode "Importar mídia" antes de trocar o domínio.`;
  if (cfg.publicado) throw new Error(msg);
  avisos.push(msg);
}
avisos.forEach(a => console.warn('AVISO: ' + a));
console.log('Site montado em dist/');
