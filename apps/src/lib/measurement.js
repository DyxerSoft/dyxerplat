const OPENAI_PIXEL_SCRIPT_ID = 'chatgpt-ads-measurement-pixel';
const OPENAI_PIXEL_SCRIPT_URL = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
export const METRICOOL_PIXEL_URL = 'https://tracker.metricool.com/c3po.jpg?hash=3065c8bd8d6de6800055cb46c375038b';
const CLOUDFLARE_WEB_ANALYTICS_SCRIPT_ID = 'cloudflare-web-analytics';
const CLOUDFLARE_WEB_ANALYTICS_SCRIPT_URL = 'https://static.cloudflareinsights.com/beacon.min.js';
const STATE_KEY = '__dyxersoftMeasurementState';
const CONSENT_KEY = 'dyxersoft_measurement_consent_v1';
const ATTRIBUTION_KEY = 'dyxersoft_measurement_attribution_v1';
const CONSENT_EVENT = 'dyxersoft:open-measurement-preferences';
const EVENT_DEDUPE_MS = 1200;

const ATTRIBUTION_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'utm_source_platform',
  'utm_creative_format',
  'utm_marketing_tactic',
  'oppref',
];

const PII_LIKE_VALUE = /(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\+?\d[\d\s().-]{7,}\d)/i;

export const measurementConfig = {
  openAiEnabled: process.env.NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ENABLED === 'true',
  openAiPixelId: process.env.NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ID || '',
  metricoolEnabled: process.env.NEXT_PUBLIC_METRICOOL_PIXEL_ENABLED === 'true',
  cloudflareEnabled: process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_ENABLED === 'true',
  cloudflareToken: process.env.NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN || '',
};

export function isMeasurementPublicPath(pathname) {
  return pathname === '/' || /^\/(?:products|blog)(?:\/|$)/.test(pathname);
}

export function shouldRenderMetricool({ enabled, consentGranted, pathname }) {
  return enabled === true && consentGranted === true && isMeasurementPublicPath(pathname);
}

function isSafeAttributionValue(key, value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > (key === 'oppref' ? 512 : 160)) return false;
  if (key !== 'oppref' && PII_LIKE_VALUE.test(trimmed)) return false;
  return true;
}

export function readMeasurementConsent(win) {
  try {
    const choice = win.localStorage.getItem(CONSENT_KEY);
    if (choice === 'granted') return true;
    if (choice === 'denied') return false;
  } catch {
    // If storage is unavailable, require a fresh choice for this page visit.
  }
  return null;
}

export function readMeasurementAttribution(win) {
  try {
    const parsed = JSON.parse(win.sessionStorage.getItem(ATTRIBUTION_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const attribution = {};
    for (const key of ATTRIBUTION_PARAMS) {
      if (isSafeAttributionValue(key, parsed[key])) attribution[key] = parsed[key].trim();
    }
    return Object.keys(attribution).length ? attribution : null;
  } catch {
    return null;
  }
}

export function captureMeasurementAttribution(win) {
  const existing = readMeasurementAttribution(win) || {};
  const url = new URL(win.location.href);
  for (const key of ATTRIBUTION_PARAMS) {
    const value = url.searchParams.get(key);
    if (isSafeAttributionValue(key, value)) existing[key] = value.trim();
  }

  if (!Object.keys(existing).length) return null;
  try {
    win.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(existing));
  } catch {
    // Attribution remains available in the current URL if session storage is blocked.
  }
  return existing;
}

export function restoreMeasurementAttribution(win) {
  const attribution = readMeasurementAttribution(win);
  if (!attribution) return false;

  const url = new URL(win.location.href);
  let changed = false;
  for (const key of ATTRIBUTION_PARAMS) {
    if (attribution[key] && !url.searchParams.has(key)) {
      url.searchParams.set(key, attribution[key]);
      changed = true;
    }
  }
  if (!changed) return false;

  win.history.replaceState(win.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  return true;
}

export function openMeasurementPreferences(win = window) {
  win.dispatchEvent(new win.Event(CONSENT_EVENT));
}

export function createMeasurementService(config, { win, doc, now = Date.now }) {
  const state = win[STATE_KEY] || (win[STATE_KEY] = {
    consent: null,
    sdkInitialized: false,
    scriptAdded: false,
    cloudflareScriptAdded: false,
    lastPageView: null,
    lastEvents: new Map(),
  });

  const isConfigured = config.openAiEnabled === true && Boolean(config.openAiPixelId);
  const isCloudflareConfigured = config.cloudflareEnabled === true && Boolean(config.cloudflareToken);

  function initializePixel() {
    if (!isConfigured) return false;

    let queue = win.oaiq;
    if (!queue) {
      queue = function (...args) {
        queue.q.push(args);
      };
      queue.q = [];
      win.oaiq = queue;
    }

    if (!state.scriptAdded && !doc.getElementById(OPENAI_PIXEL_SCRIPT_ID)) {
      const script = doc.createElement('script');
      script.id = OPENAI_PIXEL_SCRIPT_ID;
      script.async = true;
      script.src = OPENAI_PIXEL_SCRIPT_URL;
      script.onerror = () => {
        state.scriptAdded = false;
        state.sdkInitialized = false;
        if (win.oaiq === queue) delete win.oaiq;
        script.remove();
      };
      doc.head.appendChild(script);
      state.scriptAdded = true;
    }

    if (!state.sdkInitialized) {
      queue('consent', true);
      queue('init', { pixelId: config.openAiPixelId });
      state.sdkInitialized = true;
    } else {
      queue('consent', true);
    }
    return true;
  }

  function initializeCloudflare() {
    if (!isCloudflareConfigured || state.consent !== true) return false;
    if (state.cloudflareScriptAdded || doc.getElementById(CLOUDFLARE_WEB_ANALYTICS_SCRIPT_ID)) {
      state.cloudflareScriptAdded = true;
      return true;
    }

    const script = doc.createElement('script');
    script.id = CLOUDFLARE_WEB_ANALYTICS_SCRIPT_ID;
    script.type = 'module';
    script.src = CLOUDFLARE_WEB_ANALYTICS_SCRIPT_URL;
    script.setAttribute('data-cf-beacon', JSON.stringify({ token: config.cloudflareToken }));
    script.onerror = () => {
      state.cloudflareScriptAdded = false;
      script.remove();
    };
    doc.head.appendChild(script);
    state.cloudflareScriptAdded = true;
    return true;
  }

  function emit(eventName, data, options) {
    if (!isConfigured || state.consent !== true) return false;
    if (!state.sdkInitialized) initializePixel();
    if (!state.sdkInitialized || typeof win.oaiq !== 'function') return false;
    win.oaiq('measure', eventName, data, ...(options ? [options] : []));
    return true;
  }

  function emitDeduplicated(key, eventName, data, options) {
    const currentTime = now();
    const lastSentAt = state.lastEvents.get(key);
    if (lastSentAt !== undefined && currentTime - lastSentAt < EVENT_DEDUPE_MS) return false;
    const sent = emit(eventName, data, options);
    if (sent) state.lastEvents.set(key, currentTime);
    return sent;
  }

  return {
    setConsent(granted) {
      const nextConsent = granted === true;
      if (state.consent === nextConsent) return;
      state.consent = nextConsent;
      if (!nextConsent) {
        if (state.sdkInitialized && typeof win.oaiq === 'function') win.oaiq('consent', false);
        doc.getElementById(CLOUDFLARE_WEB_ANALYTICS_SCRIPT_ID)?.remove();
        state.cloudflareScriptAdded = false;
        return;
      }
      initializePixel();
      if (isMeasurementPublicPath(win.location.pathname)) initializeCloudflare();
    },
    captureAttribution() {
      return captureMeasurementAttribution(win);
    },
    restoreAttribution() {
      return restoreMeasurementAttribution(win);
    },
    trackPageViewed(pathname) {
      if (!isMeasurementPublicPath(pathname) || state.consent !== true) return false;
      initializeCloudflare();
      if (!isConfigured) return false;
      if (!state.sdkInitialized) initializePixel();
      if (!state.sdkInitialized) return false;
      if (state.lastPageView === pathname) return false;
      state.lastPageView = pathname;
      return emit('page_viewed', {
        type: 'contents',
        contents: [{ id: pathname === '/' ? 'home' : pathname, name: pathname === '/' ? 'Dyxersoft' : pathname, content_type: 'page' }],
      });
    },
    trackDemoClicked(productSlug) {
      if (typeof productSlug !== 'string' || !productSlug.trim()) return false;
      const slug = productSlug.trim();
      return emitDeduplicated(`demo_clicked:${slug}`, 'custom', {
        type: 'custom',
        contents: [{ id: slug, name: slug, content_type: 'product' }],
      }, { custom_event_name: 'demo_clicked' });
    },
    trackWhatsAppClicked() {
      return emitDeduplicated('whatsapp_clicked', 'custom', { type: 'custom' }, { custom_event_name: 'whatsapp_clicked' });
    },
    trackLeadCreated() {
      return emitDeduplicated('lead_created', 'lead_created', { type: 'customer_action' });
    },
  };
}

let browserMeasurementService;

export function getMeasurementService() {
  if (typeof window === 'undefined') return null;
  if (!browserMeasurementService) {
    browserMeasurementService = createMeasurementService(measurementConfig, { win: window, doc: document });
  }
  return browserMeasurementService;
}
