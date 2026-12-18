import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_REPORTS } from '../data/labData';
import {
  buildReportPdfFilename,
  generateClinicalReportPdf,
  sanitizePdfText,
} from './reportPdfGenerator';

test('sanitizePdfText normalizes Unicode dashes, bullets, quotes, and micro signs', () => {
  assert.equal(
    sanitizePdfText('TSH – 2.1 µIU/mL · “Normal” — Dr.’s note ✓'),
    'TSH - 2.1 uIU/mL | "Normal" - Dr.\'s note '
  );
});

test('buildReportPdfFilename formats clean uppercase PDF filenames', () => {
  assert.equal(
    buildReportPdfFilename(' bdl-2026-1042 '),
    'BDL-2026-1042-clinical-report.pdf'
  );
  assert.equal(buildReportPdfFilename('!!!'), 'BDL-REPORT-clinical-report.pdf');
});

test('generateClinicalReportPdf builds a valid PDF document for verified and interim reports', async () => {
  for (const report of DEMO_REPORTS) {
    const doc = await generateClinicalReportPdf(report);
    const pdfRaw = doc.output();
    const dataUri = doc.output('datauristring');

    assert.ok(doc.getNumberOfPages() >= 1, 'Expected at least 1 PDF page');
    assert.ok(pdfRaw.startsWith('%PDF-'), 'Expected valid PDF binary header');
    assert.ok(
      dataUri.startsWith('data:application/pdf'),
      'Expected PDF data URI prefix'
    );
    assert.ok(pdfRaw.length > 1000, 'Expected non-trivial PDF output size');
  }
});
