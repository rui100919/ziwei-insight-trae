'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { demoStore, isDemoMode, type DemoBirthProfile, type DemoReport } from '@/lib/demo';
import { chartCacheKey } from '@/lib/chart-cache';
import { clearChartDraft, readChartDraft, writeChartDraft, type ChartDraft } from '@/lib/chart-draft';
import { CityPicker } from '@/components/CityPicker';
import { cityName, type City } from '@/lib/cities';
import { t, type Lang } from '@/lib/i18n';
import { useLang } from '@/components/LangProvider';
import { Starfield } from '@/components/oriental/Starfield';
import { BRANCH } from '@/components/ChartBoard';
import { candidateChecks } from '@/lib/ziwei/candidate-checks';
import {
  EVENT_KINDS, eventBasis, scoreEvent,
  type EventKind, type EventYearFact,
} from '@/lib/ziwei/event-types';
import { trackEvent, E } from '@/lib/analytics';
import { chartRequestFailure, chartValidationFailure } from '@/lib/chart-funnel';
import { BirthTimeCheck } from '@/components/BirthTimeCheck';
import { TRUST_COPY } from '@/lib/trust-copy';
import Link from 'next/link';

/** 四化的短名。中文/日文沿用「天梁化禄」的写法，其他语言用罗马字或韩文。 */
const HUA_SHORT: Record<Lang, Record<string, string>> = {
  zh: { 禄: '化禄', 权: '化权', 科: '化科', 忌: '化忌' },
  ja: { 禄: '化禄', 权: '化权', 科: '化科', 忌: '化忌' },
  ko: { 禄: '화록', 权: '화권', 科: '화과', 忌: '화기' },
  en: { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' },
  es: { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' },
  fr: { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' },
  de: { 禄: 'Lu', 权: 'Quan', 科: 'Ke', 忌: 'Ji' },
};

/** 中文/日文不用空格也用全角逗号，其余语言用空格与西文逗号。 */
function joinCJK(lang: Lang): { sep: string; space: string } {
  return lang === 'zh' || lang === 'ja' ? { sep: '，', space: '' } : { sep: ', ', space: ' ' };
}

/** 印章文字拆成竖排两行：拉丁按空格拆，中文按字拆（与首页一致）。 */
function sealLines(s: string): string[] {
  return s.includes(' ') ? s.split(' ') : Array.from(s);
}

/** `.rise` 入场动画的内联自定义属性。 */
function d(delay: string): CSSProperties {
  return { '--d': delay } as CSSProperties;
}

const S: Record<Lang, {
  errChooseProfile: string; errPlaceTimezone: string; defaultProfileLabel: string;
  newReadingEyebrow: string; tabSaved: string; tabNew: string; chooseBirthDetails: string;
  timeUnknownNote: string; profileNameLabel: string; profileNamePlaceholder: string;
  saveProfileHint: string; freeNote: string; tzCityMismatch: string;
}> = {
  zh: {
    errChooseProfile: '请选择一份出生资料', errPlaceTimezone: '请填写出生地和时区',
    defaultProfileLabel: '我的命盘', newReadingEyebrow: '新解读',
    tabSaved: '用已保存的资料', tabNew: '填新资料', chooseBirthDetails: '选择出生资料',
    timeUnknownNote: '时辰未定：这份资料暂不出解读，补上出生时间后即可排盘。',
    profileNameLabel: '资料名称（选填）', profileNamePlaceholder: '例如：我的命盘 / 孩子',
    saveProfileHint: '保存这份资料，方便下次直接选用',
    freeNote: '不用注册即可生成基础解读，通常需要一分钟；登录后可保存并解锁完整版。',
    tzCityMismatch: '所选时区与出生城市不一致，真太阳时可能偏差数小时，建议重新选择城市。',
  },
  en: {
    errChooseProfile: 'Please choose a birth profile', errPlaceTimezone: 'Please enter birth place and timezone',
    defaultProfileLabel: 'My Chart', newReadingEyebrow: 'New reading',
    tabSaved: 'Saved profiles', tabNew: 'New details', chooseBirthDetails: 'Birth details',
    timeUnknownNote: 'Hour not set: no reading for this profile until the birth time is added.',
    profileNameLabel: 'Profile name (optional)', profileNamePlaceholder: 'e.g. My Chart / My child',
    saveProfileHint: 'Save these details for next time',
    freeNote: 'No account needed to generate the basic reading, which usually takes a minute. Sign in to save it or unlock the full report.',
    tzCityMismatch: 'The timezone differs from the birth city you picked — the true solar time could be off by hours. Please pick the city again.',
  },
  es: {
    errChooseProfile: 'Selecciona un perfil de nacimiento', errPlaceTimezone: 'Introduce el lugar de nacimiento y la zona horaria',
    defaultProfileLabel: 'Mi carta', newReadingEyebrow: 'Nueva lectura',
    tabSaved: 'Perfiles guardados', tabNew: 'Nuevos datos', chooseBirthDetails: 'Datos de nacimiento',
    timeUnknownNote: 'Hora sin definir: este perfil no tendrá lectura hasta añadir la hora de nacimiento.',
    profileNameLabel: 'Nombre del perfil (opcional)', profileNamePlaceholder: 'p. ej. Mi carta / Mi hijo',
    saveProfileHint: 'Guarda estos datos para usarlos directamente la próxima vez',
    freeNote: 'La lectura básica no necesita cuenta y suele tardar un minuto. Regístrate para guardarla o desbloquear el informe completo.',
    tzCityMismatch: 'La zona horaria no coincide con la ciudad elegida: el tiempo solar verdadero podría desviarse varias horas. Vuelve a elegir la ciudad.',
  },
  fr: {
    errChooseProfile: 'Choisissez un profil de naissance', errPlaceTimezone: 'Saisissez le lieu de naissance et le fuseau horaire',
    defaultProfileLabel: 'Mon thème', newReadingEyebrow: 'Nouvelle lecture',
    tabSaved: 'Profils enregistrés', tabNew: 'Nouvelles données', chooseBirthDetails: 'Données de naissance',
    timeUnknownNote: 'Heure non définie : pas de lecture pour ce profil tant que l’heure de naissance n’est pas ajoutée.',
    profileNameLabel: 'Nom du profil (facultatif)', profileNamePlaceholder: 'ex. Mon thème / Mon enfant',
    saveProfileHint: 'Enregistrez ces données pour les réutiliser la prochaine fois',
    freeNote: 'La lecture de base ne demande aucun compte et prend environ une minute. Inscrivez-vous pour l’enregistrer ou débloquer le rapport complet.',
    tzCityMismatch: 'Le fuseau horaire ne correspond pas à la ville choisie : l’heure solaire vraie peut dériver de plusieurs heures. Choisissez à nouveau la ville.',
  },
  de: {
    errChooseProfile: 'Bitte wähle ein Geburtsprofil', errPlaceTimezone: 'Gib Geburtsort und Zeitzone ein',
    defaultProfileLabel: 'Mein Horoskop', newReadingEyebrow: 'Neue Deutung',
    tabSaved: 'Gespeicherte Profile', tabNew: 'Neue Daten', chooseBirthDetails: 'Geburtsdaten',
    timeUnknownNote: 'Stunde fehlt: Für dieses Profil gibt es keine Deutung, bis die Geburtszeit ergänzt ist.',
    profileNameLabel: 'Profilname (optional)', profileNamePlaceholder: 'z. B. Mein Horoskop / Mein Kind',
    saveProfileHint: 'Diese Daten speichern, um sie beim nächsten Mal direkt auszuwählen',
    freeNote: 'Die Basisdeutung braucht kein Konto und dauert etwa eine Minute. Melde dich an, um sie zu speichern oder den Vollbericht freizuschalten.',
    tzCityMismatch: 'Die Zeitzone passt nicht zur gewählten Geburtsstadt – die wahre Sonnenzeit kann um Stunden abweichen. Bitte wähle die Stadt erneut.',
  },
  ja: {
    errChooseProfile: '出生プロフィールを選択してください', errPlaceTimezone: '出生地とタイムゾーンを入力してください',
    defaultProfileLabel: 'マイ命盤', newReadingEyebrow: '新しい解読',
    tabSaved: '保存済みプロフィール', tabNew: '新しい情報', chooseBirthDetails: '出生情報',
    timeUnknownNote: '時刻が未定のため、出生時刻を補うまでこのプロフィールの解読は行いません。',
    profileNameLabel: 'プロフィール名（任意）', profileNamePlaceholder: '例：マイ命盤 / 子ども',
    saveProfileHint: '次回そのまま使えるよう、この情報を保存する',
    freeNote: '基礎解読は登録なしで生成でき、通常1分ほどかかります。保存や完全版の解除には登録が必要です。',
    tzCityMismatch: '選択したタイムゾーンが出生都市と一致していません。真太陽時が数時間ずれる可能性があるため、都市を選び直してください。',
  },
  ko: {
    errChooseProfile: '출생 정보를 선택해 주세요', errPlaceTimezone: '출생지와 시간대를 입력해 주세요',
    defaultProfileLabel: '내 명반', newReadingEyebrow: '새 해석',
    tabSaved: '저장된 정보', tabNew: '새 정보 입력', chooseBirthDetails: '출생 정보 선택',
    timeUnknownNote: '시간 미정: 출생 시간을 추가하기 전까지는 이 정보로 해석을 생성하지 않습니다.',
    profileNameLabel: '정보 이름 (선택)', profileNamePlaceholder: '예: 내 명반 / 자녀',
    saveProfileHint: '다음에 바로 쓸 수 있도록 이 정보 저장',
    freeNote: '기본 해석은 가입 없이 생성할 수 있고 보통 1분가량 걸립니다. 저장하거나 전체 해석을 잠금 해제하려면 가입이 필요합니다.',
    tzCityMismatch: '선택한 시간대가 출생 도시와 일치하지 않아 진태양시가 몇 시간 어긋날 수 있습니다. 도시를 다시 선택해 주세요.',
  },
};

const PROFILE_NAME: Record<Lang, string> = {
  zh: '姓名', en: 'Name', es: 'Nombre', fr: 'Nom', de: 'Name', ja: 'お名前',
  ko: '이름',
};

/** 时辰未定时 /api/chart/year-facts 返回的「已确定」信息。 */
type TimeFacts = {
  lunarDate: { year: number; month: number; day: number; isLeapMonth: boolean } | null;
  yearPillar: string | null;
  siHua: { hua: string; star: string }[];
  stars: { name: string; branch: number }[];
};

/** 时辰未定时 /api/chart/candidates 返回的候选盘（每个都按对应钟表时间真实排过）。 */
type CandidateStars = { stars: string[]; borrowed: boolean };

type CandidateChart = {
  clock: string;
  hour: number;
  mingBranch: number;
  shenBranch: number;
  wuxingJuName: string;
  mingZhu: string | null;
  shenZhu: string | null;
  mingMajorStars: string[];
  mingBorrowed: boolean;
  shenPalace: string;
  parentsPalace: CandidateStars;
  siblingsPalace: CandidateStars;
};

/** 候选盘时段文案：'00:00' → '00:00–01:59'。 */
function clockWindow(clock: string): string {
  const h = Number(clock.slice(0, 2));
  return `${clock}–${String((h + 1) % 24).padStart(2, '0')}:59`;
}

/** 事件类型 → 文案 key。 */
const EVENT_KEY: Record<EventKind, string> = {
  career: 'eventsCareer',
  job: 'eventsJob',
  study: 'eventsStudy',
  wealth: 'eventsWealth',
  move: 'eventsMove',
  abroad: 'eventsAbroad',
  love: 'eventsLove',
  child: 'eventsChild',
  health: 'eventsHealth',
  family: 'eventsFamily',
};

/** 请求候选盘 / 事件回溯共用的出生资料。 */
type CandidateSource = {
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  timezone: string;
  longitude: number | null;
  gender: 'male' | 'female';
};

export default function NewChartPage({ startUnknown = false }: { startUnknown?: boolean }) {
  const { lang } = useLang();
  const s = S[lang];
  const router = useRouter();
  const zones = useMemo(() => {
    try { return Intl.supportedValuesOf('timeZone'); } catch { return ['Asia/Shanghai', 'Asia/Kuala_Lumpur', 'Europe/London', 'America/New_York']; }
  }, []);

  const [profiles, setProfiles] = useState<DemoBirthProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  // 默认空白表单：只有确认存在「用户自己的」档案时才切到档案模式。
  const [mode, setMode] = useState<'select' | 'new'>('new');

  // 新建档案的表单字段
  const [label, setLabel] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const monthInputRef = useRef<HTMLInputElement>(null);
  const dayInputRef = useRef<HTMLInputElement>(null);
  const [birthTime, setBirthTime] = useState('12:00');
  const [timeKnown, setTimeKnown] = useState(!startUnknown);
  // 时辰未定：只展示不随时辰改变的信息，不生成解读、不进入付费。
  const [timeFacts, setTimeFacts] = useState<TimeFacts | null>(null);
  // 时辰未定：十二个时段的候选盘，供用户并排比对后选定。
  const [candidates, setCandidates] = useState<CandidateChart[] | null>(null);
  // 逐盘核对：用户对每条特征的勾选，键为 `${clock}:${kind}`。
  const [checks, setChecks] = useState<Record<string, 'like' | 'unlike'>>({});
  // 事件回溯：一条时间线，每行「年份 + 事件类型」，最多三条；改动后自动重算。
  const [candidateInput, setCandidateInput] = useState<CandidateSource | null>(null);
  const [timeline, setTimeline] = useState<{ id: string; year: number | ''; kind: EventKind | '' }[]>([
    { id: 'e1', year: '', kind: '' },
  ]);
  const [eventFacts, setEventFacts] = useState<Record<string, EventYearFact[]> | null>(null);
  const [eventBusy, setEventBusy] = useState(false);
  const [eventError, setEventError] = useState('');
  const timeRowRef = useRef<HTMLDivElement>(null);
  const [birthPlace, setBirthPlace] = useState('');
  const [timezone, setTimezone] = useState('Asia/Shanghai');
  const [longitude, setLongitude] = useState('');
  const [cityPicked, setCityPicked] = useState(false);
  // 最近一次从候选里选中的城市时区，用来发现「手动改了时区」的情况。
  const [pickedCityTz, setPickedCityTz] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [saveAsProfile, setSaveAsProfile] = useState(false);
  // /chart/new?full=1：为某位家人直接生成付费完整解读（一人一份，生成即消耗一次权益）。
  const [fullMode, setFullMode] = useState(false);

  // 未登录访客：不跳登录页，直接排盘拿基础解读（报告存本地 localStorage）。
  const [anonymous, setAnonymous] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);

  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState('');
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  // 登录跳转回来后的续跑标记：回填完成后自动提交一次（full 模式不自动提交）。
  const [resumeDraft, setResumeDraft] = useState(false);
  const resumedRef = useRef(false);

  // 生成通常要一分钟：给用户一个可感知的阶段，而不是一个转圈的按钮。
  useEffect(() => {
    if (!busy) { setStage(0); return; }
    setStage(1);
    const t2 = window.setTimeout(() => setStage(2), 3000);
    const t3 = window.setTimeout(() => setStage(3), 9000);
    const t4 = window.setTimeout(() => setStage(4), 22000);
    return () => { window.clearTimeout(t2); window.clearTimeout(t3); window.clearTimeout(t4); };
  }, [busy]);

  // 加载已保存的出生档案（演示/正式）
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('full') === '1') {
      setFullMode(true);
      setMode('new');
    }
    if (isDemoMode()) {
      setAuthResolved(true);
      if (!demoStore.getUser()) demoStore.setUser({ id: 'demo-user', email: 'demo@example.com' });
      const list = demoStore.getBirthProfiles();
      setProfiles(list);
      if (list.length) { setSelectedId(list[0].id); if (!startUnknown) setMode('select'); }
      else setMode('new');
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai');
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      setAuthResolved(true);
      if (!data.user) {
        // 未登录：不拦登录，直接排盘拿基础解读。
        // 默认必须是空白表单——不预选任何档案，也不显示未标注来源的出生资料；
        // 用户自己存过的本机档案仍列在下方，需要时再点选。
        setAnonymous(true);
        setProfiles(demoStore.getBirthProfiles());
        setSelectedId('');
        setMode('new');
        setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai');
        return;
      }
      const { data: rows } = await supabase
        .from('birth_profiles')
        .select('id, label, birth_date, birth_time, birth_time_known, birth_place, timezone, chart_preferences, created_at')
        .order('created_at', { ascending: true });
      const list = (rows ?? []).map((r: Record<string, unknown>) => {
        const prefs = (r.chart_preferences ?? {}) as { gender?: string; longitude?: number | null };
        return {
          id: String(r.id),
          label: String(r.label),
          birthDate: String(r.birth_date),
          birthTime: String(r.birth_time ?? '12:00').slice(0, 5),
          timeKnown: Boolean(r.birth_time_known),
          birthPlace: String(r.birth_place ?? ''),
          timezone: String(r.timezone),
          longitude: prefs.longitude != null ? String(prefs.longitude) : '',
          gender: (prefs.gender === 'female' ? 'female' : 'male') as 'male' | 'female',
          createdAt: String(r.created_at),
        };
      }) as DemoBirthProfile[];
      setProfiles(list);
      if (list.length) { setSelectedId(list[0].id); if (!startUnknown) setMode('select'); }
      else setMode('new');
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai');

      // 刚才因为未登录被弹去登录页：把提交前的表单原样填回来。
      const draft = startUnknown ? null : readChartDraft();
      if (draft) {
        setMode('new');
        setLabel(draft.label);
        setBirthDate(draft.birthDate);
        setBirthTime(draft.birthTime);
        setTimeKnown(draft.timeKnown);
        setBirthPlace(draft.birthPlace);
        setTimezone(draft.timezone);
        setLongitude(draft.longitude);
        setCityPicked(draft.cityPicked);
        setPickedCityTz(draft.pickedCityTz);
        setGender(draft.gender);
        setSaveAsProfile(draft.saveAsProfile);
        // 完整解读生成即消耗权益，登录后只回填、不自动下单。
        setResumeDraft(!draft.full);
      }
    });
  }, [router, startUnknown]);

  function handleCitySelect(city: City) {
    setLongitude(String(city.lon));
    setTimezone(city.tz);
    setPickedCityTz(city.tz);
    setBirthPlace(cityName(city, lang));
    setCityPicked(true);
  }

  function handlePlaceChange(value: string) {
    setBirthPlace(value);
    if (cityPicked) { setCityPicked(false); setLongitude(''); setPickedCityTz(''); }
  }

  /** 跳登录前暂存表单，避免用户回来重新填一遍（登录是当前最大的流失点）。 */
  function saveChartDraft() {
    if (mode !== 'new') return;
    const draft: ChartDraft = {
      mode: 'new', full: fullMode, label, birthDate, birthTime, timeKnown,
      birthPlace, timezone, longitude, cityPicked, pickedCityTz, gender, saveAsProfile,
    };
    writeChartDraft(draft);
  }

  /** 时辰未定：只查「已经能确定」的年 / 月信息与候选盘，不生成任何解读。 */
  async function loadTimeFacts() {
    setTimeFacts(null);
    setCandidates(null);
    setChecks({});
    setTimeline([{ id: 'e1', year: '', kind: '' }]);
    setEventFacts(null);
    setEventError('');
    try {
      if (mode === 'select' && !selectedId) { setError(s.errChooseProfile); return; }
      const saved = mode === 'select' ? selectedProfile : undefined;
      if (!saved) {
        if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) { setError(t(lang, 'birthDateRequired')); return; }
        if (!birthPlace || !timezone) { setError(s.errPlaceTimezone); return; }
        if (!cityPicked && longitude === '') { setError(t(lang, 'chooseCityHint')); return; }
      }
      const source = saved
        ? {
            birthDate: saved.birthDate,
            birthTime: saved.birthTime || '12:00',
            birthPlace: saved.birthPlace,
            timezone: saved.timezone,
            longitude: saved.longitude === '' ? null : Number(saved.longitude),
            gender: saved.gender,
          }
        : {
            birthDate,
            birthTime: birthTime || '12:00',
            birthPlace,
            timezone,
            longitude: longitude === '' ? null : Number(longitude),
            gender,
          };
      // 事件回溯沿用这一份出生资料，保证与候选盘同源。
      setCandidateInput(source);
      const [factsRes, candRes] = await Promise.all([
        fetch('/api/chart/year-facts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...source, lang }),
        }),
        fetch('/api/chart/candidates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...source, lang }),
        }),
      ]);
      const data = await factsRes.json();
      if (!factsRes.ok) {
        setError(data.error === 'RATE_LIMITED' ? t(lang, 'rateLimited') : t(lang, 'errorGeneric'));
        return;
      }
      setTimeFacts(data.facts as TimeFacts);
      // 候选盘是补充信息：取不到也不影响「已确定信息」的展示。
      if (candRes.ok) {
        const candData = await candRes.json();
        setCandidates(candData.candidates as CandidateChart[]);
      }
    } catch {
      setError(t(lang, 'errorGeneric'));
    } finally {
      setBusy(false);
    }
  }

  /** 事件回溯：取指定年份在十二个候选盘上的大限 / 流年事实。 */
  async function loadEventFacts(years: number[]) {
    const source = candidateInput;
    if (!source || years.length === 0) return;
    setEventBusy(true);
    setEventError('');
    try {
      const res = await fetch('/api/chart/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...source, years }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEventError(data.error === 'RATE_LIMITED' ? t(lang, 'rateLimited') : t(lang, 'errorGeneric'));
        return;
      }
      const map: Record<string, EventYearFact[]> = {};
      for (const row of data.candidates as { clock: string; events: EventYearFact[] }[]) {
        map[row.clock] = row.events;
      }
      setEventFacts(map);
    } catch {
      setEventError(t(lang, 'errorGeneric'));
    } finally {
      setEventBusy(false);
    }
  }

  /** 逐盘核对：同一条再点一次即取消。 */
  function toggleCheck(key: string, value: 'like' | 'unlike') {
    setChecks((prev) => {
      const next = { ...prev };
      if (next[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });
  }

  /** 选定候选盘：把该时段的钟表时间写回表单，回到「按此时间排盘」的路径。 */
  function pickCandidate(c: CandidateChart) {
    if (mode === 'select' && selectedProfile) {
      // 已保存的资料也带回表单：按同一份出生资料换个时辰重排。
      setLabel(selectedProfile.label);
      setBirthDate(selectedProfile.birthDate);
      setBirthPlace(selectedProfile.birthPlace);
      setTimezone(selectedProfile.timezone);
      setLongitude(selectedProfile.longitude);
      setCityPicked(Boolean(selectedProfile.longitude));
      setPickedCityTz(selectedProfile.timezone);
      setGender(selectedProfile.gender);
    }
    setBirthTime(c.clock);
    setTimeKnown(true);
    setMode('new');
    setTimeFacts(null);
    setCandidates(null);
    setChecks({});
    setTimeline([{ id: 'e1', year: '', kind: '' }]);
    setEventFacts(null);
    setEventError('');
    setError('');
    window.setTimeout(() => {
      timeRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  async function submit() {
    setBusy(true); setError('');
    // 出生时辰未定：不排盘、不出解读、不进入购买，只展示能确定的信息。
    const hourKnown = mode === 'select' ? selectedProfile?.timeKnown !== false : timeKnown;
    const funnelProps = {
      mode,
      time_known: mode === 'new' ? String(timeKnown) : 'select',
      save_profile: mode === 'new' ? String(saveAsProfile) : 'skip',
      report_kind: fullMode ? 'full' : 'basic',
      flow: hourKnown ? 'chart' : 'time_candidates',
    };
    trackEvent(E.CHART_SUBMIT_ATTEMPT, funnelProps);
    const invalid = chartValidationFailure({ mode, selectedId, birthDate, birthPlace, timezone, cityPicked, longitude });
    if (invalid) {
      trackEvent(E.CHART_VALIDATION_FAILED, { ...funnelProps, reason: invalid });
      const message = invalid === 'profile_required' ? s.errChooseProfile
        : invalid === 'birth_date_invalid' ? t(lang, 'chartBirthDateInvalid')
        : invalid === 'place_timezone_required' ? s.errPlaceTimezone
        : t(lang, 'pickCityRequired');
      setError(message);
      setBusy(false);
      return;
    }
    if (!hourKnown) {
      await loadTimeFacts();
      return;
    }
    // 完整解读必须登录后才可购买/生成。
    if (fullMode && anonymous) {
      saveChartDraft();
      router.replace('/auth?next=%2Fchart%2Fnew%3Ffull%3D1');
      return;
    }
    // A valid chart attempt, not an empty/invalid form or uncertain-time candidate lookup.
    // Local and server cache hits count as successful chart completions with a separate cache marker.
    trackEvent(E.CHART_STARTED, funnelProps);
    try {
      const payload: Record<string, unknown> = { lang, idempotencyKey };

      if (mode === 'select') {
        if (anonymous && selectedProfile) {
          // 匿名访客没有服务端档案可查，直接把本地档案展开成完整出生资料。
          Object.assign(payload, {
            birthDate: selectedProfile.birthDate,
            birthTime: selectedProfile.birthTime,
            timeKnown: selectedProfile.timeKnown,
            birthPlace: selectedProfile.birthPlace,
            timezone: selectedProfile.timezone,
            longitude: selectedProfile.longitude === '' ? null : Number(selectedProfile.longitude),
            gender: selectedProfile.gender,
            profileLabel: selectedProfile.label,
          });
        } else {
          payload.profileId = selectedId;
        }
      } else {
        Object.assign(payload, {
          birthDate, birthTime, timeKnown, birthPlace, timezone,
          longitude: longitude === '' ? null : Number(longitude),
          gender,
          profileLabel: label.trim() || s.defaultProfileLabel,
          saveAsProfile,
        });
      }

      // 演示模式 / 未登录访客：同一「姓名 + 出生资料」已有解读时直接复用，不重复生成。
      // （正式登录用户由 /api/reading 在服务端做同样的缓存命中；与 IP/网络无关。）
      if (!fullMode && (isDemoMode() || anonymous)) {
        const source = mode === 'select' && selectedProfile
          ? {
              name: selectedProfile.label,
              birthDate: selectedProfile.birthDate,
              birthTime: selectedProfile.birthTime,
              timeKnown: selectedProfile.timeKnown,
              timezone: selectedProfile.timezone,
              longitude: selectedProfile.longitude === '' ? null : Number(selectedProfile.longitude),
              gender: selectedProfile.gender,
            }
          : {
              name: label.trim() || s.defaultProfileLabel,
              birthDate,
              birthTime,
              timeKnown,
              timezone,
              longitude: longitude === '' ? null : Number(longitude),
              gender,
            };
        const cached = demoStore.findReportByCacheKey(chartCacheKey(source), lang);
        if (cached) {
          const resultProps = { ...funnelProps, cache: 'local', demo: String(isDemoMode() ? 'demo' : false), anonymous: String(anonymous) };
          trackEvent(E.CHART_CACHE_REUSED, resultProps);
          trackEvent(E.CHART_COMPLETED, resultProps);
          setBusy(false);
          router.push(`/report/${cached.id}?v=4`);
          return;
        }
      }

      trackEvent(E.CHART_REQUEST_STARTED, funnelProps);
      const res = await fetch(fullMode ? '/api/reading/full' : '/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        trackEvent(E.CHART_REQUEST_FAILED, { ...funnelProps, reason: chartRequestFailure(data.error), status: res.status });
        if (data.error === 'NEED_LOGIN') {
          // 已填的出生资料带到登录后继续用，不在这一步丢掉。
          saveChartDraft();
          router.replace('/auth?next=%2Fchart%2Fnew%3Fv%3D3');
        }
        else if (data.error === 'FREE_USED') setError(t(lang, 'freeUsed'));
        else if (data.error === 'PAYMENT_REQUIRED') router.push('/full-preview?v=3');
        else if (data.error === 'NEED_VERIFY') setError('__NEED_VERIFY__');
        else if (data.error === 'RATE_LIMITED') setError(t(lang, 'rateLimited'));
        else if (data.error === 'INVALID_TIMEZONE') setError(t(lang, 'invalidTimezone'));
        else if (data.error === 'TIME_UNKNOWN') setError(t(lang, 'timeUnknownError'));
        else setError(t(lang, 'errorGeneric'));
        return;
      }
      // An HTTP success without a report cannot truthfully be counted as a completion.
      if (typeof data.reportId !== 'string' || !data.reportId) {
        trackEvent(E.CHART_REQUEST_FAILED, { ...funnelProps, reason: 'missing_report' });
        setError(t(lang, 'errorGeneric'));
        return;
      }
      // 演示模式 / 匿名访客：报告只在本地保存，服务端不落库、不占免费额度。
      if (data.report) {
        // 新建档案模式下，用户勾选了「保存为档案」则存入本地档案库。
        if (mode === 'new' && saveAsProfile) {
          demoStore.addBirthProfile({
            id: crypto.randomUUID(),
            label: label.trim() || s.defaultProfileLabel,
            birthDate, birthTime, timeKnown, birthPlace, timezone, longitude,
            gender,
            createdAt: new Date().toISOString(),
          });
        }
        demoStore.addReport(data.report as DemoReport);
        if (data.demo) demoStore.consumeEntitlement();
      }
      const resultProps = {
        ...funnelProps,
        cache: data.cached === true ? 'server' : 'none',
        demo: String(data.demo === 'demo' ? 'demo' : data.demo === true),
        anonymous: String(data.anonymous === true),
      };
      if (data.cached === true) trackEvent(E.CHART_CACHE_REUSED, resultProps);
      trackEvent(E.CHART_COMPLETED, resultProps);
      router.push(`/report/${data.reportId}?v=4`);
    } catch {
      trackEvent(E.CHART_REQUEST_FAILED, { ...funnelProps, reason: 'unexpected_error' });
      setError(t(lang, 'errorGeneric'));
    } finally {
      setBusy(false);
    }
  }

  // 登录回来、表单已回填：自动接上刚才那一次提交（只跑一次，成功后清掉暂存）。
  useEffect(() => {
    if (!resumeDraft || resumedRef.current) return;
    if (anonymous || busy || mode !== 'new' || !birthDate || !birthPlace || !timezone) return;
    resumedRef.current = true;
    setResumeDraft(false);
    clearChartDraft();
    void submit();
    // submit 依赖的表单状态都在依赖列表里，不需要把它自身加进依赖。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeDraft, anonymous, busy, mode, birthDate, birthPlace, timezone]);

  function profileSummary(p: DemoBirthProfile) {
    const date = p.birthDate;
    const time = p.timeKnown ? p.birthTime : t(lang, 'timeUnknown');
    return `${p.gender === 'female' ? t(lang, 'female') : t(lang, 'male')} · ${date} · ${time} · ${p.birthPlace}`;
  }

  // 演示用：出生日期 / 时间的三栏拆分（仅外观，值仍写回 birthDate / birthTime，业务逻辑不变）。
  const dateParts = (birthDate || '').split('-');
  const dateY = dateParts[0] ?? '';
  const dateM = dateParts[1] ?? '';
  const dateD = dateParts[2] ?? '';
  const setDatePart = (part: 0 | 1 | 2, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, part === 0 ? 4 : 2);
    setBirthDate((current) => {
      const next = (current || '').split('-');
      next[part] = digits;
      return next.slice(0, 3).join('-');
    });
    if (part === 0 && digits.length === 4) monthInputRef.current?.focus();
    if (part === 1 && digits.length === 2) dayInputRef.current?.focus();
  };
  const normalizeDate = () => {
    setBirthDate((current) => {
      const next = (current || '').split('-');
      if (next[1]) next[1] = next[1].padStart(2, '0');
      if (next[2]) next[2] = next[2].padStart(2, '0');
      return next.slice(0, 3).join('-');
    });
  };
  const timeParts = (birthTime || '').split(':');
  const timeH = timeParts[0] ?? '';
  const timeMin = timeParts[1] ?? '';
  const setTimePart = (part: 0 | 1, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    const next = [...timeParts];
    next[part] = digits;
    setBirthTime(next.slice(0, 2).join(':'));
  };
  const normalizeTime = () => {
    const next = [...timeParts];
    if (next[0]) next[0] = next[0].padStart(2, '0');
    if (next[1]) next[1] = next[1].padStart(2, '0');
    setBirthTime(next.slice(0, 2).join(':'));
  };
  const selectedProfile = profiles.find((p) => p.id === selectedId);
  // 当前选择是否「时辰未定」：决定按钮文案与提交走哪条路径。
  const submitUnknown = mode === 'select' ? selectedProfile?.timeKnown === false : !timeKnown;

  // 从候选里选了城市后又手动改时区：两者不一致时提示，避免真太阳时偏差数小时。
  // 注意不能用「经度 vs 中央经线」判断——新疆按北京时间（+8）排盘时，经度天然离 120° 很远。
  const tzCityMismatch = cityPicked && pickedCityTz !== '' && timezone !== pickedCityTz;

  // 事件回溯可选年份：从出生年到今年，不再用「回溯范围」限制。
  const birthYearForEvents = Number(
    String(mode === 'select' ? selectedProfile?.birthDate ?? '' : birthDate).slice(0, 4),
  );
  const currentYear = new Date().getFullYear();
  const earliestEventYear = Number.isInteger(birthYearForEvents) && birthYearForEvents >= 1900
    ? birthYearForEvents
    : currentYear + 1;
  const eventYearOptions = Array.from(
    { length: currentYear - earliestEventYear + 1 },
    (_, i) => currentYear - i,
  );
  const chosenEvents = useMemo(
    () => timeline
      .filter((row): row is { id: string; year: number; kind: EventKind } => row.year !== '' && row.kind !== '')
      .map(({ kind, year }) => ({ kind, year })),
    [timeline],
  );
  const timelineSig = timeline.map((row) => `${row.year}:${row.kind}`).join('|');

  // 时间线一改就重算，连续改动只跑最后一次；清空时直接收起事件分数。
  useEffect(() => {
    const years = [...new Set(chosenEvents.map((item) => item.year))];
    setEventFacts(null);
    setEventError('');
    if (!candidateInput || years.length === 0) return;
    const timer = window.setTimeout(() => { void loadEventFacts(years); }, 600);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timelineSig, candidateInput]);

  // 逐盘核对 + 事件回溯：按总命中数排序，同分保持时间顺序。
  const checkRows = useMemo(() => {
    if (!candidates) return [];
    return candidates
      .map((chart) => {
        const items = candidateChecks(chart, lang);
        let like = 0;
        let unlike = 0;
        for (const item of items) {
          const vote = checks[item.key];
          if (vote === 'like') like += 1;
          else if (vote === 'unlike') unlike += 1;
        }
        const facts = eventFacts?.[chart.clock] ?? null;
        let eventPoints = 0;
        let eventMax = 0;
        if (facts) {
          for (const { kind, year } of chosenEvents) {
            const fact = facts.find((f) => f.year === year);
            if (!fact) continue;
            eventPoints += scoreEvent(fact, kind).points;
            eventMax += 2;
          }
        }
        return { chart, items, like, unlike, facts, eventPoints, eventMax };
      })
      .sort((a, b) => (b.like + b.eventPoints) - (a.like + a.eventPoints) || a.unlike - b.unlike);
  }, [candidates, checks, lang, eventFacts, chosenEvents]);

  return (
    <main className="page">
      <div className="page-bg" aria-hidden="true" />
      <Starfield />

      <div className="wrap">
        <div className="page-grid">
          <aside className="side rise" style={d('.05s')}>
            <p className="label">
              <span className="cn">{t(lang, 'chartSideLabel')}</span>
              <span className="en">New Reading</span>
            </p>
            <h1>{t(lang, 'chartSideTitle')}</h1>
            <p className="intro">{t(lang, 'birthSubtitle')}</p>
            <p className="quota">{t(lang, 'chartSideQuota')}</p>
          </aside>

          <section className="form-col rise" style={d('.16s')} aria-label={t(lang, 'chartFormAria')}>
            <div className="sheet">
              <div className="sheet-head">
                <div>
                  <h2 className="sheet-title">{t(lang, 'chartSheetTitle')}</h2>
                  <p className="sheet-sub">Birth Record · Step 01</p>
                </div>
                <span className="seal" aria-hidden="true">
                  {sealLines(t(lang, 'sealChars')).map((ch, i) => (
                    <span key={i}>{ch}</span>
                  ))}
                </span>
              </div>

              {/* 数据来源切换（select / new，逻辑不动） */}
              {(profiles.length > 0 || mode === 'select') && (
                <div className="flex gap-7 border-b border-[rgba(27,23,16,.14)] pb-3">
                  <button
                    type="button"
                    onClick={() => setMode('select')}
                    className={`form-tab -mb-[13px] border-b-2 pb-2 text-sm tracking-wide transition-colors ${
                      mode === 'select'
                        ? 'border-[var(--cinnabar)] text-[#1B1710]'
                        : 'border-transparent text-[rgba(27,23,16,.45)] hover:text-[#1B1710]'
                    }`}
                  >
                    {s.tabSaved}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('new')}
                    className={`form-tab -mb-[13px] border-b-2 pb-2 text-sm tracking-wide transition-colors ${
                      mode === 'new'
                        ? 'border-[var(--cinnabar)] text-[#1B1710]'
                        : 'border-transparent text-[rgba(27,23,16,.45)] hover:text-[#1B1710]'
                    }`}
                  >
                    {s.tabNew}
                  </button>
                </div>
              )}

              {mode === 'select' ? (
                selectedProfile ? (
                  <div className="mt-6 border border-[rgba(27,23,16,.16)] bg-[rgba(27,23,16,.03)] px-5 py-4">
                    <p className="text-base tracking-wider text-[#1B1710]">{selectedProfile.label}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[rgba(27,23,16,.6)]">{profileSummary(selectedProfile)}</p>
                    <p className="mt-1 text-[11px] tracking-wide text-[rgba(27,23,16,.45)]">{selectedProfile.timezone}</p>
                    {!selectedProfile.timeKnown && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[rgba(27,23,16,.5)]">{s.timeUnknownNote}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-6 text-xs leading-relaxed text-[rgba(27,23,16,.55)]">{s.errChooseProfile}</p>
                )
              ) : (
                <>
                  {/* 姓名 */}
                  <div className="row" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
                    <div className="fields">
                      <input
                        className="ink cn"
                        style={{ maxWidth: 'none' }}
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder={PROFILE_NAME[lang]}
                        aria-label={PROFILE_NAME[lang]}
                      />
                    </div>
                  </div>

                  {/* 出生日期：年 / 月 / 日 三栏墨字输入 */}
                  <div className="row">
                    <span className="fl">{t(lang, 'birthDate')}</span>
                    <div className="fields">
                      <input
                        className="ink year"
                        inputMode="numeric"
                        maxLength={4}
                        value={dateY}
                        onChange={(e) => setDatePart(0, e.target.value)}
                        onBlur={normalizeDate}
                        aria-label={t(lang, 'chartAriaBirthYear')}
                      />
                      <span className="sep">/</span>
                      <input
                        ref={monthInputRef}
                        className="ink num"
                        inputMode="numeric"
                        maxLength={2}
                        value={dateM}
                        onChange={(e) => setDatePart(1, e.target.value)}
                        onBlur={normalizeDate}
                        aria-label={t(lang, 'chartAriaBirthMonth')}
                      />
                      <span className="sep">/</span>
                      <input
                        ref={dayInputRef}
                        className="ink num"
                        inputMode="numeric"
                        maxLength={2}
                        value={dateD}
                        onChange={(e) => setDatePart(2, e.target.value)}
                        onBlur={normalizeDate}
                        aria-label={t(lang, 'chartAriaBirthDay')}
                      />
                    </div>
                  </div>

                  {/* 出生时间：时 : 分 + 24H + 时间未知 */}
                  <div className="row" ref={timeRowRef}>
                    <span className="fl">{t(lang, 'birthTime')}</span>
                    <div>
                      <div className="fields">
                        <input
                          className="ink num"
                          inputMode="numeric"
                          maxLength={2}
                          value={timeH}
                          disabled={!timeKnown}
                          onChange={(e) => setTimePart(0, e.target.value)}
                          onBlur={normalizeTime}
                          aria-label={t(lang, 'chartAriaBirthHour')}
                        />
                        <span className="sep">:</span>
                        <input
                          className="ink num"
                          inputMode="numeric"
                          maxLength={2}
                          value={timeMin}
                          disabled={!timeKnown}
                          onChange={(e) => setTimePart(1, e.target.value)}
                          onBlur={normalizeTime}
                          aria-label={t(lang, 'chartAriaBirthMinute')}
                        />
                        <span
                          className="sep"
                          style={{ fontSize: '12px', letterSpacing: '.1em', color: 'rgba(27,23,16,.36)' }}
                        >
                          24H
                        </span>
                      </div>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={!timeKnown}
                          onChange={(e) => {
                            const unknown = e.target.checked;
                            setTimeKnown(!unknown);
                            // 切回「时间已知」时清掉旧的确定信息，避免和真实解读混在一起。
                            if (!unknown) {
                              setTimeFacts(null);
                              setCandidates(null);
                              setChecks({});
                              setTimeline([{ id: 'e1', year: '', kind: '' }]);
                              setEventFacts(null);
                              setEventError('');
                            }
                          }}
                        />
                        {t(lang, 'chartTimeUnknown')}
                      </label>
                      {!timeKnown && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[rgba(27,23,16,.55)]">
                          {t(lang, 'chartTimeUnknownNote')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 出生地点：CityPicker 传 sheet，使其在浅宣纸上可读 */}
                  <div className="row">
                    <span className="fl">
                      {t(lang, 'birthPlace')}
                      <small>{t(lang, 'chartPlaceHint')}</small>
                    </span>
                    <div>
                      <CityPicker
                        lang={lang}
                        value={birthPlace}
                        onChange={handlePlaceChange}
                        onSelect={handleCitySelect}
                        sheet
                      />
                      {cityPicked && longitude !== '' ? (
                        <p className="hint">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                            <path d="M4 12.5l5 5L20 6.5" />
                          </svg>
                          <span>{t(lang, 'autoResolved')}</span>
                          <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                            {t(lang, 'longitude')} {Number(longitude).toFixed(2)}°
                          </span>
                          <span className="rounded-full border border-[rgba(27,23,16,.18)] bg-[rgba(27,23,16,.04)] px-2 py-0.5 text-[11px] text-[rgba(27,23,16,.6)]">
                            {timezone}
                          </span>
                        </p>
                      ) : (
                        <p className="mt-1.5 text-xs leading-relaxed text-[rgba(27,23,16,.5)]">
                          {birthPlace.trim() ? t(lang, 'pickCityRequired') : t(lang, 'cityNote')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 性别：女 / 男 两个 radio */}
                  <div className="row">
                    <span className="fl">
                      {t(lang, 'gender')}
                      <small>{t(lang, 'chartGenderHint')}</small>
                    </span>
                    <div className="sex">
                      <label>
                        <input
                          type="radio"
                          name="gender"
                          checked={gender === 'female'}
                          onChange={() => setGender('female')}
                        />
                        {t(lang, 'female')}
                      </label>
                      <label>
                        <input
                          type="radio"
                          name="gender"
                          checked={gender === 'male'}
                          onChange={() => setGender('male')}
                        />
                        {t(lang, 'male')}
                      </label>
                    </div>
                  </div>

                  {/* 高级：手动校正经纬度与时区（可保留，样式适配宣纸） */}
                  <div className="row">
                    <span className="fl">
                      <button
                        type="button"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                        className="text-left"
                      >
                        {showAdvanced ? '▾' : '▸'} {t(lang, 'advanced')}
                      </button>
                    </span>
                    <div>
                      {showAdvanced && (
                        <div className="border border-[rgba(27,23,16,.14)] bg-[rgba(27,23,16,.03)] p-4">
                          <p className="text-xs leading-relaxed text-[rgba(27,23,16,.6)]">{t(lang, 'autoFilled')}</p>
                          <div className="mt-3 grid gap-4 md:grid-cols-2">
                            <div className="field">
                              <span className="fl">{t(lang, 'longitude')}</span>
                              <input
                                className="ink"
                                type="number"
                                step="0.01"
                                value={longitude}
                                onChange={(e) => setLongitude(e.target.value)}
                                placeholder="101.69"
                              />
                            </div>
                            <div className="field">
                              <span className="fl">{t(lang, 'timezone')}</span>
                              <input
                                className="ink"
                                list="tz-list"
                                value={timezone}
                                onChange={(e) => setTimezone(e.target.value)}
                              />
                              <datalist id="tz-list">
                                {zones.map((z) => (
                                  <option key={z} value={z} />
                                ))}
                              </datalist>
                            </div>
                          </div>
                          {tzCityMismatch && (
                            <p className="mt-3 text-[11px] leading-relaxed text-[#8e3527]">{s.tzCityMismatch}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid rgba(27,23,16,.14)', marginTop: '6px', paddingTop: '18px' }}>
                    <label className="check" style={{ margin: 0, fontSize:13,color:'#493c29' }}>
                      <input
                        type="checkbox"
                        checked={saveAsProfile}
                        onChange={(e) => setSaveAsProfile(e.target.checked)}
                      />
                      {(anonymous || isDemoMode()) ? TRUST_COPY[lang].privacy.saveLocal : s.saveProfileHint}
                    </label>
                  </div>
                </>
              )}

              {!submitUnknown && (mode === 'select' ? selectedProfile?.birthPlace : birthPlace && !tzCityMismatch) && (
                <BirthTimeCheck lang={lang} input={mode === 'select' && selectedProfile ? selectedProfile : {
                  birthDate, birthTime, timeKnown, timezone, longitude,
                }} />
              )}
              <p data-testid="birth-privacy-note" className="mt-3 text-[13px] leading-relaxed text-[#514736]">
                {(anonymous || isDemoMode()) ? TRUST_COPY[lang].privacy.guest : TRUST_COPY[lang].privacy.account}
                {' '}<Link href={`/legal?lang=${lang}#privacy`} className="underline underline-offset-2">{t(lang, 'footerPrivacy')}</Link>
              </p>
              <div className="sheet-actions">
                <button
                  className="btn w-full"
                  disabled={busy}
                  onClick={submit}
                >
                  {busy ? t(lang, 'generating') : submitUnknown ? t(lang, 'submitTimeFacts') : t(lang, 'submit')}
                  <span className="arw" aria-hidden="true">→</span>
                </button>

                {busy && !submitUnknown && (
                  <div className="mt-4 border border-[rgba(27,23,16,.12)] bg-[rgba(27,23,16,.03)] px-4 py-4">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[rgba(27,23,16,.12)]">
                      <div
                        className="h-full rounded-full bg-[var(--gold-deep)] transition-[width] duration-700 ease-out"
                        style={{ width: `${[0, 18, 42, 68, 88][stage] ?? 88}%` }}
                      />
                    </div>
                    <p className="mt-3 text-sm text-[rgba(27,23,16,.8)]">{t(lang, `genStage${Math.max(1, stage)}`)}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[rgba(27,23,16,.5)]">{t(lang, 'genKeepOpen')}</p>
                  </div>
                )}

                {error === '__NEED_VERIFY__' ? (
                  <div className="form-err">
                    <p>{t(lang, 'needVerify')}</p>
                    <button
                      type="button"
                      className="mt-2 text-sm font-medium text-[#8e3527] underline-offset-4 hover:underline"
                      onClick={() => router.push('/auth?next=%2Fchart%2Fnew%3Fv%3D3')}
                    >
                      {t(lang, 'verifyNow')} →
                    </button>
                  </div>
                ) : error ? (
                  <p className="form-err" role="alert">{error}</p>
                ) : null}

                {/* 时辰未定：只列「已经能确定」的信息，说明为什么不解读、不收费，并给出补时辰的路。 */}
                {timeFacts && (
                  <div className="mt-4 border border-[rgba(27,23,16,.16)] bg-[rgba(27,23,16,.03)] px-4 py-5">
                    <p className="text-sm font-medium text-[rgba(27,23,16,.9)]">{t(lang, 'timeUnknownTitle')}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[rgba(27,23,16,.7)]">
                      {t(lang, 'timeUnknownLead')}
                    </p>
                    <p className="mt-4 text-[13px] leading-relaxed text-[rgba(27,23,16,.7)]">
                      {t(lang, 'timeUnknownFixed')}
                    </p>
                    <ul className="mt-3 grid gap-1.5 text-[13px] leading-relaxed text-[rgba(27,23,16,.85)]">
                      {timeFacts.lunarDate && (
                        <li>
                          <b>{t(lang, 'timeUnknownLunar')}</b>
                          {' · '}
                          {`${timeFacts.lunarDate.year}-${String(Math.abs(timeFacts.lunarDate.month)).padStart(2, '0')}-${String(timeFacts.lunarDate.day).padStart(2, '0')}`}
                          {timeFacts.lunarDate.isLeapMonth ? ` (${t(lang, 'timeUnknownLeap')})` : ''}
                        </li>
                      )}
                      {timeFacts.yearPillar && (
                        <li>
                          <b>{t(lang, 'timeUnknownYearPillar')}</b>
                          {' · '}
                          {timeFacts.yearPillar}
                        </li>
                      )}
                      {timeFacts.siHua.length > 0 && (
                        <li>
                          <b>{t(lang, 'timeUnknownSiHua')}</b>
                          {' · '}
                          {timeFacts.siHua
                            .map((x) => `${x.star}${joinCJK(lang).space}${HUA_SHORT[lang][x.hua] ?? x.hua}`)
                            .join(joinCJK(lang).sep)}
                        </li>
                      )}
                      {timeFacts.stars.length > 0 && (
                        <li>
                          <b>{t(lang, 'timeUnknownStars')}</b>
                          {' · '}
                          {timeFacts.stars
                            .map((s) => `${s.name}·${BRANCH[lang][s.branch]}`)
                            .join(joinCJK(lang).sep)}
                        </li>
                      )}
                    </ul>
                    <p className="mt-2 text-[11px] leading-relaxed text-[rgba(27,23,16,.5)]">
                      {t(lang, 'timeUnknownBranchNote')}
                    </p>

                    {/* 候选盘：十二个时段并排对比，选一个最贴近自己的。 */}
                    {candidates && candidates.length > 0 && (
                      <>
                      <div className="mt-5">
                        <p className="text-sm font-medium text-[rgba(27,23,16,.9)]">{t(lang, 'candidatesTitle')}</p>
                        <p className="mt-2 text-[13px] leading-relaxed text-[rgba(27,23,16,.7)]">
                          {t(lang, 'candidatesLead')}
                        </p>
                        <div className="mt-3 overflow-x-auto">
                          <table className="w-full min-w-[560px] border-collapse text-left text-[12px] leading-relaxed text-[rgba(27,23,16,.85)]">
                            <thead>
                              <tr className="text-[11px] text-[rgba(27,23,16,.5)]">
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 pr-3 font-normal">{t(lang, 'candidatesColTime')}</th>
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 pr-3 font-normal">{t(lang, 'candidatesColMing')}</th>
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 pr-3 font-normal">{t(lang, 'candidatesColStars')}</th>
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 pr-3 font-normal">{t(lang, 'candidatesColShen')}</th>
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 pr-3 font-normal">{t(lang, 'candidatesColJu')}</th>
                                <th className="border-b border-[rgba(27,23,16,.14)] py-2 font-normal" />
                              </tr>
                            </thead>
                            <tbody>
                              {candidates.map((c) => (
                                <tr key={c.clock}>
                                  <td className="whitespace-nowrap border-b border-[rgba(27,23,16,.08)] py-2 pr-3">{clockWindow(c.clock)}</td>
                                  <td className="border-b border-[rgba(27,23,16,.08)] py-2 pr-3">{BRANCH[lang][c.mingBranch]}</td>
                                  <td className="border-b border-[rgba(27,23,16,.08)] py-2 pr-3">
                                    {c.mingMajorStars.length > 0
                                      ? `${c.mingMajorStars.join(' · ')}${c.mingBorrowed ? ' *' : ''}`
                                      : '—'}
                                  </td>
                                  <td className="border-b border-[rgba(27,23,16,.08)] py-2 pr-3">{BRANCH[lang][c.shenBranch]}</td>
                                  <td className="whitespace-nowrap border-b border-[rgba(27,23,16,.08)] py-2 pr-3">{c.wuxingJuName}</td>
                                  <td className="border-b border-[rgba(27,23,16,.08)] py-2 text-right">
                                    <button
                                      type="button"
                                      className="whitespace-nowrap text-[11px] text-[#8e3527] underline-offset-4 hover:underline"
                                      onClick={() => pickCandidate(c)}
                                    >
                                      {t(lang, 'candidatesPick')}
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-[rgba(27,23,16,.5)]">
                          {t(lang, 'candidatesNote')}
                        </p>
                      </div>

                      {/* 逐盘核对：每条点「像我 / 不像我」，命中多的盘排到前面。 */}
                      <div className="mt-6">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-sm font-medium text-[rgba(27,23,16,.9)]">{t(lang, 'checkTitle')}</p>
                          {Object.keys(checks).length > 0 && (
                            <button
                              type="button"
                              className="shrink-0 text-[11px] text-[rgba(27,23,16,.5)] underline-offset-4 hover:underline"
                              onClick={() => setChecks({})}
                            >
                              {t(lang, 'checkReset')}
                            </button>
                          )}
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-[rgba(27,23,16,.7)]">
                          {t(lang, 'checkLead')}
                        </p>

                        {/* 事件回溯：一行一件事（年份 + 类型），最多三行，改动即重算。 */}
                        <div className="mt-4 border border-[rgba(27,23,16,.14)] bg-[rgba(27,23,16,.02)] px-4 py-4">
                          <p className="text-[13px] font-medium text-[rgba(27,23,16,.9)]">{t(lang, 'eventsTitle')}</p>
                          <p className="mt-1.5 text-[12px] leading-relaxed text-[rgba(27,23,16,.65)]">
                            {t(lang, 'eventsLead')}
                          </p>
                          <div className="mt-3 grid gap-2">
                            {timeline.map((row) => (
                              <div key={row.id} className="flex flex-wrap items-center gap-2">
                                <select
                                  aria-label={t(lang, 'eventsYearPick')}
                                  className="border border-[rgba(27,23,16,.22)] bg-transparent px-2 py-1 text-[12px] text-[#1B1710]"
                                  value={row.year}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    setTimeline((prev) => prev.map((item) => (
                                      item.id === row.id ? { ...item, year: value ? Number(value) : '' } : item
                                    )));
                                  }}
                                >
                                  <option value="">{t(lang, 'eventsYearNone')}</option>
                                  {eventYearOptions.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                  ))}
                                </select>
                                <select
                                  aria-label={t(lang, 'eventsKindNone')}
                                  className="border border-[rgba(27,23,16,.22)] bg-transparent px-2 py-1 text-[12px] text-[#1B1710]"
                                  value={row.kind}
                                  onChange={(e) => {
                                    const value = e.target.value as EventKind | '';
                                    setTimeline((prev) => prev.map((item) => (
                                      item.id === row.id ? { ...item, kind: value } : item
                                    )));
                                  }}
                                >
                                  <option value="">{t(lang, 'eventsKindNone')}</option>
                                  {EVENT_KINDS.map((kind) => (
                                    <option key={kind} value={kind}>{t(lang, EVENT_KEY[kind])}</option>
                                  ))}
                                </select>
                                {timeline.length > 1 && (
                                  <button
                                    type="button"
                                    className="text-[11px] text-[rgba(27,23,16,.5)] underline decoration-[rgba(27,23,16,.3)] hover:text-[#8e3527]"
                                    onClick={() => setTimeline((prev) => prev.filter((item) => item.id !== row.id))}
                                  >
                                    {t(lang, 'eventsRemove')}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            {timeline.length < 3 && (
                              <button
                                type="button"
                                className="text-[11px] text-[#8e3527] underline decoration-[rgba(142,53,39,.35)]"
                                onClick={() => setTimeline((prev) => [
                                  ...prev,
                                  { id: `e${Date.now()}`, year: '', kind: '' },
                                ])}
                              >
                                {t(lang, 'eventsAdd')}
                              </button>
                            )}
                            {eventBusy && (
                              <span className="text-[11px] text-[rgba(27,23,16,.5)]">{t(lang, 'eventsCounting')}</span>
                            )}
                            {eventError && <span className="text-[11px] text-[#8e3527]">{eventError}</span>}
                          </div>
                        </div>

                        <ul className="mt-3 grid gap-3">
                          {checkRows.map(({ chart, items, like, facts, eventPoints, eventMax }, index) => (
                            <li
                              key={chart.clock}
                              className={`border px-4 py-3 ${
                                index === 0 && like + eventPoints > 0
                                  ? 'border-[var(--gold-deep)] bg-[rgba(27,23,16,.04)]'
                                  : 'border-[rgba(27,23,16,.14)]'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-3">
                                <span className="text-[13px] font-medium text-[rgba(27,23,16,.9)]">
                                  {clockWindow(chart.clock)}
                                </span>
                                <span className="shrink-0 text-[11px] text-[rgba(27,23,16,.5)]">
                                  {t(lang, 'checkHits')} {like}/{items.length}
                                  {facts && chosenEvents.length > 0 && (
                                    <> · {t(lang, 'eventsCount')} {eventPoints}/{eventMax}</>
                                  )}
                                </span>
                              </div>
                              <ul className="mt-2 grid gap-2">
                                {items.map((item) => {
                                  const vote = checks[item.key];
                                  return (
                                    <li
                                      key={item.key}
                                      className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5"
                                    >
                                      <span className="min-w-0 flex-1 text-[12px] leading-relaxed text-[rgba(27,23,16,.8)]">
                                        {item.text}
                                      </span>
                                      <span className="flex shrink-0 gap-1.5">
                                        <button
                                          type="button"
                                          aria-pressed={vote === 'like'}
                                          onClick={() => toggleCheck(item.key, 'like')}
                                          className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                                            vote === 'like'
                                              ? 'border-[#8e3527] bg-[#8e3527] text-[#FBF3E4]'
                                              : 'border-[rgba(27,23,16,.22)] text-[rgba(27,23,16,.6)] hover:border-[#8e3527]'
                                          }`}
                                        >
                                          {t(lang, 'checkLike')}
                                        </button>
                                        <button
                                          type="button"
                                          aria-pressed={vote === 'unlike'}
                                          onClick={() => toggleCheck(item.key, 'unlike')}
                                          className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                                            vote === 'unlike'
                                              ? 'border-[rgba(27,23,16,.7)] bg-[rgba(27,23,16,.72)] text-[#FBF3E4]'
                                              : 'border-[rgba(27,23,16,.22)] text-[rgba(27,23,16,.6)] hover:border-[rgba(27,23,16,.5)]'
                                          }`}
                                        >
                                          {t(lang, 'checkUnlike')}
                                        </button>
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                              {facts && chosenEvents.length > 0 && (
                                <div className="mt-2 border-t border-[rgba(27,23,16,.1)] pt-2">
                                  <ul className="grid gap-1.5">
                                    {chosenEvents.map(({ kind, year }) => {
                                      const fact = facts.find((f) => f.year === year);
                                      if (!fact) return null;
                                      const score = scoreEvent(fact, kind);
                                      return (
                                        <li key={kind} className="text-[11px] leading-relaxed text-[rgba(27,23,16,.6)]">
                                          <span className="text-[rgba(27,23,16,.8)]">
                                            {year} {t(lang, EVENT_KEY[kind])}
                                          </span>
                                          {' · '}
                                          <span className={score.daXian ? 'text-[#2f6b46]' : 'text-[rgba(27,23,16,.4)]'}>
                                            {t(lang, 'eventsDaXian')} {score.daXian ? '✓' : '✗'}
                                          </span>
                                          {' · '}
                                          <span className={score.liuNian ? 'text-[#2f6b46]' : 'text-[rgba(27,23,16,.4)]'}>
                                            {t(lang, 'eventsLiuNian')} {score.liuNian ? '✓' : '✗'}
                                          </span>
                                          <span className="mt-0.5 block text-[rgba(27,23,16,.5)]">
                                            {eventBasis(fact, lang)}
                                          </span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              )}
                              <button
                                type="button"
                                className={
                                  index === 0 && like + eventPoints > 0
                                    ? 'btn mt-3'
                                    : 'mt-2.5 text-[11px] text-[rgba(27,23,16,.55)] underline-offset-4 hover:text-[#8e3527] hover:underline'
                                }
                                onClick={() => pickCandidate(chart)}
                              >
                                {index === 0 && like + eventPoints > 0
                                  ? t(lang, 'candidatesPickTop')
                                  : t(lang, 'candidatesPickAlt')} →
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      </>
                    )}

                    <p className="mt-5 text-sm font-medium text-[rgba(27,23,16,.9)]">{t(lang, 'timeUnknownHow')}</p>
                    <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-[13px] leading-relaxed text-[rgba(27,23,16,.7)]">
                      <li>{t(lang, 'timeUnknownHow1')}</li>
                      <li>{t(lang, 'timeUnknownHow2')}</li>
                      <li>{t(lang, 'timeUnknownHow3')}</li>
                    </ol>
                    <button
                      type="button"
                      className="btn-ghost mt-5"
                      onClick={() => {
                        setTimeFacts(null);
                        setCandidates(null);
                        setChecks({});
                        setTimeline([{ id: 'e1', year: '', kind: '' }]);
                        setEventFacts(null);
                        setEventError('');
                        setError('');
                        // 已保存的资料也带回表单：补上时辰后按同一份出生资料重排。
                        if (mode === 'select' && selectedProfile) {
                          setLabel(selectedProfile.label);
                          setBirthDate(selectedProfile.birthDate);
                          setBirthTime(selectedProfile.birthTime || '12:00');
                          setBirthPlace(selectedProfile.birthPlace);
                          setTimezone(selectedProfile.timezone);
                          setLongitude(selectedProfile.longitude);
                          setCityPicked(Boolean(selectedProfile.longitude));
                          setPickedCityTz(selectedProfile.timezone);
                          setGender(selectedProfile.gender);
                          setMode('new');
                        }
                        setTimeKnown(true);
                        window.setTimeout(() => {
                          timeRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 60);
                      }}
                    >
                      {t(lang, 'timeUnknownCta')} →
                    </button>
                  </div>
                )}

                <p className="fine">{!fullMode && (anonymous || !authResolved || isDemoMode()) ? s.freeNote : t(lang, 'chartFinePrint')}</p>
              </div>
            </div>
          </section>

          {profiles.length > 0 && (
            <div className="saved-block rise" style={d('.26s')}>
              <div className="saved">
                <p className="saved-title">{t(lang, 'chartSavedTitle')}</p>
                {profiles.map((p) => {
                  const active = selectedId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="saved-item"
                      onClick={() => {
                        setSelectedId(p.id);
                        setMode('select');
                      }}
                    >
                      <span className="min-w-0">
                        <span className="who" style={active ? { color: 'var(--gold-lit)' } : undefined}>
                          {p.label}
                        </span>
                        <span className="meta">{profileSummary(p)}</span>
                        {!p.timeKnown && <span className="meta">{s.timeUnknownNote}</span>}
                      </span>
                      <span className="go" aria-hidden="true" style={active ? { color: 'var(--gold-lit)' } : undefined}>
                        →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
