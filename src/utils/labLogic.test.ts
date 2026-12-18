import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_REPORTS, HEALTH_PACKAGES } from '../data/labData';
import {
  buildWhatsAppUrl,
  calculatePackageSavings,
  createAppointmentRecord,
  filterHealthPackages,
  formatReportText,
  getTomorrowLocalIso,
  lookupPatientReport,
  normalizePhoneDigits,
  validateAppointmentForm,
  validateNewsletterEmail,
} from './labLogic';

test('normalizePhoneDigits strips spaces, hyphens, and +977 Nepal country code', () => {
  assert.equal(normalizePhoneDigits('9841-227-865'), '9841227865');
  assert.equal(normalizePhoneDigits('+977 9841227865'), '9841227865');
  assert.equal(normalizePhoneDigits('01-4536400'), '014536400');
});

test('validateAppointmentForm rejects missing required fields, past dates, and missing home address', () => {
  const res = validateAppointmentForm(
    {
      fullName: 'A',
      phone: '123',
      email: 'not-an-email',
      preferredBranch: 'Sukedhara Branch (Kathmandu)',
      preferredDate: '2025-01-01',
      preferredTime: '06:30 AM - 08:30 AM',
      selectedTest: '',
      homeCollection: true,
      address: 'Ktm',
      notes: '',
    },
    '2026-11-26'
  );

  assert.equal(res.isValid, false);
  assert.ok(res.errors.fullName);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.email);
  assert.ok(res.errors.preferredDate);
  assert.ok(res.errors.selectedTest);
  assert.ok(res.errors.address);
});

test('validateAppointmentForm accepts valid clinic booking and creates clean record', () => {
  const input = {
    fullName: '  Ramesh Adhikari ',
    phone: '+977 9841227865',
    email: 'ramesh@example.com',
    preferredBranch: 'Sukedhara Branch (Kathmandu)',
    preferredDate: '2026-11-27',
    preferredTime: '06:30 AM - 08:30 AM (Fasting Ideal)',
    selectedTest: 'Executive Full Body Wellness',
    homeCollection: false,
    address: 'Should be ignored when clinic visit',
    notes: ' Fasting sample ',
  };

  const validation = validateAppointmentForm(input, '2026-11-26');
  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});

  const record = createAppointmentRecord(input, new Date('2026-11-26T08:00:00Z'), '4321');
  assert.equal(record.bookingRef, 'BDL-2026-4321');
  assert.equal(record.fullName, 'Ramesh Adhikari');
  assert.equal(record.address, '');
  assert.equal(record.notes, 'Fasting sample');
});

test('calculatePackageSavings computes exact amount and percentage', () => {
  assert.deepEqual(calculatePackageSavings(7500, 4950), {
    savingsAmount: 2550,
    discountPercent: 34,
  });
  assert.deepEqual(calculatePackageSavings(1000, 1200), {
    savingsAmount: 0,
    discountPercent: 0,
  });
});

test('filterHealthPackages filters by category and biomarker keyword', () => {
  const cardiac = filterHealthPackages(HEALTH_PACKAGES, 'Cardiac & Diabetic', '');
  assert.ok(cardiac.length >= 2);
  assert.ok(cardiac.every((p) => p.category === 'Cardiac & Diabetic'));

  const thyroid = filterHealthPackages(HEALTH_PACKAGES, 'All', 'thyroid');
  assert.ok(thyroid.length >= 2);

  const empty = filterHealthPackages(HEALTH_PACKAGES, 'All', 'nonexistent-biomarker-xyz');
  assert.equal(empty.length, 0);
});

test('lookupPatientReport supports case-insensitive IDs and formatted mobile numbers', () => {
  const ok = lookupPatientReport(DEMO_REPORTS, ' bdl-2026-1042 ', '+977 9841-227865');
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.report.patientName, 'Suman Shrestha');
    const text = formatReportText(ok.report);
    assert.match(text, /BIODIAGNOSTICS PATH LABS/);
    assert.match(text, /Hemoglobin \(Hb\): 14\.8 g\/dL/);
  }

  const bad = lookupPatientReport(DEMO_REPORTS, 'BDL-9999-0000', '9841227865');
  assert.equal(bad.ok, false);
});

test('validateNewsletterEmail and buildWhatsAppUrl work reliably', () => {
  assert.equal(validateNewsletterEmail('').ok, false);
  assert.equal(validateNewsletterEmail('invalid@').ok, false);
  assert.equal(validateNewsletterEmail('patient@biodiagnostic.com.np').ok, true);

  const url = buildWhatsAppUrl(
    '+977-9747227865',
    'Home Sample Collection',
    'Sukedhara Branch (Kathmandu)',
    'Need CBC at 7 AM'
  );
  assert.ok(url.startsWith('https://wa.me/9779747227865?text='));
  assert.ok(decodeURIComponent(url).includes('Need CBC at 7 AM'));
});

test('getTomorrowLocalIso returns next calendar day without UTC drift', () => {
  const sampleDate = new Date(2026, 10, 26, 23, 30, 0); // Nov 26, 2026 23:30 local
  assert.equal(getTomorrowLocalIso(sampleDate), '2026-11-27');
});
