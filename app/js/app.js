import { config } from './config.js';
import { ACTIVITIES, CATS, MATERIALS, OLD_SITE } from './content.js';
import { openStore, total, newId } from './store.js';
import { scene, boat, icons } from './art.js';
import { pages } from './pages.js';

/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let lang = 'pt'; try { lang = localStorage.getItem('iflearn-lang') === 'en' ? 'en' : 'pt'; } catch {}
const L = (pt, en) => lang === 'pt' ? pt : en;
const pctOf = (a, b) => b ? Math.round(100 * a / b) : 0;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const bar = (p, cls = '', label = '') => `<span class="bar ${cls}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="${esc(label)}"><i style="width:${p}%"></i></span>`;
const day = t => { const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5 + .5); return d <= 0 ? L('hoje', 'today') : d === 1 ? L('ontem', 'yesterday') : L(`há ${d} dias`, `${d} days ago`); };
const dueText = d => { const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short' }); };
const ytId = s => (String(s || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|^)([\w-]{11})(?:$|[?&/#])/) || [])[1] || '';
const nameOf = a => lang === 'pt' && a.titlePt ? a.titlePt : a.title;

let store, user = null, classActs = [], pending = [], run = null, draft = null, dirty = false, seq = 0;
const cache = { klass: null, student: null, q: '' };

let toastT; function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200); }
const ERR = {
  'auth/email-already-in-use': ['Este e-mail já tem uma conta. Tente entrar.', 'This email already has an account. Try logging in.'],
  'auth/invalid-credential': ['E-mail ou senha incorretos.', 'Wrong email or password.'], 'auth/wrong-password': ['E-mail ou senha incorretos.', 'Wrong email or password.'], 'auth/user-not-found': ['E-mail ou senha incorretos.', 'Wrong email or password.'],
  'auth/invalid-email': ['Confira o e-mail digitado.', 'Check the email address.'], 'auth/weak-password': ['A senha precisa de pelo menos 6 caracteres.', 'The password needs at least 6 characters.'],
  'auth/too-many-requests': ['Muitas tentativas. Espere alguns minutos.', 'Too many attempts. Wait a few minutes.'], 'auth/network-request-failed': ['Sem conexão. Verifique a internet.', 'No connection. Check your internet.'],
  'class/not-found': ['Não existe turma com esse código. Confira com o professor.', 'No class has that code. Check with your teacher.'], 'teacher/bad-code': ['Código de professor incorreto.', 'Wrong teacher code.'],
  'demo/reset': ['No modo demonstração não há envio de e-mail.', 'The demo cannot send email.'], 'permission-denied': ['Você não tem permissão para fazer isso.', 'You do not have permission to do that.'],
  'auth/no-profile': ['Esta conta não tem um perfil no IFlearn. Fale com o professor.', 'This account has no IFlearn profile. Talk to your teacher.'],
};
const errText = e => { const m = ERR[e?.code]; if (!m) console.error(e); return m ? L(...m) : L('Algo deu errado. Tente de novo.', 'Something went wrong. Please try again.'); };

/* ---------- viagem ---------- */
const PORTS = [[0, 'Fortaleza', 'Fortaleza'], [450, 'Noronha', 'Noronha'], [1000, 'Cabo Verde', 'Cape Verde'], [1700, 'Canárias', 'Canary Islands'], [2500, 'Lisboa', 'Lisbon'], [3200, 'Londres', 'London']];
const GOAL = 3200, port = i => L(PORTS[i][1], PORTS[i][2]);
const portAt = pts => PORTS.findLastIndex(p => pts >= p[0]);
const sail = pts => Math.min(100, 100 * pts / GOAL);
const nextPort = pts => { const i = portAt(pts) + 1; return i < PORTS.length ? L(`Faltam ${PORTS[i][0] - pts} pontos para ${port(i)}.`, `${PORTS[i][0] - pts} points to ${port(i)}.`) : L('Você chegou a Londres!', 'You have reached London!'); };
const voyage = pts => `<div class="voy" role="img" aria-label="${esc(L(`${pts} pontos. ${nextPort(pts)}`, `${pts} points. ${nextPort(pts)}`))}"><div class="ship" style="left:${Math.max(3, Math.min(97, sail(pts)))}%">${boat}</div><div class="track"><i style="width:${sail(pts)}%"></i></div>${PORTS.map((p, i) => `<div class="port p${i} ${pts >= p[0] ? 'on' : ''}" style="left:${100 * p[0] / GOAL}%"><span>${port(i)}</span></div>`).join('')}</div>`;

/* ---------- atividades ---------- */
const catList = c => ACTIVITIES.filter(a => a.cat === c);
const find = id => ACTIVITIES.find(a => a.id === id) || classActs.find(a => a.id === id);
const rec = id => user?.progress?.[id];
const isDone = (p, a) => !!p?.[a.id];
const donePct = (p, list) => pctOf(list.filter(a => isDone(p, a)).length, list.length);
const kind = a => a.type === 'story' ? L('História interativa', 'Interactive story') : a.type === 'visit' ? L('Atividade externa', 'External activity') : a.type === 'match' ? L(`${a.pairs.length} pares`, `${a.pairs.length} pairs`) : (a.yt && a.cat ? L('Vídeo e ', 'Video and ') : '') + L(plural(a.questions.length, 'questão', 'questões'), plural(a.questions.length, 'question', 'questions'));
const item = a => { const r = rec(a.id); return `<li><a href="#a-${esc(a.id)}"><b>${esc(nameOf(a))}</b><small>${esc([a.by, kind(a), a.about, a.due && L('até ', 'due ') + dueText(a.due)].filter(Boolean).join(' · '))}</small><span class="score ${r ? 'done' : ''}">${r ? `${r.p}/${a.pts}<small>${L('feita', 'done')}</small>` : `${a.pts}<small>${L('pontos', 'points')}</small>`}</span></a></li>`; };
const list = as => `<ul class="acts">${as.map(item).join('')}</ul>`;
const catStrip = () => `<div class="cats">${Object.entries(CATS).map(([k, c]) => { const as = catList(k), n = as.filter(a => isDone(user?.progress, a)).length; return `<a href="#${k}">${icons[k]}<h3>${L(c.pt, c.en)}</h3><p>${L(c.dpt, c.den)}</p>${user?.role === 'student' ? bar(pctOf(n, as.length), '', L(c.pt, c.en)) + `<small>${L(`${n} de ${as.length} feitas`, `${n} of ${as.length} done`)}</small>` : `<small>${plural(as.length, L('atividade', 'activity'), L('atividades', 'activities'))}</small>`}</a>`; }).join('')}</div>`;
const suggest = () => { const seen = Object.keys(CATS).map(c => catList(c).find(a => !rec(a.id) && a.type !== 'visit')).filter(Boolean); const weak = ACTIVITIES.filter(a => rec(a.id)?.b < 70).sort((a, b) => rec(a.id).b - rec(b.id).b)[0]; return { next: seen.slice(0, 4), weak }; };

function vHome() {
  const pts = total(user?.progress), stu = user?.role === 'student';
  const hero = stu
    ? `<h1>${esc(L('Olá, ', 'Hello, ') + user.name.split(' ')[0])}!</h1><p>${L(`Você tem ${pts} pontos. `, `You have ${pts} points. `)}${nextPort(pts)}</p><div class="row"><a class="btn pri" href="#a-${(suggest().next[0] || ACTIVITIES[0]).id}">${L('Continuar viagem', 'Keep sailing')}</a><a class="btn" href="#progresso">${L('Meu progresso', 'My progress')}</a></div>`
    : `<h1>${L('Aprenda inglês e cruze o Atlântico', 'Learn English and cross the Atlantic')}</h1><p>${L('Vídeos, histórias, gramática, vocabulário e música. Cada atividade vale pontos, e cada ponto leva sua jangada para mais perto de Londres.', 'Videos, stories, grammar, vocabulary and music. Every activity earns points, and every point takes your raft closer to London.')}</p><div class="row">${user ? `<a class="btn pri" href="#turmas">${L('Abrir minhas turmas', 'Open my classes')}</a><a class="btn" href="#criar">${L('Criar atividade', 'Create an activity')}</a>` : `<a class="btn pri" href="#cadastro">${L('Criar conta', 'Create account')}</a><a class="btn" href="#atividades">${L('Experimentar sem conta', 'Try without an account')}</a>`}</div>`;
  const s = suggest();
  return `<section class="hero"><div class="wrap">${hero}</div>${scene(stu ? sail(pts) / 100 : .42, L('Fortaleza', 'Fortaleza'), L('Londres', 'London'))}</section>
  <section class="seaband"><div class="wrap sec"><h2>${L('Cinco jeitos de aprender', 'Five ways to learn')}</h2>${catStrip()}</div></section>
  ${stu ? `<section class="wrap sec">${classActs.length ? `<h2>${L('Do seu professor', 'From your teacher')}</h2>${list(classActs)}<br>` : ''}<h2>${L('Próximas paradas', 'Next stops')}</h2>${list([...(s.weak ? [s.weak] : []), ...s.next])}</section>`
    : `<section class="wrap sec two"><div class="stack"><h2>${L('Para estudantes', 'For students')}</h2><p>${L('Crie sua conta, entre na turma com o código do professor e faça as atividades no seu ritmo. Fica valendo sempre a sua melhor nota, então vale a pena tentar de novo.', 'Create your account, join your class with your teacher’s code and work at your own pace. Your best score always counts, so it is worth trying again.')}</p><a class="btn" href="#atividades">${L('Ver as atividades', 'See the activities')}</a></div><div class="stack"><h2>${L('Para professores', 'For teachers')}</h2><p>${L('Acompanhe o progresso de cada estudante, veja onde a turma tem mais dificuldade e crie suas próprias atividades, do planejamento à publicação.', 'Follow each student’s progress, see where the class struggles, and build your own activities from plan to publication.')}</p><a class="btn" href="#professores">${L('Teacher talk', 'Teacher talk')}</a></div></section>`}
  <section class="sunband"><div class="wrap sec two"><div class="stack"><h2>${L('Como usar o IFlearn', 'How to use IFlearn')}</h2><p>${L('O vídeo tutorial foi gravado para a primeira versão do site. Os conteúdos continuam os mesmos, com um visual novo.', 'The tutorial was recorded for the first version of the site. The content areas are the same, with a new look.')}</p></div><div>${video('uC7ZToLJFBw', 'Tutorial')}</div></div></section>`;
}

function video(id, title) {
  const link = `<a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${L('Abrir no YouTube', 'Open on YouTube')}</a>`;
  return config.embeds ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(title)}" loading="lazy" allowfullscreen allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe><small>${link}</small>` : `<p class="msg info">${L('Vídeo da atividade: ', 'Activity video: ')}${link}</p>`;
}
const frame = (url, title) => config.embeds ? `<iframe class="frame" src="${esc(url)}" title="${esc(title)}" loading="lazy" allowfullscreen></iframe>` : `<p><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${L('Abrir a atividade em outra aba', 'Open the activity in another tab')}</a></p>`;

function vCatalog(cat) {
  const q = cache.q.trim().toLowerCase(), hit = a => !q || [a.title, a.titlePt, a.topic, a.about, a.by, a.pairs?.flat().join(' ')].join(' ').toLowerCase().includes(q);
  const tabs = [['atividades', L('Todas', 'All')], ...Object.entries(CATS).map(([k, c]) => [k, L(c.pt, c.en)])];
  const mine = !cat && user?.role === 'student' ? classActs.filter(hit) : [];
  const groups = (cat ? [cat] : Object.keys(CATS)).map(k => { const as = catList(k).filter(hit); if (!as.length) return ''; const topics = [...new Set(as.map(a => a.topic))];
    return `<div class="group"><h2>${L(CATS[k].pt, CATS[k].en)}</h2><p>${L(CATS[k].dpt, CATS[k].den)}</p>${topics.map(t => (topics.length > 1 ? `<h3>${esc(t)}</h3>` : '') + list(as.filter(a => a.topic === t))).join('')}</div>`; }).join('');
  return `<div class="wrap sec"><h1>${L('Atividades', 'Activities')}</h1><form class="tools" data-form="search"><label>${L('Buscar por tema, título ou palavra', 'Search by topic, title or word')}<input id="q" type="search" value="${esc(cache.q)}" autocomplete="off"></label><button class="btn">${L('Buscar', 'Search')}</button></form><nav class="tabs" aria-label="${L('Categorias', 'Categories')}">${tabs.map(([k, t]) => `<a href="#${k}" ${k === (cat || 'atividades') ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${mine.length ? `<div class="group"><h2>${L('Do seu professor', 'From your teacher')}</h2>${list(mine)}</div>` : ''}${groups || (mine.length ? '' : `<p class="msg info" style="margin-top:28px">${L('Nada encontrado. Tente outra palavra.', 'Nothing found. Try another word.')}</p>`)}</div>`;
}

/* ---------- execução ---------- */
const answerOf = (a, q) => a.type === 'quiz' && q.k != null ? q.o[q.k] : q.a;
function begin(a) {
  run = { a, i: 0, right: 0, said: null, over: null, scene: 'start', log: [] };
  if (a.type === 'quiz') run.opts = a.questions.map(q => shuffle(q.o.filter(o => o.trim())));
  if (a.type === 'match') Object.assign(run, { left: shuffle(a.pairs.map((_, i) => i)), rightCol: shuffle(a.pairs.map((_, i) => i)), done: new Set(), pick: null, miss: 0, bad: null });
}
const norm = s => s.trim().toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').replace(/[.!]$/, '');
function vPlay(id) {
  const a = find(id);
  if (!a) return `<div class="wrap sec stack"><h1>${L('Atividade não encontrada', 'Activity not found')}</h1><p>${L('Ela pode ter sido retirada pelo professor, ou você precisa entrar na sua conta.', 'Your teacher may have withdrawn it, or you need to log in.')}</p><a class="btn" href="#atividades">${L('Ver atividades', 'See activities')}</a></div>`;
  if (run?.a.id !== a.id) begin(a);
  const intro = a.type === 'story' || a.type === 'visit' ? L(a.pt, a.en) : a.type === 'fill' && a.pt ? L(a.pt, a.en) : a.intro || a.about || (a.type === 'match' ? L('Toque em uma palavra e depois no par dela.', 'Tap a word, then its pair.') : '');
  const back = a.cat || (user?.role === 'teacher' ? 'criar' : 'atividades');
  return `<div class="wrap sec"><div class="play"><div class="stack"><a href="#${back}">${L('Voltar', 'Back')}</a><h1>${esc(nameOf(a))}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}</div>
  ${a.yt ? `<div>${video(ytId(a.yt), a.title)}</div>` : a.embed && a.type !== 'visit' ? frame(a.embed, a.title) : ''}
  ${a.rule ? `<div class="rule"><h3>${L('Revisão', 'Review')}</h3><ul>${a.rule[0].map(r => `<li>${esc(r)}</li>`).join('')}</ul><p>${esc(a.rule[1])}</p></div>` : ''}
  <div id="stage" class="stack">${stage()}</div></div></div>`;
}
function stage() {
  const { a } = run; if (run.over) return vOver();
  if (a.type === 'visit') return `${a.embed ? frame(a.embed, a.title) : `<p><a class="btn pri" href="${esc(a.link)}" target="_blank" rel="noopener">${L('Abrir o livro', 'Open the book')}</a></p>`}<p>${L(`Terminou? Marque aqui para receber ${a.pts} pontos.`, `Finished? Mark it here to get ${a.pts} points.`)}</p><button class="btn" data-do="visited">${L('Terminei esta atividade', 'I finished this activity')}</button>`;
  if (a.type === 'story') { const s = a.scenes[run.scene]; return `<p class="scene" id="scene" tabindex="-1">${esc(s.t)}</p><div class="row">${'speechSynthesis' in window ? `<button class="btn sm" data-do="speak">${L('Ouvir', 'Listen')}</button>` : ''}</div>${s.end ? `<h2>${esc(s.title)}</h2><button class="btn pri" data-do="ending">${L('Ver meus pontos', 'See my points')}</button>` : `<div class="choices">${s.c.map(([t, k]) => `<button class="opt" data-do="go" data-v="${k}">${esc(t)}</button>`).join('')}</div>`}<div class="rule"><h3>${L('Palavras úteis', 'Useful words')}</h3><ul>${Object.entries(a.words).map(([e, p]) => `<li>${esc(e)}: ${esc(p)}</li>`).join('')}</ul></div>`; }
  if (a.type === 'match') { const cell = side => i => { const v = a.pairs[i][side], k = side + '-' + i, gone = run.done.has(i); return `<button class="opt ${gone ? 'ok gone' : ''} ${run.bad?.includes(k) ? 'no' : ''}" data-do="pick" data-v="${k}" ${gone ? 'disabled' : ''} aria-pressed="${run.pick === k}">${esc(v)}</button>`; };
    const L1 = run.left.map(cell(0)), R1 = run.rightCol.map(cell(1)); return `${bar(pctOf(run.done.size, a.pairs.length), 'sea', L('Pares encontrados', 'Pairs found'))}<div class="row between"><span>${L(`${run.done.size} de ${a.pairs.length} pares`, `${run.done.size} of ${a.pairs.length} pairs`)}</span><span>${plural(run.miss, L('erro', 'mistake'), L('erros', 'mistakes'))}</span></div><div class="pairs">${L1.map((x, i) => x + R1[i]).join('')}</div>`; }
  const n = a.questions.length, q = a.questions[run.i], ans = answerOf(a, q), said = run.said, ok = said?.ok;
  const head = `${bar(pctOf(run.i + (said ? 1 : 0), n), 'sea', L('Andamento', 'Progress'))}<div class="row between"><span>${L(`Questão ${run.i + 1} de ${n}`, `Question ${run.i + 1} of ${n}`)}</span><span>${L(`${run.right} certas`, `${run.right} correct`)}</span></div>`;
  const next = said ? `<p class="msg ${ok ? 'good' : ''}" role="status">${ok ? L('Isso mesmo!', 'That’s right!') : L('Resposta certa: ', 'Correct answer: ') + `<b>${esc(ans.split('|')[0])}</b>`}</p><button class="btn pri" id="next" data-do="next">${run.i + 1 < n ? L('Próxima', 'Next') : L('Ver resultado', 'See result')}</button>` : '';
  if (a.type === 'quiz') return `${head}<p class="q" lang="en">${esc(q.q)}</p><div class="opts">${run.opts[run.i].map(o => `<button class="opt ${said ? o === ans ? 'ok' : o === said.v ? 'no' : '' : ''}" data-do="answer" data-v="${esc(o)}" ${said ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${next}`;
  const [x, ...y] = q.q.split('___');
  return `${head}<form data-form="fill" class="stack"><p class="q" lang="en">${esc(x)}<input class="gap" id="gap" aria-label="${L('Sua resposta', 'Your answer')}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(said?.v)}" ${said ? 'disabled' : ''}>${esc(y.join('…'))}</p>${said ? '' : `<button class="btn pri">${L('Conferir', 'Check')}</button>`}</form>${next}`;
}
function vOver() {
  const { a, over } = run, p = Math.round(a.pts * over.pct / 100), stu = user?.role === 'student', s = suggest().next.find(x => x.id !== a.id);
  return `<div class="result"><p>${over.pct >= 80 ? L('Excelente!', 'Excellent!') : over.pct >= 50 ? L('Bom trabalho!', 'Good work!') : L('Valeu o treino. Tente de novo!', 'Good practice. Try again!')}</p><div class="big">${p} ${L('pontos', 'points')}</div><p>${over.pct}% ${L('de acerto', 'correct')}. ${stu ? (over.best > p ? L(`Sua melhor marca continua sendo ${over.best}.`, `Your best is still ${over.best}.`) : nextPort(total(user.progress))) : user ? L('Teste concluído. Pontos só contam para estudantes.', 'Test complete. Points only count for students.') : L('Entre ou crie uma conta agora para guardar estes pontos.', 'Log in or create an account now to keep these points.')}</p>${over.err ? `<p><b>${esc(over.err)}</b></p>` : ''}<div class="row">${!user ? `<a class="btn pri" href="#cadastro">${L('Criar conta', 'Create account')}</a><a class="btn" href="#entrar">${L('Entrar', 'Log in')}</a>` : over.err ? `<button class="btn pri" data-do="retry">${L('Salvar de novo', 'Save again')}</button>` : user.role === 'teacher' && !a.cat ? `<a class="btn pri" href="#editar-${esc(a.id)}">${L('Voltar ao editor', 'Back to the editor')}</a>` : s ? `<a class="btn pri" href="#a-${s.id}">${L('Próxima: ', 'Next: ')}${esc(nameOf(s))}</a>` : ''}<button class="btn" data-do="again">${L('Fazer de novo', 'Try again')}</button></div></div>
  ${a.game ? `<p>${L('Quer mais? Jogue o mesmo tema no ', 'Want more? Play the same topic on ')}<a href="${esc(a.game)}" target="_blank" rel="noopener">Games to Learn English</a>.</p>` : a.link && a.type !== 'visit' ? `<p>${L('Quer completar a letra? A atividade de ouvir está na ', 'Want to fill in the lyrics? The listening task is on the ')}<a href="${esc(a.link)}" target="_blank" rel="noopener">${L('página original da música', 'original song page')}</a>.</p>` : a.next ? `<p>${L('Agora pratique a gramática desta aula: ', 'Now practise the grammar from this lesson: ')}<a href="#a-${a.next}">${esc(find(a.next).title)}</a>.</p>` : ''}`;
}
const paint = focus => { const s = $('#stage'); if (!s) return; s.innerHTML = stage(); if (focus) $(focus)?.focus({ preventScroll: focus !== '#scene' }); };
async function finish(pct) {
  const { a } = run, r = run; r.over = { pct }; speechSynthesis?.cancel?.();
  if (!user) pending = [...pending.filter(p => p.id !== a.id), { id: a.id, pct, pts: a.pts }];
  else if (user.role === 'student') { const was = rec(a.id)?.p || 0; try { user = await store.record(a.id, pct, a.pts); r.over.best = Math.max(was, rec(a.id).p); } catch (e) { r.over.err = L('Os pontos não foram salvos. ', 'The points were not saved. ') + errText(e); } vTop(); }
  else if (!a.cat && a.owner === user.uid && !a.tested) { a.tested = true; try { await store.saveActivity(a); if (draft?.id === a.id) draft = null; } catch (e) { r.over.err = errText(e); } }
  if (run === r) { paint(); $('.result')?.scrollIntoView({ block: 'center' }); }
}

/* ---------- aluno ---------- */
function studentDetail(u, acts = classActs) {
  const p = u.progress || {}, rs = Object.entries(p).map(([id, r]) => [find(id) || acts.find(a => a.id === id), r]).filter(x => x[0]).sort((a, b) => b[1].t - a[1].t);
  return `<section class="wrap sec two"><div class="stack"><h2>${L('Por área', 'By area')}</h2>${[...Object.entries(CATS).map(([k, c]) => [L(c.pt, c.en), catList(k)]), ...(acts.length ? [[L('Do professor', 'From the teacher'), acts]] : [])].map(([t, as]) => `<div class="barrow"><b>${t}</b>${bar(donePct(p, as), 'sea', t)}<small>${L(`${as.filter(a => isDone(p, a)).length} de ${as.length} feitas`, `${as.filter(a => isDone(p, a)).length} of ${as.length} done`)}</small></div>`).join('')}</div>
  <div class="stack"><h2>${L('Últimas atividades', 'Recent activities')}</h2>${rs.length ? `<table><thead><tr><th>${L('Atividade', 'Activity')}</th><th class="num">${L('Nota', 'Score')}</th><th class="num">${L('Quando', 'When')}</th></tr></thead><tbody>${rs.slice(0, 8).map(([a, r]) => `<tr><td>${esc(nameOf(a))}</td><td class="num">${a.type === 'visit' ? L('marcada', 'marked') : r.b + '%'}</td><td class="num">${day(r.t)}</td></tr>`).join('')}</tbody></table>` : `<p>${L('Nenhuma atividade feita ainda.', 'No activities done yet.')}</p>`}</div></section>`;
}
const avg = p => { const r = Object.entries(p || {}).filter(([id]) => find(id)?.type !== 'visit').map(x => x[1].b); return r.length ? Math.round(r.reduce((a, b) => a + b, 0) / r.length) : null; };
async function vMe() {
  const p = user.progress, pts = total(p), c = user.classCode ? await store.classInfo(user.classCode).catch(() => null) : null, m = avg(p);
  return `<section class="seaband"><div class="wrap sec"><h1>${L('Meu progresso', 'My progress')}</h1><div class="stats"><div><b>${pts}</b>${L('pontos', 'points')}</div><div><b>${Object.keys(p).length}</b>${L('atividades feitas', 'activities done')}</div><div><b>${m == null ? '–' : m + '%'}</b>${L('média de acerto', 'average score')}</div><div><b>${port(portAt(pts))}</b>${L('último porto', 'last port')}</div></div>${voyage(pts)}<p>${nextPort(pts)}</p></div></section>${studentDetail(user)}
  <section class="wrap sec two" style="padding-top:0"><div class="stack"><h2>${L('Minha turma', 'My class')}</h2>${c ? `<p>${esc(c.name)}, ${esc(c.teacherName)}</p><button class="txt" data-do="leave">${L('Sair da turma', 'Leave class')}</button>` : `<form data-form="join" class="tools" style="margin-top:12px"><label>${L('Código da turma', 'Class code')}<input id="join" required maxlength="6" autocomplete="off" autocapitalize="characters"></label><button class="btn pri">${L('Entrar na turma', 'Join class')}</button></form>`}</div>${account()}</section>`;
}
const account = () => `<div class="stack"><h2>${L('Minha conta', 'My account')}</h2><form data-form="rename" class="tools" style="margin-top:12px"><label>${L('Nome', 'Name')}<input id="rename" required maxlength="80" value="${esc(user.name)}" autocomplete="name"></label><button class="btn">${L('Salvar', 'Save')}</button></form><div class="row"><button class="btn sm" data-do="logout">${L('Sair', 'Log out')}</button><button class="txt" data-do="ask-delete">${L('Excluir minha conta', 'Delete my account')}</button></div><form data-form="delete" id="del" hidden class="msg stack"><p>${L('Isso apaga seu perfil e seus pontos para sempre.', 'This deletes your profile and points for good.')}</p>${store.mode === 'firebase' ? `<label>${L('Confirme sua senha', 'Confirm your password')}<input id="delpass" type="password" required autocomplete="current-password"></label>` : ''}<button class="btn pri">${L('Excluir conta', 'Delete account')}</button></form></div>`;

/* ---------- professor ---------- */
async function loadClasses() { const cs = (await store.classes()).sort((a, b) => a.createdAt - b.createdAt); if (!cs.some(c => c.code === cache.klass)) cache.klass = cs[0]?.code || null; return cs; }
async function vClasses(tab) {
  const cs = await loadClasses(), c = cs.find(x => x.code === cache.klass);
  const create = `<form data-form="class" class="tools"><label>${L('Nome da nova turma', 'New class name')}<input id="classname" required maxlength="80" placeholder="${L('Ex.: Informática 1º ano', 'E.g. Year 10 Computing')}"></label><button class="btn pri">${L('Criar turma', 'Create class')}</button></form>`;
  if (!c) return `<div class="wrap sec"><h1>${L('Minhas turmas', 'My classes')}</h1><p style="margin-top:14px">${L('Crie sua primeira turma. Você recebe um código de seis letras para passar aos alunos.', 'Create your first class. You get a six-letter code to share with students.')}</p>${create}</div><section class="wrap">${account()}</section><br>`;
  const st = (await store.students(c.code)).sort((a, b) => total(b.progress) - total(a.progress)), mine = classActs.filter(a => a.classCode === c.code && a.stage === 'published'), all = [...ACTIVITIES, ...mine];
  const last = u => Math.max(0, ...Object.values(u.progress || {}).map(r => r.t)), ms = st.map(u => avg(u.progress)).filter(x => x != null), quiet = st.filter(u => Date.now() - last(u) > 7 * 864e5);
  if (cache.student) { const u = st.find(x => x.uid === cache.student); if (u) { const p = total(u.progress); return `<section class="seaband"><div class="wrap sec"><button class="txt" style="color:#fff" data-do="student" data-v="">${L('Voltar para a turma', 'Back to the class')}</button><h1>${esc(u.name)}</h1>${voyage(p)}<p>${p} ${L('pontos', 'points')}, ${donePct(u.progress, all)}% ${L('das atividades feitas', 'of activities done')}</p></div></section>${studentDetail(u, mine)}<div class="wrap" style="padding-bottom:40px"><button class="txt" data-do="ask-remove">${L('Retirar da turma', 'Remove from class')}</button><p id="rem" class="msg" hidden>${L('Os pontos ficam com o aluno. ', 'The student keeps their points. ')}<button class="txt" data-do="remove" data-v="${esc(u.uid)}">${L('Confirmar retirada', 'Confirm removal')}</button></p></div>`; } cache.student = null; }
  const people = `<table class="people"><thead><tr><th>${L('Aluno', 'Student')}</th><th>${L('Atividades feitas', 'Activities done')}</th><th class="num">${L('Pontos', 'Points')}</th><th class="num">${L('Média', 'Average')}</th><th class="num">${L('Último acesso', 'Last active')}</th></tr></thead><tbody>${st.map(u => { const d = donePct(u.progress, all), m = avg(u.progress), t = last(u); return `<tr><td><button class="txt" data-do="student" data-v="${esc(u.uid)}">${esc(u.name)}</button></td><td class="wide"><span class="row" style="flex-wrap:nowrap">${bar(d, 'sea', u.name)}<small>${d}%</small></span></td><td class="num"><b>${total(u.progress)}</b></td><td class="num hide">${m == null ? '–' : m + '%'}</td><td class="num hide">${t ? day(t) : L('nunca', 'never')}</td></tr>`; }).join('')}</tbody></table>`;
  const byAct = all.map(a => { const rs = st.map(u => u.progress?.[a.id]).filter(Boolean); return { a, n: rs.length, m: rs.length ? Math.round(rs.reduce((s, r) => s + r.b, 0) / rs.length) : 0 }; });
  const hard = byAct.filter(x => x.n && x.a.type !== 'visit').sort((x, y) => x.m - y.m).slice(0, 6), rows = xs => xs.map(({ a, n, m }) => `<div class="barrow"><b>${esc(nameOf(a))}</b>${bar(pctOf(n, st.length), 'sea', nameOf(a))}<small>${L(`${n} de ${st.length} alunos`, `${n} of ${st.length} students`)}${n && a.type !== 'visit' ? `<br>${L('média', 'average')} ${m}%` : ''}</small></div>`).join('');
  return `<section class="seaband"><div class="wrap sec"><div class="row between"><h1>${esc(c.name)}</h1><div class="row"><span>${L('Código da turma', 'Class code')}</span><span class="code">${esc(c.code)}</span><button class="btn sm" data-do="copy" data-v="${esc(c.code)}">${L('Copiar', 'Copy')}</button></div></div><div class="stats"><div><b>${st.length}</b>${L('alunos', 'students')}</div><div><b>${st.length ? Math.round(st.reduce((s, u) => s + donePct(u.progress, all), 0) / st.length) : 0}%</b>${L('das atividades feitas', 'of activities done')}</div><div><b>${ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) + '%' : '–'}</b>${L('média de acerto', 'average score')}</div><div><b>${quiet.length}</b>${L('sem atividade há 7 dias', 'inactive for 7 days')}</div></div></div></section>
  <div class="wrap sec">${cs.length > 1 ? `<label style="max-width:420px">${L('Turma', 'Class')}<select id="pickclass">${cs.map(x => `<option value="${esc(x.code)}" ${x === c ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}<nav class="tabs"><a href="#turmas" ${tab ? '' : 'aria-current="page"'}>${L('Alunos', 'Students')}</a><a href="#desempenho" ${tab ? 'aria-current="page"' : ''}>${L('Atividades da turma', 'Class activities')}</a></nav><br>
  ${!st.length ? `<p class="msg info">${L(`Ninguém entrou ainda. Passe o código ${c.code} para os alunos digitarem no cadastro.`, `No one has joined yet. Give students the code ${c.code} to type when they sign up.`)}</p>` : tab ? `<h2>${L('Onde a turma tem mais dificuldade', 'Where the class struggles most')}</h2>${rows(hard) || `<p>${L('Ainda não há notas.', 'No scores yet.')}</p>`}${mine.length ? `<div class="group"><h2>${L('Suas atividades', 'Your activities')}</h2>${rows(byAct.filter(x => !x.a.cat))}</div>` : ''}${Object.entries(CATS).map(([k, x]) => `<div class="group"><h2>${L(x.pt, x.en)}</h2>${rows(byAct.filter(y => y.a.cat === k))}</div>`).join('')}` : `${people}<p style="margin-top:16px"><button class="btn sm" data-do="copytable">${L('Copiar tabela para planilha', 'Copy table for a spreadsheet')}</button></p>`}
  <div class="two sec" style="padding-bottom:0"><div class="stack"><h2>${L('Nova turma', 'New class')}</h2>${create}</div>${account()}</div></div>`;
}

/* barra de desenvolvimento: planejar, conteúdo, testar, publicar */
const MIN = 5, STEPS = () => [L('Planejar', 'Plan'), L('Conteúdo', 'Content'), L('Testar', 'Test'), L('Publicar', 'Publish')];
const okQ = (a, q) => a.type === 'quiz' ? (() => { const o = q.o.map(x => x.trim()).filter(Boolean); return !!q.q.trim() && o.length > 1 && new Set(o).size === o.length && !!q.o[q.k]?.trim(); })() : q.q.includes('___') && !!q.a?.trim();
function dev(a) {
  const its = a.type === 'match' ? a.pairs || [] : a.questions || [], good = its.filter(q => a.type === 'match' ? q[0].trim() && q[1].trim() : okQ(a, q)).length;
  const uniq = a.type !== 'match' || (new Set(its.map(p => p[0].trim())).size === its.length && new Set(its.map(p => p[1].trim())).size === its.length);
  const checks = [[!!a.title.trim(), L('Título', 'Title')], [!!a.goal.trim(), L('Objetivo de aprendizagem', 'Learning goal')], [!!a.classCode, L('Turma escolhida', 'Class chosen')],
    [good >= MIN && good === its.length && uniq, L(`Conteúdo completo: ${good} de ${Math.max(MIN, its.length)}`, `Content complete: ${good} of ${Math.max(MIN, its.length)}`) + (uniq ? '' : L(' (há itens repetidos)', ' (some items repeat)'))], [a.tested, L('Testada por você até o fim', 'Tested by you to the end')], [a.stage === 'published', L('Publicada para a turma', 'Published to the class')]];
  const f = [checks.slice(0, 3).filter(c => c[0]).length / 3, checks[3][0] ? 1 : Math.min(.9, good / Math.max(MIN, its.length)), a.tested ? 1 : 0, a.stage === 'published' ? 1 : 0];
  return { f, checks, pct: Math.round(25 * f.reduce((x, y) => x + y, 0)), ready: f[0] === 1 && f[1] === 1, publish: f[0] === 1 && f[1] === 1 && a.tested };
}
const devBar = a => { const d = dev(a); return `<div class="dev" role="img" aria-label="${L('Desenvolvimento', 'Development')}: ${d.pct}%">${STEPS().map((s, i) => `<span class="${d.f[i] === 1 ? 'full' : ''}"><span class="bar"><i style="width:${Math.round(100 * d.f[i])}%"></i></span>${s}</span>`).join('')}</div>`; };
async function vBuild() {
  const as = [...classActs].sort((a, b) => b.updatedAt - a.updatedAt), cs = await loadClasses(), T = { quiz: 'Quiz', fill: L('Completar frases', 'Fill in the gaps'), match: L('Encontrar pares', 'Match pairs') };
  const wip = as.filter(a => a.stage !== 'published'), live = as.filter(a => a.stage === 'published');
  const card = a => `<article class="card"><div class="row between"><h3>${esc(a.title || L('Sem título', 'Untitled'))}</h3><b>${dev(a).pct}%</b></div>${devBar(a)}<div class="row between"><small>${T[a.type]}${a.classCode ? ' · ' + esc(cs.find(c => c.code === a.classCode)?.name || a.classCode) : ''}</small><a class="btn sm" href="#editar-${esc(a.id)}">${a.stage === 'published' ? L('Abrir', 'Open') : L('Continuar', 'Continue')}</a></div></article>`;
  return `<div class="sunband"><div class="wrap sec"><div class="row between"><div class="stack"><h1>${L('Minhas atividades', 'My activities')}</h1><p>${L('A barra de cada atividade enche conforme você planeja, escreve, testa e publica.', 'Each activity’s bar fills as you plan, write, test and publish.')}</p></div><button class="btn pri" data-do="newact">${L('Criar atividade', 'Create activity')}</button></div></div></div><div class="wrap sec two"><section><h2>${L('Em desenvolvimento', 'In development')} (${wip.length})</h2><br>${wip.map(card).join('') || `<p>${L('Nada em andamento. Crie uma atividade para começar.', 'Nothing in progress. Create an activity to start.')}</p>`}</section><section><h2>${L('Publicadas', 'Published')} (${live.length})</h2><br>${live.map(card).join('') || `<p>${L('As atividades prontas aparecem aqui.', 'Finished activities appear here.')}</p>`}</section></div>`;
}
const blankQ = () => ({ q: '', o: ['', '', '', ''], k: 0, a: '' });
async function vEdit(id) {
  if (draft?.id !== id) { const a = classActs.find(x => x.id === id); if (!a) return `<div class="wrap sec"><h1>${L('Atividade não encontrada', 'Activity not found')}</h1><br><a class="btn" href="#criar">${L('Minhas atividades', 'My activities')}</a></div>`; draft = structuredClone(a); draft.questions = (draft.questions || []).map(q => ({ ...blankQ(), ...q })); draft.pairs ||= []; }
  const a = draft, cs = await loadClasses(), live = a.stage === 'published', dis = live ? 'disabled' : '';
  const f = (k, label, extra = '') => `<label>${label}<input id="d-${k}" data-f="${k}" value="${esc(a[k])}" ${extra} ${dis}></label>`;
  const rm = i => live ? '' : `<button type="button" class="txt" data-do="rmq" data-v="${i}">${L('Remover', 'Remove')}</button>`;
  const content = a.type === 'match' ? a.pairs.map((p, i) => `<fieldset><legend>${L('Par', 'Pair')} ${i + 1}</legend><div class="grid2"><label>${L('Palavra em inglês', 'English word')}<input id="p0-${i}" data-p="${i}-0" value="${esc(p[0])}" ${dis}></label><label>${L('Par', 'Match')}<input id="p1-${i}" data-p="${i}-1" value="${esc(p[1])}" ${dis}></label></div>${rm(i)}</fieldset>`).join('')
    : a.questions.map((q, i) => `<fieldset><legend>${L('Questão', 'Question')} ${i + 1}</legend><label>${a.type === 'fill' ? L('Frase, com ___ no lugar da resposta', 'Sentence, with ___ where the answer goes') : L('Pergunta', 'Question')}<input id="q-${i}" data-q="${i}-q" value="${esc(q.q)}" ${dis}></label>${a.type === 'fill' ? `<label style="margin-top:12px">${L('Resposta', 'Answer')}<small>${L('Aceita mais de uma? Separe com |, como em isn’t|is not', 'More than one? Separate with |, as in isn’t|is not')}</small><input id="qa-${i}" data-q="${i}-a" value="${esc(q.a)}" ${dis}></label>` : `<p style="margin-top:12px">${L('Opções. Marque a correta.', 'Options. Mark the correct one.')}</p>${q.o.map((o, j) => `<div class="o"><input type="radio" name="k${i}" id="k${i}-${j}" data-k="${i}-${j}" ${q.k === j ? 'checked' : ''} ${dis} aria-label="${L('Opção correta', 'Correct option')} ${j + 1}"><input id="o${i}-${j}" data-o="${i}-${j}" value="${esc(o)}" aria-label="${L('Opção', 'Option')} ${j + 1}" ${dis}></div>`).join('')}`}${rm(i)}</fieldset>`).join('');
  return `<div class="wrap sec"><a href="#criar">${L('Minhas atividades', 'My activities')}</a><h1 style="margin:10px 0 26px">${esc(a.title || L('Nova atividade', 'New activity'))}</h1><div class="build"><div class="form">${live ? `<p class="msg good">${L('Esta atividade está publicada. Volte para rascunho se quiser editar.', 'This activity is published. Move it back to draft to edit it.')}</p>` : ''}
  <h2>${L('Planejar', 'Plan')}</h2>${f('title', L('Título', 'Title'), 'maxlength="120"')}${f('goal', L('Objetivo de aprendizagem', 'Learning goal') + `<small>${L('Só você vê.', 'Only you see this.')}</small>`)}
  <div class="grid2"><label>${L('Tipo', 'Type')}<select id="d-type" data-f="type" ${dis}>${[['quiz', 'Quiz'], ['fill', L('Completar frases', 'Fill in the gaps')], ['match', L('Encontrar pares', 'Match pairs')]].map(([v, t]) => `<option value="${v}" ${a.type === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>${L('Turma', 'Class')}<select id="d-class" data-f="classCode" ${dis}><option value="">${L('Escolha', 'Choose')}</option>${cs.map(c => `<option value="${esc(c.code)}" ${c.code === a.classCode ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>${L('Pontos', 'Points')}<select id="d-pts" data-f="pts" ${dis}>${[20, 50, 80, 100].map(n => `<option ${a.pts == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${f('due', L('Entregar até (opcional)', 'Due date (optional)'), 'type="date"')}</div>
  ${f('intro', L('Instruções para o aluno (opcional)', 'Instructions for students (optional)'))}${f('yt', L('Link de vídeo do YouTube (opcional)', 'YouTube video link (optional)'))}
  <h2 style="margin-top:36px">${L('Conteúdo', 'Content')}</h2>${content}${live ? '' : `<button type="button" class="btn" data-do="addq">${a.type === 'match' ? L('Adicionar par', 'Add pair') : L('Adicionar questão', 'Add question')}</button>`}</div><aside id="side" class="stack">${side()}</aside></div></div>`;
}
function side() {
  const d = dev(draft), live = draft.stage === 'published';
  return `<div class="row between"><h2>${L('Desenvolvimento', 'Development')}</h2><b style="font:800 26px var(--disp)">${d.pct}%</b></div>${devBar(draft)}<ul class="check">${d.checks.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul>
  ${live ? `<button class="btn" data-do="unpublish">${L('Voltar para rascunho', 'Move back to draft')}</button>` : `<div class="row"><button class="btn ${d.publish ? '' : 'pri'}" data-do="test" ${d.ready ? '' : 'disabled'}>${L('Testar', 'Test')}</button><button class="btn ${d.publish ? 'pri' : ''}" data-do="publish" ${d.publish ? '' : 'disabled'}>${L('Publicar', 'Publish')}</button></div>`}
  <p><small id="saved">${L('As mudanças são salvas sozinhas.', 'Changes save automatically.')}</small></p><button class="txt" data-do="ask-del-act">${L('Excluir atividade', 'Delete activity')}</button><p id="delact" class="msg" hidden>${L('Excluir de vez? ', 'Delete for good? ')}<button class="txt" data-do="del-act">${L('Sim, excluir', 'Yes, delete')}</button></p>`;
}
async function saveDraft() {
  dirty = false; const a = structuredClone(draft), i = classActs.findIndex(x => x.id === a.id); i < 0 ? classActs.push(a) : classActs[i] = a;
  if (run?.a.id === a.id) run = null;
  try { await store.saveActivity(a); const s = $('#saved'); if (s) s.textContent = L('Tudo salvo.', 'All saved.'); return true; } catch (e) { dirty = true; toast(L('Não foi salvo. ', 'Not saved. ') + errText(e)); return false; }
}
const touch = content => { dirty = true; if (content) draft.tested = false; const s = $('#side'); if (s) s.innerHTML = side(); };

/* ---------- login ---------- */
function vAuth(up) {
  const demo = store.mode === 'local' ? `<div class="msg info stack"><p>${L('Modo demonstração: conheça o site com dados de exemplo. Contas criadas aqui ficam só neste navegador, então não use uma senha de verdade.', 'Demo mode: explore the site with sample data. Accounts created here stay in this browser only, so do not use a real password.')}</p><div class="row"><button type="button" class="btn sm" data-do="demo" data-v="student">${L('Ver como aluna', 'See it as a student')}</button><button type="button" class="btn sm" data-do="demo" data-v="teacher">${L('Ver como professora', 'See it as a teacher')}</button></div></div>` : '';
  return `<div class="auth"><div><form data-form="${up ? 'signup' : 'login'}"><h1>${up ? L('Criar conta', 'Create account') : L('Entrar', 'Log in')}</h1>${pending.length ? `<p class="msg good">${L('Seus pontos estão esperando: serão salvos assim que você entrar como aluno.', 'Your points are waiting: they are saved as soon as you log in as a student.')}</p>` : ''}${demo}
  ${up ? `<fieldset class="seg"><label><input type="radio" name="role" id="r-s" value="student" checked>${L('Sou aluno(a)', 'I’m a student')}</label><label><input type="radio" name="role" id="r-t" value="teacher">${L('Sou professor(a)', 'I’m a teacher')}</label></fieldset><label>${L('Nome', 'Name')}<input id="name" required maxlength="80" autocomplete="name"></label>` : ''}
  <label>E-mail<input id="email" type="email" required autocomplete="email"></label><label>${L('Senha', 'Password')}${up ? `<small>${L('Pelo menos 6 caracteres.', 'At least 6 characters.')}</small>` : ''}<input id="pass" type="password" required minlength="6" autocomplete="${up ? 'new-password' : 'current-password'}"></label>
  ${up ? `<label id="codewrap"><span id="codelabel">${L('Código da turma (opcional)', 'Class code (optional)')}</span><input id="code" autocomplete="off"></label>` : ''}<p class="msg" id="autherr" role="alert" hidden></p><button class="btn pri" style="width:100%">${up ? L('Criar conta', 'Create account') : L('Entrar', 'Log in')}</button>
  <p>${up ? `${L('Já tem conta?', 'Already have an account?')} <a href="#entrar">${L('Entrar', 'Log in')}</a>` : `${L('Ainda não tem conta?', 'No account yet?')} <a href="#cadastro">${L('Criar conta', 'Create account')}</a>`}</p>${up ? '' : `<button type="button" class="txt" data-do="reset">${L('Esqueci minha senha', 'I forgot my password')}</button>`}</form></div><div class="art">${scene(.5, 'Fortaleza', L('Londres', 'London'))}</div></div>`;
}
async function entered(u) {
  user = u; run = draft = null; cache.klass = cache.student = null;
  if (user.role === 'student') for (const p of pending) user = await store.record(p.id, p.pct, p.pts);
  const n = pending.length; if (user.role === 'student') pending = [];
  await loadActs(); location.hash = user.role === 'teacher' ? 'turmas' : 'inicio'; await render(true);
  if (n && user.role === 'student') toast(L('Seus pontos foram salvos.', 'Your points have been saved.'));
}
async function loadActs() { classActs = user ? await store.activities().catch(e => (toast(errText(e)), [])) : []; }

/* ---------- moldura ---------- */
function vTop() {
  const r = route(), T = user?.role === 'teacher';
  const links = [...(T ? [['turmas', L('Turmas', 'Classes')], ['criar', L('Criar', 'Create')]] : user ? [['progresso', L('Meu progresso', 'My progress')]] : []), ['atividades', L('Atividades', 'Activities')], ['materiais', L('Materiais', 'Materials')], ['professores', 'Teacher talk'], ['sobre', L('Sobre', 'About')]];
  const act = k => k === r || (k === 'atividades' && (CATS[r] || r.startsWith('a-'))) || (k === 'criar' && r.startsWith('editar-')) || (k === 'turmas' && r === 'desempenho');
  const as = links.map(([k, t]) => `<a href="#${k}" ${act(k) ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  $('#top').innerHTML = `${store.mode === 'local' && user ? `<div class="demo"><div class="wrap">${L('Modo demonstração: os dados ficam só neste navegador.', 'Demo mode: data stays in this browser only.')}</div></div>` : ''}<div class="wrap"><div class="nav"><a class="logo" href="#inicio"><img src="app/icon.svg" alt="">IFlearn</a><nav aria-label="Menu">${as}</nav><div class="row" style="flex-wrap:nowrap;gap:8px"><button class="txt" data-do="lang" aria-label="${L('Switch to English', 'Mudar para português')}">${L('EN', 'PT')}</button>${user ? T ? `<button class="btn sm" data-do="logout">${L('Sair', 'Log out')}</button>` : `<a class="pts" href="#progresso">${total(user.progress)} ${L('pontos', 'points')}</a>` : `<a class="btn sm pri" href="#entrar">${L('Entrar', 'Log in')}</a>`}<button class="btn sm burger" data-do="menu" aria-expanded="false">Menu</button></div></div><div class="menu">${as}</div></div>`;
  $('#foot').innerHTML = `<div class="wrap cols"><div class="stack"><h3>IFlearn</h3><p>${L('Criado por Elielson Mesquita como produto educacional do mestrado ProfEPT, IFCE campus Fortaleza.', 'Created by Elielson Mesquita as part of the ProfEPT master’s programme, IFCE Fortaleza campus.')}</p></div><div><h3>${L('Ferramentas', 'Tools')}</h3><ul><li><a href="https://www.oxfordlearnersdictionaries.com" target="_blank" rel="noopener">Oxford Dictionary</a></li><li><a href="https://lyricstraining.com/" target="_blank" rel="noopener">LyricsTraining</a></li><li><a href="https://writeandimprove.com/" target="_blank" rel="noopener">Write &amp; Improve</a></li></ul></div><div><h3>${L('Questionários', 'Surveys')}</h3><ul><li><a href="${OLD_SITE}Quest001.html" target="_blank" rel="noopener">${L('Professor', 'Teacher')}</a></li><li><a href="${OLD_SITE}Quest002.html" target="_blank" rel="noopener">${L('Aluno', 'Student')}</a></li><li><a href="${OLD_SITE}inicio-antigo.html" target="_blank" rel="noopener">${L('Versão anterior do site', 'Previous version of the site')}</a></li></ul></div><div><h3>${L('Instituição', 'Institution')}</h3><ul><li><a href="https://ifce.edu.br/" target="_blank" rel="noopener">IFCE</a></li><li><a href="https://ifce.edu.br/fortaleza/profept" target="_blank" rel="noopener">ProfEPT</a></li></ul></div></div>`;
}
const vMaterials = () => `<section class="seaband"><div class="wrap sec stack"><h1>${L('Materiais para baixar', 'Materials to download')}</h1><p>${L('Slides das aulas do nível iniciante, em PDF. Cada um acompanha uma aula em vídeo.', 'Beginner lesson slides in PDF. Each one goes with a video lesson.')}</p></div></section><div class="wrap sec"><table><thead><tr><th>${L('Aula', 'Lesson')}</th><th>${L('Arquivo', 'File')}</th><th>${L('Pratique', 'Practise')}</th></tr></thead><tbody>${MATERIALS.map(m => `<tr><td><b>${m.n}. ${esc(m.title)}</b></td><td><a href="${m.url}" target="_blank" rel="noopener">${L('Abrir PDF', 'Open PDF')}</a></td><td><a href="#a-q-g${m.n}">${L('Vídeo e quiz', 'Video and quiz')}</a></td></tr>`).join('')}</tbody></table></div>`;

const route = () => decodeURIComponent(location.hash.slice(1)) || 'inicio';
async function render(top) {
  const r = route(), my = ++seq; vTop();
  if (!r.startsWith('a-')) { run = run?.over ? null : run; window.speechSynthesis?.cancel(); }
  const need = role => user?.role === role;
  let html;
  try {
    if (r === 'inicio') html = vHome(); else if (r === 'atividades') html = vCatalog(); else if (CATS[r]) html = vCatalog(r);
    else if (r.startsWith('a-')) html = vPlay(r.slice(2)); else if (r === 'materiais') html = vMaterials();
    else if (r === 'professores' || r === 'sobre') html = pages[r](L);
    else if (r === 'entrar' || r === 'cadastro') html = user ? vHome() : vAuth(r === 'cadastro');
    else if (r === 'progresso' && need('student')) html = await vMe();
    else if ((r === 'turmas' || r === 'desempenho') && need('teacher')) html = await vClasses(r === 'desempenho');
    else if (r === 'criar' && need('teacher')) html = await vBuild(); else if (r.startsWith('editar-') && need('teacher')) html = await vEdit(r.slice(7));
    else html = user ? vHome() : vAuth(false);
  } catch (e) { html = `<div class="wrap sec stack"><h1>${L('Não foi possível carregar', 'Could not load')}</h1><p>${esc(errText(e))}</p><button class="btn" data-do="reload">${L('Tentar de novo', 'Try again')}</button></div>`; }
  if (my !== seq) return;
  $('#main').innerHTML = html; if (top) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
}

/* ---------- eventos ---------- */
const copy = async t => { try { await navigator.clipboard.writeText(t); toast(L('Copiado.', 'Copied.')); } catch { toast(L('O navegador não permitiu copiar.', 'The browser did not allow copying.')); } };
const show = s => { const e = $(s); if (e) e.hidden = false; };
const DO = {
  lang() { lang = lang === 'pt' ? 'en' : 'pt'; try { localStorage.setItem('iflearn-lang', lang); } catch {} document.documentElement.lang = L('pt-BR', 'en'); render(); },
  menu(_, b) { b.setAttribute('aria-expanded', $('.menu').classList.toggle('open')); },
  reload: () => render(),
  async demo(v) { await entered(await store.demo(v)); },
  async logout() { if (dirty && !await saveDraft()) return; await store.signOut(); user = null; classActs = []; run = draft = null; pending = []; location.hash = 'inicio'; render(true); },
  async reset() { const m = $('#email'); if (!m.reportValidity()) return; await store.resetPassword(m.value); toast(L('Se houver uma conta com esse e-mail, enviamos um link para criar outra senha.', 'If that email has an account, we have sent a link to set a new password.')); },
  answer(v) { if (run.said) return; const ok = v === answerOf(run.a, run.a.questions[run.i]); run.said = { v, ok }; if (ok) run.right++; paint('#next'); },
  next() { const n = run.a.questions.length; run.said = null; if (++run.i >= n) { run.i = n - 1; finish(pctOf(run.right, n)); } else paint(run.a.type === 'fill' ? '#gap' : '.opt'); },
  pick(v) {
    const [s, i] = v.split('-').map(Number); run.bad = null;
    if (!run.pick || +run.pick[0] === s) run.pick = run.pick === v ? null : v;
    else { const j = +run.pick.split('-')[1]; if (i === j) run.done.add(i); else { run.miss++; run.bad = [v, run.pick]; } run.pick = null; }
    const n = run.a.pairs.length; if (run.done.size === n) finish(pctOf(n, n + run.miss)); else { paint(); ($(`[data-v="${v}"]:not([disabled])`) || $('.pairs .opt:not([disabled])'))?.focus({ preventScroll: true }); }
  },
  go(v) { window.speechSynthesis?.cancel(); run.scene = v; paint('#scene'); },
  ending: () => finish(run.a.scenes[run.scene].end === 'good' ? 100 : 60), visited: () => finish(100),
  speak() { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(run.a.scenes[run.scene].t); u.lang = 'en-GB'; u.rate = .88; speechSynthesis.speak(u); },
  again() { begin(run.a); paint(); }, retry: () => finish(run.over.pct),
  async leave() { user = await store.joinClass(''); classActs = []; render(); },
  'ask-delete': () => show('#del'), 'ask-remove': () => show('#rem'), 'ask-del-act': () => show('#delact'),
  copy: v => copy(v),
  copytable: () => copy([...document.querySelectorAll('.people tr')].map(r => [...r.cells].map(c => c.textContent.trim()).join('\t')).join('\n')),
  student(v) { cache.student = v || null; render(true); },
  async remove(v) { await store.removeStudent(v); cache.student = null; render(true); },
  async newact() { const cs = await loadClasses(); draft = { id: newId(), owner: user.uid, title: '', goal: '', type: 'quiz', classCode: cs[0]?.code || '', stage: 'draft', intro: '', yt: '', due: '', tested: false, pts: 50, questions: [blankQ()], pairs: [], updatedAt: Date.now() }; if (await saveDraft()) location.hash = 'editar-' + draft.id; },
  async addq() { draft.type === 'match' ? draft.pairs.push(['', '']) : draft.questions.push(blankQ()); touch(true); const n = (draft.type === 'match' ? draft.pairs : draft.questions).length - 1; await saveDraft(); await render(); $(draft.type === 'match' ? `#p0-${n}` : `#q-${n}`)?.focus(); },
  async rmq(v) { (draft.type === 'match' ? draft.pairs : draft.questions).splice(+v, 1); touch(true); await saveDraft(); render(); },
  async test() { if (await saveDraft()) { run = null; location.hash = 'a-' + draft.id; } },
  async publish() { draft.stage = 'published'; if (await saveDraft()) toast(L('Publicada! A turma já pode fazer.', 'Published! Your class can do it now.')); else draft.stage = 'draft'; render(); },
  async unpublish() { draft.stage = 'draft'; if (!await saveDraft()) draft.stage = 'published'; render(); },
  async 'del-act'() { const id = draft.id; await store.deleteActivity(id); classActs = classActs.filter(a => a.id !== id); draft = null; dirty = false; location.hash = 'criar'; },
};
document.addEventListener('click', async e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; try { await DO[b.dataset.do](b.dataset.v, b); } catch (x) { toast(errText(x)); } });
const FORM = {
  search() { cache.q = $('#q').value; render(); },
  fill() { const v = $('#gap').value; if (!v.trim() || run.said) return; const ok = run.a.questions[run.i].a.split('|').some(x => norm(x) === norm(v)); run.said = { v, ok }; if (ok) run.right++; paint('#next'); },
  async login() { await entered(await store.signIn($('#email').value, $('#pass').value)); },
  async signup() { await entered(await store.signUp({ name: $('#name').value.trim(), email: $('#email').value, password: $('#pass').value, role: $('#r-t').checked ? 'teacher' : 'student', code: $('#code').value.trim() })); },
  async join() { user = await store.joinClass($('#join').value.trim()); await loadActs(); render(); toast(L('Você entrou na turma.', 'You joined the class.')); },
  async rename() { user = await store.rename($('#rename').value.trim()); toast(L('Nome salvo.', 'Name saved.')); },
  async delete() { await store.deleteAccount($('#delpass')?.value); user = null; classActs = []; location.hash = 'inicio'; render(true); toast(L('Conta excluída.', 'Account deleted.')); },
  async class() { const c = await store.createClass($('#classname').value.trim()); cache.klass = c.code; cache.student = null; render(true); },
};
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('.btn.pri') || f.querySelector('button'), err = f.querySelector('#autherr'); if (b?.disabled) return; if (err) err.hidden = true; if (b) b.disabled = true;
  try { await FORM[f.dataset.form](); } catch (x) { if (err?.isConnected) { err.textContent = errText(x); err.hidden = false; } else toast(errText(x)); } finally { if (b) b.disabled = false; }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.name === 'role') { const T = $('#r-t').checked; $('#codelabel').textContent = T ? L('Código de professor', 'Teacher code') : L('Código da turma (opcional)', 'Class code (optional)'); $('#code').required = T && store.mode === 'firebase'; $('#codewrap').hidden = T && store.mode === 'local'; return; }
  if (!draft || !(d.f || d.q || d.p || d.o || d.k)) return;
  if (d.f) { draft[d.f] = d.f === 'pts' ? +t.value : t.value; if (d.f === 'type') { if (t.value === 'match' ? !draft.pairs.length : !draft.questions.length) t.value === 'match' ? draft.pairs.push(['', '']) : draft.questions.push(blankQ()); } touch(d.f === 'type' || d.f === 'yt'); }
  else { const [i, j] = (d.q || d.p || d.o || d.k).split('-'); if (d.q) draft.questions[i][j] = t.value; else if (d.p) draft.pairs[i][j] = t.value; else if (d.o) draft.questions[i].o[j] = t.value; else draft.questions[i].k = +j; touch(true); }
});
document.addEventListener('change', async e => { if (e.target.id === 'pickclass') { cache.klass = e.target.value; return render(); } if (dirty) { await saveDraft(); if (e.target.dataset.f === 'type') render(); } });
addEventListener('hashchange', async () => { if (dirty) await saveDraft(); if (!/^(turmas|desempenho)$/.test(route())) cache.student = null; if (route() === 'atividades' || CATS[route()]) { /* mantém a busca */ } else cache.q = ''; render(true); });
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

/* ---------- início ---------- */
document.documentElement.lang = L('pt-BR', 'en');
try { store = await openStore(); user = await store.start(); await loadActs(); await render(); }
catch (e) { console.error(e); $('#main').innerHTML = `<div class="wrap sec stack"><h1>${L('O IFlearn não abriu', 'IFlearn did not open')}</h1><p>${L('Verifique a internet e recarregue a página.', 'Check your connection and reload the page.')}</p></div>`; }
