// Conteúdo pedagógico do IFlearn. Edite aqui para mudar exercícios, vocabulário e músicas.
// Os quizzes dos vídeos ficam em quizzes.js e as histórias em stories.js.
import { QUIZZES } from './quizzes.js';
import { STORIES } from './stories.js';

// As páginas originais (livros, músicas, PDFs, questionários) ficam na raiz deste mesmo site.
export const OLD_SITE = '';

// Um item de "fill": [frase com ___, resposta ou respostas aceitas separadas por |, dica opcional]
const practice = [
  { id: 'p-be-1', topic: 'Present simple', title: "Verb 'to be': affirmative", pt: 'Complete com am, is ou are.', en: 'Complete with am, is or are.',
    rule: [['I am / I’m', 'he, she, it is / ’s', 'you, we, they are / ’re'], 'I am hungry. She is in a café. They are students.'],
    items: [['My sister ___ a nurse.', 'is'], ['We ___ from Fortaleza.', 'are'], ['I ___ ready for the test.', 'am'], ['The beach ___ beautiful today.', 'is'], ['Pedro and Lia ___ at the library.', 'are'], ['You ___ my best friend.', 'are'], ['It ___ very hot in October.', 'is'], ['I ___ sixteen years old.', 'am']] },
  { id: 'p-be-2', topic: 'Present simple', title: "Verb 'to be': questions and negatives", pt: 'Escreva a forma correta de am, is, are ou a negativa.', en: 'Write the correct form of am, is, are or the negative.',
    rule: [['Am I…? Is she…? Are they…?', 'I’m not', 'he isn’t', 'we aren’t'], 'Is she in class? No, she isn’t.'],
    items: [['___ you tired? Yes, I am.', 'are'], ['___ your brother at home?', 'is'], ['No, he ___ . He is at work. (not)', "isn't|is not"], ['___ they in the same class?', 'are'], ['We ___ late. Class starts at nine, and it is eight! (not)', "aren't|are not"], ['___ I in the right room?', 'am'], ['This bag ___ mine. It is Ana’s. (not)', "isn't|is not"], ['Where ___ the bus stop?', 'is']] },
  { id: 'p-does', topic: 'Present simple', title: 'He, she, it', pt: 'Escreva o verbo entre parênteses no presente.', en: 'Write the verb in brackets in the present simple.',
    rule: [['he works', 'she watches', 'it flies', 'he has'], 'Depois de he, she, it: + s, + es ou + ies.'],
    items: [['My mother ___ in a hospital. (work)', 'works'], ['Caio ___ English on Mondays. (study)', 'studies'], ['The film ___ at eight. (start)', 'starts'], ['She ___ TV after dinner. (watch)', 'watches'], ['Our teacher ___ two dogs. (have)', 'has'], ['He ___ to school by bike. (go)', 'goes'], ['This plane ___ to Recife. (fly)', 'flies'], ['My dad ___ coffee every morning. (drink)', 'drinks']] },
  { id: 'p-do', topic: 'Present simple', title: 'Do and does', pt: 'Complete com do, does, don’t ou doesn’t.', en: 'Complete with do, does, don’t or doesn’t.',
    rule: [['I, you, we, they: do / don’t', 'he, she, it: does / doesn’t'], 'Does he like fish? No, he doesn’t. O verbo principal fica sem s.'],
    items: [['___ you live near here?', 'do'], ['___ your cousin play the guitar?', 'does'], ['I ___ eat meat. I am a vegetarian.', "don't|do not"], ['She ___ like coffee. She drinks tea.', "doesn't|does not"], ['What time ___ the shop open?', 'does'], ['Where ___ they work?', 'do'], ['We ___ have class on Sundays.', "don't|do not"], ['Yes, he ___ . He speaks French very well.', 'does']] },
  { id: 'p-some', topic: 'Present simple', title: 'Some and any', pt: 'Escreva some ou any.', en: 'Write some or any.',
    rule: [['some: frases afirmativas e ofertas', 'any: negativas e perguntas'], 'There are some eggs. There isn’t any milk. Would you like some juice?'],
    items: [['There is ___ water on the table.', 'some'], ['There aren’t ___ chairs in the room.', 'any'], ['Are there ___ good restaurants here?', 'any'], ['I have ___ photos of the trip to show you.', 'some'], ['We don’t have ___ homework today.', 'any'], ['Would you like ___ cake?', 'some'], ['She bought ___ oranges at the market.', 'some'], ['Is there ___ sugar in this coffee?', 'any']] },
  { id: 'p-was', topic: 'Past simple', title: 'Was and were', pt: 'Complete com was ou were.', en: 'Complete with was or were.',
    rule: [['I, he, she, it was', 'you, we, they were'], 'I was at home. They were at the beach.'],
    items: [['I ___ very tired last night.', 'was'], ['The students ___ in the lab.', 'were'], ['It ___ a rainy day.', 'was'], ['You ___ right about the answer.', 'were'], ['My grandparents ___ farmers.', 'were'], ['She ___ born in Sobral.', 'was'], ['We ___ in the same team in 2024.', 'were'], ['The music ___ too loud.', 'was']] },
  { id: 'p-wasnt', topic: 'Past simple', title: "Was, were, wasn't, weren't", pt: 'Escreva a forma correta do verbo to be no passado.', en: 'Write the correct past form of be.',
    rule: [['Was he…? Were you…?', 'wasn’t = was not', 'weren’t = were not'], 'Were you at the party? No, I wasn’t.'],
    items: [['___ you at school yesterday?', 'were'], ['No, I ___ . I was ill.', "wasn't|was not"], ['The shops ___ open. We went home with nothing. (not)', "weren't|were not"], ['Where ___ Bia last night?', 'was'], ['It ___ expensive. It was only five reais! (not)', "wasn't|was not"], ['___ the exam difficult?', 'was'], ['They ___ happy, because they lost the game. (not)', "weren't|were not"], ['Who ___ your first teacher?', 'was']] },
  { id: 'p-past-1', topic: 'Past simple', title: 'Regular verbs', pt: 'Escreva o verbo no passado.', en: 'Write the verb in the past simple.',
    rule: [['work → worked', 'study → studied', 'stop → stopped', 'live → lived'], 'O passado regular é igual para todas as pessoas.'],
    items: [['We ___ football on Saturday. (play)', 'played'], ['She ___ for the test all night. (study)', 'studied'], ['They ___ in Natal for two years. (live)', 'lived'], ['The bus ___ at the corner. (stop)', 'stopped'], ['I ___ my aunt last week. (visit)', 'visited'], ['He ___ the door quietly. (close)', 'closed|shut'], ['We ___ to music on the trip. (listen)', 'listened'], ['The baby ___ all night. (cry)', 'cried']] },
  { id: 'p-past-2', topic: 'Past simple', title: 'Irregular verbs', pt: 'Escreva o verbo irregular no passado.', en: 'Write the irregular verb in the past simple.',
    rule: [['go → went', 'see → saw', 'buy → bought', 'take → took'], 'Verbos irregulares não seguem regra: aprenda em pequenos grupos.'],
    items: [['We ___ to the beach on Sunday. (go)', 'went'], ['I ___ a great film last night. (see)', 'saw'], ['She ___ a new phone. (buy)', 'bought'], ['He ___ his keys at home. (leave)', 'left'], ['They ___ fish for lunch. (eat)', 'ate'], ['I ___ a letter to my friend. (write)', 'wrote'], ['My father ___ up at five. (get)', 'got'], ['We ___ a lot of photos. (take)', 'took']] },
  { id: 'p-past-3', topic: 'Past simple', title: "Did and didn't", pt: 'Complete com did, didn’t ou o verbo na forma correta.', en: 'Complete with did, didn’t or the correct form of the verb.',
    rule: [['Did you go…?', 'I didn’t go', 'Depois de did, verbo sem passado'], 'Did she call? No, she didn’t call.'],
    items: [['___ you finish the project?', 'did'], ['No, I ___ . I need more time.', "didn't|did not"], ['She didn’t ___ to the party. (go)', 'go'], ['What time did they ___ ? (arrive)', 'arrive'], ['We ___ see the sign, so we got lost.', "didn't|did not"], ['Where ___ he learn English?', 'did'], ['Did you ___ the message? (read)', 'read'], ['They didn’t ___ any money. (have)', 'have']] },
  { id: 'p-cont-1', topic: 'Present continuous', title: 'What is happening now?', pt: 'Escreva o verbo com am, is ou are + ing.', en: 'Write the verb with am, is or are + ing.',
    rule: [['I am reading', 'she is running', 'they are making'], 'be + verbo com ing. run → running, make → making.'],
    items: [['Look! It ___ . (rain)', "is raining|'s raining"], ['I ___ a book about sharks. (read)', "am reading|'m reading"], ['The children ___ in the garden. (play)', 'are playing'], ['She ___ a cake for Leo. (make)', "is making|'s making"], ['We ___ for the bus. (wait)', "are waiting|'re waiting"], ['He ___ in the pool. (swim)', "is swimming|'s swimming"], ['They ___ to music. (listen)', "are listening|'re listening"], ['My phone ___ . (ring)', 'is ringing']] },
  { id: 'p-cont-2', topic: 'Present continuous', title: 'Simple or continuous?', pt: 'Rotina ou agora? Escreva a forma correta do verbo.', en: 'Routine or right now? Write the correct form of the verb.',
    rule: [['every day, usually: simple', 'now, at the moment: continuous'], 'I drink tea every day. I am drinking coffee now.'],
    items: [['She usually ___ to work by bus. (go)', 'goes'], ['Be quiet! The baby ___ . (sleep)', 'is sleeping'], ['I ___ lunch at noon every day. (have)', 'have'], ['They ___ TV at the moment. (watch)', "are watching|'re watching"], ['Water ___ at 100 °C. (boil)', 'boils'], ['Where is Ana? She ___ a shower. (take)', "is taking|'s taking"], ['We ___ English on Tuesdays. (study)', 'study'], ['Listen! Someone ___ . (sing)', 'is singing']] },
];

const V = (id, hash, en, pt, words) => ({ id: 'v-' + id, hash, en, pt, pairs: words.split(';').map(w => w.split('=').map(s => s.trim())) });
const vocab = [
  V('animals', 'animals', 'Animals', 'Animais', 'dog=cachorro;horse=cavalo;bird=pássaro;fish=peixe;cow=vaca;sheep=ovelha;duck=pato;rabbit=coelho'),
  V('wild', 'animals2', 'Wild animals', 'Animais selvagens', 'bear=urso;monkey=macaco;snake=cobra;shark=tubarão;turtle=tartaruga;fox=raposa;whale=baleia;wolf=lobo'),
  V('bathroom', 'bathroom', 'Bathroom', 'Banheiro', 'towel=toalha;soap=sabonete;mirror=espelho;toothbrush=escova de dentes;shower=chuveiro;sink=pia;comb=pente;toilet=vaso sanitário'),
  V('body', 'body', 'The body', 'O corpo', 'hand=mão;foot=pé;knee=joelho;shoulder=ombro;ear=orelha;mouth=boca;arm=braço;neck=pescoço'),
  V('letters', 'letters', 'Sounds of letters', 'Sons das letras', 'A=/eɪ/ como em day;E=/iː/ como em see;I=/aɪ/ como em my;G=/dʒiː/;J=/dʒeɪ/;R=/ɑːr/ como em car;H=/eɪtʃ/;Y=/waɪ/ como em why'),
  V('colors', 'colors', 'Colors', 'Cores', 'red=vermelho;blue=azul;yellow=amarelo;purple=roxo;gray=cinza;brown=marrom;white=branco;orange=laranja'),
  V('kitchen', 'kitchen', 'Kitchen', 'Cozinha', 'knife=faca;fork=garfo;spoon=colher;plate=prato;glass=copo;stove=fogão;fridge=geladeira;pan=panela'),
  V('sports', 'sports', 'Sports', 'Esportes', 'soccer=futebol;swimming=natação;cycling=ciclismo;running=corrida;surfing=surfe;fishing=pesca;sailing=vela;wrestling=luta livre'),
  V('computer', 'computer', 'Computers', 'Computador', 'screen=tela;keyboard=teclado;file=arquivo;password=senha;printer=impressora;to save=salvar;to download=baixar;folder=pasta'),
  V('hospital', 'hospital', 'Hospital', 'Hospital', 'nurse=enfermeiro(a);doctor=médico(a);patient=paciente;medicine=remédio;headache=dor de cabeça;fever=febre;bandage=curativo;cough=tosse'),
  V('buildings', 'buildings', 'Buildings', 'Construções', 'house=casa;school=escola;church=igreja;factory=fábrica;castle=castelo;bridge=ponte;tower=torre;library=biblioteca'),
  V('places', 'places', 'Places', 'Lugares', 'beach=praia;city=cidade;island=ilha;mountain=montanha;river=rio;market=mercado;street=rua;airport=aeroporto'),
  V('transport', 'transport', 'Transport', 'Transporte', 'car=carro;bus=ônibus;train=trem;plane=avião;ship=navio;bike=bicicleta;truck=caminhão;subway=metrô'),
  V('personal', 'personal', 'Personal things', 'Objetos pessoais', 'wallet=carteira;keys=chaves;watch=relógio de pulso;glasses=óculos;umbrella=guarda-chuva;ring=anel;backpack=mochila;cell phone=celular'),
  V('subjects', 'subjects', 'School subjects', 'Matérias', 'history=história;math=matemática;chemistry=química;physics=física;geography=geografia;art=arte;biology=biologia;physical education=educação física'),
  V('numbers', 'numbers', 'Numbers', 'Números', 'eleven=11;twelve=12;thirteen=13;thirty=30;fifteen=15;fifty=50;one hundred=100;one thousand=1.000'),
  V('countries', 'countries', 'Countries', 'Países', 'Germany=Alemanha;Spain=Espanha;England=Inglaterra;Japan=Japão;Wales=País de Gales;South Africa=África do Sul;Ireland=Irlanda;United States=Estados Unidos'),
  V('garden', 'garden', 'Garden', 'Jardim', 'flower=flor;tree=árvore;grass=grama;leaf=folha;seed=semente;root=raiz;fence=cerca;shovel=pá'),
  V('things', 'things', 'Everyday things', 'Coisas do dia a dia', 'chair=cadeira;table=mesa;book=livro;pencil=lápis;bottle=garrafa;box=caixa;lamp=luminária;clock=relógio de parede'),
];

const songs = [
  { id: 'm-wish', title: 'Wish You Were Here', by: 'Pink Floyd', yt: '84Tq-eAJIk4', old: 'music001.html', questions: [
    { q: 'You say "I wish you were here" to a person who is…', o: ['far away', 'next to you', 'very angry', 'new in town'], a: 'far away' },
    { q: 'After "I wish", we talk about something that is…', o: ['not true now', 'always true', 'an order', 'a rule'], a: 'not true now' },
    { q: 'I wish I ___ more time to study.', o: ['had', 'have', 'has', 'having'], a: 'had' },
    { q: 'Which feeling is closest to "I wish you were here"?', o: ['I miss you', 'I know you', 'I hear you', 'I thank you'], a: 'I miss you' }] },
  { id: 'm-firework', title: 'Firework', by: 'Katy Perry', yt: 'QGJuMBdaqIw', old: 'music002.html', questions: [
    { q: 'Where do you see a firework?', o: ['in the sky', 'in the sea', 'under the bed', 'in a book'], a: 'in the sky' },
    { q: 'Which word is a compound noun, like "firework"?', o: ['rainbow', 'happy', 'slowly', 'better'], a: 'rainbow' },
    { q: 'If you compare a person to a firework, that person is…', o: ['bright and special', 'cold and quiet', 'late', 'hungry'], a: 'bright and special' },
    { q: 'The opposite of "to light" a candle is to ___ it.', o: ['blow out', 'turn up', 'pick up', 'put on'], a: 'blow out' }] },
  { id: 'm-words', title: 'More Than Words', by: 'Extreme', yt: 'UrIiLvg58SY', old: 'music003.html', questions: [
    { q: '"More than words" suggests that love needs…', o: ['actions', 'money', 'silence', 'letters'], a: 'actions' },
    { q: 'Choose the correct comparison.', o: ['more important than', 'importanter than', 'more important that', 'most important than'], a: 'more important than' },
    { q: 'He is ___ than his brother.', o: ['taller', 'more tall', 'tallest', 'tall'], a: 'taller' },
    { q: 'If you "show" your love, people can ___ it.', o: ['see', 'sell', 'close', 'break'], a: 'see' }] },
  { id: 'm-dreams', title: 'Dreams', by: 'Fleetwood Mac', yt: null, embed: 'https://iflearn.h5p.com/content/1292225594641534538/embed', old: 'music004.html', questions: [
    { q: 'Past simple of "to dream" can be…', o: ['dreamed or dreamt', 'dram', 'dreaming', 'drew'], a: 'dreamed or dreamt' },
    { q: 'A bad dream is a…', o: ['nightmare', 'daydream', 'pillow', 'midnight'], a: 'nightmare' },
    { q: 'Last night I dreamed ___ the sea.', o: ['about', 'to', 'at', 'for'], a: 'about' },
    { q: '"Follow your dreams" means…', o: ['try to do what you want in life', 'sleep more', 'walk at night', 'close your eyes'], a: 'try to do what you want in life' }] },
];

const visits = [
  { id: 'x-cont-1', cat: 'practice', topic: 'Present continuous', title: 'Present continuous: interactive 1', embed: 'https://iflearn.h5p.com/content/1292224805909939138/embed', pts: 20 },
  { id: 'x-cont-2', cat: 'practice', topic: 'Present continuous', title: 'Present continuous: interactive 2', embed: 'https://iflearn.h5p.com/content/1292225798128570358/embed', pts: 20 },
  { id: 'x-lit', cat: 'videos', topic: 'Literature', title: 'English literature', embed: 'https://studio.frameworkconsulting.com/h5p/embed/60608', pts: 20 },
  { id: 'x-mystery', cat: 'stories', topic: 'Oxford Bookworms', title: 'Mystery in London', by: 'Helen Brooke', link: OLD_SITE + 'capa.html', pts: 30,
    pt: 'Você é um detetive na Londres de 1898. O livro abre em outra aba; volte aqui quando terminar.', en: 'You are a detective in the London of 1898. The book opens in another tab; come back here when you finish.' },
  { id: 'x-survive', cat: 'stories', topic: 'Oxford Bookworms', title: 'Survive!', by: 'Helen Brooke', link: OLD_SITE + 'capa2.html', pts: 30,
    pt: 'Um avião pequeno, as Montanhas Rochosas e você sozinho na neve. O livro abre em outra aba; volte aqui quando terminar.', en: 'A small plane, the Rocky Mountains, and you alone in the snow. The book opens in another tab; come back here when you finish.' },
];

export const CATS = {
  videos: { pt: 'Vídeos', en: 'Videos', dpt: 'Assista à aula ou ao episódio e responda ao quiz.', den: 'Watch the lesson or episode, then take the quiz.' },
  practice: { pt: 'Gramática', en: 'Grammar', dpt: 'Revise a regra e complete as frases.', den: 'Review the rule and complete the sentences.' },
  vocab: { pt: 'Vocabulário', en: 'Vocabulary', dpt: 'Encontre os pares o mais certeiro que puder.', den: 'Match the pairs with as few mistakes as you can.' },
  stories: { pt: 'Histórias', en: 'Stories', dpt: 'Leia, ouça e decida o que acontece depois.', den: 'Read, listen and decide what happens next.' },
  music: { pt: 'Música', en: 'Music', dpt: 'Ouça a música e explore a língua dela.', den: 'Listen to the song and explore its language.' },
};

export const ACTIVITIES = [
  ...QUIZZES.map(q => ({ ...q, cat: 'videos', type: 'quiz', pts: 100 })),
  ...practice.map(p => ({ ...p, cat: 'practice', type: 'fill', pts: 80, questions: p.items.map(([q, a]) => ({ q, a })) })),
  ...vocab.map(v => ({ id: v.id, cat: 'vocab', topic: 'Vocabulary', type: 'match', pts: 50, title: v.en, titlePt: v.pt, pairs: v.pairs, game: 'https://www.gamestolearnenglish.com/fast-english/embed.html#' + v.hash })),
  ...STORIES.map(s => ({ ...s, cat: 'stories', topic: 'IFlearn', type: 'story', pts: 120 })),
  ...songs.map(s => ({ ...s, cat: 'music', topic: 'Music', type: 'quiz', pts: 40, link: OLD_SITE + s.old })),
  ...visits.map(v => ({ ...v, type: 'visit' })),
];

export const MATERIALS = [
  ['Hello everybody!', 1], ['Meeting people', 2], ['The world of work', 3], ['Take it easy!', 4], ['Where do you live?', 5], ['Can you speak English?', 6],
].map(([title, n]) => ({ title, n, url: `${OLD_SITE}downloads/Beginner_Aula_0${n}.pdf` }));
