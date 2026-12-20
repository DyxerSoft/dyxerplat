'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  getMeasurementService,
  isMeasurementPublicPath,
  measurementConfig,
  METRICOOL_PIXEL_URL,
  readMeasurementConsent,
  shouldRenderMetricool,
} from '@/lib/measurement';

function MeasurementConsent() {
  const pathname = usePathname();
  const [consent, setConsent] = useState({ loaded: false, granted: false, choice: null });
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    const service = getMeasurementService();
    if (isMeasurementPublicPath(window.location.pathname)) {
      service?.captureAttribution();
      service?.restoreAttribution();
    }
    const initialChoice = readMeasurementConsent(window);
    service?.setConsent(initialChoice === true);
    setConsent({ loaded: true, granted: initialChoice === true, choice: initialChoice });

    const openPreferences = () => setPreferencesOpen(true);
    window.addEventListener('dyxersoft:open-measurement-preferences', openPreferences);
    return () => window.removeEventListener('dyxersoft:open-measurement-preferences', openPreferences);
  }, []);

  useEffect(() => {
    if (!isMeasurementPublicPath(pathname)) return;
    const service = getMeasurementService();
    service?.captureAttribution();
    service?.restoreAttribution();
    if (consent.loaded && consent.granted) service?.trackPageViewed(pathname);
  }, [pathname, consent.loaded, consent.granted]);

  const saveChoice = (granted) => {
    try {
      window.localStorage.setItem('dyxersoft_measurement_consent_v1', granted ? 'granted' : 'denied');
    } catch {
      // The choice still applies for the current page view.
    }
    getMeasurementService()?.setConsent(granted);
    setConsent({ loaded: true, granted, choice: granted });
    setPreferencesOpen(false);
  };

  const showBanner = isMeasurementPublicPath(pathname) && consent.loaded && (consent.choice === null || preferencesOpen);
  const showMetricool = shouldRenderMetricool({
    enabled: measurementConfig.metricoolEnabled,
    consentGranted: consent.granted,
    pathname,
  });

  return (
    <>
      {showMetricool && (
        <img
          key={`metricool-${pathname}`}
          src={METRICOOL_PIXEL_URL}
          alt=""
          aria-hidden="true"
          width="1"
          height="1"
          referrerPolicy="strict-origin"
          className="pointer-events-none fixed h-px w-px opacity-0"
        />
      )}
      {showBanner && (
        <aside
          role="dialog"
          aria-labelledby="measurement-consent-title"
          aria-describedby="measurement-consent-description"
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xl sm:inset-x-6 sm:bottom-6"
        >
          <h2 id="measurement-consent-title" className="text-base font-bold">Preferencias de medición</h2>
          <p id="measurement-consent-description" className="mt-2 text-sm leading-6 text-muted-foreground">
            Dyxersoft puede cargar ChatGPT Ads, Metricool y Cloudflare Web Analytics para medir páginas, rendimiento y acciones públicas. Puedes aceptar o rechazar esta medición.
          </p>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => saveChoice(false)} className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
              Rechazar
            </button>
            <button type="button" onClick={() => saveChoice(true)} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Aceptar medición
            </button>
          </div>
        </aside>
      )}
    </>
  );
}

export default MeasurementConsent;
