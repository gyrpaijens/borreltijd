// Rooster van BorrelTĳd: elke week op donderdag, in de tijdzone Europe/Amsterdam.
//
// Wil je de dag of tijden aanpassen? Wijzig makeBorrel hieronder.
//
// Begintijd kiezen (wordt onthouden in deze browser):
//   ?start=16:00   aftellen tot 16:00
//   ?start=16:30   aftellen tot 16:30 (standaard)
// of via de tijdknoppen linksboven in de pagina.
//
// Op /sinterklaas staat de Sinterklaas-versie: altijd aftellen tot 16:00.

export const TIME_ZONE = 'Europe/Amsterdam';

export const START_OPTIONS = ['16:00', '16:30'];
const DEFAULT_START = '16:30';
const STORAGE_KEY = 'borreltijd-start';

/** true op /sinterklaas: Sinterklaas-thema, aftellen tot 16:00. */
export const IS_SINT = (() => {
  try {
    return /^\/sinterklaas\/?$/i.test(window.location.pathname);
  } catch {
    return false;
  }
})();

function readStart() {
  if (IS_SINT) return '16:00';
  let value = null;
  try {
    value = new URLSearchParams(window.location.search).get('start');
    if (START_OPTIONS.includes(value)) localStorage.setItem(STORAGE_KEY, value);
    else value = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* geen browser of geen localStorage: standaard gebruiken */
  }
  return START_OPTIONS.includes(value) ? value : DEFAULT_START;
}

/** Rooster voor een begintijd "HH:MM"; de airfryer gaat 10 minuten eerder open. */
export function makeBorrel(start = DEFAULT_START) {
  const [h, m] = start.split(':').map(Number);
  const airfryer = h * 60 + m - 10;
  return {
    weekday: 4, // 0 = zondag … 4 = donderdag … 6 = zaterdag
    snackStart: [14, 0], // snacks beginnen te vallen
    airfryer: [Math.floor(airfryer / 60), airfryer % 60], // airfryer gaat open
    party: [h, m], // champagne! (het aftelmoment)
    end: [18, 0], // einde feest
  };
}

export const START_TIME = readStart();
export const BORREL = makeBorrel(START_TIME);

const hhmm = ([h, m]) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
export const PARTY_LABEL = hhmm(BORREL.party);
export const AIRFRYER_LABEL = hhmm(BORREL.airfryer);

/** Kies een andere begintijd, onthoud hem en herlaad de pagina. */
export function setStartTime(value) {
  if (!START_OPTIONS.includes(value)) return;
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* negeren */
  }
  const url = new URL(window.location.href);
  url.searchParams.delete('start');
  window.location.replace(url.toString());
}

const partsFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

/** Wandkloktijd in Amsterdam voor een UTC-timestamp (ms). */
function amsterdamParts(ms) {
  const parts = partsFormat.formatToParts(new Date(ms));
  const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    y: get('year'),
    m: get('month'),
    d: get('day'),
    h: get('hour'),
    min: get('minute'),
    s: get('second'),
  };
}

/** UTC-timestamp (ms) van een Amsterdamse wandkloktijd; houdt rekening met zomertijd. */
function amsterdamToUtc(y, m, d, h = 0, min = 0) {
  const target = Date.UTC(y, m - 1, d, h, min, 0);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const p = amsterdamParts(guess);
    const offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - Math.floor(guess / 1000) * 1000;
    guess = target - offset;
  }
  return guess;
}

/** Tijdstippen van de borrel op een kalenderdag (dag mag buiten 1–31 vallen; wordt genormaliseerd). */
function eventsOnDay(y, m, d, borrel) {
  const day = new Date(Date.UTC(y, m - 1, d));
  const [Y, M, D] = [day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate()];
  const at = ([h, min]) => amsterdamToUtc(Y, M, D, h, min);
  return {
    snack_start_ms: at(borrel.snackStart),
    airfryer_ms: at(borrel.airfryer),
    party_ms: at(borrel.party),
    party_end_ms: at(borrel.end),
  };
}

/**
 * Staat van de borrel op moment `now` (ms).
 *
 * - Tot het einde van het feest wijzen de events naar de borrel van déze week.
 * - Daarna rollen ze door naar de volgende donderdag. Tot middernacht blijft de
 *   fase "after" ("Deze ronde is voorbij"), daarna telt de klok gewoon verder af.
 */
export function getBorrelState(now = Date.now(), borrel = BORREL) {
  const t = amsterdamParts(now);
  const weekdayToday = new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay();
  let delta = (borrel.weekday - weekdayToday + 7) % 7;

  let events = eventsOnDay(t.y, t.m, t.d + delta, borrel);

  if (delta === 0 && now >= events.party_end_ms) {
    const afterFrom = events.party_end_ms;
    delta = 7;
    events = {
      ...eventsOnDay(t.y, t.m, t.d + delta, borrel),
      after_from_ms: afterFrom,
      after_until_ms: amsterdamToUtc(t.y, t.m, t.d + 1, 0, 0), // middernacht
    };
  }

  return {
    now_ms: now,
    timezone: TIME_ZONE,
    phase: getPhase(now, events),
    events,
    target_ms: events.party_ms,
    next_party_ms: events.party_ms,
  };
}

/** Fase op moment `now` voor een gegeven set events: pre | snacks | airfryer | party | after. */
export function getPhase(now, events) {
  if (events.after_from_ms != null && now >= events.after_from_ms && now < events.after_until_ms) {
    return 'after';
  }
  if (now < events.snack_start_ms) return 'pre';
  if (now < events.airfryer_ms) return 'snacks';
  if (now < events.party_ms) return 'airfryer';
  if (now < events.party_end_ms) return 'party';
  return 'after';
}
