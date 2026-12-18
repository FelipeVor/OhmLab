import './style.css';

type TopicId = 'ohm' | 'series' | 'parallel' | 'kirchhoff';
type ScreenId = 'welcome' | 'guided' | 'sandbox' | 'summary';
type GuidedPhase = 'study' | 'exploration' | 'practice';
type Tool = 'select' | 'wire' | 'battery' | 'resistor' | 'switch' | 'eraser';
type ComponentType = 'battery' | 'resistor' | 'switch';
type Side = 'a' | 'b';
type Point = { x: number; y: number };
type Component = {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  orientation: 'h' | 'v';
  value: number;
  closed?: boolean;
};
type WireEnd =
  | { kind: 'terminal'; componentId: string; side: Side }
  | { kind: 'point'; x: number; y: number };
type Wire = { id: string; from: WireEnd; to: WireEnd; waypoints: Point[] };
type Junction = { id: string; x: number; y: number };
type SnapTarget = { end: WireEnd; point: Point; terminalId?: string; wireId?: string };
type WireDraft = {
  from: WireEnd;
  points: Point[];
  cursor: Point;
  pointerId: number | null;
  moved: boolean;
  bend: 'h' | 'v';
  continueWireId?: string;
  continueEnd?: 'start' | 'end';
};
type WireEdit = {
  wireId: string;
  pointerId: number;
  kind: 'segment' | 'vertex' | 'endpoint';
  index: number;
  endpoint?: 'start' | 'end';
  start: Point;
  origRoute: Point[];
  horizontal?: boolean;
};
type ComponentDrag = { id: string; pointerId: number; offsetX: number; offsetY: number };
type ComponentRotation = { id: string; pointerId: number; start: Point; rotated: boolean };
type Marquee = { pointerId: number; start: Point; current: Point; additive: boolean };
type GroupDrag = {
  pointerId: number;
  start: Point;
  componentIds: string[];
  wireIds: string[];
  origins: Map<string, Point>;
  wireOrigins: Map<string, Point[]>;
  wireEndOrigins: Map<string, { from?: Point; to?: Point }>;
};
type Reading = { voltage: number; current: number };
type Analysis = {
  error?: string;
  readings: Map<string, Reading>;
  batteryCurrents: Map<string, number>;
  poweredResistors: Set<string>;
  hasBattery: boolean;
};
type Question = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};
type Lesson = {
  id: TopicId;
  title: string;
  shortTitle: string;
  progressTitle: string;
  content: string;
  points: string[];
  formula: string;
  questions: Question[];
};
type LessonSlide = { title: string; body: string; points: string[]; formula?: string };
type MissionStep = { title: string; detail: string; complete: boolean };

const GRID = 48;
const SNAP_RADIUS = 16;
const WIDTH = 768;
const HEIGHT = 432;
const QUESTIONS_PER_MODULE = 5;
const lessons: Lesson[] = [
  {
    id: 'ohm',
    title: 'Tensão, corrente e resistência',
    shortTitle: 'Lei de Ohm',
    progressTitle: 'Lei de Ohm',
    content: 'A tensão é a diferença de potencial que impulsiona as cargas; a corrente descreve o fluxo de cargas; e a resistência se opõe a esse fluxo. Em um resistor ideal, essas grandezas se relacionam pela Lei de Ohm.',
    points: ['Com a resistência fixa, aumentar a tensão aumenta a corrente.', 'Com a tensão fixa, aumentar a resistência diminui a corrente.'],
    formula: 'V = R · I',
    questions: [
      { prompt: 'Monte uma fonte de 9 V com um resistor de 3 kΩ. Qual corrente você espera medir?', options: ['1 mA', '3 mA', '9 mA', '27 mA'], answer: 1, explanation: 'Pela Lei de Ohm, I = V ÷ R = 9 V ÷ 3.000 Ω = 0,003 A, ou 3 mA.' },
      { prompt: 'Com 12 V aplicados a um resistor de 2 kΩ, qual corrente atravessa o componente?', options: ['2 mA', '4 mA', '6 mA', '24 mA'], answer: 2, explanation: 'I = 12 V ÷ 2.000 Ω = 0,006 A. Mantendo R fixa, duplicar a tensão de 6 V para 12 V duplica a corrente.' },
      { prompt: 'Troque o resistor por um de 500 Ω e mantenha a fonte em 6 V. Qual corrente aparece?', options: ['0,5 mA', '3 mA', '12 mA', '30 mA'], answer: 2, explanation: 'I = 6 V ÷ 500 Ω = 0,012 A, ou 12 mA. Converter unidades ajuda: 500 Ω é metade de 1 kΩ.' },
      { prompt: 'Uma fonte de 15 V alimenta um resistor de 3 kΩ. Qual valor de corrente deve aparecer no painel?', options: ['0,2 mA', '2 mA', '5 mA', '45 mA'], answer: 2, explanation: 'I = V ÷ R = 15 ÷ 3.000 A = 0,005 A, equivalente a 5 mA.' },
      { prompt: 'Com a fonte em 12 V, aumente a resistência de 2 kΩ para 4 kΩ. Qual será a nova corrente?', options: ['1,5 mA', '3 mA', '6 mA', '48 mA'], answer: 1, explanation: 'Ao dobrar R mantendo V constante, I cai pela metade: 12 V ÷ 4.000 Ω = 3 mA.' },
    ],
  },
  {
    id: 'series',
    title: 'Resistores em série',
    shortTitle: 'Série',
    progressTitle: 'Associação em Série',
    content: 'Resistores em série formam um único caminho para a corrente: a mesma corrente atravessa todos eles. A tensão da fonte se distribui entre os componentes e a resistência equivalente é a soma das resistências.',
    points: ['A corrente é a mesma em cada resistor.', 'As quedas de tensão somadas correspondem à tensão da fonte.'],
    formula: 'Rₑq = R₁ + R₂ + …',
    questions: [
      { prompt: 'Associe em série resistores de 470 Ω e 1,5 kΩ. Qual é a resistência equivalente?', options: ['1,03 kΩ', '1,5 kΩ', '1,97 kΩ', '2,47 kΩ'], answer: 2, explanation: 'Em série, as resistências se somam: 470 Ω + 1.500 Ω = 1.970 Ω, isto é, 1,97 kΩ.' },
      { prompt: 'Uma fonte de 6 V alimenta resistores de 1 kΩ e 2 kΩ em série. Qual corrente passa pelos dois?', options: ['1 mA', '2 mA', '3 mA', '6 mA'], answer: 1, explanation: 'Rₑq = 1 kΩ + 2 kΩ = 3 kΩ. A corrente é 6 V ÷ 3.000 Ω = 2 mA e tem o mesmo valor em ambos.' },
      { prompt: 'Ligue 1 kΩ e 2 kΩ em série a uma fonte de 9 V. Quais quedas de tensão aparecem, nessa ordem?', options: ['3 V e 6 V', '4,5 V e 4,5 V', '6 V e 3 V', '9 V e 9 V'], answer: 0, explanation: 'A corrente é 9 V ÷ 3 kΩ = 3 mA. As quedas são 3 mA × 1 kΩ = 3 V e 3 mA × 2 kΩ = 6 V; juntas somam os 9 V da fonte.' },
      { prompt: 'Com 12 V e resistores de 2 kΩ e 4 kΩ em série, qual tensão mede-se no resistor de 4 kΩ?', options: ['2 V', '4 V', '8 V', '12 V'], answer: 2, explanation: 'A corrente comum é 12 V ÷ 6 kΩ = 2 mA. No resistor de 4 kΩ, V = I·R = 2 mA × 4 kΩ = 8 V.' },
      { prompt: 'Insira uma chave em série com resistores e uma fonte. O que acontece com a corrente quando a chave é aberta?', options: ['Dobra', 'Permanece igual', 'Cai a zero', 'A tensão da fonte vira zero'], answer: 2, explanation: 'A chave aberta interrompe o único caminho do circuito em série. Sem malha fechada não há corrente; ao fechá-la, o fluxo volta.' },
    ],
  },
  {
    id: 'parallel',
    title: 'Resistores em paralelo',
    shortTitle: 'Paralelo',
    progressTitle: 'Associação em Paralelo',
    content: 'Em paralelo, os componentes ligam os mesmos dois nós. Cada ramo recebe a mesma tensão, enquanto a corrente total se divide entre os caminhos disponíveis.',
    points: ['A tensão é igual em todos os ramos.', 'A corrente total é a soma das correntes dos ramos.'],
    formula: '1/Rₑq = 1/R₁ + 1/R₂ + …',
    questions: [
      { prompt: 'Monte dois resistores de 2 kΩ em ramos paralelos. Qual resistência equivalente o conjunto apresenta?', options: ['1 kΩ', '2 kΩ', '4 kΩ', '0,5 kΩ'], answer: 0, explanation: 'Dois resistores iguais em paralelo dividem a resistência por dois: 2 kΩ ÷ 2 = 1 kΩ.' },
      { prompt: 'Com uma fonte de 6 V, conecte ramos de 1 kΩ e 2 kΩ em paralelo. Quais correntes passam nos ramos e qual é a total?', options: ['6 mA e 3 mA; total 9 mA', '3 mA e 6 mA; total 9 mA', '6 mA e 6 mA; total 12 mA', '9 mA e 3 mA; total 6 mA'], answer: 0, explanation: 'Cada ramo recebe 6 V: I₁ = 6/1.000 = 6 mA e I₂ = 6/2.000 = 3 mA. No nó, a corrente total é 6 + 3 = 9 mA.' },
      { prompt: 'Use 12 V em dois ramos de 3 kΩ e 6 kΩ. Qual corrente mede-se no ramo de 6 kΩ?', options: ['1 mA', '2 mA', '4 mA', '6 mA'], answer: 1, explanation: 'A tensão no ramo paralelo é a tensão da fonte. Logo, I = 12 V ÷ 6.000 Ω = 2 mA.' },
      { prompt: 'Ligue em paralelo resistores de 1 kΩ, 2 kΩ e 2 kΩ. Qual é a resistência equivalente?', options: ['5 kΩ', '1 kΩ', '0,5 kΩ', '2 kΩ'], answer: 2, explanation: '1/Rₑq = 1/1.000 + 1/2.000 + 1/2.000 = 1/500. Portanto, Rₑq = 500 Ω = 0,5 kΩ.' },
      { prompt: 'Em uma fonte de 12 V, há ramos de 3 kΩ e 6 kΩ. Abra a chave apenas no ramo de 6 kΩ. O que ocorre?', options: ['A corrente no ramo de 3 kΩ cai pela metade', 'O ramo de 3 kΩ continua com 4 mA e a corrente total passa a 4 mA', 'A tensão da fonte dobra', 'A corrente total continua 6 mA'], answer: 1, explanation: 'A tensão no ramo de 3 kΩ permanece 12 V, então sua corrente segue 12/3.000 = 4 mA. Abrir o outro ramo remove seus 2 mA da corrente total.' },
    ],
  },
  {
    id: 'kirchhoff',
    title: 'Leis de Kirchhoff',
    shortTitle: 'Kirchhoff',
    progressTitle: 'Leis de Kirchhoff',
    content: 'As leis de Kirchhoff ajudam a analisar redes com vários caminhos. Em um nó, a carga se conserva: toda corrente que entra precisa sair. Em uma volta completa pelo circuito, as elevações e quedas de tensão se compensam.',
    points: ['LKC: soma das correntes que entram = soma das correntes que saem.', 'LKT: soma algébrica das tensões em uma malha fechada = 0.'],
    formula: 'LKC: ΣI = 0  ·  LKT: ΣV = 0',
    questions: [
      { prompt: 'No nó de dois ramos paralelos, meça 2 mA e 1 mA chegando ao nó. Qual corrente total deve sair dele?', options: ['1 mA', '2 mA', '3 mA', '0 mA'], answer: 2, explanation: 'A Lei dos Nós de Kirchhoff expressa a conservação da carga: a soma das correntes que entram é igual à soma das que saem. Portanto, 2 + 1 = 3 mA.' },
      { prompt: 'Em um nó entram 5,5 mA. Dois ramos de saída conduzem 2 mA e 1,5 mA. Qual corrente falta no terceiro ramo?', options: ['1 mA', '2 mA', '3,5 mA', '5,5 mA'], answer: 1, explanation: 'Pela LKC, 5,5 mA = 2 mA + 1,5 mA + I₃. Assim, I₃ = 2 mA.' },
      { prompt: 'Monte uma malha com fonte de 12 V e resistores de 2 kΩ e 4 kΩ em série. Qual queda de tensão aparece no resistor de 4 kΩ?', options: ['2 V', '4 V', '8 V', '12 V'], answer: 2, explanation: 'A corrente da malha é 12 V ÷ 6 kΩ = 2 mA. A queda no resistor de 4 kΩ é 8 V; as quedas de 4 V e 8 V somam a elevação de 12 V, verificando a LKT.' },
      { prompt: 'Uma fonte de 12 V alimenta ramos paralelos de 3 kΩ e 6 kΩ. Qual igualdade descreve corretamente as correntes no nó?', options: ['6 mA = 4 mA + 2 mA', '4 mA = 6 mA + 2 mA', '2 mA = 4 mA + 6 mA', '12 mA = 4 mA'], answer: 0, explanation: 'Os ramos conduzem 12/3.000 = 4 mA e 12/6.000 = 2 mA. A fonte fornece 6 mA; 6 = 4 + 2 mA confirma a LKC.' },
      { prompt: 'Em uma malha paralela com fonte de 9 V e resistores de 1,5 kΩ e 3 kΩ, quais correntes e quedas de tensão confirmam LKC e LKT?', options: ['3 mA e 6 mA; quedas de 9 V e 9 V', '6 mA e 3 mA; cada ramo tem queda de 9 V', '6 mA e 3 mA; as quedas somam 18 V em cada ramo', '9 mA e 3 mA; cada ramo tem queda de 3 V'], answer: 1, explanation: 'As correntes são 9/1.500 = 6 mA e 9/3.000 = 3 mA; totalizam 9 mA no nó (LKC). Cada ramo está ligado aos mesmos nós da fonte, então sua queda é 9 V e a soma algébrica da malha é zero (LKT).' },
    ],
  },
];

const lessonSlides: Record<TopicId, LessonSlide[]> = {
  ohm: [
    { title: 'O que faz as cargas se moverem?', body: 'A tensão é a diferença de potencial que fornece energia às cargas; a corrente é o fluxo ordenado delas. Pense na tensão como a pressão que impulsiona água por um tubo e na corrente como a quantidade de água que passa por segundo.', points: ['A resistência limita esse fluxo, como um estreitamento no caminho.', 'Em um resistor, mais tensão tende a produzir mais corrente.'] },
    { title: 'Diagrama: uma malha simples', body: 'A corrente convencional sai do polo positivo, atravessa o resistor e retorna ao polo negativo da fonte.', points: ['A fonte estabelece a tensão V.', 'O resistor transforma energia elétrica em outras formas.'] },
    { title: 'Relação matemática e unidades', body: 'A Lei de Ohm relaciona as três grandezas para um resistor ôhmico.', points: ['V é tensão em volts (V); I é corrente em ampères (A) ou miliampères (mA).', 'R é resistência em ohms (Ω) ou quilohms (kΩ); 1 kΩ = 1.000 Ω.'], formula: 'V = R · I  ·  I = V/R' },
    { title: 'Exemplo resolvido: corrente', body: 'Uma fonte de 9 V alimenta um resistor de 3 kΩ. Qual corrente passa pelo resistor?', points: ['1. Converta: 3 kΩ = 3.000 Ω.', '2. Use I = V/R: 9/3.000 = 0,003 A.', '3. Converta: 0,003 A = 3 mA.'] },
  ],
  series: [
    { title: 'Um único caminho', body: 'Em série, os componentes ficam um após o outro, como pessoas passando por uma única catraca: a mesma quantidade de carga por segundo atravessa cada resistor.', points: ['Se um componente abrir o caminho, a corrente de toda a malha para.', 'A tensão da fonte se reparte entre os resistores.'] },
    { title: 'Diagrama: corrente comum, tensões divididas', body: 'A corrente I é igual nos dois resistores; as quedas V₁ e V₂ somam a tensão da fonte.', points: ['A queda de tensão em cada resistor depende de sua resistência.', 'A soma das quedas fecha o balanço da malha.'] },
    { title: 'Resistência equivalente e divisão', body: 'Uma associação em série pode ser substituída por um único resistor equivalente.', points: ['A corrente é comum: I₁ = I₂ = I.', 'A tensão divide-se proporcionalmente às resistências.', 'Unidades: V em volts, I em A ou mA, R em Ω ou kΩ.'], formula: 'Rₑq = R₁ + R₂  ·  Vfonte = V₁ + V₂' },
    { title: 'Exemplo resolvido: divisor de tensão', body: 'Uma fonte de 9 V alimenta resistores de 1 kΩ e 2 kΩ em série. Determine as quedas.', points: ['1. Rₑq = 1 + 2 = 3 kΩ.', '2. I = 9 V / 3 kΩ = 3 mA, igual nos dois resistores.', '3. V₁ = 3 V e V₂ = 6 V; a soma é 9 V.'] },
  ],
  parallel: [
    { title: 'Vários caminhos entre os mesmos pontos', body: 'Em paralelo, a corrente encontra caminhos alternativos, como uma estrada que se divide em faixas. Cada ramo começa e termina nos mesmos dois nós.', points: ['Cada ramo recebe a mesma diferença de potencial.', 'A corrente total se divide entre os ramos.'] },
    { title: 'Diagrama: tensão comum, correntes divididas', body: 'Os dois ramos estão conectados aos mesmos nós. A tensão em cada resistor é igual à tensão da fonte.', points: ['A corrente total I divide-se em I₁ e I₂.', 'O ramo de menor resistência conduz maior corrente.'] },
    { title: 'Equivalente e conservação no nó', body: 'A resistência equivalente em paralelo é menor que a menor resistência individual.', points: ['A tensão é comum: V₁ = V₂ = Vfonte.', 'A corrente total é a soma: Itotal = I₁ + I₂.', 'Use ohms (Ω), quilohms (kΩ), ampères (A) ou miliampères (mA).'], formula: '1/Rₑq = 1/R₁ + 1/R₂  ·  I = V/R' },
    { title: 'Exemplo resolvido: divisão de corrente', body: 'Uma fonte de 6 V alimenta ramos de 1 kΩ e 2 kΩ em paralelo. Determine as correntes.', points: ['1. Cada ramo recebe 6 V.', '2. I₁ = 6 V / 1 kΩ = 6 mA; I₂ = 6 V / 2 kΩ = 3 mA.', '3. A fonte fornece 9 mA: 6 + 3 = 9 mA.'] },
  ],
  kirchhoff: [
    { title: 'Conservação em redes', body: 'As leis de Kirchhoff ajudam a entender redes com vários ramos. A carga não desaparece nos encontros dos fios, assim como a energia não ganha nem perde saldo ao completar uma volta.', points: ['Lei dos Nós (LKC): corrente que entra = corrente que sai.', 'Lei das Malhas (LKT): soma algébrica das tensões em uma volta fechada = 0.'] },
    { title: 'Diagrama: nó e malha', body: 'No nó, a corrente que chega se reparte. Na malha, a elevação da fonte equilibra as quedas nos componentes.', points: ['No nó: I = I₁ + I₂.', 'Na malha: Vfonte − V₁ − V₂ = 0.'] },
    { title: 'Equações e sinais', body: 'Escolha sentidos de referência para as correntes e percorra cada malha sempre no sentido definido.', points: ['LKC: some correntes que entram e saem com sinais opostos.', 'LKT: ao atravessar uma fonte ou resistor, registre elevação ou queda.', 'Use V, A, Ω; 1 mA = 0,001 A e 1 kΩ = 1.000 Ω.'], formula: 'LKC: ΣI = 0  ·  LKT: ΣV = 0' },
    { title: 'Exemplo resolvido: duas leis', body: 'Uma fonte de 12 V alimenta dois resistores em série: 2 kΩ e 4 kΩ.', points: ['1. Rₑq = 6 kΩ e I = 12/6 kΩ = 2 mA.', '2. As quedas são 4 V e 8 V: LKT, 12 − 4 − 8 = 0.', '3. Em um nó do caminho único, entram e saem 2 mA: LKC.'] },
  ],
};

const state: {
  screen: ScreenId;
  guidedPhase: GuidedPhase;
  lesson: TopicId;
  questionIndex: Record<TopicId, number>;
  slideIndex: Record<TopicId, number>;
  answeredQuestions: Record<TopicId, Set<number>>;
  correctQuestions: Record<TopicId, Set<number>>;
  tool: Tool;
  components: Component[];
  wires: Wire[];
  junctions: Junction[];
  wireDraft: WireDraft | null;
  selectedId: string | null;
  selectedWireId: string | null;
  selectedIds: Set<string>;
  selectedWireIds: Set<string>;
  marquee: Marquee | null;
  groupDragging: GroupDrag | null;
  pendingTerminal: string | null;
  snapTarget: SnapTarget | null;
  message: string;
  selectedOption: number;
  checked: boolean;
  nextId: number;
  dragging: ComponentDrag | null;
  rotating: ComponentRotation | null;
  wireEdit: WireEdit | null;
  suppressCanvasClick: boolean;
} = {
  screen: 'welcome',
  guidedPhase: 'study',
  lesson: 'ohm',
  questionIndex: { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 },
  slideIndex: { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 },
  answeredQuestions: { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() },
  correctQuestions: { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() },
  tool: 'select',
  components: [],
  wires: [],
  junctions: [],
  wireDraft: null,
  selectedId: null,
  selectedWireId: null,
  selectedIds: new Set(),
  selectedWireIds: new Set(),
  marquee: null,
  groupDragging: null,
  pendingTerminal: null,
  snapTarget: null,
  message: 'Escolha um componente para posicioná-lo ou selecione uma conexão para montar o circuito.',
  selectedOption: -1,
  checked: false,
  nextId: 1,
  dragging: null,
  rotating: null,
  wireEdit: null,
  suppressCanvasClick: false,
};

class DisjointSet {
  private readonly parent = new Map<string, string>();

  add(value: string): void {
    if (!this.parent.has(value)) this.parent.set(value, value);
  }

  find(value: string): string {
    this.add(value);
    const parent = this.parent.get(value);
    if (parent === value || parent === undefined) return value;
    const root = this.find(parent);
    this.parent.set(value, root);
    return root;
  }

  union(left: string, right: string): void {
    const a = this.find(left);
    const b = this.find(right);
    if (a !== b) this.parent.set(b, a);
  }
}

function currentLesson(): Lesson {
  return lessons.find((lesson) => lesson.id === state.lesson) ?? lessons[0];
}

function currentQuestion(): Question {
  const lesson = currentLesson();
  return lesson.questions[state.questionIndex[lesson.id]] ?? lesson.questions[0];
}

function isModuleComplete(topicId: TopicId): boolean {
  return state.answeredQuestions[topicId].size === QUESTIONS_PER_MODULE;
}

function isModuleUnlocked(topicId: TopicId): boolean {
  const index = lessons.findIndex((lesson) => lesson.id === topicId);
  return index === 0 || lessons.slice(0, index).every((lesson) => isModuleComplete(lesson.id));
}

function correctAnswerCount(): number {
  return lessons.reduce((total, lesson) => total + state.correctQuestions[lesson.id].size, 0);
}

function terminalId(componentId: string, side: Side): string {
  return `${componentId}:${side}`;
}

function parseTerminalId(id: string): Extract<WireEnd, { kind: 'terminal' }> | null {
  const [componentId, side] = id.split(':') as [string, Side];
  if (!componentId || (side !== 'a' && side !== 'b')) return null;
  return { kind: 'terminal', componentId, side };
}

function isTerminalEnd(end: WireEnd, componentId: string, side: Side): boolean {
  return end.kind === 'terminal' && end.componentId === componentId && end.side === side;
}

function pointKey(x: number, y: number): string {
  return `point:${Math.round(x)},${Math.round(y)}`;
}

function wireEndKey(end: WireEnd): string {
  return end.kind === 'terminal' ? terminalId(end.componentId, end.side) : pointKey(end.x, end.y);
}

function wireEndEquals(a: WireEnd, b: WireEnd): boolean {
  if (a.kind === 'terminal' && b.kind === 'terminal') {
    return a.componentId === b.componentId && a.side === b.side;
  }
  if (a.kind === 'point' && b.kind === 'point') {
    return Math.hypot(a.x - b.x, a.y - b.y) < 1;
  }
  return false;
}

function terminalPoint(component: Component, side: Side): Point {
  const direction = side === 'a' ? -1 : 1;
  return component.orientation === 'h'
    ? { x: component.x + direction * GRID / 2, y: component.y }
    : { x: component.x, y: component.y + direction * GRID / 2 };
}

function wireEndPoint(end: WireEnd): Point | null {
  if (end.kind === 'point') return { x: end.x, y: end.y };
  const component = state.components.find((item) => item.id === end.componentId);
  return component ? terminalPoint(component, end.side) : null;
}

function simplifyOrthogonalPoints(route: Point[]): Point[] {
  const deduped = route.filter((pt, idx) => idx === 0 || Math.hypot(pt.x - route[idx - 1].x, pt.y - route[idx - 1].y) > 0.5);
  if (deduped.length <= 2) return deduped;
  const result: Point[] = [deduped[0]];
  for (let i = 1; i < deduped.length - 1; i++) {
    const prev = result[result.length - 1];
    const curr = deduped[i];
    const next = deduped[i + 1];
    const collinearX = Math.abs(prev.x - curr.x) < 0.5 && Math.abs(curr.x - next.x) < 0.5;
    const collinearY = Math.abs(prev.y - curr.y) < 0.5 && Math.abs(curr.y - next.y) < 0.5;
    if (!collinearX && !collinearY) result.push(curr);
  }
  result.push(deduped[deduped.length - 1]);
  return result;
}

function orthogonalRoute(from: Point, to: Point, waypoints: Point[] = []): Point[] {
  const anchors = [from, ...waypoints, to];
  const route: Point[] = [from];
  for (let index = 1; index < anchors.length; index++) {
    const previous = anchors[index - 1];
    const next = anchors[index];
    if (previous.x !== next.x && previous.y !== next.y) route.push({ x: next.x, y: previous.y });
    route.push(next);
  }
  return route.filter((point, index) => index === 0 || point.x !== route[index - 1].x || point.y !== route[index - 1].y);
}

function pointsPath(points: Point[]): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
}

function terminalNet(sets: DisjointSet, componentId: string, side: Side): string {
  return sets.find(terminalId(componentId, side));
}

function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: decimals }).format(value);
}

function formatResistance(value: number): string {
  return value >= 1000 ? `${formatNumber(value / 1000)} kΩ` : `${formatNumber(value)} Ω`;
}

function formatCurrent(value: number): string {
  return `${formatNumber(value * 1000)} mA`;
}

function componentName(component: Component): string {
  const peers = state.components.filter((item) => item.type === component.type);
  return `${component.type === 'battery' ? 'B' : component.type === 'resistor' ? 'R' : 'S'}${peers.indexOf(component) + 1}`;
}

function addComponent(type: ComponentType, point: Point): void {
  const component: Component = {
    id: `component-${state.nextId++}`,
    type,
    x: snap(point.x),
    y: snap(point.y),
    orientation: type === 'battery' ? 'v' : 'h',
    value: type === 'battery' ? 6 : 1000,
    closed: type === 'switch' ? true : undefined,
  };
  component.x = Math.min(WIDTH - GRID, Math.max(GRID, component.x));
  component.y = Math.min(HEIGHT - GRID, Math.max(GRID, component.y));
  state.components.push(component);
  state.selectedId = component.id;
  state.selectedWireId = null;
  state.message = `${componentName(component)} adicionado. Arraste para mover; use os terminais para conectar fios.`;
  renderInspector();
  renderCanvasContents();
  renderAnalysis();
}

function snap(value: number): number {
  return Math.round((value + 1e-6) / GRID) * GRID;
}

function getAnalysis(): Analysis {
  const sets = new DisjointSet();
  const terminalCoords: { id: string; point: Point }[] = [];
  for (const component of state.components) {
    (['a', 'b'] as const).forEach((side) => {
      const id = terminalId(component.id, side);
      sets.add(id);
      terminalCoords.push({ id, point: terminalPoint(component, side) });
    });
  }
  for (const junction of state.junctions) {
    sets.add(pointKey(junction.x, junction.y));
  }
  const connectPointToTerminal = (end: WireEnd): void => {
    if (end.kind !== 'point') return;
    const key = pointKey(end.x, end.y);
    for (const terminal of terminalCoords) {
      if (Math.hypot(end.x - terminal.point.x, end.y - terminal.point.y) <= 2) {
        sets.union(key, terminal.id);
      }
    }
  };
  for (const wire of state.wires) {
    connectPointToTerminal(wire.from);
    connectPointToTerminal(wire.to);
    sets.union(wireEndKey(wire.from), wireEndKey(wire.to));
  }
  const routePoints = (wire: Wire): Point[] => {
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    return from && to ? orthogonalRoute(from, to, wire.waypoints) : [];
  };
  const pointOnSegment = (point: Point, a: Point, b: Point): boolean => {
    if (Math.abs(a.y - b.y) <= 1) {
      return Math.abs(point.y - a.y) <= 1
        && point.x >= Math.min(a.x, b.x) - 1
        && point.x <= Math.max(a.x, b.x) + 1;
    }
    if (Math.abs(a.x - b.x) <= 1) {
      return Math.abs(point.x - a.x) <= 1
        && point.y >= Math.min(a.y, b.y) - 1
        && point.y <= Math.max(a.y, b.y) + 1;
    }
    return false;
  };
  const candidates: Point[] = [];
  for (const wire of state.wires) {
    const route = routePoints(wire);
    candidates.push(...route);
  }
  const routes = state.wires.map((wire) => routePoints(wire));
  for (let a = 0; a < routes.length; a++) {
    for (let b = a + 1; b < routes.length; b++) {
      for (let ai = 1; ai < routes[a].length; ai++) {
        for (let bi = 1; bi < routes[b].length; bi++) {
          const aa = routes[a][ai - 1];
          const ab = routes[a][ai];
          const ba = routes[b][bi - 1];
          const bb = routes[b][bi];
          const horizontalA = Math.abs(aa.y - ab.y) <= 1;
          const horizontalB = Math.abs(ba.y - bb.y) <= 1;
          if (horizontalA !== horizontalB) {
            const horizontal = horizontalA ? { a: aa, b: ab } : { a: ba, b: bb };
            const vertical = horizontalA ? { a: ba, b: bb } : { a: aa, b: ab };
            const x = vertical.a.x;
            const y = horizontal.a.y;
            if (x >= Math.min(horizontal.a.x, horizontal.b.x) - 1
              && x <= Math.max(horizontal.a.x, horizontal.b.x) + 1
              && y >= Math.min(vertical.a.y, vertical.b.y) - 1
              && y <= Math.max(vertical.a.y, vertical.b.y) + 1) candidates.push({ x, y });
          }
        }
      }
    }
  }
  candidates.push(...terminalCoords.map((terminal) => terminal.point));
  for (const candidate of candidates) {
    const key = pointKey(candidate.x, candidate.y);
    for (const terminal of terminalCoords) {
      if (Math.hypot(candidate.x - terminal.point.x, candidate.y - terminal.point.y) <= 1) sets.union(key, terminal.id);
    }
    for (const wire of state.wires) {
      const route = routePoints(wire);
      for (let index = 1; index < route.length; index++) {
        if (pointOnSegment(candidate, route[index - 1], route[index])) {
          sets.union(key, wireEndKey(wire.from));
          sets.union(key, wireEndKey(wire.to));
        }
      }
    }
  }
  for (const component of state.components) {
    if (component.type === 'switch' && component.closed) {
      sets.union(terminalId(component.id, 'a'), terminalId(component.id, 'b'));
    }
  }

  const resistors = state.components.filter((item) => item.type === 'resistor');
  const batteries = state.components.filter((item) => item.type === 'battery');
  const activeEdges = [...resistors, ...batteries].map((component) => ({
    component,
    a: terminalNet(sets, component.id, 'a'),
    b: terminalNet(sets, component.id, 'b'),
  }));
  const adjacency = new Map<string, Set<string>>();
  const addAdjacent = (a: string, b: string): void => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)?.add(b);
    adjacency.get(b)?.add(a);
  };
  for (const edge of activeEdges) addAdjacent(edge.a, edge.b);

  const networks: Set<string>[] = [];
  const visited = new Set<string>();
  for (const node of adjacency.keys()) {
    if (visited.has(node)) continue;
    const network = new Set<string>();
    const queue = [node];
    visited.add(node);
    while (queue.length) {
      const current = queue.pop();
      if (!current) continue;
      network.add(current);
      for (const neighbour of adjacency.get(current) ?? []) {
        if (!visited.has(neighbour)) {
          visited.add(neighbour);
          queue.push(neighbour);
        }
      }
    }
    networks.push(network);
  }

  const readings = new Map<string, Reading>();
  const batteryCurrents = new Map<string, number>();
  const poweredResistors = new Set<string>();
  for (const network of networks) {
    const sources = activeEdges.filter((edge) => edge.component.type === 'battery' && network.has(edge.a) && network.has(edge.b));
    if (!sources.length) continue;
    if (sources.some((source) => source.a === source.b)) {
      return { error: 'Curto-circuito na fonte: os terminais positivo e negativo estão ligados pelo mesmo fio.', readings, batteryCurrents, poweredResistors, hasBattery: batteries.length > 0 };
    }
    const networkResistors = activeEdges.filter((edge) => edge.component.type === 'resistor' && network.has(edge.a) && network.has(edge.b));
    const ground = sources[0].b;
    const nodes = [...network].filter((node) => node !== ground);
    const nodeIndex = new Map(nodes.map((node, index) => [node, index]));
    const sourceOffset = nodes.length;
    const size = nodes.length + sources.length;
    const matrix = Array.from({ length: size }, () => Array<number>(size).fill(0));
    const vector = Array<number>(size).fill(0);
    const stamp = (row: string, column: string, amount: number): void => {
      const rowIndex = nodeIndex.get(row);
      const columnIndex = nodeIndex.get(column);
      if (rowIndex !== undefined && columnIndex !== undefined) matrix[rowIndex][columnIndex] += amount;
    };

    for (const edge of networkResistors) {
      if (edge.a === edge.b) continue;
      const conductance = 1 / edge.component.value;
      stamp(edge.a, edge.a, conductance);
      stamp(edge.b, edge.b, conductance);
      stamp(edge.a, edge.b, -conductance);
      stamp(edge.b, edge.a, -conductance);
    }
    sources.forEach((source, sourceIndex) => {
      const branch = sourceOffset + sourceIndex;
      const aIndex = nodeIndex.get(source.a);
      const bIndex = nodeIndex.get(source.b);
      if (aIndex !== undefined) {
        matrix[aIndex][branch] += 1;
        matrix[branch][aIndex] += 1;
      }
      if (bIndex !== undefined) {
        matrix[bIndex][branch] -= 1;
        matrix[branch][bIndex] -= 1;
      }
      vector[branch] = source.component.value;
    });

    const solution = solveLinearSystem(matrix, vector);
    if (!solution) {
      return {
        error: 'Não foi possível resolver este circuito. Confira se a malha está fechada e se não há fontes ideais incompatíveis.',
        readings,
        batteryCurrents,
        poweredResistors,
        hasBattery: batteries.length > 0,
      };
    }
    const voltageAt = (node: string): number => node === ground ? 0 : solution[nodeIndex.get(node) ?? 0];
    for (const edge of networkResistors) {
      const voltage = voltageAt(edge.a) - voltageAt(edge.b);
      readings.set(edge.component.id, { voltage, current: voltage / edge.component.value });
      poweredResistors.add(edge.component.id);
    }
    sources.forEach((source, sourceIndex) => {
      batteryCurrents.set(source.component.id, solution[sourceOffset + sourceIndex]);
    });
  }

  return { readings, batteryCurrents, poweredResistors, hasBattery: batteries.length > 0 };
}

function solveLinearSystem(matrix: number[][], vector: number[]): number[] | null {
  const size = vector.length;
  if (size === 0) return [];
  const a = matrix.map((row) => [...row]);
  const b = [...vector];
  for (let column = 0; column < size; column++) {
    let pivot = column;
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(a[row][column]) > Math.abs(a[pivot][column])) pivot = row;
    }
    if (Math.abs(a[pivot][column]) < 1e-12) return null;
    [a[column], a[pivot]] = [a[pivot], a[column]];
    [b[column], b[pivot]] = [b[pivot], b[column]];
    for (let row = column + 1; row < size; row++) {
      const factor = a[row][column] / a[column][column];
      for (let next = column; next < size; next++) a[row][next] -= factor * a[column][next];
      b[row] -= factor * b[column];
    }
  }
  const solution = Array<number>(size).fill(0);
  for (let row = size - 1; row >= 0; row--) {
    let value = b[row];
    for (let column = row + 1; column < size; column++) value -= a[row][column] * solution[column];
    solution[row] = value / a[row][row];
  }
  return solution.every(Number.isFinite) ? solution : null;
}

function makeWirePath(from: Point, to: Point, waypoints: Point[] = []): string {
  return pointsPath(orthogonalRoute(from, to, waypoints));
}

function makeWirePreviewPath(from: Point, to: Point, waypoints: Point[] = [], bend: 'h' | 'v' = 'h'): string {
  if (waypoints.length === 0) {
    if (Math.abs(from.x - to.x) < 1 || Math.abs(from.y - to.y) < 1) return pointsPath([from, to]);
    const elbow = bend === 'h'
      ? { x: to.x, y: from.y }
      : { x: from.x, y: to.y };
    return pointsPath([from, elbow, to]);
  }
  return makeWirePath(from, to, waypoints);
}

function componentMarkup(component: Component, analysis: Analysis): string {
  const name = componentName(component);
  const label = component.type === 'battery'
    ? `${name} · ${formatNumber(component.value)} V`
    : component.type === 'resistor'
      ? `${name} · ${formatResistance(component.value)}`
      : `${name} · ${component.closed ? 'fechada' : 'aberta'}`;
  const reading = analysis.readings.get(component.id);
  const measured = component.type === 'resistor' && reading
    ? `I ${formatCurrent(Math.abs(reading.current))}`
    : '';
  const selectedClass = state.selectedIds.has(component.id) || state.selectedId === component.id ? ' selected' : '';
  const directionClass = component.orientation === 'v' ? 'vertical' : 'horizontal';
  let symbol = '';
  if (component.type === 'resistor') {
    symbol = component.orientation === 'h'
      ? `<path class="component-symbol resistor-symbol" d="M -24 0 H -16 L -13 -8 L -7 8 L -1 -8 L 5 8 L 11 -8 L 14 0 H 24" />`
      : `<path class="component-symbol resistor-symbol" transform="rotate(90)" d="M -24 0 H -16 L -13 -8 L -7 8 L -1 -8 L 5 8 L 11 -8 L 14 0 H 24" />`;
  } else if (component.type === 'battery') {
    symbol = `<g class="battery-symbol" transform="${component.orientation === 'v' ? 'rotate(90)' : ''}">
      <path class="lead" d="M-24 0H-6 M6 0H24" />
      <path class="battery-plate battery-plate-positive" d="M-6 -14V14" />
      <path class="battery-plate battery-plate-negative" d="M6 -8V8" />
    </g>${component.orientation === 'h'
      ? '<text class="polarity polarity-a" x="-14" y="4">+</text><text class="polarity polarity-b" x="14" y="4">−</text>'
      : '<text class="polarity polarity-a" x="13" y="-2">+</text><text class="polarity polarity-b" x="13" y="11">−</text>'}`;
  } else {
    const contacts = component.orientation === 'h'
      ? `<path class="lead" d="M-24 0H-10 M10 0H24" /><circle class="switch-contact" cx="-10" cy="0" r="3" /><circle class="switch-contact" cx="10" cy="0" r="3" /><path class="switch-blade" d="${component.closed ? 'M-10 0H10' : 'M-10 0L6 -10'}" />`
      : `<path class="lead" d="M0-24V-10 M0 10V24" /><circle class="switch-contact" cx="0" cy="-10" r="3" /><circle class="switch-contact" cx="0" cy="10" r="3" /><path class="switch-blade" d="${component.closed ? 'M0-10V10' : 'M0-10L10 6'}" />`;
    symbol = contacts;
  }
  const terminals = (['a', 'b'] as const).map((side) => {
    const point = terminalPoint(component, side);
    const tid = terminalId(component.id, side);
    const pending = state.pendingTerminal === tid ? ' pending' : '';
    const snapHighlight = state.snapTarget?.terminalId === tid ? ' snap-target' : '';
    const junction = state.wires.filter((wire) => isTerminalEnd(wire.from, component.id, side) || isTerminalEnd(wire.to, component.id, side)).length >= 2;
    return `<g class="terminal${pending}${snapHighlight}" data-terminal="${tid}" transform="translate(${point.x - component.x} ${point.y - component.y})" tabindex="0" role="button" aria-label="Terminal ${side === 'a' ? 'A' : 'B'} do ${name}"><circle class="terminal-hit" r="11" /><circle class="${junction ? 'terminal-node' : 'terminal-dot'}" r="${junction ? 4.5 : 4}" /></g>`;
  }).join('');
  const labelY = component.orientation === 'h' ? 35 : 40;
  const showRotateHandle = (state.selectedIds.has(component.id) || state.selectedId === component.id) && state.tool !== 'wire' && !state.wireDraft;
  return `<g class="component ${directionClass}${selectedClass}" data-component-id="${component.id}" transform="translate(${component.x} ${component.y})" tabindex="0" role="group" aria-label="${name}, ${label}. Arraste para mover; pressione R ou Ctrl+arraste para girar.">
    <rect class="component-hit" x="-24" y="-24" width="48" height="48" rx="8" />
    ${symbol}${terminals}
    ${showRotateHandle ? '<g class="rotation-handle" data-rotate-handle="true" tabindex="0" role="button" aria-label="Girar componente 90 graus"><circle cx="27" cy="-27" r="8" /><text x="27" y="-23">↻</text></g>' : ''}
    <text class="component-label" x="0" y="${labelY}" text-anchor="middle">${label}</text>
    ${measured ? `<text class="component-measurement" x="0" y="${labelY + 13}" text-anchor="middle">${measured}</text>` : ''}
  </g>`;
}

function wireSegmentsMarkup(wire: Wire, route: Point[], selected: boolean): string {
  const selectedClass = selected ? ' selected' : '';
  return route.slice(0, -1).map((point, index) =>
    `<g class="wire-segment${selectedClass}" data-wire-id="${wire.id}" data-wire-segment-index="${index}"><path class="wire-hit" d="M ${point.x} ${point.y} L ${route[index + 1].x} ${route[index + 1].y}" /><path class="wire-path" d="M ${point.x} ${point.y} L ${route[index + 1].x} ${route[index + 1].y}" /></g>`
  ).join('');
}

function wireHandlesMarkup(wire: Wire, route: Point[]): string {
  const from = route[0];
  const to = route[route.length - 1];
  const corners = route.slice(1, -1);
  const segmentHits = route.slice(0, -1).map((point, index) =>
    `<path class="wire-hit wire-segment-drag" data-wire-id="${wire.id}" data-wire-segment-index="${index}" d="M ${point.x} ${point.y} L ${route[index + 1].x} ${route[index + 1].y}" />`
  ).join('');
  const waypointHandles = corners.map((point, index) =>
    `<g class="wire-waypoint-handle" data-wire-id="${wire.id}" data-wire-waypoint="${index}" transform="translate(${point.x} ${point.y})"><circle class="wire-handle-hit" r="14" /><circle class="wire-edit-handle wire-waypoint-dot" r="5.5" /></g>`
  ).join('');
  const startHandle = `<g class="wire-end-handle" data-wire-id="${wire.id}" data-wire-end="start" transform="translate(${from.x} ${from.y})"><circle class="wire-handle-hit" r="14" /><circle class="wire-edit-handle wire-end-dot" r="6" /></g>`;
  const endHandle = `<g class="wire-end-handle" data-wire-id="${wire.id}" data-wire-end="end" transform="translate(${to.x} ${to.y})"><circle class="wire-handle-hit" r="14" /><circle class="wire-edit-handle wire-end-dot" r="6" /></g>`;
  return `${segmentHits}${waypointHandles}${startHandle}${endHandle}`;
}

function derivedJunctionPoints(): Point[] {
  const routes = state.wires.map((wire) => {
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    return from && to ? orthogonalRoute(from, to, wire.waypoints) : [];
  });
  const candidates = [
    ...state.junctions.map((junction) => ({ x: junction.x, y: junction.y })),
    ...routes.flat(),
  ];
  for (let a = 0; a < routes.length; a++) {
    for (let b = a + 1; b < routes.length; b++) {
      for (let ai = 1; ai < routes[a].length; ai++) {
        for (let bi = 1; bi < routes[b].length; bi++) {
          const aa = routes[a][ai - 1];
          const ab = routes[a][ai];
          const ba = routes[b][bi - 1];
          const bb = routes[b][bi];
          const horizontalA = Math.abs(aa.y - ab.y) <= 1;
          const horizontalB = Math.abs(ba.y - bb.y) <= 1;
          if (horizontalA !== horizontalB) {
            const horizontal = horizontalA ? { a: aa, b: ab } : { a: ba, b: bb };
            const vertical = horizontalA ? { a: ba, b: bb } : { a: aa, b: ab };
            const x = vertical.a.x;
            const y = horizontal.a.y;
            if (x >= Math.min(horizontal.a.x, horizontal.b.x) - 1
              && x <= Math.max(horizontal.a.x, horizontal.b.x) + 1
              && y >= Math.min(vertical.a.y, vertical.b.y) - 1
              && y <= Math.max(vertical.a.y, vertical.b.y) + 1) candidates.push({ x, y });
          }
        }
      }
    }
  }
  const pointOnSegment = (point: Point, a: Point, b: Point): boolean =>
    (Math.abs(a.y - b.y) <= 1
      && Math.abs(point.y - a.y) <= 1
      && point.x >= Math.min(a.x, b.x) - 1
      && point.x <= Math.max(a.x, b.x) + 1)
    || (Math.abs(a.x - b.x) <= 1
      && Math.abs(point.x - a.x) <= 1
      && point.y >= Math.min(a.y, b.y) - 1
      && point.y <= Math.max(a.y, b.y) + 1);
  const unique = new Map<string, Point>();
  for (const candidate of candidates) unique.set(pointKey(candidate.x, candidate.y), candidate);
  return [...unique.values()].filter((candidate) => {
    let incidences = 0;
    for (const route of routes) {
      for (let index = 1; index < route.length; index++) {
        if (pointOnSegment(candidate, route[index - 1], route[index])) incidences++;
      }
    }
    return incidences >= 3;
  });
}

function renderCircuitLayer(): string {
  const analysis = getAnalysis();
  const isWireSelected = (wireId: string): boolean => state.selectedWireIds.has(wireId) || state.selectedWireId === wireId;
  const wireMarkup = state.wires.map((wire) => {
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    if (!from || !to) return '';
    const selected = isWireSelected(wire.id);
    const route = orthogonalRoute(from, to, wire.waypoints);
    return `<g class="wire-group${selected ? ' selected' : ''}" data-wire-id="${wire.id}" tabindex="0" role="button" aria-label="Fio conectado; selecione para editar">${wireSegmentsMarkup(wire, route, selected)}</g>`;
  }).join('');
  const junctionMarkup = derivedJunctionPoints()
    .map((junction) => `<circle class="junction-node junction-dot" cx="${junction.x}" cy="${junction.y}" r="4" aria-label="Nó elétrico" />`).join('');
  const preview = state.wireDraft
    ? `<path class="wire-preview" d="${makeWirePreviewPath(wireEndPoint(state.wireDraft.from) ?? state.wireDraft.cursor, state.wireDraft.cursor, state.wireDraft.points, state.wireDraft.bend)}" />`
    : '';
  const snapRing = state.snapTarget
    ? `<circle id="snap-target-ring" class="snap-target-ring" cx="${state.snapTarget.point.x}" cy="${state.snapTarget.point.y}" r="11" />`
    : '';
  const emptyHint = state.components.length === 0
    ? `<g class="canvas-empty-hint" aria-hidden="true" pointer-events="none"><text x="${WIDTH / 2}" y="${HEIGHT / 2 - 7}">Selecione Fonte ou Resistor na barra acima</text><text x="${WIDTH / 2}" y="${HEIGHT / 2 + 13}">e clique na grade para montar seu circuito</text></g>`
    : '';
  const handlesOverlay = state.wires
    .filter((wire) => isWireSelected(wire.id))
    .map((wire) => {
      const from = wireEndPoint(wire.from);
      const to = wireEndPoint(wire.to);
      if (!from || !to) return '';
      const route = orthogonalRoute(from, to, wire.waypoints);
      return `<g class="wire-handles-layer" data-wire-handles="${wire.id}">${wireHandlesMarkup(wire, route)}</g>`;
    })
    .join('');
  const marqueeMarkup = state.marquee
    ? (() => {
      const rect = rectForPoints(state.marquee.start, state.marquee.current);
      return `<rect id="selection-marquee" class="selection-marquee marquee-rect" x="${rect.x}" y="${rect.y}" width="${rect.width}" height="${rect.height}" />`;
    })()
    : '';
  return `${wireMarkup}${junctionMarkup}${emptyHint}${state.components.map((component) => componentMarkup(component, analysis)).join('')}${preview}${snapRing}${handlesOverlay}${marqueeMarkup}`;
}

function renderInspector(): void {
  const inspector = document.querySelector<HTMLDivElement>('#component-inspector');
  if (!inspector) return;
  const support = inspector.closest<HTMLElement>('.editor-support');
  const setIdleState = (idle: boolean): void => {
    inspector.classList.toggle('is-idle', idle);
    support?.classList.toggle('idle-inspector', idle);
  };
  const selectedWire = state.wires.find((wire) => wire.id === state.selectedWireId);
  if (selectedWire) {
    setIdleState(false);
    inspector.innerHTML = `<div class="inspector-heading"><div><span class="inspector-kicker">CONEXÃO SELECIONADA</span><strong>Fio elétrico</strong></div><span class="orientation-pill">Condutor ideal</span></div><div class="inspector-properties"><span class="wire-description">Este fio conecta dois terminais sem queda de tensão no modelo ideal.</span></div><div class="inspector-actions"><button class="delete-button" type="button" data-command="delete-wire">Remover fio</button></div>`;
    return;
  }
  const component = state.components.find((item) => item.id === state.selectedId);
  if (!component) {
    setIdleState(true);
    inspector.innerHTML = `<p class="inspector-idle-message"><span aria-hidden="true">↖</span> Selecione um componente para editar suas propriedades.</p>`;
    return;
  }
  setIdleState(false);
  const name = componentName(component);
  const analysis = getAnalysis();
  const reading = analysis.readings.get(component.id);
  const properties = component.type === 'resistor'
    ? `<label class="property-field"><span>Resistência</span><span class="input-with-unit"><input type="number" min="100" max="1000000" step="100" value="${component.value}" data-property="value" aria-label="Valor da resistência" /><span>Ω</span></span></label>
      <div class="measurement"><span>Tensão no resistor</span><strong>${reading ? `${formatNumber(reading.voltage)} V` : 'sem malha energizada'}</strong></div>
      <div class="measurement"><span>Corrente</span><strong>${reading ? `${formatCurrent(Math.abs(reading.current))} ${reading.current >= 0 ? 'a → b' : 'b → a'}` : '—'}</strong></div>`
    : component.type === 'battery'
      ? `<label class="property-field"><span>Tensão da fonte</span><span class="input-with-unit"><input type="number" min="0.5" max="24" step="0.5" value="${component.value}" data-property="value" aria-label="Tensão da fonte" /><span>V</span></span></label>
        <div class="measurement"><span>Corrente fornecida</span><strong>${analysis.batteryCurrents.has(component.id) ? `${formatCurrent(Math.abs(analysis.batteryCurrents.get(component.id) ?? 0))}` : '—'}</strong></div>`
      : `<div class="measurement"><span>Estado da chave</span><strong>${component.closed ? 'Fechada · conduz' : 'Aberta · interrompe'}</strong></div>
        <button class="secondary-button inspector-action" type="button" data-command="toggle-switch">${component.closed ? 'Abrir chave' : 'Fechar chave'}</button>`;
  inspector.innerHTML = `<div class="inspector-heading"><div><span class="inspector-kicker">COMPONENTE SELECIONADO</span><strong>${name}</strong></div><span class="orientation-pill">${component.orientation === 'h' ? 'Horizontal' : 'Vertical'}</span></div>
    <div class="inspector-properties">${properties}</div>
    <div class="inspector-actions"><button class="secondary-button" type="button" data-command="rotate">Girar 90°</button><button class="delete-button" type="button" data-command="delete">Remover</button></div>`;
}

function analysisMessage(analysis: Analysis): string {
  if (analysis.error) return analysis.error;
  if (!analysis.hasBattery) return 'Adicione uma fonte CC e conecte os componentes para iniciar a simulação.';
  if (!state.components.some((component) => component.type === 'resistor')) return 'Fonte pronta. Adicione um resistor para observar corrente e tensão.';
  if (analysis.poweredResistors.size === 0) return 'A fonte está no editor, mas nenhum resistor está em uma malha conectada a ela.';
  return `${analysis.poweredResistors.size} resistor(es) analisado(s). Os valores mudam ao editar o circuito.`;
}

function explorationMissionSteps(lesson: Lesson): MissionStep[] {
  const batteries = state.components.filter((component) => component.type === 'battery');
  const resistors = state.components.filter((component) => component.type === 'resistor');
  const battery = batteries[0];
  const pair = resistors.slice(0, 2);
  const analysis = getAnalysis();
  const readings = pair.map((resistor) => analysis.readings.get(resistor.id));
  const hasTwoLiveResistors = Boolean(
    battery
    && pair.length === 2
    && readings.every((reading, index) => analysis.poweredResistors.has(pair[index].id)
      && reading !== undefined
      && Math.abs(reading.current) > 1e-9)
    && !analysis.error,
  );
  const closeEnough = (value: number, expected: number): boolean =>
    Math.abs(value - expected) <= Math.max(1e-6, Math.abs(expected) * 0.01);
  const sameSeriesCurrent = hasTwoLiveResistors
    && closeEnough(Math.abs(readings[0]?.current ?? 0), Math.abs(readings[1]?.current ?? 0));
  const seriesVoltageBalance = hasTwoLiveResistors
    && Boolean(battery)
    && closeEnough(
      Math.abs(readings[0]?.voltage ?? 0) + Math.abs(readings[1]?.voltage ?? 0),
      battery?.value ?? 0,
    );
  const equalParallelVoltage = hasTwoLiveResistors
    && Boolean(battery)
    && readings.every((reading) => reading !== undefined && closeEnough(Math.abs(reading.voltage), battery?.value ?? 0));
  const batteryCurrent = battery ? analysis.batteryCurrents.get(battery.id) : undefined;
  const parallelCurrentBalance = equalParallelVoltage
    && batteryCurrent !== undefined
    && closeEnough(
      Math.abs(readings[0]?.current ?? 0) + Math.abs(readings[1]?.current ?? 0),
      Math.abs(batteryCurrent),
    );
  const hasClosedLoop = Boolean(
    battery
    && !analysis.error
    && batteryCurrent !== undefined
    && Math.abs(batteryCurrent) > 1e-9
    && pair.some((resistor) => {
      const reading = analysis.readings.get(resistor.id);
      return reading !== undefined && Math.abs(reading.current) > 1e-9;
    }),
  );

  if (lesson.id === 'ohm') {
    return [
      { title: 'Adicione uma Fonte CC', detail: 'Escolha Fonte na barra e posicione-a na grade.', complete: batteries.length > 0 },
      { title: 'Adicione um Resistor', detail: 'Escolha Resistor e coloque-o ao lado da fonte.', complete: resistors.length > 0 },
      { title: 'Feche o circuito com fios', detail: 'Arraste de um terminal a outro até formar uma malha fechada.', complete: hasClosedLoop },
      { title: 'Mude a tensão da fonte', detail: 'Selecione a fonte, altere 6 V para 9 V e observe a corrente mudar.', complete: hasClosedLoop && Boolean(battery && Math.abs(battery.value - 6) > 1e-3) },
    ];
  }

  const hasComponents = batteries.length > 0 && resistors.length >= 2;
  if (lesson.id === 'series') {
    return [
      { title: 'Prepare os componentes', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
      { title: 'Monte um único caminho', detail: 'Conecte os resistores em série com a fonte e feche a malha.', complete: hasTwoLiveResistors },
      { title: 'Compare as medidas', detail: 'Confira a corrente comum e veja as quedas de tensão somarem a tensão da fonte.', complete: Boolean(sameSeriesCurrent && seriesVoltageBalance) },
    ];
  }
  if (lesson.id === 'parallel') {
    return [
      { title: 'Prepare dois ramos', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
      { title: 'Conecte em paralelo', detail: 'Ligue os dois resistores entre os mesmos nós e feche o circuito.', complete: Boolean(equalParallelVoltage) },
      { title: 'Observe a divisão de corrente', detail: 'Confira que as correntes dos ramos somam a corrente fornecida pela fonte.', complete: Boolean(parallelCurrentBalance) },
    ];
  }
  return [
    { title: 'Prepare a rede', detail: 'Coloque uma fonte e dois resistores na bancada.', complete: hasComponents },
    { title: 'Monte dois ramos', detail: 'Conecte os resistores em paralelo e feche a malha.', complete: Boolean(equalParallelVoltage) },
    { title: 'Confira as leis de Kirchhoff', detail: 'Compare as tensões nos ramos e verifique a soma das correntes no nó.', complete: Boolean(parallelCurrentBalance) },
  ];
}

function isStudyComplete(lesson: Lesson): boolean {
  return state.slideIndex[lesson.id] >= lessonSlides[lesson.id].length - 1;
}

function isExplorationComplete(lesson: Lesson): boolean {
  return explorationMissionSteps(lesson).every((step) => step.complete);
}

function renderAnalysis(): void {
  const output = document.querySelector<HTMLDivElement>('#analysis-output');
  if (!output) return;
  const analysis = getAnalysis();
  const rows = state.components.map((component) => {
    const name = componentName(component);
    if (component.type === 'resistor') {
      const reading = analysis.readings.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol resistor-symbol"></i>${name} · ${formatResistance(component.value)}</span><strong>${reading ? `${formatNumber(reading.voltage)} V <small>·</small> ${formatCurrent(Math.abs(reading.current))}` : 'não energizado'}</strong></div>`;
    }
    if (component.type === 'battery') {
      const current = analysis.batteryCurrents.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol source-symbol">±</i>${name} · fonte CC</span><strong>${formatNumber(component.value)} V <small>·</small> ${current === undefined ? '—' : `${formatCurrent(Math.abs(current))} fornecidos`}</strong></div>`;
    }
    return `<div class="measurement-row"><span><i class="measure-symbol switch-symbol">${component.closed ? '●' : '○'}</i>${name} · chave ${component.closed ? 'fechada' : 'aberta'}</span><strong>${component.closed ? 'condução' : 'sem corrente'}</strong></div>`;
  }).join('');
  output.innerHTML = `<div class="analysis-status ${analysis.error ? 'has-error' : ''}" role="status"><span class="status-light"></span>${analysisMessage(analysis)}</div>
    ${rows ? `<div class="measurements-list"><div class="measurements-heading">LEITURAS DO CIRCUITO <span>CC ideal</span></div>${rows}</div>` : ''}`;
  refreshExplorationMissions();
}

function renderCanvasContents(): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (layer) layer.innerHTML = renderCircuitLayer();
}

function updateWirePreviewElement(): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (!layer || !state.wireDraft) return;
  let preview = layer.querySelector<SVGPathElement>('.wire-preview');
  if (!preview) {
    preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    preview.classList.add('wire-preview');
    layer.append(preview);
  }
  const start = wireEndPoint(state.wireDraft.from);
  if (start) preview.setAttribute('d', makeWirePreviewPath(start, state.wireDraft.cursor, state.wireDraft.points, state.wireDraft.bend));
}

function removeWirePreviewElement(): void {
  document.querySelector('#circuit-layer .wire-preview')?.remove();
  document.querySelector('#snap-target-ring')?.remove();
}

function updateDraggedComponent(component: Component): void {
  const group = document.querySelector<SVGGElement>(`[data-component-id="${component.id}"]`);
  group?.setAttribute('transform', `translate(${component.x} ${component.y})`);
  for (const wire of state.wires) {
    updateWireGeometry(wire);
  }
}

function renderInspectorAndAnalysis(): void {
  renderInspector();
  renderAnalysis();
  renderCanvasContents();
}

function renderExplorationMissions(lesson: Lesson): string {
  const steps = explorationMissionSteps(lesson);
  const completed = steps.filter((step) => step.complete).length;
  const allComplete = completed === steps.length;
  const titles: Record<TopicId, string> = {
    ohm: 'Descubra o efeito da tensão',
    series: 'Investigue um caminho em série',
    parallel: 'Explore caminhos em paralelo',
    kirchhoff: 'Investigue a conservação no circuito',
  };
  const descriptions: Record<TopicId, string> = {
    ohm: 'Monte uma malha simples e observe como a corrente responde ao mudar a fonte.',
    series: 'Monte uma única malha e compare a corrente e as quedas de tensão.',
    parallel: 'Crie dois ramos, compare as tensões e acompanhe a corrente se dividir.',
    kirchhoff: 'Use os valores medidos para conferir a conservação de corrente e tensão.',
  };
  return `<div class="mission-panel-heading">
      <div class="mission-label"><span aria-hidden="true">◉</span> EXPLORAÇÃO SEM NOTA</div>
      <h2 id="exploration-panel-title">${titles[lesson.id]}</h2>
      <p>${descriptions[lesson.id]}</p>
    </div>
    <div class="mission-progress" role="status" aria-live="polite">
      <span>${completed} de ${steps.length} passos verificados</span>
      <progress value="${completed}" max="${steps.length}" aria-label="Progresso das missões guiadas"></progress>
    </div>
    <ol class="mission-steps">
      ${steps.map((step, index) => `<li class="mission-step ${step.complete ? 'complete' : ''}">
        <span class="mission-step-marker" aria-hidden="true">${step.complete ? '✓' : index + 1}</span>
        <div><strong>Passo ${index + 1} · ${step.title}</strong><p>${step.detail}</p></div>
        <span class="mission-step-status">${step.complete ? 'Feito' : 'A fazer'}</span>
      </li>`).join('')}
    </ol>
    <section class="control-guide" aria-labelledby="control-guide-title">
      <h3 id="control-guide-title">Controles da bancada</h3>
      <ul>
        <li><span aria-hidden="true">⌁</span><span><strong>Conectar:</strong> arraste entre terminais para puxar um fio.</span></li>
        <li><span aria-hidden="true">R</span><span><strong>Girar:</strong> pressione R ou use a alça no canto.</span></li>
        <li><span aria-hidden="true">Ω</span><span><strong>Editar:</strong> selecione a peça e ajuste o valor no inspetor.</span></li>
        <li><span aria-hidden="true">⌫</span><span><strong>Apagar:</strong> escolha Borracha e clique no item.</span></li>
      </ul>
    </section>
    <button class="primary-button mission-continue" type="button" data-ready-for-questions ${allComplete ? '' : 'disabled'}>Estou pronto para as Questões <span aria-hidden="true">→</span></button>
    ${allComplete ? '<p class="mission-ready" role="status">Missões concluídas. Você já pode avançar.</p>' : '<p class="mission-hint">Complete as missões para liberar as questões.</p>'}`;
}

function refreshExplorationMissions(): void {
  const panel = document.querySelector<HTMLElement>('#exploration-missions');
  if (panel) panel.innerHTML = renderExplorationMissions(currentLesson());
}

function pruneJunctions(): void {
  state.junctions = state.junctions.filter((junction) => {
    let touches = 0;
    for (const wire of state.wires) {
      if (wire.from.kind === 'point' && Math.hypot(wire.from.x - junction.x, wire.from.y - junction.y) <= 2) touches++;
      if (wire.to.kind === 'point' && Math.hypot(wire.to.x - junction.x, wire.to.y - junction.y) <= 2) touches++;
    }
    return touches >= 2;
  });
}

function renderLessonDiagram(topicId: TopicId): string {
  const defs = '<defs><marker id="slide-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" /></marker></defs>';
  const source = '<path class="slide-wire" d="M88 64V130 M88 190V250" /><path class="slide-plate slide-plate-long" d="M68 130H108" /><path class="slide-plate slide-plate-short" d="M76 190H100" /><text x="54" y="135">+</text><text x="54" y="195">−</text>';
  const circuit: Record<TopicId, string> = {
    ohm: `${source}<path class="slide-wire" d="M88 64H166 M254 64H360V250H88" /><path class="slide-resistor" d="M166 64H177L185 52L197 76L209 52L221 76L233 52L243 64H254" /><text x="203" y="43">R</text><path class="slide-current" d="M112 64H150" marker-end="url(#slide-arrow)" /><text x="117" y="52">I</text><text x="140" y="106">V = R · I</text><text x="68" y="222">Vfonte</text>`,
    series: `${source}<path class="slide-wire" d="M88 64H135 M207 64H245 M317 64H360V250H88" /><path class="slide-resistor" d="M135 64H145L153 52L165 76L177 52L187 64H207" /><path class="slide-resistor" d="M245 64H255L263 52L275 76L287 52L297 64H317" /><text x="164" y="43">R₁</text><text x="274" y="43">R₂</text><path class="slide-current" d="M110 64H130" marker-end="url(#slide-arrow)" /><text x="106" y="52">I</text><text x="145" y="106">V₁</text><text x="255" y="106">V₂</text><text x="68" y="222">Vfonte</text>`,
    parallel: `${source}<path class="slide-wire" d="M88 64H360V250H88 M190 64V105 M190 209V250 M285 64V105 M285 209V250" /><path class="slide-resistor" d="M190 105V115L182 123L198 135L182 147L198 159L182 171L190 179V209 M285 105V115L277 123L293 135L277 147L293 159L277 171L285 179V209" /><text x="162" y="163">R₁</text><text x="257" y="163">R₂</text><circle class="slide-node" cx="190" cy="64" r="5" /><circle class="slide-node" cx="285" cy="64" r="5" /><circle class="slide-node" cx="190" cy="250" r="5" /><circle class="slide-node" cx="285" cy="250" r="5" /><path class="slide-current" d="M120 64H155" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M190 78V99" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M285 78V99" marker-end="url(#slide-arrow)" /><text x="112" y="52">I</text><text x="198" y="96">I₁</text><text x="293" y="96">I₂</text><text x="215" y="88">V₁ = V₂</text><text x="68" y="222">Vfonte</text>`,
    kirchhoff: `${source}<path class="slide-wire" d="M88 64H360V250H88 M190 64V105 M190 209V250 M285 64V105 M285 209V250" /><path class="slide-resistor" d="M190 105V115L182 123L198 135L182 147L198 159L182 171L190 179V209 M285 105V115L277 123L293 135L277 147L293 159L277 171L285 179V209" /><text x="162" y="163">R₁</text><text x="257" y="163">R₂</text><circle class="slide-node" cx="190" cy="64" r="5" /><circle class="slide-node" cx="285" cy="64" r="5" /><circle class="slide-node" cx="190" cy="250" r="5" /><circle class="slide-node" cx="285" cy="250" r="5" /><path class="slide-current" d="M120 64H155" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M190 78V99" marker-end="url(#slide-arrow)" /><path class="slide-current" d="M285 78V99" marker-end="url(#slide-arrow)" /><text x="112" y="52">I</text><text x="198" y="96">I₁</text><text x="293" y="96">I₂</text><text x="105" y="282">LKC: I = I₁ + I₂</text><text x="250" y="282">LKT: Vfonte = V₁</text><text x="68" y="222">Vfonte</text>`,
  };
  const description: Record<TopicId, string> = {
    ohm: 'Uma fonte e um resistor em uma malha com corrente indicada.',
    series: 'Dois resistores em série com corrente comum e quedas de tensão.',
    parallel: 'Dois ramos paralelos com nós, tensão comum e corrente dividida.',
    kirchhoff: 'Uma rede com dois ramos, setas de corrente e nós de junção.',
  };
  return `<svg class="lesson-diagram" viewBox="0 0 430 310" role="img" aria-label="${description[topicId]}">${defs}${circuit[topicId]}</svg>`;
}

function renderContentCard(lesson: Lesson): string {
  const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
  const slideIndex = state.slideIndex[lesson.id];
  const slide = lessonSlides[lesson.id][slideIndex];
  const isLast = slideIndex === lessonSlides[lesson.id].length - 1;
  return `<article class="lesson-slides" aria-label="${lesson.progressTitle}: apresentação didática">
    <header class="slides-header">
      <div><div class="active-label"><span></span> MÓDULO ${String(moduleIndex).padStart(2, '0')} · ${lesson.progressTitle.toUpperCase()}</div><h2 tabindex="-1">${slide.title}</h2></div>
      <div class="slide-progress"><strong>Slide ${slideIndex + 1} de 4</strong><progress value="${slideIndex + 1}" max="4" aria-label="Progresso dos slides"></progress></div>
    </header>
    ${slideIndex === 1
      ? `<div class="slide-diagram-layout"><div class="diagram-frame">${renderLessonDiagram(lesson.id)}</div><div class="slide-copy"><p>${slide.body}</p><ul class="concept-points">${slide.points.map((point) => `<li><span aria-hidden="true">✓</span>${point}</li>`).join('')}</ul><p class="diagram-caption">Legenda: fios representam conexões ideais; as setas mostram o sentido convencional da corrente.</p></div></div>`
      : `<div class="slide-copy"><p>${slide.body}</p><ul class="concept-points">${slide.points.map((point) => `<li><span aria-hidden="true">✓</span>${point}</li>`).join('')}</ul>${slide.formula ? `<div class="formula-card slide-formula"><span>RELAÇÕES IMPORTANTES</span><strong>${slide.formula}</strong></div>` : ''}</div>`}
    <nav class="slide-controls" aria-label="Navegação dos slides">
      <button class="secondary-button" type="button" data-action="previous-slide" ${slideIndex === 0 ? 'disabled' : ''}>← Anterior</button>
      <div class="slide-dots" aria-label="Slide ${slideIndex + 1} de 4">${lessonSlides[lesson.id].map((_, index) => `<span class="${index === slideIndex ? 'active' : ''}" aria-hidden="true"></span>`).join('')}</div>
      ${isLast
        ? '<button class="primary-button" type="button" data-action="begin-exploration">Ir para a Exploração Guiada <span aria-hidden="true">→</span></button>'
        : '<button class="primary-button" type="button" data-action="next-slide">Próximo slide <span aria-hidden="true">→</span></button>'}
    </nav>
  </article>`;
}

function renderEditor(compact = false, heading?: string): string {
  return `<section class="editor-card${compact ? ' editor-card-compact' : ''}" aria-label="Editor de circuitos">
    ${heading ? `<header class="editor-card-heading"><div><span>LABORATÓRIO · CC</span><h2>${heading}</h2></div><span class="editor-heading-note">Monte e observe</span></header>` : ''}
    <div class="editor-toolbar">
      <div class="tool-group" role="toolbar" aria-label="Ferramentas de montagem">
        ${toolButton('select', 'Selecionar e mover', '↖', 'Selecionar')}
        ${toolButton('wire', 'Conectar terminais com fio', '⌁', 'Fio')}
        ${toolButton('battery', 'Adicionar fonte de tensão', '±', 'Fonte')}
        ${toolButton('resistor', 'Adicionar resistor', 'Ω', 'Resistor')}
        ${toolButton('switch', 'Adicionar chave', '○', 'Chave')}
        ${toolButton('eraser', 'Apagar fios ou componentes', '⌫', 'Borracha')}
      </div>
      <div class="toolbar-actions">
        <button class="secondary-button preset-toggle" type="button" data-preset-menu aria-expanded="false" aria-controls="preset-menu">Modelos de apoio <span aria-hidden="true">⌄</span></button>
        <button class="text-button" type="button" data-command="clear">Limpar circuito</button>
      </div>
    </div>
    <div class="preset-menu" id="preset-menu" hidden>
      <span>CARREGAR MODELO EDITÁVEL</span>
      <div>${lessons.map((item) => `<button type="button" data-preset="${item.id}">${item.shortTitle}</button>`).join('')}</div>
    </div>
    <div class="editor-instructions"><span class="instruction-icon" aria-hidden="true">i</span><span id="editor-message" aria-live="polite">${escapeHtml(state.message)}</span><span class="keyboard-hint">R gira · Delete remove o item selecionado.</span></div>
    <div class="editor-workspace">
      <div class="canvas-column">
        <div class="canvas-wrap">
          <svg id="circuit-canvas" class="${state.tool === 'eraser' ? 'eraser-active' : ''}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="group" aria-label="Grade para montagem do circuito elétrico" preserveAspectRatio="xMidYMid meet">
            <defs><pattern id="grid-pattern" width="${GRID}" height="${GRID}" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1.5" /></pattern></defs>
            <rect class="canvas-background" width="${WIDTH}" height="${HEIGHT}" />
            <rect class="grid-dots" width="${WIDTH}" height="${HEIGHT}" />
            <g id="circuit-layer">${renderCircuitLayer()}</g>
          </svg>
        </div>
      </div>
      <div id="circuit-context-menu" class="context-menu" role="menu" aria-label="Ações rápidas" hidden></div>
      <aside class="editor-support idle-inspector" aria-label="Propriedades e medições">
        <div id="component-inspector" class="component-inspector is-idle"><p class="inspector-idle-message"><span aria-hidden="true">↖</span> Selecione um componente para editar suas propriedades.</p></div>
        <div class="analysis-panel"><div class="analysis-heading"><div><span class="results-dot"></span><strong>ANÁLISE DO CIRCUITO</strong></div><span>modelo ideal · CC</span></div><div id="analysis-output">${renderAnalysisMarkup()}</div></div>
      </aside>
    </div>
  </section>`;
}

function renderModuleProgress(): string {
  return `<nav class="module-progress" aria-label="Trilha guiada em ordem obrigatória">
    ${lessons.map((lesson, index) => {
      const unlocked = isModuleUnlocked(lesson.id);
      const complete = isModuleComplete(lesson.id);
      const active = lesson.id === state.lesson;
      return `<button class="module-progress-button ${active ? 'active' : ''} ${complete ? 'complete' : ''} ${unlocked ? '' : 'locked'}" type="button" data-module="${lesson.id}" aria-current="${active ? 'step' : 'false'}" ${unlocked ? '' : 'disabled'}>
        <span class="module-number">${String(index + 1).padStart(2, '0')}</span><span class="module-title">${lesson.progressTitle}</span><span class="module-state" aria-hidden="true">${complete ? '✓' : unlocked ? '' : '🔒'}</span>
      </button>`;
    }).join('')}
  </nav>`;
}

function renderGuidedPhases(): string {
  const lesson = currentLesson();
  const explorationLocked = !isStudyComplete(lesson);
  const practiceLocked = state.guidedPhase !== 'practice' && !isExplorationComplete(lesson);
  return `<div class="phase-tabs" role="group" aria-label="Etapas do módulo">
    <button class="phase-tab ${state.guidedPhase === 'study' ? 'active' : ''}" type="button" data-guided-phase="study" aria-pressed="${state.guidedPhase === 'study'}"><span>1</span> Estudo do Conceito</button>
    <button class="phase-tab ${state.guidedPhase === 'exploration' ? 'active' : ''}" type="button" data-guided-phase="exploration" aria-pressed="${state.guidedPhase === 'exploration'}" ${explorationLocked ? 'disabled' : ''}><span>2</span> Exploração Guiada</button>
    <button class="phase-tab ${state.guidedPhase === 'practice' ? 'active' : ''}" type="button" data-guided-phase="practice" aria-pressed="${state.guidedPhase === 'practice'}" ${practiceLocked ? 'disabled' : ''}><span>3</span> Questões Práticas</button>
  </div>`;
}

function renderQuestionCard(lesson: Lesson): string {
  const questionIndex = state.questionIndex[lesson.id];
  const question = currentQuestion();
  const isCorrect = state.selectedOption === question.answer;
  const progress = state.answeredQuestions[lesson.id].size;
  const moduleComplete = isModuleComplete(lesson.id);
  const lastModule = lessons[lessons.length - 1].id === lesson.id;
  const finalQuestion = questionIndex === QUESTIONS_PER_MODULE - 1;
  const nextLabel = finalQuestion
    ? lastModule ? 'Concluir Trilha' : 'Desbloquear próximo conteúdo'
    : 'Próxima questão';
  return `<section class="quiz-card guided-quiz-card" aria-labelledby="guided-question">
    <div class="quiz-topline"><span>${lesson.progressTitle.toUpperCase()}</span><span>ACERTOS ${state.correctQuestions[lesson.id].size} · ${progress}/${QUESTIONS_PER_MODULE} CONCLUÍDAS</span></div>
    <div class="question-counter">Questão ${questionIndex + 1} de ${QUESTIONS_PER_MODULE}</div>
    <h2 id="guided-question" tabindex="-1">${question.prompt}</h2>
    <p class="question-instruction">Monte ou ajuste o circuito na bancada, experimente os valores e use as medições para escolher.</p>
    <div class="answer-list" role="group" aria-label="Alternativas">
      ${question.options.map((option, index) => {
        const isSelected = state.selectedOption === index;
        const isAnswer = state.checked && index === question.answer;
        const isWrong = state.checked && isSelected && index !== question.answer;
        return `<button type="button" class="answer-option ${isSelected ? 'chosen' : ''} ${isAnswer ? 'correct' : ''} ${isWrong ? 'wrong' : ''}" data-option="${index}" aria-pressed="${isSelected}" ${state.checked ? 'disabled' : ''}><span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${option}</span><span class="answer-mark" aria-hidden="true">${isAnswer ? '✓' : isWrong ? '×' : ''}</span></button>`;
      }).join('')}
    </div>
    ${state.checked ? `<div class="feedback ${isCorrect ? 'feedback-correct' : 'feedback-review'}" role="status" tabindex="-1"><span class="feedback-symbol" aria-hidden="true">${isCorrect ? '✓' : '↗'}</span><div><strong>${isCorrect ? 'Muito bem! Você aplicou a ideia.' : 'Revise a leitura e tente novamente na próxima questão.'}</strong><p>${question.explanation}</p></div></div>` : ''}
    <div class="quiz-actions">
      ${state.checked
        ? `<button type="button" class="primary-button quiz-button" data-action="next-question" ${finalQuestion && !moduleComplete ? 'disabled' : ''}>${finalQuestion && !moduleComplete ? 'Conclua as cinco questões' : nextLabel} <span aria-hidden="true">→</span></button>`
        : `<button type="button" class="primary-button quiz-button" data-action="check" ${state.selectedOption < 0 ? 'disabled' : ''}>Conferir resposta <span aria-hidden="true">→</span></button><span class="select-hint">Selecione uma alternativa para continuar</span>`}
    </div>
  </section>`;
}

function renderScreen(lesson: Lesson): string {
  if (state.screen === 'welcome') {
    return `<section class="screen-panel welcome-screen" id="welcome" aria-labelledby="welcome-heading">
      <div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-dot"></span> UM LABORATÓRIO PARA EXPLORAR</div>
        <h1 id="welcome-heading" data-screen-heading tabindex="-1">Monte. Conecte.<br /><span>Descubra.</span></h1>
        <p>Investigue circuitos, teste suas ideias e observe como tensão, corrente e resistência se relacionam.</p>
        <div class="objective-note"><strong>OBJETIVO DE APRENDIZAGEM</strong><span>Explicar como tensão, corrente e resistência se relacionam e analisar circuitos CC usando associações e leis de Kirchhoff.</span></div>
        <div class="welcome-actions">
          <button class="primary-button welcome-cta" type="button" data-action="start-guided">Iniciar Trilha Guiada <span aria-hidden="true">→</span></button>
          <button class="secondary-button sandbox-cta" type="button" data-action="open-sandbox">Modo Sandbox (Laboratório Livre)</button>
        </div>
        <div class="hero-note"><span class="check-icon" aria-hidden="true">✓</span> Aprenda, experimente e descubra no seu ritmo.</div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="art-glow"></div><span class="art-chip">V = R · I</span>
        <svg viewBox="0 0 460 300" class="hero-circuit">
          <path class="hero-wire" d="M78 78H147 M235 78H380V238H78V180 M78 78V148" />
          <path class="hero-resistor" d="M147 78H163L170 66L184 90L198 66L212 90L226 66L235 78" />
          <path class="hero-battery-plate hero-battery-positive" d="M58 148H98" />
          <path class="hero-battery-plate hero-battery-negative" d="M66 180H90" />
          <circle class="hero-node" cx="78" cy="78" r="5" /><circle class="hero-node" cx="380" cy="78" r="5" />
          <text class="hero-plus" x="108" y="153">+</text><text class="hero-minus" x="108" y="185">−</text>
          <text class="hero-voltage" x="132" y="169">6 V</text><text class="hero-r" x="173" y="48">R₁</text>
          <circle class="pulse-dot" cx="290" cy="78" r="5" />
        </svg>
        <div class="art-caption"><span class="live-dot"></span> circuito resistivo · corrente contínua</div>
      </div>
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'study') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen" aria-labelledby="guided-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · ESTUDO DO CONCEITO</div>
        <h1 id="guided-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.title}</h1>
        <p>Explore os quatro slides. Em seguida, familiarize-se com a bancada antes de resolver as cinco questões.</p>
      </header>
      ${renderContentCard(lesson)}
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'exploration') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen guided-exploration-screen" aria-labelledby="exploration-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · EXPLORAÇÃO GUIADA</div>
        <h1 id="exploration-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.progressTitle}</h1>
        <p>Experimente sem nota: monte o circuito, observe as leituras e complete as missões ao lado.</p>
      </header>
      <div class="guided-exploration-layout">
        <section class="guided-bench" aria-label="Bancada do simulador">${renderEditor(true, 'Bancada do Simulador')}</section>
        <aside class="exploration-missions" id="exploration-missions" aria-labelledby="exploration-panel-title">${renderExplorationMissions(lesson)}</aside>
      </div>
    </section>`;
  }

  if (state.screen === 'guided' && state.guidedPhase === 'practice') {
    const moduleIndex = lessons.findIndex((item) => item.id === lesson.id) + 1;
    return `<section class="screen-panel guided-screen guided-practice-screen" aria-labelledby="practice-heading">
      ${renderModuleProgress()}
      ${renderGuidedPhases()}
      <header class="screen-heading">
        <div class="eyebrow">MÓDULO ${String(moduleIndex).padStart(2, '0')} · PRÁTICA E QUESTÕES</div>
        <h1 id="practice-heading" class="screen-title" data-screen-heading tabindex="-1">${lesson.progressTitle}</h1>
        <p>Monte o circuito pedido e use as medições para conferir seu raciocínio. A bancada fica ao lado das questões.</p>
      </header>
      <div class="guided-practice-layout">
        <section class="guided-bench" aria-label="Bancada do simulador">${renderEditor(true, 'Bancada do Simulador')}</section>
        <section class="guided-notebook" aria-label="Caderno de questões">${renderQuestionCard(lesson)}</section>
      </div>
    </section>`;
  }

  if (state.screen === 'sandbox') {
    return `<section class="screen-panel sandbox-screen" aria-labelledby="sandbox-heading">
      <header class="screen-heading">
        <div class="eyebrow">LABORATÓRIO LIVRE · SANDBOX</div>
        <h1 id="sandbox-heading" class="screen-title" data-screen-heading tabindex="-1">Explore sem roteiro</h1>
        <p>Este espaço começa vazio. Adicione componentes ou abra Modelos de apoio se quiser uma referência editável.</p>
      </header>
      ${renderEditor()}
    </section>`;
  }

  const score = correctAnswerCount();
  return `<section class="screen-panel summary-screen" aria-labelledby="summary-heading">
    <div class="summary-mark" aria-hidden="true">✓</div>
    <div class="eyebrow">PERCURSO CONCLUÍDO</div>
    <h1 id="summary-heading" class="screen-title" data-screen-heading tabindex="-1">Trilha concluída!</h1>
    <p class="summary-lead">Você concluiu os 20 desafios e acertou <strong>${score} de 20</strong>.</p>
    <div class="summary-score" aria-label="${score} respostas corretas de 20 desafios"><strong>${score}<span>/ 20</span></strong><div>${lessons.map((item) => `<span class="score-module"><strong>${item.progressTitle}</strong><span>${state.correctQuestions[item.id].size}/${QUESTIONS_PER_MODULE}</span></span>`).join('')}</div></div>
    <article class="summary-learning"><h2>O que você investigou</h2><p>Tensão, corrente e resistência se relacionam pela Lei de Ohm. Em série, a corrente é comum e as quedas de tensão se somam; em paralelo, a tensão é comum e as correntes dos ramos se somam. As leis de Kirchhoff expressam a conservação de carga nos nós e de energia nas malhas.</p></article>
    <div class="screen-actions summary-actions"><button class="secondary-button" type="button" data-action="restart-guided">Reiniciar Trilha Guiada</button><button class="primary-button" type="button" data-action="open-sandbox">Abrir Sandbox <span aria-hidden="true">→</span></button></div>
  </section>`;
}

function renderFooter(): string {
  return `<footer class="footer"><button class="brand brand-button footer-brand" type="button" data-action="home" aria-label="Voltar ao início"><span class="brand-mark">C</span><span>Circuito<span class="brand-light">Lab</span></span></button><div class="footer-meta"><span>Objeto de Aprendizagem · Física · Ensino Médio</span><span>UFERSA · Prática de Ensino III</span></div><button class="license-badge" type="button" data-action="sources" aria-label="Ver créditos, fontes e licença">CC BY 4.0 <span>ⓘ</span></button></footer>`;
}

function renderAboutModal(): string {
  return `<div class="modal-backdrop" id="about-modal" hidden><section class="about-modal" role="dialog" aria-modal="true" aria-labelledby="about-title"><button class="modal-close" type="button" data-action="close-modal" aria-label="Fechar">×</button><div class="eyebrow">SOBRE O OBJETO</div><h2 id="about-title">Circuito Lab</h2><p>Objeto de aprendizagem com editor livre de circuitos resistivos CC para estudantes do ensino médio.</p><h3>Autoria</h3><p>José Pedro Fagundes Gadelha, Máspoly Gênes de Paiva Filho e Felipe Gabriel Santos da Silva.<br />UFERSA · Prática de Ensino III.</p><h3>Fontes de estudo</h3><ul><li><em>Noções básicas de circuitos elétricos: Lei de Ohm e Leis de Kirchhoff.</em> Projeto VISIR+.</li><li><em>Capítulo III — Circuitos Resistivos.</em></li><li>FERGÜTZ, Marcos. <em>Circuitos elétricos: conceitos básicos.</em> Slides de revisão, 2014.</li></ul><p>Textos e diagramas próprios elaborados para fins didáticos com base nos conceitos dessas fontes. As figuras originais não foram reproduzidas.</p><div class="license-modal">Licença do objeto: <strong>Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)</strong>.</div></section></div>`;
}

function render(): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;
  const sandboxButton = state.screen === 'sandbox'
    ? '<button class="text-button sandbox-nav-button" type="button" data-action="back-guided">← Voltar para a Trilha</button>'
    : '<button class="text-button sandbox-nav-button" type="button" data-action="open-sandbox">Modo Sandbox</button>';
  app.innerHTML = `
    <header class="topbar">
      <button class="brand brand-button" type="button" data-action="home" aria-label="Circuito Lab, início"><span class="brand-mark">C</span><span>Circuito<span class="brand-light">Lab</span></span></button>
      <div class="topbar-right"><span class="course-tag">FÍSICA · ENSINO MÉDIO</span>${sandboxButton}<button class="text-button" type="button" data-action="sources">Sobre o projeto</button></div>
    </header>
    <main id="main-content" class="app-main">${renderScreen(currentLesson())}${renderFooter()}</main>
    ${renderAboutModal()}`;
  bindEvents();
}

function toolButton(tool: Tool, label: string, icon: string, text: string): string {
  return `<button class="tool-button ${state.tool === tool ? 'active' : ''}" type="button" data-tool="${tool}" aria-pressed="${state.tool === tool}" aria-label="${label}"><span class="tool-icon" aria-hidden="true">${icon}</span><span>${text}</span></button>`;
}

function renderAnalysisMarkup(): string {
  const analysis = getAnalysis();
  const rows = state.components.map((component) => {
    const name = componentName(component);
    if (component.type === 'resistor') {
      const reading = analysis.readings.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol resistor-symbol"></i>${name} · ${formatResistance(component.value)}</span><strong>${reading ? `${formatNumber(reading.voltage)} V <small>·</small> ${formatCurrent(Math.abs(reading.current))}` : 'não energizado'}</strong></div>`;
    }
    if (component.type === 'battery') {
      const current = analysis.batteryCurrents.get(component.id);
      return `<div class="measurement-row"><span><i class="measure-symbol source-symbol">±</i>${name} · fonte CC</span><strong>${formatNumber(component.value)} V <small>·</small> ${current === undefined ? '—' : `${formatCurrent(Math.abs(current))} fornecidos`}</strong></div>`;
    }
    return `<div class="measurement-row"><span><i class="measure-symbol switch-symbol">${component.closed ? '●' : '○'}</i>${name} · chave ${component.closed ? 'fechada' : 'aberta'}</span><strong>${component.closed ? 'condução' : 'sem corrente'}</strong></div>`;
  }).join('');
  return `<div class="analysis-status ${analysis.error ? 'has-error' : ''}" role="status"><span class="status-light"></span>${analysisMessage(analysis)}</div>${rows ? `<div class="measurements-list"><div class="measurements-heading">LEITURAS DO CIRCUITO <span>CC ideal</span></div>${rows}</div>` : ''}`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character);
}

function updateMessage(message: string): void {
  state.message = message;
  const output = document.querySelector<HTMLSpanElement>('#editor-message');
  if (output) output.textContent = message;
}

function canvasPoint(event: PointerEvent | MouseEvent): Point {
  const canvas = document.querySelector<SVGSVGElement>('#circuit-canvas');
  if (!canvas) return { x: 0, y: 0 };
  const ctm = canvas.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const pt = canvas.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  const svgPt = pt.matrixTransform(ctm.inverse());
  return { x: svgPt.x, y: svgPt.y };
}

function rectForPoints(a: Point, b: Point): { x: number; y: number; width: number; height: number } {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
}

function updateMarqueeElement(): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (!layer || !state.marquee) return;
  let marqueeElement = layer.querySelector<SVGRectElement>('#selection-marquee');
  if (!marqueeElement) {
    marqueeElement = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    marqueeElement.id = 'selection-marquee';
    marqueeElement.classList.add('selection-marquee', 'marquee-rect');
    layer.append(marqueeElement);
  }
  const rect = rectForPoints(state.marquee.start, state.marquee.current);
  marqueeElement.removeAttribute('hidden');
  marqueeElement.removeAttribute('display');
  marqueeElement.setAttribute('x', String(rect.x));
  marqueeElement.setAttribute('y', String(rect.y));
  marqueeElement.setAttribute('width', String(rect.width));
  marqueeElement.setAttribute('height', String(rect.height));
}

function clearMarquee(): void {
  state.marquee = null;
  document.querySelectorAll<SVGRectElement>('#selection-marquee, .marquee-rect').forEach((element) => {
    element.setAttribute('display', 'none');
    element.setAttribute('width', '0');
    element.setAttribute('height', '0');
    element.setAttribute('hidden', '');
    element.remove();
  });
}

function normalizeComponentValue(component: Component, rawValue: number): number {
  if (component.type === 'battery') {
    const clamped = Math.max(0.5, Math.min(24, rawValue));
    return Number(clamped.toFixed(1));
  }
  return Math.max(100, Math.min(1000000, rawValue));
}

function pointInRect(point: Point, rect: { x: number; y: number; width: number; height: number }): boolean {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

function segmentIntersectsRect(from: Point, to: Point, rect: { x: number; y: number; width: number; height: number }): boolean {
  if (pointInRect(from, rect) || pointInRect(to, rect)) return true;
  const left = rect.x;
  const right = rect.x + rect.width;
  const top = rect.y;
  const bottom = rect.y + rect.height;
  if (from.x === to.x) return from.x >= left && from.x <= right && Math.max(from.y, to.y) >= top && Math.min(from.y, to.y) <= bottom;
  if (from.y === to.y) return from.y >= top && from.y <= bottom && Math.max(from.x, to.x) >= left && Math.min(from.x, to.x) <= right;
  return false;
}

function updateWireGeometry(wire: Wire, routeOverride?: Point[]): void {
  const from = routeOverride?.[0] ?? wireEndPoint(wire.from);
  const to = routeOverride?.[routeOverride.length - 1] ?? wireEndPoint(wire.to);
  if (!from || !to) return;
  const route = routeOverride ?? orthogonalRoute(from, to, wire.waypoints);
  const selected = state.selectedWireIds.has(wire.id) || state.selectedWireId === wire.id;
  const group = document.querySelector<SVGGElement>(`#circuit-layer [data-wire-id="${wire.id}"]`);
  if (group) group.innerHTML = wireSegmentsMarkup(wire, route, selected);
  const handlesGroup = document.querySelector<SVGGElement>(`#circuit-layer [data-wire-handles="${wire.id}"]`);
  if (handlesGroup) handlesGroup.innerHTML = wireHandlesMarkup(wire, route);
}

function findSnapTarget(point: Point, excludeWireId?: string, excludeEnd?: WireEnd): SnapTarget | null {
  let nearest: { target: SnapTarget; distance: number } | null = null;
  const consider = (target: SnapTarget): void => {
    if (excludeEnd && wireEndEquals(target.end, excludeEnd)) return;
    const distance = Math.hypot(point.x - target.point.x, point.y - target.point.y);
    if (distance <= SNAP_RADIUS && (!nearest || distance < nearest.distance)) {
      nearest = { target, distance };
    }
  };
  for (const component of state.components) {
    for (const side of ['a', 'b'] as const) {
      const tid = terminalId(component.id, side);
      consider({
        end: { kind: 'terminal', componentId: component.id, side },
        point: terminalPoint(component, side),
        terminalId: tid,
      });
    }
  }
  for (const junction of state.junctions) {
    consider({ end: { kind: 'point', x: junction.x, y: junction.y }, point: { x: junction.x, y: junction.y } });
  }
  for (const wire of state.wires) {
    if (wire.id === excludeWireId) continue;
    if (wire.from.kind === 'point') consider({ end: { ...wire.from }, point: { x: wire.from.x, y: wire.from.y }, wireId: wire.id });
    if (wire.to.kind === 'point') consider({ end: { ...wire.to }, point: { x: wire.to.x, y: wire.to.y }, wireId: wire.id });
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    if (!from || !to) continue;
    const route = orthogonalRoute(from, to, wire.waypoints);
    for (const routePoint of route) {
      consider({ end: { kind: 'point', x: routePoint.x, y: routePoint.y }, point: routePoint, wireId: wire.id });
    }
    for (let index = 1; index < route.length; index++) {
      const projection = projectToSegment(point, route[index - 1], route[index]);
      if (projection.distance > SNAP_RADIUS) continue;
      const a = route[index - 1];
      const b = route[index];
      let snapped: Point;
      if (Math.abs(a.y - b.y) <= 1) {
        snapped = { x: snap(projection.point.x), y: a.y };
        if (snapped.x < Math.min(a.x, b.x) || snapped.x > Math.max(a.x, b.x)) continue;
      } else {
        snapped = { x: a.x, y: snap(projection.point.y) };
        if (snapped.y < Math.min(a.y, b.y) || snapped.y > Math.max(a.y, b.y)) continue;
      }
      consider({ end: { kind: 'point', x: snapped.x, y: snapped.y }, point: snapped, wireId: wire.id });
    }
  }
  return nearest ? (nearest as { target: SnapTarget }).target : null;
}

function findWireSegmentTarget(point: Point, excludeWireId?: string): { wireId: string; point: Point } | null {
  let best: { wireId: string; point: Point; distance: number } | null = null;
  for (const wire of state.wires) {
    if (wire.id === excludeWireId) continue;
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    if (!from || !to) continue;
    const route = orthogonalRoute(from, to, wire.waypoints);
    for (let i = 1; i < route.length; i++) {
      const projection = projectToSegment(point, route[i - 1], route[i]);
      if (projection.distance <= SNAP_RADIUS && (!best || projection.distance < best.distance)) {
        best = { wireId: wire.id, point: projection.point, distance: projection.distance };
      }
    }
  }
  return best ? { wireId: best.wireId, point: best.point } : null;
}

function isFreeWireEndpoint(wireId: string, end: 'start' | 'end'): boolean {
  const wire = state.wires.find((item) => item.id === wireId);
  if (!wire) return false;
  const endpoint = end === 'start' ? wire.from : wire.to;
  if (endpoint.kind !== 'point') return false;
  const matches = state.wires.filter((item) => {
    if (item.id === wireId) return false;
    return (item.from.kind === 'point' && Math.hypot(item.from.x - endpoint.x, item.from.y - endpoint.y) <= 1)
      || (item.to.kind === 'point' && Math.hypot(item.to.x - endpoint.x, item.to.y - endpoint.y) <= 1);
  }).length;
  return matches === 0;
}

function updateSnapIndicator(target: SnapTarget | null): void {
  const layer = document.querySelector<SVGGElement>('#circuit-layer');
  if (!layer) return;
  layer.querySelectorAll('.terminal.snap-target').forEach((el) => el.classList.remove('snap-target'));
  if (!target) {
    layer.querySelector('#snap-target-ring')?.remove();
    return;
  }
  if (target.terminalId) {
    layer.querySelector<SVGGElement>(`[data-terminal="${target.terminalId}"]`)?.classList.add('snap-target');
  }
  let ring = layer.querySelector<SVGCircleElement>('#snap-target-ring');
  if (!ring) {
    ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    ring.id = 'snap-target-ring';
    ring.classList.add('snap-target-ring');
    ring.setAttribute('r', '11');
    layer.append(ring);
  }
  ring.setAttribute('cx', String(target.point.x));
  ring.setAttribute('cy', String(target.point.y));
  ring.classList.toggle('is-branch', Boolean(target.wireId));
}

function computeEditedWireRoute(edit: WireEdit, point: Point, snapToGrid: boolean): { route: Point[]; waypoints: Point[] } {
  const wire = state.wires.find((item) => item.id === edit.wireId);
  const from = wire ? wireEndPoint(wire.from) : edit.origRoute[0];
  const to = wire ? wireEndPoint(wire.to) : edit.origRoute[edit.origRoute.length - 1];
  const pos = snapToGrid ? { x: snap(point.x), y: snap(point.y) } : { x: point.x, y: point.y };
  if (!from || !to) return { route: [...edit.origRoute], waypoints: [] };

  if (edit.kind === 'vertex') {
    const nextRoute = edit.origRoute.map((item) => ({ ...item }));
    const origPrev = edit.origRoute[edit.index - 1];
    const origCurr = edit.origRoute[edit.index];
    const origNext = edit.origRoute[edit.index + 1];
    if (!origPrev || !origCurr || !origNext) return { route: nextRoute, waypoints: nextRoute.slice(1, -1) };
    const prevWasHorizontal = Math.abs(origPrev.y - origCurr.y) < 1;
    const nextWasHorizontal = Math.abs(origNext.y - origCurr.y) < 1;
    nextRoute[edit.index].x = pos.x;
    nextRoute[edit.index].y = pos.y;
    if (edit.index - 1 > 0) {
      if (prevWasHorizontal) nextRoute[edit.index - 1].y = pos.y;
      else nextRoute[edit.index - 1].x = pos.x;
    }
    if (edit.index + 1 < nextRoute.length - 1) {
      if (nextWasHorizontal) nextRoute[edit.index + 1].y = pos.y;
      else nextRoute[edit.index + 1].x = pos.x;
    }
    const route = orthogonalRoute(from, to, nextRoute.slice(1, -1));
    const waypoints = snapToGrid ? simplifyOrthogonalPoints(route).slice(1, -1) : route.slice(1, -1);
    return { route, waypoints };
  }

  const nextRoute = edit.origRoute.map((item) => ({ ...item }));
  const waypoints: Point[] = [];
  if (edit.horizontal) {
    if (edit.index === 0) waypoints.push({ x: from.x, y: pos.y });
    for (let i = 1; i < nextRoute.length - 1; i++) {
      const pt = { ...nextRoute[i] };
      if (i === edit.index || i === edit.index + 1) pt.y = pos.y;
      waypoints.push(pt);
    }
    if (edit.index + 1 === nextRoute.length - 1) waypoints.push({ x: to.x, y: pos.y });
  } else {
    if (edit.index === 0) waypoints.push({ x: pos.x, y: from.y });
    for (let i = 1; i < nextRoute.length - 1; i++) {
      const pt = { ...nextRoute[i] };
      if (i === edit.index || i === edit.index + 1) pt.x = pos.x;
      waypoints.push(pt);
    }
    if (edit.index + 1 === nextRoute.length - 1) waypoints.push({ x: pos.x, y: to.y });
  }
  const route = orthogonalRoute(from, to, waypoints);
  return { route, waypoints: snapToGrid ? simplifyOrthogonalPoints(route).slice(1, -1) : route.slice(1, -1) };
}

function closeContextMenu(): void {
  const menu = document.querySelector<HTMLDivElement>('#circuit-context-menu');
  if (menu) menu.hidden = true;
}

function positionContextMenu(menu: HTMLDivElement, clientX: number, clientY: number): void {
  menu.hidden = false;
  const margin = 8;
  const left = Math.min(clientX, window.innerWidth - menu.offsetWidth - margin);
  const top = Math.min(clientY, window.innerHeight - menu.offsetHeight - margin);
  menu.style.left = `${Math.max(margin, left)}px`;
  menu.style.top = `${Math.max(margin, top)}px`;
  menu.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
}

function showContextMenu(target: 'component' | 'wire', id: string, clientX: number, clientY: number): void {
  const menu = document.querySelector<HTMLDivElement>('#circuit-context-menu');
  if (!menu) return;
  menu.dataset.target = target;
  menu.dataset.id = id;
  if (target === 'wire') {
    state.selectedId = null;
    state.selectedWireId = id;
    if (!state.selectedWireIds.has(id)) {
      state.selectedIds.clear();
      state.selectedWireIds.clear();
      state.selectedWireIds.add(id);
    }
    renderInspector();
    renderCanvasContents();
    menu.innerHTML = `
      <button type="button" role="menuitem" data-context-action="add-wire-corner">Adicionar canto</button>
      <button type="button" role="menuitem" data-context-action="reset-wire">Redefinir traçado automático</button>
      <button type="button" role="menuitem" data-context-action="remove-wire">Remover fio</button>`;
  } else {
    const component = state.components.find((item) => item.id === id);
    if (!component) return;
    if (!state.selectedIds.has(id) || state.selectedId !== id) {
      state.selectedIds.clear();
      state.selectedWireIds.clear();
      state.selectedIds.add(id);
      state.selectedId = id;
      state.selectedWireId = null;
      renderInspector();
      renderCanvasContents();
    }
    const unit = component.type === 'battery' ? 'V' : component.type === 'resistor' ? 'Ω' : '';
    const property = component.type !== 'switch'
      ? `<div class="context-menu-value"><label><span>${component.type === 'battery' ? 'Tensão' : 'Resistência'} (${unit})</span><input type="number" min="${component.type === 'battery' ? '0.5' : '100'}" max="${component.type === 'battery' ? '24' : '1000000'}" step="${component.type === 'battery' ? '0.5' : '100'}" value="${component.value}" data-context-property /></label><button type="button" class="context-apply-button" data-context-action="apply-value">Aplicar</button></div>`
      : '';
    menu.innerHTML = `${property}${component.type === 'switch' ? '<button type="button" role="menuitem" data-context-action="toggle-switch">Abrir / Fechar chave</button>' : ''}
      <button type="button" role="menuitem" data-context-action="rotate">Girar 90°</button>
      <button type="button" role="menuitem" data-context-action="duplicate">Duplicar</button>
      <button type="button" role="menuitem" data-context-action="remove-component">Remover</button>`;
  }
  positionContextMenu(menu, clientX, clientY);
}

function commitWireEdit(wireEdit: WireEdit, point: Point, cancelled = false): void {
  const wire = state.wires.find((item) => item.id === wireEdit.wireId);
  state.snapTarget = null;
  updateSnapIndicator(null);
  if (!wire) return;

  if (wireEdit.kind === 'endpoint') {
    const otherEnd = wireEdit.endpoint === 'start' ? wire.to : wire.from;
    const setEnd = (end: WireEnd): void => {
      if (wireEdit.endpoint === 'start') wire.from = end;
      else wire.to = end;
    };
    if (cancelled) {
      setEnd({ kind: 'point', x: snap(point.x), y: snap(point.y) });
    } else {
      const target = findSnapTarget(point, wire.id, otherEnd);
      if (target) {
        const duplicate = state.wires.some((item) => item.id !== wire.id && (
          (wireEndEquals(item.from, target.end) && wireEndEquals(item.to, otherEnd))
          || (wireEndEquals(item.to, target.end) && wireEndEquals(item.from, otherEnd))
        ));
        if (duplicate) {
          setEnd({ kind: 'point', x: snap(point.x), y: snap(point.y) });
          updateMessage('Esses pontos já estão conectados por outro fio.');
        } else {
          setEnd(target.end);
          updateMessage('Ponta do fio reconectada. Análise atualizada.');
        }
      } else {
        const wireHit = findWireSegmentTarget(point, wire.id);
        if (wireHit) {
          const junctionEnd = splitWireAtPoint(wireHit.wireId, point);
          if (junctionEnd) {
            setEnd(junctionEnd);
            updateMessage('Fio conectado a outro trecho de fio.');
          } else {
            setEnd({ kind: 'point', x: snap(point.x), y: snap(point.y) });
          }
        } else {
          setEnd({
            kind: 'point',
            x: Math.min(WIDTH - GRID, Math.max(GRID, snap(point.x))),
            y: Math.min(HEIGHT - GRID, Math.max(GRID, snap(point.y))),
          });
          updateMessage('Ponta do fio deixada livre na grade.');
        }
      }
    }
    const from = wireEndPoint(wire.from);
    const to = wireEndPoint(wire.to);
    if (from && to) wire.waypoints = simplifyOrthogonalPoints(orthogonalRoute(from, to, wire.waypoints)).slice(1, -1);
  } else if (!cancelled) {
    const { waypoints } = computeEditedWireRoute(wireEdit, point, true);
    wire.waypoints = waypoints;
    updateMessage('Traçado do fio atualizado.');
  } else {
    wire.waypoints = wireEdit.origRoute.slice(1, -1);
  }

  pruneJunctions();
  renderInspectorAndAnalysis();
}

function deleteSelected(): void {
  const componentIds = state.selectedIds.size > 0 ? [...state.selectedIds] : state.selectedId ? [state.selectedId] : [];
  const wireIds = state.selectedWireIds.size > 0 ? [...state.selectedWireIds] : state.selectedWireId ? [state.selectedWireId] : [];
  if (componentIds.length === 0 && wireIds.length === 0) return;
  const componentSet = new Set(componentIds);
  state.wires = state.wires.filter((wire) =>
    !wireIds.includes(wire.id)
    && !((wire.from.kind === 'terminal' && componentSet.has(wire.from.componentId))
      || (wire.to.kind === 'terminal' && componentSet.has(wire.to.componentId))));
  state.components = state.components.filter((component) => !componentSet.has(component.id));
  state.selectedIds.clear();
  state.selectedWireIds.clear();
  pruneJunctions();
  state.selectedId = null;
  state.selectedWireId = null;
  state.pendingTerminal = null;
  updateMessage(componentIds.length > 0 ? 'Itens selecionados removidos.' : 'Fios selecionados removidos.');
  renderInspectorAndAnalysis();
}

function rotateSelected(): void {
  const ids = state.selectedIds.size > 0 ? [...state.selectedIds] : state.selectedId ? [state.selectedId] : [];
  ids.forEach(rotateComponent);
}

function rotateComponent(id: string): void {
  const component = state.components.find((item) => item.id === id);
  if (!component) return;
  component.orientation = component.orientation === 'h' ? 'v' : 'h';
  updateMessage(`${componentName(component)} girado. As conexões foram atualizadas.`);
  renderInspectorAndAnalysis();
}

function applyPreset(topicId: TopicId): void {
  const battery: Component = { id: 'battery-1', type: 'battery', x: 144, y: 240, orientation: 'v', value: 6 };
  const resistor = (id: string, x: number, y: number, orientation: 'h' | 'v' = 'h'): Component => ({ id, type: 'resistor', x, y, orientation, value: 1000 });
  const components: Component[] = [battery];
  const wires: Wire[] = [];
  const connect = (id: string, fromComp: string, fromSide: Side, toComp: string, toSide: Side): void => {
    wires.push({
      id,
      from: { kind: 'terminal', componentId: fromComp, side: fromSide },
      to: { kind: 'terminal', componentId: toComp, side: toSide },
      waypoints: [],
    });
  };
  if (topicId === 'ohm') {
    components.push(resistor('resistor-1', 384, 216));
    connect('wire-1', battery.id, 'a', 'resistor-1', 'a');
    connect('wire-2', 'resistor-1', 'b', battery.id, 'b');
  } else if (topicId === 'series') {
    components.push(resistor('resistor-1', 336, 216), resistor('resistor-2', 480, 216));
    connect('wire-1', battery.id, 'a', 'resistor-1', 'a');
    connect('wire-2', 'resistor-1', 'b', 'resistor-2', 'a');
    connect('wire-3', 'resistor-2', 'b', battery.id, 'b');
  } else {
    components.push(resistor('resistor-1', 336, 144, 'v'), resistor('resistor-2', 480, 144, 'v'));
    connect('wire-1', battery.id, 'a', 'resistor-1', 'a');
    connect('wire-2', 'resistor-1', 'a', 'resistor-2', 'a');
    connect('wire-3', battery.id, 'b', 'resistor-1', 'b');
    connect('wire-4', 'resistor-1', 'b', 'resistor-2', 'b');
  }
  state.components = components;
  state.wires = wires;
  state.junctions = [];
  state.wireDraft = null;
  state.wireEdit = null;
  state.snapTarget = null;
  state.selectedId = null;
  state.selectedWireId = null;
  state.selectedIds.clear();
  state.selectedWireIds.clear();
  state.pendingTerminal = null;
  const wireNumbers = wires.map((wire) => Number(wire.id.slice('wire-'.length))).filter(Number.isFinite);
  state.nextId = Math.max(0, ...wireNumbers) + 1;
  state.tool = 'select';
  const label = lessons.find((lesson) => lesson.id === topicId)?.shortTitle ?? 'circuito';
  updateMessage(`Modelo de ${label} carregado. Os componentes e as conexões podem ser editados.`);
  render();
}

function resetCircuitModel(): void {
  clearMarquee();
  state.components = [];
  state.wires = [];
  state.junctions = [];
  state.wireDraft = null;
  state.wireEdit = null;
  state.snapTarget = null;
  state.selectedId = null;
  state.selectedWireId = null;
  state.selectedIds.clear();
  state.selectedWireIds.clear();
  state.pendingTerminal = null;
  state.tool = 'select';
  state.nextId = 1;
  updateMessage('Circuito limpo. Escolha uma fonte, um resistor ou uma chave para começar.');
}

function clearCircuit(): void {
  resetCircuitModel();
  render();
}

function bindEvents(): void {
  const contextMenu = document.querySelector<HTMLDivElement>('#circuit-context-menu');
  if (contextMenu) {
    const applyContextValue = (normalizeInput: boolean): boolean => {
      if (contextMenu.dataset.target !== 'component') return false;
      const component = state.components.find((item) => item.id === contextMenu.dataset.id);
      const input = contextMenu.querySelector<HTMLInputElement>('[data-context-property]');
      if (!component || !input) return false;
      const rawValue = Number(input.value);
      if (!Number.isFinite(rawValue) || rawValue <= 0) {
        updateMessage('Informe um valor maior que zero para continuar a simulação.');
        return false;
      }
      component.value = normalizeComponentValue(component, rawValue);
      if (normalizeInput) input.value = String(component.value);
      renderCanvasContents();
      renderAnalysis();
      renderInspector();
      return true;
    };
    contextMenu.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
    });
    contextMenu.addEventListener('input', (event) => {
      if (!(event.target instanceof HTMLInputElement) || !event.target.hasAttribute('data-context-property')) return;
      applyContextValue(false);
    });
    contextMenu.addEventListener('change', (event) => {
      if (!(event.target instanceof HTMLInputElement) || !event.target.hasAttribute('data-context-property')) return;
      applyContextValue(true);
    });
    contextMenu.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && event.target instanceof HTMLInputElement && event.target.hasAttribute('data-context-property')) {
        event.preventDefault();
        if (applyContextValue(true)) closeContextMenu();
      }
    });
    contextMenu.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>('[data-context-action]');
      if (!button) return;
      const action = button.dataset.contextAction;
      const id = contextMenu.dataset.id;
      if (!id) return;
      if (contextMenu.dataset.target === 'component') {
        const component = state.components.find((item) => item.id === id);
        if (!component) return;
        if (action === 'apply-value') {
          if (applyContextValue(true)) closeContextMenu();
          return;
        }
        if (action === 'rotate') rotateComponent(id);
        if (action === 'toggle-switch' && component.type === 'switch') {
          component.closed = !component.closed;
          updateMessage(`${componentName(component)} ${component.closed ? 'fechada' : 'aberta'}. A análise foi atualizada.`);
          renderInspectorAndAnalysis();
        }
        if (action === 'duplicate') {
          const copy: Component = { ...component, id: `component-${state.nextId++}`, x: Math.min(WIDTH - GRID, component.x + GRID), y: Math.min(HEIGHT - GRID, component.y + GRID) };
          state.components.push(copy);
          state.selectedIds.clear();
          state.selectedWireIds.clear();
          state.selectedIds.add(copy.id);
          state.selectedId = copy.id;
          state.selectedWireId = null;
          updateMessage(`${componentName(copy)} duplicado.`);
          renderInspectorAndAnalysis();
        }
        if (action === 'remove-component') {
          state.components = state.components.filter((item) => item.id !== id);
          state.wires = state.wires.filter((wire) =>
            !(wire.from.kind === 'terminal' && wire.from.componentId === id)
            && !(wire.to.kind === 'terminal' && wire.to.componentId === id));
          state.selectedIds.delete(id);
          if (state.selectedId === id) state.selectedId = null;
          pruneJunctions();
          updateMessage('Componente removido.');
          renderInspectorAndAnalysis();
        }
      } else if (contextMenu.dataset.target === 'wire') {
        const wire = state.wires.find((item) => item.id === id);
        if (wire && action === 'reset-wire') {
          wire.waypoints = [];
          updateMessage('Traçado do fio redefinido.');
        }
        if (wire && action === 'add-wire-corner') {
          const from = wireEndPoint(wire.from);
          const to = wireEndPoint(wire.to);
          if (from && to) {
            const route = orthogonalRoute(from, to, wire.waypoints);
            let longestIndex = 0;
            let longest = -1;
            route.slice(0, -1).forEach((point, index) => {
              const length = Math.hypot(route[index + 1].x - point.x, route[index + 1].y - point.y);
              if (length > longest) { longest = length; longestIndex = index; }
            });
            const a = route[longestIndex];
            const b = route[longestIndex + 1];
            const corner = { x: snap((a.x + b.x) / 2), y: snap((a.y + b.y) / 2) };
            wire.waypoints = [...route.slice(1, -1), corner];
            updateMessage('Novo canto adicionado ao fio.');
          }
        }
        if (action === 'remove-wire') {
          state.wires = state.wires.filter((item) => item.id !== id);
          state.selectedWireIds.delete(id);
          if (state.selectedWireId === id) state.selectedWireId = null;
          pruneJunctions();
          updateMessage('Fio removido.');
        }
        renderInspectorAndAnalysis();
      }
      closeContextMenu();
    });
  }
  document.querySelectorAll<HTMLButtonElement>('[data-module]').forEach((button) => {
    button.addEventListener('click', () => {
      const lesson = lessons.find((item) => item.id === button.dataset.module);
      if (!lesson || !isModuleUnlocked(lesson.id)) return;
      state.lesson = lesson.id;
      state.guidedPhase = 'study';
      state.screen = 'guided';
      state.selectedOption = -1;
      state.checked = false;
      state.tool = 'select';
      render();
      document.querySelector<HTMLButtonElement>(`[data-module="${lesson.id}"]`)?.focus({ preventScroll: true });
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-guided-phase]').forEach((button) => {
    button.addEventListener('click', () => {
      const phase = button.dataset.guidedPhase;
      if (phase !== 'study' && phase !== 'exploration' && phase !== 'practice') return;
      const lesson = currentLesson();
      if (phase === 'exploration' && !isStudyComplete(lesson)) return;
      if (phase === 'practice' && !isExplorationComplete(lesson)) return;
      if (phase === 'exploration' && state.guidedPhase !== 'exploration') resetCircuitModel();
      state.guidedPhase = phase;
      state.screen = 'guided';
      state.selectedOption = -1;
      state.checked = false;
      render();
      document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
    });
  });
  document.querySelector<HTMLElement>('#exploration-missions')?.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-ready-for-questions]')) return;
    handleAction('ready-for-questions');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => {
      const requestedTool = button.dataset.tool;
      if (requestedTool !== 'select' && requestedTool !== 'wire' && requestedTool !== 'battery' && requestedTool !== 'resistor' && requestedTool !== 'switch' && requestedTool !== 'eraser') return;
      const tool: Tool = requestedTool;
      state.tool = tool;
      state.pendingTerminal = null;
      if (tool !== 'wire') state.wireDraft = null;
      updateMessage(tool === 'wire'
        ? 'Clique em um terminal para iniciar. Clique na grade para criar quinas e em outro terminal ou fio para concluir.'
        : tool === 'select'
          ? 'Arraste um componente para mover, arraste a partir de um terminal para ligar, ou pressione R para girar.'
          : tool === 'eraser'
            ? 'Passe sobre um fio ou componente e clique para apagar.'
            : `Clique em um espaço vazio da grade para posicionar: ${tool === 'battery' ? 'fonte CC' : tool === 'resistor' ? 'resistor' : 'chave'}.`);
      render();
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = lessons.find((lesson) => lesson.id === button.dataset.preset)?.id;
      if (id) applyPreset(id);
    });
  });
  document.querySelector<HTMLButtonElement>('[data-preset-menu]')?.addEventListener('click', () => {
    const menu = document.querySelector<HTMLDivElement>('#preset-menu');
    const button = document.querySelector<HTMLButtonElement>('[data-preset-menu]');
    if (menu && button) {
      menu.hidden = !menu.hidden;
      button.setAttribute('aria-expanded', String(!menu.hidden));
    }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedOption = Number(button.dataset.option);
      render();
      document.querySelector<HTMLButtonElement>(`[data-option="${state.selectedOption}"]`)?.focus({ preventScroll: true });
    });
  });
  document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
    button.addEventListener('click', () => handleAction(button.dataset.action ?? ''));
  });
  const canvas = document.querySelector<SVGSVGElement>('#circuit-canvas');
  if (canvas) {
    canvas.addEventListener('contextmenu', (event) => {
      if (!(event.target instanceof Element)) return;
      event.preventDefault();
      const component = event.target.closest<SVGGElement>('[data-component-id]');
      if (component?.dataset.componentId) {
        showContextMenu('component', component.dataset.componentId, event.clientX, event.clientY);
        return;
      }
      const wire = event.target.closest<SVGGElement>('[data-wire-id]');
      if (wire?.dataset.wireId) {
        showContextMenu('wire', wire.dataset.wireId, event.clientX, event.clientY);
      }
    });
    canvas.addEventListener('pointerdown', (event) => {
      if (!(event.target instanceof Element)) return;
      state.suppressCanvasClick = false;
      const point = canvasPoint(event);
      if (state.tool === 'select') {
        const wireEndHandle = event.target.closest<SVGElement>('[data-wire-end]');
        if (wireEndHandle?.dataset.wireId) {
          const wireId = wireEndHandle.dataset.wireId;
          const endKind = wireEndHandle.dataset.wireEnd === 'start' ? 'start' : 'end';
          const wire = state.wires.find((item) => item.id === wireId);
          if (wire) {
            event.preventDefault();
            event.stopPropagation();
            const fromPt = wireEndPoint(wire.from);
            const toPt = wireEndPoint(wire.to);
            if (fromPt && toPt) {
              const origRoute = orthogonalRoute(fromPt, toPt, wire.waypoints);
              const detachedPt = endKind === 'start' ? fromPt : toPt;
              if (endKind === 'start') wire.from = { kind: 'point', x: detachedPt.x, y: detachedPt.y };
              else wire.to = { kind: 'point', x: detachedPt.x, y: detachedPt.y };
              pruneJunctions();
              state.wireEdit = {
                wireId: wire.id,
                pointerId: event.pointerId,
                kind: 'endpoint',
                index: endKind === 'start' ? 0 : origRoute.length - 1,
                endpoint: endKind,
                start: point,
                origRoute,
              };
              canvas.setPointerCapture(event.pointerId);
              renderCanvasContents();
              renderAnalysis();
              updateMessage('Arraste a ponta para reconectar a outro terminal ou solte na grade.');
              return;
            }
          }
        }
        const wireWaypointHandle = event.target.closest<SVGElement>('[data-wire-waypoint]');
        if (wireWaypointHandle?.dataset.wireId) {
          const wireId = wireWaypointHandle.dataset.wireId;
          const wpIndex = Number(wireWaypointHandle.dataset.wireWaypoint ?? 0);
          const wire = state.wires.find((item) => item.id === wireId);
          if (wire) {
            const fromPt = wireEndPoint(wire.from);
            const toPt = wireEndPoint(wire.to);
            if (fromPt && toPt) {
              event.preventDefault();
              event.stopPropagation();
              const origRoute = orthogonalRoute(fromPt, toPt, wire.waypoints);
              wire.waypoints = origRoute.slice(1, -1).map((item) => ({ ...item }));
              state.wireEdit = {
                wireId: wire.id,
                pointerId: event.pointerId,
                kind: 'vertex',
                index: wpIndex + 1,
                start: point,
                origRoute,
              };
              canvas.setPointerCapture(event.pointerId);
              return;
            }
          }
        }
        const wireSegment = event.target.closest<SVGElement>('[data-wire-segment-index]');
        const wireEditId = wireSegment?.dataset.wireId ?? wireSegment?.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
        if (wireEditId && (state.selectedWireId === wireEditId || state.selectedWireIds.has(wireEditId)) && wireSegment) {
          const wire = state.wires.find((item) => item.id === wireEditId);
          const fromPt = wire ? wireEndPoint(wire.from) : null;
          const toPt = wire ? wireEndPoint(wire.to) : null;
          if (wire && fromPt && toPt) {
            event.preventDefault();
            event.stopPropagation();
            const origRoute = orthogonalRoute(fromPt, toPt, wire.waypoints);
            const segIndex = Number(wireSegment.dataset.wireSegmentIndex ?? 0);
            const a = origRoute[segIndex];
            const b = origRoute[segIndex + 1];
            const horizontal = a && b ? Math.abs(a.y - b.y) < 1 : true;
            state.wireEdit = {
              wireId: wireEditId,
              pointerId: event.pointerId,
              kind: 'segment',
              index: segIndex,
              start: point,
              origRoute,
              horizontal,
            };
            canvas.setPointerCapture(event.pointerId);
            return;
          }
        }
      }
      const handle = event.target.closest<SVGGElement>('[data-rotate-handle]');
      if (handle) {
        event.preventDefault();
        rotateSelected();
        return;
      }
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && (state.tool === 'select' || state.tool === 'wire')) {
        event.preventDefault();
        if (state.wireDraft) return;
        const startEnd = parseTerminalId(terminal);
        if (!startEnd) return;
        const startPt = wireEndPoint(startEnd) ?? point;
        state.selectedId = startEnd.componentId;
        state.selectedWireId = null;
        state.wireDraft = { from: startEnd, points: [], cursor: startPt, pointerId: event.pointerId, moved: false, bend: 'h' };
        canvas.setPointerCapture(event.pointerId);
        canvas.querySelectorAll('.rotation-handle').forEach((el) => el.remove());
        event.target.closest<SVGGElement>('[data-component-id]')?.classList.add('selected');
        renderInspector();
        updateWirePreviewElement();
        updateMessage('Arraste até outro terminal ou trecho de fio; mova-se pela grade para criar um ponto final.');
        return;
      }
      if (state.tool !== 'select') return;
      const componentGroup = event.target.closest<SVGGElement>('[data-component-id]');
      const id = componentGroup?.dataset.componentId;
      if (id) {
        const component = state.components.find((item) => item.id === id);
        if (!component) return;
        if (event.shiftKey) {
          if (state.selectedIds.has(id)) state.selectedIds.delete(id);
          else state.selectedIds.add(id);
        } else if (!state.selectedIds.has(id)) {
          state.selectedIds.clear();
          state.selectedWireIds.clear();
          state.selectedIds.add(id);
        }
        state.selectedId = state.selectedIds.size === 1 ? id : null;
        state.selectedWireId = null;
        canvas.querySelectorAll('.component.selected').forEach((item) => item.classList.remove('selected'));
        componentGroup.classList.add('selected');
        renderInspector();
        if (event.ctrlKey) {
          state.rotating = { id, pointerId: event.pointerId, start: point, rotated: false };
          canvas.setPointerCapture(event.pointerId);
        } else if (state.selectedIds.size > 1 || state.selectedWireIds.size > 0) {
          state.groupDragging = {
            pointerId: event.pointerId,
            start: point,
            componentIds: [...state.selectedIds],
            wireIds: [...state.selectedWireIds],
            origins: new Map(state.components.filter((item) => state.selectedIds.has(item.id)).map((item) => [item.id, { x: item.x, y: item.y }])),
            wireOrigins: new Map(state.wires.filter((wire) => state.selectedWireIds.has(wire.id)).map((wire) => [wire.id, wire.waypoints.map((item) => ({ ...item }))])),
            wireEndOrigins: new Map(state.wires.filter((wire) => state.selectedWireIds.has(wire.id)).map((wire) => [wire.id, {
              from: wire.from.kind === 'point' ? { x: wire.from.x, y: wire.from.y } : undefined,
              to: wire.to.kind === 'point' ? { x: wire.to.x, y: wire.to.y } : undefined,
            }])),
          };
          canvas.setPointerCapture(event.pointerId);
        } else {
          state.suppressCanvasClick = true;
          state.dragging = { id, pointerId: event.pointerId, offsetX: point.x - component.x, offsetY: point.y - component.y };
          canvas.setPointerCapture(event.pointerId);
        }
        return;
      }
      const wireGroup = event.target.closest<SVGGElement>('[data-wire-id]');
      if (wireGroup?.dataset.wireId) {
        state.suppressCanvasClick = true;
        state.selectedId = null;
        state.selectedWireId = wireGroup.dataset.wireId;
        if (event.shiftKey) {
          if (state.selectedWireIds.has(wireGroup.dataset.wireId)) state.selectedWireIds.delete(wireGroup.dataset.wireId);
          else state.selectedWireIds.add(wireGroup.dataset.wireId);
        } else {
          state.selectedIds.clear();
          state.selectedWireIds.clear();
          state.selectedWireIds.add(wireGroup.dataset.wireId);
        }
        canvas.querySelectorAll('.wire-segment.selected').forEach((item) => item.classList.remove('selected'));
        wireGroup.classList.add('selected');
        renderInspector();
        renderCanvasContents();
        return;
      }
      if (!event.target.closest('[data-component-id]') && !event.target.closest('[data-wire-id]')) {
        state.marquee = { pointerId: event.pointerId, start: point, current: point, additive: event.shiftKey };
        canvas.setPointerCapture(event.pointerId);
        updateMarqueeElement();
      }
    });
    canvas.addEventListener('pointermove', (event) => {
      const point = canvasPoint(event);
      if (state.marquee?.pointerId === event.pointerId) {
        state.marquee.current = point;
        updateMarqueeElement();
      }
      if (state.groupDragging?.pointerId === event.pointerId) {
        const drag = state.groupDragging;
        const dx = snap(point.x - drag.start.x);
        const dy = snap(point.y - drag.start.y);
        for (const [id, origin] of drag.origins) {
          const component = state.components.find((item) => item.id === id);
          if (!component) continue;
          component.x = Math.min(WIDTH - GRID, Math.max(GRID, origin.x + dx));
          component.y = Math.min(HEIGHT - GRID, Math.max(GRID, origin.y + dy));
        }
        for (const [id, points] of drag.wireOrigins) {
          const wire = state.wires.find((item) => item.id === id);
          if (!wire) continue;
          wire.waypoints = points.map((item) => ({ x: item.x + dx, y: item.y + dy }));
          const endOrigin = drag.wireEndOrigins.get(id);
          if (endOrigin?.from && wire.from.kind === 'point') {
            wire.from = { kind: 'point', x: endOrigin.from.x + dx, y: endOrigin.from.y + dy };
          }
          if (endOrigin?.to && wire.to.kind === 'point') {
            wire.to = { kind: 'point', x: endOrigin.to.x + dx, y: endOrigin.to.y + dy };
          }
          updateWireGeometry(wire);
        }
        for (const componentId of drag.componentIds) {
          const component = state.components.find((item) => item.id === componentId);
          if (component) updateDraggedComponent(component);
        }
      }
      if (state.wireEdit?.pointerId === event.pointerId) {
        const edit = state.wireEdit;
        const wire = state.wires.find((item) => item.id === edit.wireId);
        if (!wire) return;
        if (edit.kind === 'endpoint') {
          const otherEnd = edit.endpoint === 'start' ? wire.to : wire.from;
          const target = findSnapTarget(point, wire.id, otherEnd);
          state.snapTarget = target;
          const nextPt = target ? target.point : point;
          if (edit.endpoint === 'start') wire.from = { kind: 'point', x: nextPt.x, y: nextPt.y };
          else wire.to = { kind: 'point', x: nextPt.x, y: nextPt.y };
          const from = wireEndPoint(wire.from);
          const to = wireEndPoint(wire.to);
          if (from && to) {
            updateWireGeometry(wire, orthogonalRoute(from, to, wire.waypoints));
          }
          updateSnapIndicator(target);
        } else {
          const { route } = computeEditedWireRoute(edit, point, false);
          updateWireGeometry(wire, route);
        }
      }
      if (state.wireDraft?.pointerId === null) {
        const start = wireEndPoint(state.wireDraft.from);
        const target = findSnapTarget(point, undefined, state.wireDraft.from);
        state.snapTarget = target;
        state.wireDraft.cursor = target ? target.point : point;
        if (start && !state.wireDraft.points.length && Math.hypot(point.x - start.x, point.y - start.y) > 8) {
          state.wireDraft.bend = Math.abs(point.x - start.x) >= Math.abs(point.y - start.y) ? 'h' : 'v';
        }
        const preview = canvas.querySelector<SVGPathElement>('.wire-preview');
        if (start && preview) preview.setAttribute('d', makeWirePreviewPath(start, state.wireDraft.cursor, state.wireDraft.points, state.wireDraft.bend));
        updateSnapIndicator(target);
      }
      if (state.wireDraft?.pointerId === event.pointerId) {
        const start = wireEndPoint(state.wireDraft.from);
        if (start && Math.hypot(point.x - start.x, point.y - start.y) > 4) {
          state.wireDraft.moved = true;
          if (!state.wireDraft.points.length) state.wireDraft.bend = Math.abs(point.x - start.x) >= Math.abs(point.y - start.y) ? 'h' : 'v';
        }
        const target = findSnapTarget(point, undefined, state.wireDraft.from);
        state.snapTarget = target;
        state.wireDraft.cursor = target ? target.point : point;
        const preview = canvas.querySelector<SVGPathElement>('.wire-preview');
        if (preview && start) preview.setAttribute('d', makeWirePreviewPath(start, state.wireDraft.cursor, state.wireDraft.points, state.wireDraft.bend));
        updateSnapIndicator(target);
      }
      if (state.rotating?.pointerId === event.pointerId) {
        const rotation = state.rotating;
        if (!rotation.rotated && Math.hypot(point.x - rotation.start.x, point.y - rotation.start.y) >= GRID / 2) {
          rotateComponent(rotation.id);
          rotation.rotated = true;
        }
      }
      if (state.dragging?.pointerId === event.pointerId) {
        const component = state.components.find((item) => item.id === state.dragging?.id);
        if (!component) return;
        component.x = Math.min(WIDTH - GRID, Math.max(GRID, snap(point.x - state.dragging.offsetX)));
        component.y = Math.min(HEIGHT - GRID, Math.max(GRID, snap(point.y - state.dragging.offsetY)));
        updateDraggedComponent(component);
      }
    });
    const stopPointerOperation = (event: PointerEvent): void => {
      if (state.marquee?.pointerId === event.pointerId) {
        if (event.type === 'pointercancel') {
          clearMarquee();
          renderInspector();
          renderCanvasContents();
        } else {
          const marquee = state.marquee;
          const rect = rectForPoints(marquee.start, canvasPoint(event));
          if (!marquee.additive) {
            state.selectedIds.clear();
            state.selectedWireIds.clear();
          }
          for (const component of state.components) {
            if (pointInRect({ x: component.x, y: component.y }, rect)) {
              if (marquee.additive && state.selectedIds.has(component.id)) state.selectedIds.delete(component.id);
              else state.selectedIds.add(component.id);
            }
          }
          for (const wire of state.wires) {
            const from = wireEndPoint(wire.from);
            const to = wireEndPoint(wire.to);
            if (!from || !to) continue;
            const route = orthogonalRoute(from, to, wire.waypoints);
            const crosses = route.slice(0, -1).some((point, index) => segmentIntersectsRect(point, route[index + 1], rect));
            if (crosses) {
              if (marquee.additive && state.selectedWireIds.has(wire.id)) state.selectedWireIds.delete(wire.id);
              else state.selectedWireIds.add(wire.id);
            }
          }
          state.selectedId = state.selectedIds.size === 1 && state.selectedWireIds.size === 0 ? [...state.selectedIds][0] : null;
          state.selectedWireId = state.selectedWireIds.size === 1 && state.selectedIds.size === 0 ? [...state.selectedWireIds][0] : null;
          if (rect.width > 4 || rect.height > 4) state.suppressCanvasClick = true;
          clearMarquee();
          renderInspector();
          renderCanvasContents();
        }
      }
      if (state.groupDragging?.pointerId === event.pointerId) {
        state.groupDragging = null;
        renderInspectorAndAnalysis();
      }
      if (state.wireEdit?.pointerId === event.pointerId) {
        const edit = state.wireEdit;
        state.wireEdit = null;
        state.suppressCanvasClick = true;
        commitWireEdit(edit, canvasPoint(event), event.type === 'pointercancel');
      }
      if (state.wireDraft?.pointerId === event.pointerId) {
        const draft = state.wireDraft;
        const point = canvasPoint(event);
        state.snapTarget = null;
        updateSnapIndicator(null);
        if (event.type === 'pointercancel') {
          state.wireDraft = null;
          removeWirePreviewElement();
          renderCanvasContents();
        } else if (!draft.moved && state.tool === 'wire') {
          draft.pointerId = null;
          draft.cursor = wireEndPoint(draft.from) ?? draft.cursor;
          updateMessage('Fio iniciado. Clique na grade para criar quinas ou em um terminal ou fio para concluir.');
          updateWirePreviewElement();
        } else {
          if (!draft.moved) {
            state.wireDraft = null;
            removeWirePreviewElement();
            renderCanvasContents();
          } else {
            const target = findSnapTarget(point, undefined, draft.from);
            if (target) {
              finishWireDraft(target.end);
            } else {
              const wireHit = findWireSegmentTarget(point);
              if (wireHit) {
                const junctionEnd = splitWireAtPoint(wireHit.wireId, point);
                if (junctionEnd) finishWireDraft(junctionEnd);
                else finishWireAtCanvas(point);
              } else {
                finishWireAtCanvas(point);
              }
            }
          }
        }
        state.suppressCanvasClick = event.type === 'pointercancel' || draft.moved;
      }
      if (state.dragging?.pointerId === event.pointerId) {
        state.dragging = null;
        renderInspector();
        renderAnalysis();
      }
      if (state.rotating?.pointerId === event.pointerId) state.rotating = null;
      if (event.type === 'pointercancel') state.suppressCanvasClick = false;
    };
    canvas.addEventListener('pointerup', stopPointerOperation);
    canvas.addEventListener('pointercancel', stopPointerOperation);
    canvas.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      if (state.suppressCanvasClick) {
        state.suppressCanvasClick = false;
        return;
      }
      if (state.tool === 'eraser') {
        const wireId = event.target.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
        if (wireId) {
          state.wires = state.wires.filter((wire) => wire.id !== wireId);
          pruneJunctions();
          state.selectedWireId = null;
          state.selectedWireIds.delete(wireId);
          updateMessage('Fio apagado pela borracha.');
          renderInspectorAndAnalysis();
          return;
        }
        const componentId = event.target.closest<SVGGElement>('[data-component-id]')?.dataset.componentId;
        if (componentId) {
          state.selectedId = componentId;
          deleteSelected();
          return;
        }
        updateMessage('A borracha apaga um fio ou componente. Clique sobre o item desejado.');
        return;
      }
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && state.wireDraft?.pointerId === null) {
        const end = parseTerminalId(terminal);
        if (!end || wireEndEquals(end, state.wireDraft.from)) return;
        finishWireDraft(end);
        return;
      }
      if (terminal && state.tool === 'wire') {
        connectTerminal(terminal);
        return;
      }
      if (state.wireDraft && state.wireDraft.pointerId === null) {
        const point = canvasPoint(event);
        const target = findSnapTarget(point, undefined, state.wireDraft.from);
        if (target) {
          finishWireDraft(target.end);
          return;
        }
        const wireId = event.target.closest<SVGElement>('[data-wire-id]')?.dataset.wireId;
        if (wireId) {
          const junctionEnd = splitWireAtPoint(wireId, point);
          if (junctionEnd) finishWireDraft(junctionEnd);
          return;
        }
        const start = wireEndPoint(state.wireDraft.from);
        if (start && Math.hypot(point.x - start.x, point.y - start.y) < 16) return;
        const vertex = { x: snap(point.x), y: snap(point.y) };
        state.wireDraft.points.push(vertex);
        state.wireDraft.cursor = vertex;
        updateMessage('Quina fixada. Continue pela grade ou selecione um terminal ou fio para concluir.');
        renderCanvasContents();
        return;
      }
      const wireId = event.target.closest<SVGElement>('[data-wire-id]')?.dataset.wireId;
      if (wireId && state.tool === 'select') {
        state.selectedId = null;
        state.selectedWireId = wireId;
        state.selectedIds.clear();
        state.selectedWireIds.clear();
        state.selectedWireIds.add(wireId);
        renderInspector();
        renderCanvasContents();
        return;
      }
      if (event.target.closest('[data-component-id]')) return;
      if (state.tool === 'wire') {
        if (state.wireDraft) {
          const point = canvasPoint(event);
          const vertex = { x: snap(point.x), y: snap(point.y) };
          state.wireDraft.points.push(vertex);
          state.wireDraft.cursor = vertex;
          updateMessage('Quina fixada. Clique em outro terminal ou fio para concluir o traçado.');
          renderCanvasContents();
        } else {
          const point = canvasPoint(event);
          const target = findSnapTarget(point);
          const wire = target?.wireId ? state.wires.find((item) => item.id === target.wireId) : undefined;
          if (wire && target?.end.kind === 'point') {
            const startFree = wire.from.kind === 'point' && Math.hypot(wire.from.x - target.end.x, wire.from.y - target.end.y) <= 1 && isFreeWireEndpoint(wire.id, 'start');
            const endFree = wire.to.kind === 'point' && Math.hypot(wire.to.x - target.end.x, wire.to.y - target.end.y) <= 1 && isFreeWireEndpoint(wire.id, 'end');
            if (startFree || endFree) {
              state.wireDraft = {
                from: target.end,
                points: [],
                cursor: target.point,
                pointerId: null,
                moved: false,
                bend: 'h',
                continueWireId: wire.id,
                continueEnd: startFree ? 'start' : 'end',
              };
              updateMessage('Fio livre encontrado. Continue o traçado até outro ponto ou terminal.');
              renderCanvasContents();
              return;
            }
          }
          updateMessage('Clique em um terminal ou em uma ponta livre de fio para iniciar o traçado.');
        }
        return;
      }
      if (state.tool === 'battery' || state.tool === 'resistor' || state.tool === 'switch') {
        addComponent(state.tool, canvasPoint(event));
        return;
      }
      state.selectedId = null;
      state.selectedWireId = null;
      state.selectedIds.clear();
      state.selectedWireIds.clear();
      renderInspector();
      renderCanvasContents();
    });
    canvas.addEventListener('keydown', (event) => {
      if ((event.key !== 'Enter' && event.key !== ' ') || !(event.target instanceof Element)) return;
      if (event.target.closest('[data-rotate-handle]')) {
        event.preventDefault();
        rotateSelected();
        return;
      }
      const terminal = event.target.closest<SVGGElement>('[data-terminal]')?.dataset.terminal;
      if (terminal && state.tool === 'wire') {
        event.preventDefault();
        connectTerminal(terminal);
        return;
      }
      if (state.tool !== 'select') return;
      const wireGroup = event.target.closest<SVGGElement>('[data-wire-id]');
      if (wireGroup?.dataset.wireId) {
        event.preventDefault();
        state.selectedId = null;
        state.selectedWireId = wireGroup.dataset.wireId;
        state.selectedIds.clear();
        state.selectedWireIds.clear();
        state.selectedWireIds.add(wireGroup.dataset.wireId);
        renderInspector();
        renderCanvasContents();
        return;
      }
      const componentGroup = event.target.closest<SVGGElement>('[data-component-id]');
      if (componentGroup?.dataset.componentId) {
        event.preventDefault();
        state.selectedId = componentGroup.dataset.componentId;
        state.selectedWireId = null;
        state.selectedIds.clear();
        state.selectedWireIds.clear();
        state.selectedIds.add(componentGroup.dataset.componentId);
        renderInspector();
        renderCanvasContents();
      }
    });
    canvas.addEventListener('dblclick', (event) => {
      if (!(event.target instanceof Element)) return;
      const wireSegment = event.target.closest<SVGElement>('[data-wire-segment-index]');
      const wireId = wireSegment?.dataset.wireId ?? wireSegment?.closest<SVGGElement>('[data-wire-id]')?.dataset.wireId;
      if (wireSegment && wireId) {
        const wire = state.wires.find((item) => item.id === wireId);
        if (!wire) return;
        const from = wireEndPoint(wire.from);
        const to = wireEndPoint(wire.to);
        if (!from || !to) return;
        const route = orthogonalRoute(from, to, wire.waypoints);
        const index = Number(wireSegment.dataset.wireSegmentIndex ?? 0);
        const first = route[index];
        const second = route[index + 1];
        if (!first || !second) return;
        const point = canvasPoint(event);
        const snappedX = snap(point.x);
        const snappedY = snap(point.y);
        if (Math.abs(second.y - first.y) < 1) {
          route.splice(index + 1, 0, { x: snappedX, y: first.y - GRID }, { x: snappedX, y: first.y });
        } else {
          route.splice(index + 1, 0, { x: first.x - GRID, y: snappedY }, { x: first.x, y: snappedY });
        }
        wire.waypoints = route.slice(1, -1);
        state.selectedWireId = wireId;
        state.selectedWireIds.clear();
        state.selectedWireIds.add(wireId);
        updateMessage('Novo canto adicionado ao fio.');
        renderInspectorAndAnalysis();
        return;
      }
      const componentId = event.target.closest<SVGGElement>('[data-component-id]')?.dataset.componentId;
      if (!componentId) return;
      state.selectedId = componentId;
      state.selectedWireId = null;
      rotateComponent(componentId);
    });
  }
}

function renderInspectorMeasurements(component: Component): void {
  const inspector = document.querySelector<HTMLDivElement>('#component-inspector');
  const currentInput = inspector?.querySelector<HTMLInputElement>('[data-property="value"]');
  if (currentInput && document.activeElement !== currentInput) currentInput.value = String(component.value);
  const analysis = getAnalysis();
  const reading = analysis.readings.get(component.id);
  const measurements = inspector?.querySelectorAll<HTMLElement>('.measurement strong');
  if (component.type === 'resistor' && measurements?.length === 2) {
    measurements[0].textContent = reading ? `${formatNumber(reading.voltage)} V` : 'sem malha energizada';
    measurements[1].textContent = reading ? `${formatCurrent(Math.abs(reading.current))} ${reading.current >= 0 ? 'a → b' : 'b → a'}` : '—';
  }
  if (component.type === 'battery' && measurements?.length === 1) {
    const current = analysis.batteryCurrents.get(component.id);
    measurements[0].textContent = current === undefined ? '—' : formatCurrent(Math.abs(current));
  }
}

function projectToSegment(point: Point, from: Point, to: Point): { point: Point; distance: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared));
  const projected = { x: from.x + ratio * dx, y: from.y + ratio * dy };
  return { point: projected, distance: Math.hypot(point.x - projected.x, point.y - projected.y) };
}

function splitWireAtPoint(wireId: string, point: Point): WireEnd | null {
  const wire = state.wires.find((item) => item.id === wireId);
  if (!wire) return null;
  const from = wireEndPoint(wire.from);
  const to = wireEndPoint(wire.to);
  if (!from || !to) return null;
  const route = orthogonalRoute(from, to, wire.waypoints);
  let best: { point: Point; distance: number; index: number } | null = null;
  for (let index = 1; index < route.length; index++) {
    const projection = projectToSegment(point, route[index - 1], route[index]);
    if (!best || projection.distance < best.distance) best = { ...projection, index };
  }
  if (!best || best.distance > 20) return null;
  if (Math.hypot(best.point.x - from.x, best.point.y - from.y) < 2) return wire.from;
  if (Math.hypot(best.point.x - to.x, best.point.y - to.y) < 2) return wire.to;

  const junctionPt = { x: Math.round(best.point.x), y: Math.round(best.point.y) };
  const junctionEnd: WireEnd = { kind: 'point', x: junctionPt.x, y: junctionPt.y };
  if (!state.junctions.some((j) => Math.hypot(j.x - junctionPt.x, j.y - junctionPt.y) <= 2)) {
    state.junctions.push({ id: `junction-${state.nextId++}`, x: junctionPt.x, y: junctionPt.y });
  }
  const before = simplifyOrthogonalPoints([from, ...route.slice(1, best.index), junctionPt]).slice(1, -1);
  const after = simplifyOrthogonalPoints([junctionPt, ...route.slice(best.index, -1), to]).slice(1, -1);
  state.wires = state.wires.filter((item) => item.id !== wireId);
  state.wires.push(
    { id: wireId, from: wire.from, to: junctionEnd, waypoints: before },
    { id: `wire-${state.nextId++}`, from: junctionEnd, to: wire.to, waypoints: after },
  );
  return junctionEnd;
}

function finishWireDraft(target: WireEnd): void {
  const draft = state.wireDraft;
  if (!draft || wireEndEquals(target, draft.from)) return;
  let resolvedTarget = target;
  const snapWireId = state.snapTarget?.wireId;
  if (snapWireId && target.kind === 'point') {
    const wire = state.wires.find((item) => item.id === snapWireId);
    const isExistingEndpoint = wire && (
      (wire.from.kind === 'point' && Math.hypot(wire.from.x - target.x, wire.from.y - target.y) <= 1)
      || (wire.to.kind === 'point' && Math.hypot(wire.to.x - target.x, wire.to.y - target.y) <= 1));
    if (!isExistingEndpoint) {
      const split = splitWireAtPoint(snapWireId, target);
      if (split) resolvedTarget = split;
    }
  }
  if (draft.continueWireId) {
    const wire = state.wires.find((item) => item.id === draft.continueWireId);
    if (wire) {
      if (draft.continueEnd === 'start') {
        const oldFrom = wire.from;
        wire.from = resolvedTarget;
        wire.waypoints = [...draft.points].reverse().concat(
          wireEndPoint(oldFrom) ? [wireEndPoint(oldFrom)!] : [],
          wire.waypoints,
        );
      } else {
        wire.to = resolvedTarget;
        wire.waypoints = [...wire.waypoints, ...draft.points];
      }
      state.wireDraft = null;
      state.snapTarget = null;
      pruneJunctions();
      updateMessage('Fio existente estendido. Nós e medidas atualizados.');
      renderInspectorAndAnalysis();
      return;
    }
  }
  const duplicate = state.wires.some((wire) =>
    (wireEndEquals(wire.from, draft.from) && wireEndEquals(wire.to, resolvedTarget))
    || (wireEndEquals(wire.to, draft.from) && wireEndEquals(wire.from, resolvedTarget)));
  if (duplicate) {
    state.wireDraft = null;
    state.snapTarget = null;
    updateMessage('Esses pontos já estão conectados por um fio.');
    renderCanvasContents();
    return;
  }
  const from = wireEndPoint(draft.from);
  const to = wireEndPoint(resolvedTarget);
  if (!from || !to) return;
  const waypoints = [...draft.points];
  if (waypoints.length === 0 && Math.abs(from.x - to.x) > 1 && Math.abs(from.y - to.y) > 1) {
    waypoints.push(draft.bend === 'h' ? { x: to.x, y: from.y } : { x: from.x, y: to.y });
  }
  state.wires.push({ id: `wire-${state.nextId++}`, from: draft.from, to: resolvedTarget, waypoints });
  state.wireDraft = null;
  state.snapTarget = null;
  state.pendingTerminal = null;
  state.selectedWireId = null;
  updateMessage('Fio conectado. Os nós e as medidas foram atualizados.');
  renderCanvasContents();
  renderInspector();
  renderAnalysis();
}

function finishWireAtCanvas(point: Point): void {
  const draft = state.wireDraft;
  if (!draft || draft.pointerId === null) return;
  const snapped = {
    x: Math.min(WIDTH - GRID, Math.max(GRID, snap(point.x))),
    y: Math.min(HEIGHT - GRID, Math.max(GRID, snap(point.y))),
  };
  const from = wireEndPoint(draft.from);
  if (draft.points.length === 0 && from && Math.hypot(snapped.x - from.x, snapped.y - from.y) < 1) {
    state.wireDraft = null;
    state.snapTarget = null;
    renderCanvasContents();
    return;
  }
  const endPoint: WireEnd = { kind: 'point', x: snapped.x, y: snapped.y };
  const waypoints = [...draft.points];
  if (from && waypoints.length === 0 && Math.abs(from.x - snapped.x) > 1 && Math.abs(from.y - snapped.y) > 1) {
    waypoints.push(draft.bend === 'h' ? { x: snapped.x, y: from.y } : { x: from.x, y: snapped.y });
  }
  state.wires.push({ id: `wire-${state.nextId++}`, from: draft.from, to: endPoint, waypoints });
  state.wireDraft = null;
  state.snapTarget = null;
  updateMessage('Trecho de fio finalizado em um ponto livre na grade.');
  renderInspectorAndAnalysis();
}

function connectTerminal(terminal: string): void {
  const end = parseTerminalId(terminal);
  if (!end) return;
  if (!state.wireDraft) {
    const point = wireEndPoint(end);
    if (!point) return;
    state.wireDraft = { from: end, points: [], cursor: point, pointerId: null, moved: false, bend: 'h' };
    updateMessage('Fio iniciado. Clique na grade para criar quinas ou em outro terminal para concluir.');
    renderCanvasContents();
    return;
  }
  finishWireDraft(end);
}

function handleCommand(command: string): void {
  const component = state.components.find((item) => item.id === state.selectedId);
  if (command === 'clear') clearCircuit();
  if (command === 'rotate') rotateSelected();
  if (command === 'delete') deleteSelected();
  if (command === 'delete-wire' && (state.selectedWireId || state.selectedWireIds.size > 0)) {
    const ids = state.selectedWireIds.size > 0 ? [...state.selectedWireIds] : state.selectedWireId ? [state.selectedWireId] : [];
    state.wires = state.wires.filter((wire) => !ids.includes(wire.id));
    ids.forEach((id) => state.selectedWireIds.delete(id));
    pruneJunctions();
    state.selectedWireId = null;
    updateMessage('Fio removido.');
    renderInspectorAndAnalysis();
  }
  if (command === 'toggle-switch' && component?.type === 'switch') {
    component.closed = !component.closed;
    updateMessage(`${componentName(component)} ${component.closed ? 'fechada' : 'aberta'}. A análise foi atualizada.`);
    renderInspectorAndAnalysis();
  }
}

function handleAction(action: string): void {
  if (action === 'next-slide' || action === 'previous-slide') {
    const current = state.slideIndex[state.lesson];
    const last = lessonSlides[state.lesson].length - 1;
    state.slideIndex[state.lesson] = action === 'next-slide'
      ? Math.min(last, current + 1)
      : Math.max(0, current - 1);
    render();
    document.querySelector<HTMLElement>('.slides-header h2')?.focus({ preventScroll: true });
  }
  if (action === 'check' && state.selectedOption >= 0 && !state.checked) {
    const question = currentQuestion();
    state.answeredQuestions[state.lesson].add(state.questionIndex[state.lesson]);
    if (state.selectedOption === question.answer) {
      state.correctQuestions[state.lesson].add(state.questionIndex[state.lesson]);
    }
    state.checked = true;
    render();
    document.querySelector<HTMLElement>('.feedback')?.focus({ preventScroll: true });
  }
  if (action === 'next-question' && state.checked) {
    const questionIndex = state.questionIndex[state.lesson];
    if (questionIndex < QUESTIONS_PER_MODULE - 1) {
      state.questionIndex[state.lesson] = questionIndex + 1;
    } else {
      if (!isModuleComplete(state.lesson)) return;
      const currentIndex = lessons.findIndex((lesson) => lesson.id === state.lesson);
      if (currentIndex === lessons.length - 1) {
        state.screen = 'summary';
      } else {
        const nextLesson = lessons[currentIndex + 1];
        state.lesson = nextLesson.id;
        state.guidedPhase = 'study';
        resetCircuitModel();
      }
    }
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'start-guided') {
    state.lesson = lessons.find((lesson) => !isModuleComplete(lesson.id))?.id ?? lessons[0].id;
    state.screen = 'guided';
    state.guidedPhase = 'study';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'begin-exploration' && isStudyComplete(currentLesson())) {
    resetCircuitModel();
    state.screen = 'guided';
    state.guidedPhase = 'exploration';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'ready-for-questions' && state.guidedPhase === 'exploration' && isExplorationComplete(currentLesson())) {
    state.screen = 'guided';
    state.guidedPhase = 'practice';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'open-sandbox') {
    resetCircuitModel();
    state.screen = 'sandbox';
    state.selectedOption = -1;
    state.checked = false;
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'back-guided') {
    resetCircuitModel();
    state.screen = 'guided';
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'home') {
    state.screen = 'welcome';
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'restart-guided') {
    state.lesson = lessons[0].id;
    state.screen = 'guided';
    state.guidedPhase = 'study';
    state.slideIndex = { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 };
    state.questionIndex = { ohm: 0, series: 0, parallel: 0, kirchhoff: 0 };
    state.answeredQuestions = { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() };
    state.correctQuestions = { ohm: new Set(), series: new Set(), parallel: new Set(), kirchhoff: new Set() };
    state.selectedOption = -1;
    state.checked = false;
    resetCircuitModel();
    render();
    document.querySelector<HTMLElement>('[data-screen-heading]')?.focus({ preventScroll: true });
  }
  if (action === 'sources') {
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal) modal.hidden = false;
    document.querySelector<HTMLButtonElement>('.modal-close')?.focus();
  }
  if (action === 'close-modal') {
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal) modal.hidden = true;
    document.querySelector<HTMLButtonElement>('[data-action="sources"]')?.focus();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeContextMenu();
  if (event.key === 'Tab' && state.wireDraft) {
    event.preventDefault();
    state.wireDraft.bend = state.wireDraft.bend === 'h' ? 'v' : 'h';
    const start = wireEndPoint(state.wireDraft.from);
    if (start) {
      const preview = document.querySelector<SVGPathElement>('#circuit-layer .wire-preview');
      preview?.setAttribute('d', makeWirePreviewPath(start, state.wireDraft.cursor, state.wireDraft.points, state.wireDraft.bend));
    }
  }
  if (event.key === 'Escape') {
    if (state.marquee) {
      clearMarquee();
      renderCanvasContents();
    }
    const modal = document.querySelector<HTMLDivElement>('#about-modal');
    if (modal && !modal.hidden) modal.hidden = true;
    if (state.pendingTerminal) {
      state.pendingTerminal = null;
      updateMessage('Conexão cancelada.');
      renderCanvasContents();
    }
    if (state.wireDraft) {
      state.wireDraft = null;
      state.snapTarget = null;
      state.pendingTerminal = null;
      updateSnapIndicator(null);
      updateMessage('Traçado de fio cancelado.');
      renderCanvasContents();
    }
  }
  if ((event.key === 'Delete' || event.key === 'Backspace') && !(event.target instanceof HTMLInputElement)) {
    event.preventDefault();
    deleteSelected();
  }
  if ((event.key === 'r' || event.key === 'R') && !event.ctrlKey && !event.altKey && !event.metaKey && !(event.target instanceof HTMLInputElement) && state.selectedId && document.querySelector('#circuit-canvas')) {
    event.preventDefault();
    rotateSelected();
  }
});

document.addEventListener('pointerdown', (event) => {
  const menu = document.querySelector<HTMLDivElement>('#circuit-context-menu');
  if (menu && !menu.hidden && event.target instanceof Node && !menu.contains(event.target)) closeContextMenu();
});

document.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof Element) {
    const command = target.closest<HTMLButtonElement>('[data-command]');
    if (command) {
      handleCommand(command.dataset.command ?? '');
      return;
    }
  }
  const modal = document.querySelector<HTMLDivElement>('#about-modal');
  if (target === modal && modal) modal.hidden = true;
});

window.addEventListener('blur', () => {
  if (state.marquee) clearMarquee();
});

document.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.dataset.property !== 'value') return;
  const component = state.components.find((item) => item.id === state.selectedId);
  const value = Number(input.value);
  if (!component || !Number.isFinite(value) || value <= 0) {
    updateMessage('Informe um valor maior que zero para continuar a simulação.');
    return;
  }
  component.value = normalizeComponentValue(component, value);
  renderCanvasContents();
  renderAnalysis();
  renderInspectorMeasurements(component);
});

document.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.dataset.property !== 'value') return;
  const component = state.components.find((item) => item.id === state.selectedId);
  if (!component) return;
  const value = Number(input.value);
  if (!Number.isFinite(value) || value <= 0) {
    input.value = String(component.value);
    return;
  }
  component.value = normalizeComponentValue(component, value);
  input.value = String(component.value);
  renderCanvasContents();
  renderAnalysis();
  renderInspectorMeasurements(component);
});

render();
