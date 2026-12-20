import assert from 'node:assert/strict';
import test from 'node:test';
import {
  captureMeasurementAttribution,
  createMeasurementService,
  isMeasurementPublicPath,
  readMeasurementAttribution,
  restoreMeasurementAttribution,
  shouldRenderMetricool,
} from '../src/lib/measurement.js';
import { submitPublicLead } from '../src/lib/publicLeadSubmission.js';

function createStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
  };
}

function createBrowser(href = 'https://www.dyxersoft.com/') {
  const scripts = new Map();
  const win = {
    location: { href },
    localStorage: createStorage(),
    sessionStorage: createStorage(),
    history: {
      state: null,
      replaceState(_state, _title, nextUrl) {
        win.location.href = new URL(nextUrl, win.location.href).href;
      },
    },
  };
  const doc = {
    head: { appendChild: (script) => scripts.set(script.id, script) },
    createElement: () => ({ remove() {} }),
    getElementById: (id) => scripts.get(id) ?? null,
  };
  return { win, doc, scripts };
}

function queuedCalls(win, command) {
  return (win.oaiq?.q || []).filter((args) => args[0] === command);
}

test('does not initialize the OpenAI SDK or send events without a configured Pixel ID', () => {
  const { win, doc, scripts } = createBrowser();
  const service = createMeasurementService({ openAiEnabled: true, openAiPixelId: '', metricoolEnabled: true }, { win, doc });

  service.setConsent(true);
  assert.equal(service.trackPageViewed('/'), false);
  assert.equal(win.oaiq, undefined);
  assert.equal(scripts.size, 0);
  assert.equal(shouldRenderMetricool({ enabled: true, consentGranted: false, pathname: '/' }), false);
});

test('initializes once after consent and tracks one page view per effective route', () => {
  const { win, doc, scripts } = createBrowser();
  const service = createMeasurementService({ openAiEnabled: true, openAiPixelId: 'px_test_123', metricoolEnabled: false }, { win, doc });

  assert.equal(service.trackPageViewed('/'), false);
  service.setConsent(true);
  service.setConsent(true);
  assert.equal(scripts.size, 1);
  assert.equal(queuedCalls(win, 'init').length, 1);
  assert.equal(service.trackPageViewed('/'), true);
  assert.equal(service.trackPageViewed('/'), false);
  assert.equal(service.trackPageViewed('/products'), true);
  assert.equal(queuedCalls(win, 'measure').length, 2);
  service.setConsent(false);
  assert.deepEqual(queuedCalls(win, 'consent').map((call) => call[1]), [true, false]);
});

test('sends product demo and WhatsApp custom events once for rapid repeated clicks', () => {
  const { win, doc } = createBrowser();
  let time = 100;
  const service = createMeasurementService({ openAiEnabled: true, openAiPixelId: 'px_test_456' }, { win, doc, now: () => time });
  service.setConsent(true);

  assert.equal(service.trackDemoClicked('dyxersales'), true);
  assert.equal(service.trackDemoClicked('dyxersales'), false);
  assert.equal(service.trackWhatsAppClicked(), true);
  assert.equal(service.trackWhatsAppClicked(), false);
  time += 1300;
  assert.equal(service.trackWhatsAppClicked(), true);

  const events = queuedCalls(win, 'measure');
  assert.equal(events[0][1], 'custom');
  assert.deepEqual(events[0][2].contents[0], { id: 'dyxersales', name: 'dyxersales', content_type: 'product' });
  assert.equal(events[0][3].custom_event_name, 'demo_clicked');
  assert.equal(events[1][3].custom_event_name, 'whatsapp_clicked');
  assert.equal(events[2][3].custom_event_name, 'whatsapp_clicked');
  assert.equal(JSON.stringify(events).includes('email'), false);
});

test('captures only allowlisted attribution and restores it after route navigation', () => {
  const { win } = createBrowser('https://www.dyxersoft.com/products/dyxersales?utm_source=chatgpt&utm_campaign=q4&oppref=opaque_ref&email=person%40example.com');
  assert.deepEqual(captureMeasurementAttribution(win), {
    utm_source: 'chatgpt',
    utm_campaign: 'q4',
    oppref: 'opaque_ref',
  });

  win.location.href = 'https://www.dyxersoft.com/#contacto';
  assert.equal(restoreMeasurementAttribution(win), true);
  assert.equal(win.location.href, 'https://www.dyxersoft.com/?utm_source=chatgpt&utm_campaign=q4&oppref=opaque_ref#contacto');
  assert.deepEqual(readMeasurementAttribution(win), { utm_source: 'chatgpt', utm_campaign: 'q4', oppref: 'opaque_ref' });
});

test('limits measurement and Metricool to public marketing routes and explicit consent', () => {
  assert.equal(isMeasurementPublicPath('/'), true);
  assert.equal(isMeasurementPublicPath('/products/dyxersales'), true);
  assert.equal(isMeasurementPublicPath('/blog/post'), true);
  assert.equal(isMeasurementPublicPath('/login'), false);
  assert.equal(isMeasurementPublicPath('/api/v1/leads'), false);
  assert.equal(shouldRenderMetricool({ enabled: true, consentGranted: true, pathname: '/products' }), true);
  assert.equal(shouldRenderMetricool({ enabled: false, consentGranted: true, pathname: '/' }), false);
  assert.equal(shouldRenderMetricool({ enabled: true, consentGranted: false, pathname: '/' }), false);
});

test('records a lead event only when the public lead endpoint confirms success', async () => {
  let confirmed = 0;
  await assert.rejects(() => submitPublicLead({
    endpoint: '/api/v1/leads/public',
    body: { fullName: 'Test User' },
    fetchImpl: async () => ({ ok: false, json: async () => ({ success: false, message: 'Validation failed' }) }),
    onConfirmed: () => { confirmed += 1; },
  }), /Validation failed/);
  assert.equal(confirmed, 0);

  const payload = await submitPublicLead({
    endpoint: '/api/v1/leads/public',
    body: { fullName: 'Test User' },
    fetchImpl: async () => ({ ok: true, json: async () => ({ success: true }) }),
    onConfirmed: () => { confirmed += 1; },
  });
  assert.equal(payload.success, true);
  assert.equal(confirmed, 1);
});
