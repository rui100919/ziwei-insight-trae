/** Finite property vocabularies prevent raw input, URL parameters and IDs leaking to analytics. */
const VALUES: Record<string, readonly string[]> = {
  network: ['tiktok','youtube','facebook','instagram','x','reddit','quora','pinterest','google','bing','naver','astrodir','creator','email','whatsapp','direct','other'],
  mode: ['new','select'], time_known: ['true','false','select'], save_profile: ['true','false','skip'],
  report_kind: ['basic','full'], flow: ['chart','time_candidates'],
  cache: ['local','server','none'], demo: ['true','false','demo'], anonymous: ['true','false'],
  reason: ['profile_required','birth_date_invalid','place_timezone_required','city_not_selected',
    'NEED_LOGIN','FREE_USED','PAYMENT_REQUIRED','NEED_VERIFY','RATE_LIMITED','INVALID_TIMEZONE','TIME_UNKNOWN',
    'INVALID_LANGUAGE','INVALID_REQUEST','INVALID_GENDER','PROFILE_NOT_FOUND','AI_FAILED','SERVER_ERROR','IDEMPOTENCY_KEY_REUSED',
    'http_error','missing_report','unexpected_error'],
  provider: ['dodo','stripe','paypal','mor','unknown'],
  lang: ['zh','en','es','fr','de','ja','ko'],
  product: ['synastry_report','full_report'],
  from: ['full_preview','synastry'],
  button: ['hero_account','hero_free_chart','hero_screenshot_reading','hero_full_sample','sample_full','final_account','final_free_chart','final_sample'],
  key: ['命宫','兄弟宫','夫妻宫','子女宫','财帛宫','疾厄宫','迁移宫','交友宫','官禄宫','田宅宫','福德宫','父母宫'],
  surface: ['synastry_report'], verification: ['session','email_sent'],
};
type TrackProps = Record<string, number | string | boolean | undefined | null>;
export function safeAnalyticsProps(input: TrackProps): TrackProps {
  const output: TrackProps = {};
  for (const [key, value] of Object.entries(input)) {
    if (key === 'status' && typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599) {
      output[key] = value;
    } else if (typeof value === 'string' && Object.prototype.hasOwnProperty.call(VALUES, key) && VALUES[key].includes(value)) {
      output[key] = value;
    }
  }
  return output;
}
