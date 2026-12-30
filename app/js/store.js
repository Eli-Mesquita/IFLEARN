// Camada de dados. Dois modos com a mesma interface:
//   localStore    -> demonstração, salva no navegador
//   firebaseStore -> contas reais, salva no Firestore (regras em firestore.rules)
import { config } from './config.js';
import { ACTIVITIES } from './content.js';

export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 31]).join('');
export const newId = () => 't-' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join('');
const fail = code => { const e = new Error(code); e.code = code; throw e; };
const clone = x => JSON.parse(JSON.stringify(x));
export const total = progress => Object.values(progress || {}).reduce((s, r) => s + (r.p || 0), 0);

// Guarda sempre a melhor tentativa. b = melhor nota em %, p = pontos, n = tentativas, t = última vez
export function mergeResult(old, pct, pts) {
  const b = Math.max(old?.b || 0, pct);
  return { b, p: Math.max(old?.p || 0, Math.round(pts * b / 100)), n: (old?.n || 0) + 1, t: Date.now() };
}

/* ---------- demonstração ---------- */
function seed() {
  const day = 864e5, now = Date.now(), users = {}, classes = {}, activities = {};
  classes.DEMO26 = { code: 'DEMO26', name: 'Inglês I, turma de exemplo', teacher: 'demo-teacher', teacherName: 'Prof. Lúcia', createdAt: now - 60 * day };
  users['demo-teacher'] = { uid: 'demo-teacher', name: 'Prof. Lúcia', role: 'teacher', classCode: '', teacher: '', progress: {}, email: '' };
  const people = [['demo-student', 'Ana Beatriz', 13, 82, 0], ['demo-2', 'João Pedro', 27, 91, 1], ['demo-3', 'Larissa', 21, 74, 0], ['demo-4', 'Mateus', 6, 58, 11], ['demo-5', 'Yasmin', 35, 88, 2], ['demo-6', 'Francisco', 2, 45, 19]];
  const order = [...ACTIVITIES].filter(a => a.type !== 'visit').sort((a, b) => (a.id.charCodeAt(a.id.length - 1) - b.id.charCodeAt(b.id.length - 1)) || a.id.localeCompare(b.id));
  people.forEach(([uid, name, n, avg, last], k) => {
    const progress = {};
    for (let i = 0; i < n; i++) {
      const a = order[(i + (i % 3) * k) % order.length];
      const pct = Math.max(20, Math.min(100, Math.round((avg + ((i * 37 + k * 13) % 31) - 15) / 10) * 10));
      progress[a.id] = { b: pct, p: Math.round(a.pts * pct / 100), n: 1 + (i + k) % 3, t: now - (last + (n - i - 1) * 1.6) * day - 36e5 };
    }
    users[uid] = { uid, name, role: 'student', classCode: 'DEMO26', teacher: 'demo-teacher', progress, email: '' };
  });
  const act = (id, o) => activities[id] = { id, owner: 'demo-teacher', classCode: 'DEMO26', stage: 'draft', goal: '', intro: '', yt: '', due: '', tested: false, pts: 50, updatedAt: now, ...o };
  act('t-demo-1', { title: 'At the airport', type: 'quiz', goal: 'Usar frases comuns de viagem', intro: 'Choose the best answer. You are at the airport in London.', stage: 'published', tested: true, questions: [
    { q: 'You show your ___ to the officer.', o: ['passport', 'umbrella', 'homework', 'lunch'], k: 0 }, { q: 'Your plane leaves from ___ 12.', o: ['gate', 'door', 'window', 'street'], k: 0 },
    { q: 'A bag you take with you on the plane is…', o: ['hand luggage', 'a handbook', 'handmade', 'a handle'], k: 0 }, { q: '"Your flight is delayed" means it is…', o: ['late', 'early', 'full', 'cheap'], k: 0 }, { q: '___ I have a window seat, please?', o: ['Can', 'Do', 'Am', 'Did'], k: 0 }] });
  act('t-demo-2', { title: 'Food at the market', type: 'match', goal: 'Reconhecer nomes de frutas', intro: 'Match the fruit.', tested: false, pairs: [['pineapple', 'abacaxi'], ['cashew fruit', 'caju'], ['watermelon', 'melancia'], ['lime', 'limão'], ['papaya', 'mamão']] });
  act('t-demo-3', { title: 'My last weekend', type: 'fill', goal: 'Praticar o passado simples', questions: [{ q: 'I ___ to the cinema. (go)', a: 'went' }, { q: '', a: '' }] });
  return { users, classes, activities, session: null, v: 1 };
}

export function localStore() {
  const KEY = 'iflearn-v1'; let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!db?.users) db = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const hash = async (pw, salt) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pw))), b => b.toString(16).padStart(2, '0')).join('');
  const pub = u => { if (!u) return null; const { pw, salt, ...r } = u; return clone(r); };
  const me = () => db.users[db.session] || fail('auth/none');
  const enter = uid => { db.session = uid; save(); return pub(db.users[uid]); };
  const klass = code => { if (!code) return { classCode: '', teacher: '' }; const c = db.classes[code.toUpperCase()] || fail('class/not-found'); return { classCode: c.code, teacher: c.teacher }; };
  return {
    mode: 'local',
    async start() { return pub(db.users[db.session]); },
    async demo(role) { return enter(role === 'teacher' ? 'demo-teacher' : 'demo-student'); },
    async signUp({ name, email, password, role, code }) {
      email = email.trim().toLowerCase();
      if (Object.values(db.users).some(u => u.email === email)) fail('auth/email-already-in-use');
      const link = role === 'student' ? klass(code) : klass('');
      const uid = newId(), salt = newId();
      db.users[uid] = { uid, name, email, role, ...link, progress: {}, salt, pw: await hash(password, salt) };
      return enter(uid);
    },
    async signIn(email, password) {
      const u = Object.values(db.users).find(u => u.email && u.email === email.trim().toLowerCase());
      if (!u || u.pw !== await hash(password, u.salt)) fail('auth/invalid-credential');
      return enter(u.uid);
    },
    async signOut() { db.session = null; save(); },
    async resetPassword() { fail('demo/reset'); },
    async rename(name) { me().name = name; save(); return pub(me()); },
    async deleteAccount() { delete db.users[me().uid]; db.session = null; save(); },
    async joinClass(code) { Object.assign(me(), klass(code)); save(); return pub(me()); },
    async record(id, pct, pts) { const u = me(); u.progress[id] = mergeResult(u.progress[id], pct, pts); save(); return pub(u); },
    async classInfo(code) { return clone(db.classes[code] || null); },
    async classes() { return clone(Object.values(db.classes).filter(c => c.teacher === me().uid)); },
    async createClass(name) { const c = { code: newCode(), name, teacher: me().uid, teacherName: me().name, createdAt: Date.now() }; db.classes[c.code] = c; save(); return clone(c); },
    async students(code) { return Object.values(db.users).filter(u => u.classCode === code && u.teacher === me().uid).map(pub); },
    async removeStudent(uid) { Object.assign(db.users[uid], { classCode: '', teacher: '' }); save(); },
    async activities() { const u = me(); return clone(Object.values(db.activities).filter(a => u.role === 'teacher' ? a.owner === u.uid : a.stage === 'published' && a.classCode && a.classCode === u.classCode)); },
    async saveActivity(a) { db.activities[a.id] = clone({ ...a, owner: me().uid, updatedAt: Date.now() }); save(); },
    async deleteActivity(id) { delete db.activities[id]; save(); },
  };
}

/* ---------- Firebase ---------- */
export async function firebaseStore(options, emulator) {
  const [{ initializeApp }, A, F] = await Promise.all([import('../vendor/firebase/firebase-app.js'), import('../vendor/firebase/firebase-auth.js'), import('../vendor/firebase/firebase-firestore-lite.js')]);
  const app = initializeApp(options), auth = A.getAuth(app), db = F.getFirestore(app);
  if (emulator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const ref = (...p) => F.doc(db, ...p), uid = () => auth.currentUser?.uid || fail('auth/none');
  let me = null;
  const load = async id => { const s = await F.getDoc(ref('users', id)); return me = s.exists() ? { ...s.data(), uid: id, email: auth.currentUser.email } : null; };
  const rows = async (...q) => (await F.getDocs(F.query(...q))).docs.map(d => d.data());
  const klass = async code => { if (!code) return { classCode: '', teacher: '' }; const s = await F.getDoc(ref('classes', code.toUpperCase())); return s.exists() ? { classCode: s.id, teacher: s.data().teacher } : fail('class/not-found'); };
  const patch = async p => { await F.updateDoc(ref('users', uid()), p); return load(uid()); };
  return {
    mode: 'firebase',
    async start() { await auth.authStateReady(); return auth.currentUser ? load(auth.currentUser.uid) : null; },
    async signUp({ name, email, password, role, code }) {
      const { user } = await A.createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        const doc = { name, role, progress: {}, points: 0, createdAt: Date.now(), classCode: '', teacher: '' };
        if (role === 'student') Object.assign(doc, await klass(code)); else doc.teacherCode = code.trim();
        await F.setDoc(ref('users', user.uid), doc);
      } catch (e) {
        // Sem perfil não há conta: desfaz o cadastro para a pessoa poder tentar de novo.
        await A.deleteUser(user).catch(() => {});
        if (e.code === 'permission-denied' && role === 'teacher') fail('teacher/bad-code');
        throw e;
      }
      return load(user.uid);
    },
    async signIn(email, password) {
      const { user } = await A.signInWithEmailAndPassword(auth, email.trim(), password);
      return await load(user.uid) || (await A.signOut(auth), fail('auth/no-profile'));
    },
    async signOut() { me = null; await A.signOut(auth); },
    async resetPassword(email) { await A.sendPasswordResetEmail(auth, email.trim()); },
    async rename(name) { return patch({ name }); },
    async deleteAccount(password) {
      await A.reauthenticateWithCredential(auth.currentUser, A.EmailAuthProvider.credential(auth.currentUser.email, password));
      await F.deleteDoc(ref('users', uid())); await A.deleteUser(auth.currentUser); me = null;
    },
    async joinClass(code) { return patch(await klass(code)); },
    async record(id, pct, pts) {
      const cur = await load(uid()), rec = mergeResult(cur.progress[id], pct, pts);
      return patch({ [`progress.${id}`]: rec, points: total({ ...cur.progress, [id]: rec }) });
    },
    async classInfo(code) { const s = await F.getDoc(ref('classes', code)); return s.exists() ? s.data() : null; },
    async classes() { return rows(F.collection(db, 'classes'), F.where('teacher', '==', uid())); },
    async createClass(name) { const c = { code: newCode(), name, teacher: uid(), teacherName: me.name, createdAt: Date.now() }; await F.setDoc(ref('classes', c.code), c); return c; },
    async students(code) { const s = await F.getDocs(F.query(F.collection(db, 'users'), F.where('teacher', '==', uid()), F.where('classCode', '==', code))); return s.docs.map(d => ({ ...d.data(), uid: d.id })); },
    async removeStudent(id) { await F.updateDoc(ref('users', id), { classCode: '', teacher: '' }); },
    async activities() {
      const c = F.collection(db, 'activities'); if (me.role === 'teacher') return unpack(await rows(c, F.where('owner', '==', uid())));
      return me.classCode ? unpack(await rows(c, F.where('classCode', '==', me.classCode), F.where('stage', '==', 'published'))) : [];
    },
    async saveActivity(a) { await F.setDoc(ref('activities', a.id), pack({ ...a, owner: uid(), updatedAt: Date.now() })); },
    async deleteActivity(id) { await F.deleteDoc(ref('activities', id)); },
  };
}
// O Firestore não aceita lista dentro de lista, então os pares viram objetos ao salvar.
const pack = a => a.pairs ? { ...a, pairs: a.pairs.map(([l, r]) => ({ l, r })) } : a;
const unpack = list => list.map(a => a.pairs ? { ...a, pairs: a.pairs.map(p => [p.l, p.r]) } : a);

export const openStore = () => config.firebase ? firebaseStore(config.firebase, config.emulator) : localStore();
