import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });
const lintFiles = [
  'src/app/layout.tsx',
  'src/components/public/MeasurementConsent.jsx',
  'src/components/public/ContactForm.jsx',
  'src/components/public/DyxersoftLanding.jsx',
  'src/components/public/Footer.jsx',
  'src/components/public/Header.jsx',
  'src/components/public/products/ProductPage.jsx',
  'src/lib/measurement.js',
  'src/lib/publicLeadSubmission.js',
  'src/server/modules/leads/leads.schemas.ts',
  'src/server/modules/leads/leads.service.ts',
  'test/measurement.test.mjs',
  'test/deploymentConfig.test.mjs',
];

export default [
  ...compat.extends('next/core-web-vitals', 'next/typescript').map((config) => ({ ...config, files: lintFiles })),
  { ignores: ['.next/**', 'next-env.d.ts'] },
];
