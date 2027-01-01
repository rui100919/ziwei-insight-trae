export const options = [
  ['instagram', 'google', 'tiktok', 'youtube', 'facebook', 'reddit', 'threads'],
  ['social', 'organic', 'referral', 'email'],
  ['pair14', 'chart14'],
];
export const stages = [
  'entry_view',
  'form_start',
  'sample_completed',
  'paid_click',
  'checkout_started',
];
export function valid(a: unknown): a is string[] {
  if (
    !Array.isArray(a) ||
    a.length !== 7 ||
    !a.every((x) => typeof x === 'string')
  )
    return false;
  const [entry, event, id, test, ...tags] = a;
  return (
    ['pair', 'chart', 'daily'].includes(entry) &&
    [
      ...stages,
      entry === 'pair' ? 'synastry_completed' : entry === 'daily' ? 'daily_completed' : 'chart_completed',
      ...(entry === 'daily' ? ['subscription_created'] : []),
    ].includes(event) &&
    /^[a-f0-9]{32}$/.test(id) &&
    ['live', 'test'].includes(test) &&
    tags.every((v, i) => ['other', 'direct', ...options[i]].includes(v))
  );
}
export function record(entry: string, event: string) {
  try {
    const key = 'zw:entry:1:' + entry;
    let state = JSON.parse(sessionStorage.getItem(key) || 'null');
    const now = Date.now();
    if (event === 'entry_view') {
      const qs = new URLSearchParams(location.search);
      const tags = options.map((list, i) => {
        const t = qs
          .get('utm_' + ['source', 'medium', 'campaign'][i])
          ?.toLowerCase();
        return t ? (list.includes(t) ? t : 'other') : 'direct';
      });
      const mode = qs.get('qa') === '1' ? 'test' : 'live';
      if (
        !state ||
        now - state.time > 1800000 ||
        state.mode !== mode ||
        tags.join() !== state.tags.join()
      )
        state = {
          id: crypto.randomUUID().replaceAll('-', ''),
          mode,
          tags,
          time: now,
          events: [],
        };
    }
    if (!state || now - state.time > 1800000 || state.events.includes(event))
      return;
    if (event === 'checkout_started' && !state.events.includes('paid_click'))
      return;
    const payload = [entry, event, state.id, state.mode, ...state.tags];
    if (!valid(payload)) return;
    state.events.push(event);
    sessionStorage.setItem(key, JSON.stringify(state));
    void fetch('/api/entry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'origin',
      keepalive: true,
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {}
}
