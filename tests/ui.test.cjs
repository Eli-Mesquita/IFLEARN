// Com o site servido em localhost:8123 e Playwright instalado:
// node tests/ui.test.cjs activities | teacher | screens
// (na raiz do projeto: python3 -m http.server 8123)
const { chromium } = require('playwright'), assert = require('assert'), out = process.env.SHOTS;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [], U = 'http://localhost:8123/Index.html';
  p.setDefaultTimeout(6000);
  await p.route(u => u.origin !== new URL(U).origin, r => r.abort());
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errs.push(m.text()));
  const shot = n => out && p.screenshot({ path: `${out}/${n}.png` }), go = async h => { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(120); }, fits = async n => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(w <= 0, `${n} passa da tela em ${w}px`); };
  const part = process.argv[2], signup = async () => { await p.fill('#name', 'Maria <b>Silva</b>'); await p.fill('#email', 'm@example.com'); await p.fill('#pass', 'abcdef'); await p.fill('#code', 'demo26'); await p.click('form .btn.pri'); await p.waitForSelector('.pts'); };
  await p.goto(U); await p.waitForSelector('.hero'); await shot('home');
  if (part === 'activities') {
  // visitante faz um quiz inteiro, certo, e guarda os pontos ao criar a conta
  const { ACTIVITIES } = await p.evaluate(async () => { const m = await import('/app/js/content.js'); return { ACTIVITIES: m.ACTIVITIES }; });
  const quiz = ACTIVITIES.find(a => a.id === 'q-g1'); await go('a-q-g1'); await shot('quiz');
  for (const q of quiz.questions) { await p.locator('.opt', { hasText: q.a }).and(p.locator(`[data-v="${q.a}"]`)).click(); await p.click('#next'); }
  assert.match(await p.textContent('.big'), /100/); await p.click('text=Criar conta'); await shot('signup');
  await p.fill('#name', 'Maria <b>Silva</b>'); await p.fill('#email', 'm@example.com'); await p.fill('#pass', 'abcdef'); await p.fill('#code', 'zzzzzz'); await p.click('form .btn.pri'); await p.waitForSelector('#autherr:not([hidden])');
  await p.fill('#code', 'demo26'); await p.click('form .btn.pri'); await p.waitForSelector('.pts'); assert.match(await p.textContent('.pts'), /100/);
  // toda atividade abre e termina
  for (const a of ACTIVITIES) {
    await go('a-' + a.id); await p.waitForSelector('#stage');
    if (a.type === 'quiz') for (const q of a.questions) { await p.click(`.opt[data-v="${q.a.replace(/"/g, '\\"')}"]`); await p.click('#next'); }
    if (a.type === 'fill') for (const q of a.questions) { await p.fill('#gap', q.a.split('|')[0].toUpperCase()); await p.keyboard.press('Enter'); await p.click('#next'); }
    if (a.type === 'match') for (let i = 0; i < a.pairs.length; i++) { await p.click(`[data-v="0-${i}"]`); await p.click(`[data-v="1-${i}"]`); }
    if (a.type === 'visit') await p.click('[data-do=visited]');
    if (a.type === 'story') { const path = (k, t = []) => a.scenes[k].end ? a.scenes[k].end === 'good' ? t : null : t.length > 9 ? null : a.scenes[k].c.map(c => path(c[1], [...t, c[1]])).find(Boolean); for (const k of path('start')) await p.click(`[data-do=go][data-v="${k}"]`); await p.click('[data-do=ending]'); }
    assert.match(await p.textContent('.big'), new RegExp('^' + a.pts + ' '), a.id);
  }
  assert.match(await p.textContent('.pts'), /3630/); await go('progresso'); await p.reload(); await p.waitForSelector('.voy'); assert.match(await p.textContent('h1 ~ .stats'), /3630.*54.*100%.*Londres/s);
  }
  if (part === 'screens') {
  await go('entrar'); await p.click('[data-v=student]'); await p.waitForSelector('.pts'); await shot('home-student'); await go('progresso'); await shot('me'); await go('atividades'); assert.match(await p.textContent('main'), /At the airport/); await shot('catalog');
  // resposta errada mostra a certa; repetir não reduz a nota
  await go('a-v-animals'); await shot('match'); await go('a-p-be-1'); await p.fill('#gap', 'xx'); await p.keyboard.press('Enter'); assert.match(await p.textContent('.msg'), /is/); await shot('fill'); await go('a-s-train'); await shot('story');
  }
  if (part === 'teacher') {
  await go('cadastro'); await signup(); await go('progresso'); await p.click('main [data-do=logout]'); await p.waitForSelector('.hero');
  await go('entrar'); await p.click('[data-v=teacher]'); await p.waitForSelector('.people'); assert.match(await p.textContent('.people'), /Maria <b>Silva<\/b>/); await shot('class');
  await p.click('text=Larissa'); await p.waitForSelector('.voy'); await shot('student'); await go('desempenho'); await p.waitForSelector('.barrow'); await shot('perf'); await go('criar'); await p.waitForSelector('.card'); await shot('build');
  await p.click('[data-do=newact]'); await p.waitForSelector('#d-title'); await p.fill('#d-title', 'Colors & <i>you</i>'); await p.fill('#d-goal', 'Meta'); await p.selectOption('#d-class', 'DEMO26');
  for (let i = 0; i < 5; i++) { if (i) await p.click('[data-do=addq]'); await p.waitForSelector(`#q-${i}`); await p.fill(`#q-${i}`, 'Pergunta ' + i); await p.fill(`#o${i}-0`, 'errada'); await p.fill(`#o${i}-1`, 'certa'); await p.check(`#k${i}-1`); }
  assert(await p.isDisabled('[data-do=publish]')); await shot('edit'); await p.click('[data-do=test]');
  for (let i = 0; i < 5; i++) { await p.click('.opt[data-v=certa]'); await p.click('#next'); }
  await p.click('text=Voltar ao editor'); await p.waitForSelector('[data-do=publish]:not([disabled])'); await p.click('[data-do=publish]'); await p.waitForSelector('[data-do=unpublish]'); assert.match(await p.textContent('#side'), /100%/);
  await p.reload(); await p.waitForSelector('[data-do=unpublish]'); await go('turmas'); await p.click('nav.nav [data-do=logout], .nav [data-do=logout]'); await p.waitForSelector('.hero');
  await go('entrar'); await p.fill('#email', 'm@example.com'); await p.fill('#pass', 'errada1'); await p.click('form > .btn.pri'); await p.waitForSelector('#autherr:not([hidden])'); await p.fill('#pass', 'abcdef'); await p.click('form > .btn.pri'); await p.waitForSelector('.pts'); await go('atividades'); assert.match(await p.textContent('main'), /Colors & <i>you<\/i>/);
  }
  if (part === 'screens') { // telas estreitas, inglês e tema escuro
  await p.click('[data-do=lang]'); await p.setViewportSize({ width: 360, height: 740 }); for (const h of ['inicio', 'atividades', 'progresso', 'materiais', 'sobre', 'professores', 'a-v-body', 'a-p-cont-1', 'a-q-x3']) { await go(h); await fits(h); } await go('inicio'); await shot('m-home'); await go('progresso'); await shot('m-me');
  await go('progresso'); await p.click('main [data-do=logout]'); await p.waitForSelector('.hero'); await go('cadastro'); await fits('cadastro'); await p.click('text=Log in >> nth=-1'); await p.click('[data-v=teacher]'); await p.waitForSelector('.people'); await fits('turmas'); await shot('m-class');
  for (const h of ['desempenho', 'criar', 'editar-t-demo-2']) { await go(h); await fits(h); } await shot('m-edit');
  await p.emulateMedia({ colorScheme: 'dark' }); await p.setViewportSize({ width: 1280, height: 800 }); await go('inicio'); await shot('d-home'); await go('turmas'); await p.waitForSelector('.people'); await shot('d-class');
  }
  assert.deepEqual(errs, []); console.log(`ui ${part}: tudo certo`); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
