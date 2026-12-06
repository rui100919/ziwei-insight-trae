/**
 * 演示模式：未配置 Supabase 密钥时自动启用。
 * 用浏览器本地存储模拟登录态与报告，排盘仍由真实引擎计算，
 * 解读文案由本地模板生成（不调用 AI）。仅用于产品预览。
 */

import { plainOf, parseSiHua, NO_MAJOR, type StarPlain } from '@/lib/star-language';
import { composeCaveats } from '@/lib/caveats';
import type { Lang } from '@/lib/i18n';

// 时间来源元数据（与 lib/engine 的 TimeStatus 同形；这里内联以避免把排盘算法打进客户端包）。
type TimeStatus = 'unknown' | 'clock' | 'corrected';

export const DEMO = 'demo' as const;

export function isDemoMode(): boolean {
  return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

const K_USER = 'zw-demo-user';
const K_REPORTS = 'zw-demo-reports';
const K_ENTITLEMENT = 'zw-demo-entitlement';
const K_PROFILES = 'zw-demo-birth-profiles';
const K_USER_PROFILE = 'zw-demo-profile';

export type DemoUser = { id: string; email?: string; phone?: string };

/** 可复用的出生档案，对齐 schema.sql 的 birth_profiles 表字段。 */
export type DemoBirthProfile = {
  id: string;
  label: string;
  birthDate: string;
  birthTime: string;
  timeKnown: boolean;
  birthPlace: string;
  timezone: string;
  longitude: string;
  gender: 'male' | 'female';
  createdAt: string;
};

/** 用户可编辑的基本资料（昵称、偏好语言、注册时间）。 */
export type DemoUserProfile = {
  displayName: string;
  preferredLanguage: Lang;
  memberSince: string;
};

export type DemoReport = {
  id: string;
  language: string;
  report_type: string;
  created_at: string;
  content: {
    overview: string;
    personality: string;
    strengths: string;
    caveats: string;
  };
  chart?: unknown;
  /** 命盘缓存键：同一份出生资料再次提交时，直接复用这份报告。 */
  cacheKey?: string;
  /** 生成这份报告所用的出生档案快照，用于列表摘要与报告页标注。 */
  profile?: {
    label: string; birthDate: string; birthTime: string; birthPlace: string;
    timezone: string; timeKnown: boolean;
    /** 经度与性别随快照带回，匿名报告页跳注册时用来还原同一份排盘输入。 */
    longitude?: string;
    gender?: 'male' | 'female';
  };
  /** 匿名访客的节选报告：正文只有前两段，报告页据此插入注册引导。 */
  teaser?: boolean;
};

/** 演示账号预置的两份出生档案，对应参考产品的 My Chart / Mum。 */
function seedBirthProfiles(): DemoBirthProfile[] {
  return [
    {
      id: 'demo-profile-chart',
      label: 'My Chart',
      birthDate: '1990-05-17',
      birthTime: '14:30',
      timeKnown: true,
      birthPlace: 'Kuala Lumpur',
      timezone: 'Asia/Kuala_Lumpur',
      longitude: '101.69',
      gender: 'female',
      createdAt: '2026-11-17T00:00:00.000Z',
    },
    {
      id: 'demo-profile-mum',
      label: 'Mum',
      birthDate: '1962-08-03',
      birthTime: '12:00',
      timeKnown: false,
      birthPlace: 'London',
      timezone: 'Europe/London',
      longitude: '-0.13',
      gender: 'female',
      createdAt: '2026-11-17T00:00:01.000Z',
    },
  ];
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const demoStore = {
  getUser: (): DemoUser | null => read<DemoUser | null>(K_USER, null),
  setUser: (user: DemoUser) => write(K_USER, user),
  clearUser: () => write(K_USER, null),

  getReports: (): DemoReport[] => read<DemoReport[]>(K_REPORTS, []),
  addReport: (report: DemoReport) => {
    const all = read<DemoReport[]>(K_REPORTS, []);
    write(K_REPORTS, [report, ...all]);
  },
  deleteReport: (id: string) => {
    write(K_REPORTS, read<DemoReport[]>(K_REPORTS, []).filter((r) => r.id !== id));
  },
  getReport: (id: string): DemoReport | null =>
    read<DemoReport[]>(K_REPORTS, []).find((r) => r.id === id) ?? null,
  /** 同一命盘 + 同一语言已有基础解读时返回它，避免重复生成与重复扣额度。 */
  findReportByCacheKey: (cacheKey: string, language: string): DemoReport | null =>
    read<DemoReport[]>(K_REPORTS, []).find(
      (r) => r.cacheKey === cacheKey
        && r.language === language
        && (r.report_type ?? 'basic') === 'basic',
    ) ?? null,

  getEntitlement: (): { status: 'available' | 'reserved' | 'consumed' } =>
    read(K_ENTITLEMENT, { status: 'available' as const }),
  consumeEntitlement: () => write(K_ENTITLEMENT, { status: 'consumed' }),
  resetEntitlement: () => write(K_ENTITLEMENT, { status: 'available' }),

  // 出生档案：首次访问时写入两份预置资料，之后完全由用户增删改。
  getBirthProfiles: (): DemoBirthProfile[] => {
    if (typeof window === 'undefined') return seedBirthProfiles();
    const raw = window.localStorage.getItem(K_PROFILES);
    if (raw === null) {
      const seeded = seedBirthProfiles();
      write(K_PROFILES, seeded);
      return seeded;
    }
    try { return JSON.parse(raw) as DemoBirthProfile[]; } catch { return seedBirthProfiles(); }
  },
  addBirthProfile: (profile: DemoBirthProfile) => {
    write(K_PROFILES, [...demoStore.getBirthProfiles(), profile]);
  },
  deleteBirthProfile: (id: string) => {
    write(K_PROFILES, demoStore.getBirthProfiles().filter((p) => p.id !== id));
  },
  getBirthProfile: (id: string): DemoBirthProfile | null =>
    demoStore.getBirthProfiles().find((p) => p.id === id) ?? null,

  // 用户资料（昵称 / 偏好语言 / 注册时间）
  getUserProfile: (): DemoUserProfile =>
    read<DemoUserProfile>(K_USER_PROFILE, {
      displayName: '',
      preferredLanguage: 'zh',
      memberSince: new Date().toISOString(),
    }),
  setUserProfile: (profile: DemoUserProfile) => write(K_USER_PROFILE, profile),
};

type QueryResult<T> = { data: T | null; error: { message: string } | null };

function query<T>(rows: () => T[]) {
  let filtered = rows();
  const builder: Record<string, unknown> = {
    select() { return builder; },
    eq(column: string, value: unknown) {
      filtered = filtered.filter((r) => (r as Record<string, unknown>)[column] === value);
      return builder;
    },
    order() { return builder; },
    maybeSingle(): Promise<QueryResult<T>> {
      return Promise.resolve({ data: filtered[0] ?? null, error: null });
    },
    single(): Promise<QueryResult<T>> {
      return Promise.resolve({ data: filtered[0] ?? null, error: filtered[0] ? null : { message: 'no rows' } });
    },
    then(resolve: (v: QueryResult<T[]>) => unknown) {
      return Promise.resolve({ data: filtered, error: null }).then(resolve);
    },
  };
  return builder;
}

type ChartFacts = {
  lunarDate?: string;
  fourPillars?: unknown;
  wuxingJu?: string;
  mingPalace?: { branch?: number; name?: string; majorStars?: string[]; siHua?: string[] } | null;
  shenPalace?: { majorStars?: string[] } | null;
  timeNote?: string;
  timeStatus?: TimeStatus;
  hasDST?: boolean;
};

/**
 * 基础解读：把引擎算出的星曜翻译成大白话，不调用 AI、不预测、不判吉凶。
 *
 * variant 决定给多少内容：
 *   - 'demo'（默认）：本地演示环境用，给完整四段，明说「这是演示版」。
 *   - 'preview'：正式环境用，给完整四段，结尾引导解锁完整报告。
 *   - 'teaser'：未登录访客用，只给前两段（总述 + 性格），优势与边界留到注册后。
 */
export function generateDemoReading(facts: ChartFacts, lang: Lang, opts?: { variant?: 'demo' | 'preview' | 'teaser' }) {
  const L = (r: Record<Lang, string>): string => r[lang];

  const majorNames = facts.mingPalace?.majorStars ?? [];
  const starInfos = majorNames.map((n) => plainOf(n)).filter((p): p is StarPlain => Boolean(p));
  const siHuaInfos = (facts.mingPalace?.siHua ?? [])
    .map((raw) => parseSiHua(raw))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // 时间说明：优先用引擎的 timeStatus/hasDST 元数据分支，避免解析多语言 timeNote 文本；
  // 仅当元数据缺失时才回退到中文 timeNote 的旧关键字（兼容旧 facts）。
  const timeStatus: TimeStatus = facts.timeStatus
    ?? (facts.timeNote?.includes('未知') ? 'unknown' : facts.timeNote?.includes('未填经度') ? 'clock' : 'corrected');
  const hasDST = facts.hasDST ?? Boolean(facts.timeNote?.includes('夏令时'));

  const labels = starInfos.map((s) => s[lang].label).join(lang === 'zh' ? '、' : ' + ');
  const traits = starInfos.map((s) => s[lang].traits).join(lang === 'zh' ? '' : ' ');
  const talents = starInfos.map((s) => s[lang].talent).join(lang === 'zh' ? '另外，' : ' ');
  const siHuaText = siHuaInfos
    .map((s) => `${s.star}${lang === 'zh' ? '——' : ' — '}${s.plain[lang]}`)
    .join(lang === 'zh' ? '；' : '; ');
  const period = lang === 'zh' ? '。' : '.';

  const OVERVIEW_STARS: Record<Lang, string> = {
    zh: '你这张盘最突出的关键词是：{labels}。下面用大白话讲讲，这意味着日常里的你大概是什么样。',
    en: 'The standout theme in your chart is {labels}. In everyday terms, here is what that tends to look like.',
    es: 'Lo que más resalta en tu carta es {labels}. En términos cotidianos, así es como suele verse.',
    fr: 'Le thème le plus marquant de votre thème est {labels}. Concrètement, voici à quoi cela ressemble au quotidien.',
    de: 'Das auffälligste Thema in deinem Horoskop ist {labels}. Im Alltag sieht das meist so aus.',
    ja: 'この命盤で最も際立つキーワードは「{labels}」です。日常的な言葉で言うと、それはあなたの普段の姿がどんなものかを示しています。',
    ko: '이 명반에서 가장 두드러진 주제는 ‘{labels}’입니다. 일상의 말로 풀면, 평소 모습이 대체로 이런 식이라는 뜻입니다.',
  };
  const OVERVIEW_NONE: Record<Lang, string> = {
    zh: '你这张盘的核心位置没有落主星。传统上把这类人看作不被一种标签框住——下面是一段大白话的讲法。',
    en: "No major star sits in this palace. Traditionally that's read as someone who isn't boxed into one label — here's a plain-language take on it.",
    es: 'Ninguna estrella principal ocupa esta casa. Tradicionalmente se lee como alguien a quien no se encasilla en una sola etiqueta: aquí va una versión en lenguaje sencillo.',
    fr: 'Aucune étoile majeure ne siège dans cette maison. Traditionnellement, on y voit quelqu’un qui ne se laisse pas enfermer dans une étiquette – voici une version en langage simple.',
    de: 'In diesem Palast sitzt kein Hauptstern. Traditionell wird das als jemand gelesen, der sich nicht in eine Schublade stecken lässt – hier eine schlichte Erklärung dazu.',
    ja: 'この宮に主星はありません。伝統的には、一つのレッテルに縛られない人と見なします——以下は平易な言葉での説明です。',
    ko: '이 명반의 핵심 자리에는 주성이 없습니다. 전통적으로는 하나의 이름표에 가두어지지 않는 사람으로 봅니다. 쉬운 말로 풀면 이렇습니다.',
  };
  const overview = starInfos.length ? L(OVERVIEW_STARS).replace('{labels}', labels) : L(OVERVIEW_NONE);

  const PERSONALITY_STARS: Record<Lang, string> = {
    zh: '{traits}这些是从星曜翻成的性格倾向，不是给你贴的标签——你身上大概率不止这一面。',
    en: '{traits} Think of this as a gentle description of tendencies, not a fixed definition of who you are.',
    es: '{traits} Tómalo como una descripción suave de tendencias, no como una definición fija de quién eres.',
    fr: '{traits} Considérez cela comme une douce description de tendances, non comme une définition figée de qui vous êtes.',
    de: '{traits} Sieh das als sanfte Beschreibung von Tendenzen, nicht als feste Definition deiner Person.',
    ja: '{traits}これらは星曜から読み取った性格の傾向であり、あなたに貼られたレッテルではありません——あなたにはきっとこの一面だけではない姿があります。',
    ko: '{traits} 이런 성향을 부드럽게 풀어 쓴 설명일 뿐, 고객님이 어떤 사람인지에 대한 고정된 정의는 아닙니다.',
  };
  const PERSONALITY_NONE_SUFFIX: Record<Lang, string> = {
    zh: '这同样只是一个观察角度，不是对你的定义。',
    en: ' Again, this is a starting point for reflection, not a definition.',
    es: ' Igualmente, esto es solo un punto de observación, no una definición sobre ti.',
    fr: ' Là encore, ce n’est qu’un angle d’observation, pas une définition de vous.',
    de: ' Auch das ist nur ein Beobachtungswinkel, keine Definition von dir.',
    ja: ' これも一つの見方に過ぎず、あなたを定義づけるものではありません。',
    ko: ' 이것 역시 성찰의 출발점일 뿐, 정의는 아닙니다.',
  };
  const personality = starInfos.length
    ? L(PERSONALITY_STARS).replace('{traits}', traits)
    : NO_MAJOR[lang].traits + L(PERSONALITY_NONE_SUFFIX);

  const STRENGTHS_PREFIX: Record<Lang, string> = {
    zh: '你比较擅长的是：',
    en: 'What tends to come naturally: ',
    es: 'Lo que se te da bien: ',
    fr: 'Ce qui vous vient naturellement : ',
    de: 'Was dir leicht fällt: ',
    ja: 'あなたが比較的得意なのは：',
    ko: '비교적 잘하는 것: ',
  };
  const STRENGTHS_SIHUA: Record<Lang, string> = {
    zh: '盘里还特别标出了：',
    en: ' The chart also highlights: ',
    es: ' La carta también resalta: ',
    fr: ' La carte met aussi en évidence : ',
    de: ' Das Horoskop hebt zudem hervor: ',
    ja: ' さらに命盤では：',
    ko: ' 명반에서 특히 표시된 것: ',
  };
  const strengths = starInfos.length
    ? L(STRENGTHS_PREFIX) + talents + (siHuaInfos.length ? L(STRENGTHS_SIHUA) + siHuaText + period : '')
    : L(STRENGTHS_PREFIX) + NO_MAJOR[lang].talent;

  const CAVEATS_DEMO: Record<Lang, string> = {
    zh: '演示版解读由内置文案生成。',
    en: 'Demo build: readings come from built-in copy.',
    es: 'Versión demo: las lecturas proceden de textos integrados.',
    fr: 'Version démo : les lectures proviennent de textes intégrés.',
    de: 'Demo-Version: Die Deutungen stammen aus eingebauten Texten.',
    ja: 'デモ版のため、解読は組み込みの文章から生成しています。',
    ko: '데모 버전이라 해석은 내장된 문구로 만들어집니다.',
  };
  const CAVEATS_PREVIEW: Record<Lang, string> = {
    zh: '以上是基础解读，由命盘规则直接推演。完整报告会逐宫展开十二宫与十年大限。',
    en: 'That is the basic reading, derived from the chart rules. The full report walks through all twelve palaces and each ten-year period.',
    es: 'Esto es la lectura básica, derivada de las reglas de la carta. El informe completo recorre las doce casas y cada período de diez años.',
    fr: 'Ceci est la lecture de base, issue des règles du thème. Le rapport complet parcourt les douze palais et chaque période de dix ans.',
    de: 'Das ist die Basisdeutung, abgeleitet aus den Regeln des Horoskops. Der Vollbericht geht alle zwölf Paläste und jede Zehnjahresperiode durch.',
    ja: '以上は基礎解読で、命盤の規則から直接導いたものです。完全版レポートでは十二宮と各十年期を順に詳述します。',
    ko: '여기까지가 명반 규칙에서 도출한 기본 해석입니다. 전체 리포트는 열두 궁과 각 10년 대운을 하나씩 차례로 다룹니다.',
  };
  const caveatsSuffix = opts?.variant === 'preview' ? L(CAVEATS_PREVIEW) : L(CAVEATS_DEMO);
  const caveats = composeCaveats(lang, { timeStatus, hasDST }) + caveatsSuffix;

  // 节选：总述 + 性格两段，优势只放第一句（让节选看起来是被截断，而不是没写完），
  // 完整的优势、边界说明与后续引导留到注册后。
  if (opts?.variant === 'teaser') {
    const firstSentence = (text: string) => text.match(/^[^。！？.!?]+[。！？.!?]?/)?.[0] || text;
    const strengthsLead = firstSentence(L(STRENGTHS_PREFIX) + talents);
    const TEASER_NOTE: Record<Lang, string> = {
      zh: '以上是这份基础解读的开头，优势只说到一句。注册后可以看完整版本——完整的优势、需要注意的地方，以及这份解读到哪里为止。仍然免费，也不主动发邮件。',
      en: 'That is the opening of the basic reading; the strengths part stops after one sentence. Sign in to see the rest — the full strengths, the points worth watching, and where this reading ends. Still free, no unprompted email.',
      es: 'Ese es el comienzo de la lectura básica; la parte de fortalezas se corta tras una frase. Regístrate para ver el resto: todas tus fortalezas, lo que conviene vigilar y hasta dónde llega esta lectura. Sigue siendo gratis y sin correos no solicitados.',
      fr: 'Voici le début de la lecture de base ; la partie « points forts » s’arrête après une phrase. Inscrivez-vous pour voir la suite : tous vos points forts, ce qui mérite attention et jusqu’où va cette lecture. Toujours gratuit, sans e-mail non sollicité.',
      de: 'Das ist der Anfang der Basisdeutung; der Teil zu den Stärken endet nach einem Satz. Registriere dich für den Rest: alle Stärken, worauf zu achten ist und wo diese Deutung endet. Weiterhin kostenlos, ohne unaufgeforderte E-Mails.',
      ja: 'ここまでが基礎解読の冒頭で、得意なことは一文だけです。登録すると残り——得意なことの全体、気をつけたい点、この解読がどこまでを扱うか——を読めます。無料のままで、勝手にメールを送ることもありません。',
      ko: '여기까지가 기본 해석의 도입부이며, 강점 부분은 한 문장까지만 나와 있습니다. 로그인하면 나머지를 볼 수 있습니다. 강점 전체와 살펴볼 점, 그리고 이 해석이 어디까지 다루는지까지 확인할 수 있습니다. 여전히 무료이며, 요청하지 않은 메일은 보내지 않습니다.',
    };
    return { overview, personality, strengths: strengthsLead, caveats: L(TEASER_NOTE), teaser: true as const };
  }

  return { overview, personality, strengths, caveats };
}

/** 模拟 supabase-js 的浏览器客户端，接口只覆盖本项目用到的部分。 */
export function createDemoClient() {
  return {
    auth: {
      async getUser() {
        return { data: { user: demoStore.getUser() }, error: null };
      },
      async signUp({ email }: { email?: string }) {
        const user: DemoUser = { id: 'demo-user', email: email || 'demo@example.com' };
        demoStore.setUser(user);
        return { data: { user, session: { access_token: 'demo' } }, error: null };
      },
      async signInWithPassword({ email }: { email?: string }) {
        const user: DemoUser = { id: 'demo-user', email: email || 'demo@example.com' };
        demoStore.setUser(user);
        return { data: { user, session: { access_token: 'demo' } }, error: null };
      },
      async signInWithOtp({ phone }: { phone?: string }) {
        const user: DemoUser = { id: 'demo-user', phone };
        demoStore.setUser(user);
        return { data: {}, error: null };
      },
      async verifyOtp({ phone }: { phone?: string }) {
        const user: DemoUser = { id: 'demo-user', phone };
        demoStore.setUser(user);
        return { data: { user, session: { access_token: 'demo' } }, error: null };
      },
      async signOut() {
        demoStore.clearUser();
        return { error: null };
      },
    },
    from(table: string) {
      if (table === 'reports') return query<DemoReport>(() => demoStore.getReports());
      if (table === 'user_entitlements') {
        return query<{ status: string }>(() => [demoStore.getEntitlement()]);
      }
      if (table === 'birth_profiles') {
        return query<DemoBirthProfile>(() => demoStore.getBirthProfiles());
      }
      if (table === 'profiles') {
        const p = demoStore.getUserProfile();
        return query<Record<string, unknown>>(() => [{
          display_name: p.displayName,
          email: demoStore.getUser()?.email ?? '',
          preferred_language: p.preferredLanguage,
          created_at: p.memberSince,
        }]);
      }
      return query<Record<string, unknown>>(() => []);
    },
    async rpc(name: string, args?: Record<string, unknown>) {
      if (name === 'soft_delete_report') {
        demoStore.deleteReport(String(args?.p_report_id ?? ''));
        return { data: null, error: null };
      }
      return { data: null, error: null };
    },
  };
}
