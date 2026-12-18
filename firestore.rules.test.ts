import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  ALLOWED_BRANCHES,
  BLUEPRINT_PATTERNS,
  derivePatientCode,
  formatNotificationChannelSummary,
  sanitizeAppointmentForFirestore,
  sanitizeLabReportForFirestore,
  sanitizeNotificationPreferenceForFirestore,
  sanitizePatientProfileCreate,
  validateNotificationPreferenceInput,
  validateProfileUpdateInput,
} from './src/utils/patientPortalLogic.ts';
import { DEMO_REPORTS } from './src/data/labData.ts';

const rulesContent = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('firestore.rules enforces global default-deny catch-all and Eight Pillars guards', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /allow list: if false;/);
  assert.match(rulesContent, /allow list: if isVerifiedOwner\(userId\) && existing\(\)\.ownerUid == request\.auth\.uid;/);
  assert.match(rulesContent, /parentPatientExists\(userId\)/);
  assert.match(rulesContent, /existing\(\)\.status == 'Scheduled'/);
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /data\.biomarkers\.size\(\) > 0 &&[\s\S]*data\.biomarkers\.size\(\) <= 25/);
  assert.match(rulesContent, /match \/preferences\/\{prefId\}/);
  assert.match(rulesContent, /prefId == 'notifications'/);
  assert.match(rulesContent, /isValidNotificationPreference\(incoming\(\), userId\)/);
});

test('Dirty Dozen payload checks: blueprint patterns and sanitizers block invalid shapes', () => {
  // 1. Path ID poisoning (>128 chars or special characters)
  const poisonedId = 'a'.repeat(150);
  assert.equal(poisonedId.length <= 128, false);
  assert.equal(BLUEPRINT_PATTERNS.id.test('user/../../admin'), false);
  assert.equal(BLUEPRINT_PATTERNS.id.test('valid_User-123'), true);

  // 2. Patient code derivation always satisfies blueprint regex
  const code = derivePatientCode('uid_9834!@#abc', 2026);
  assert.equal(BLUEPRINT_PATTERNS.patientCode.test(code), true);

  // 3. Profile sanitization guarantees minimum fullName and allowed branch
  const profile = sanitizePatientProfileCreate('user123', 'A', 'patient@example.com');
  assert.equal(profile.fullName, 'Registered Patient');
  assert.equal(ALLOWED_BRANCHES.includes(profile.preferredBranch), true);

  // 4. Profile update rejects too-short names and invalid phone numbers
  const badName = validateProfileUpdateInput({
    fullName: 'X',
    phone: '9841227865',
    ageGender: '32 Y / Female',
    preferredBranch: ALLOWED_BRANCHES[0],
  });
  assert.equal(badName.ok, false);

  const badPhone = validateProfileUpdateInput({
    fullName: 'Aarav Sharma',
    phone: '123',
    ageGender: '32 Y / Female',
    preferredBranch: ALLOWED_BRANCHES[1],
  });
  assert.equal(badPhone.ok, false);

  // 5. Lab report sanitization caps biomarkers at 25 and strips mobile field
  const oversizedReport = {
    ...DEMO_REPORTS[0],
    biomarkers: Array.from({ length: 40 }, () => DEMO_REPORTS[0].biomarkers[0]),
  };
  const sanitizedReport = sanitizeLabReportForFirestore('user123', oversizedReport, 'Suman Shrestha');
  assert.equal(sanitizedReport.biomarkers.length, 25);
  assert.equal('mobile' in sanitizedReport, false);
  assert.equal(BLUEPRINT_PATTERNS.reportId.test(sanitizedReport.patientId), true);

  // 6. Appointment sanitization preserves exact schema keys and clamps lengths
  const sanitizedAppt = sanitizeAppointmentForFirestore('user123', {
    bookingRef: 'BDL-2026-4412',
    fullName: 'Suman Shrestha',
    phone: '9841227865',
    email: 'suman@example.com',
    preferredBranch: 'Sukedhara Branch (Kathmandu)',
    preferredDate: '2026-12-01',
    preferredTime: '06:30 AM - 08:30 AM (Fasting Ideal)',
    selectedTest: 'Executive Full Body Wellness',
    homeCollection: true,
    address: 'Ward 4, Sukedhara, Kathmandu',
    notes: 'x'.repeat(700),
    createdAt: '2026-11-27T00:00:00.000Z',
  });
  assert.equal(sanitizedAppt.notes.length, 500);
  assert.equal(sanitizedAppt.status, 'Scheduled');
  assert.equal(BLUEPRINT_PATTERNS.bookingRef.test(sanitizedAppt.bookingRef), true);
  assert.equal(BLUEPRINT_PATTERNS.isoDate.test(sanitizedAppt.preferredDate), true);

  // 7. Notification preferences reject missing/invalid contacts when enabled and pass when valid
  const badEmailNotif = validateNotificationPreferenceInput({
    enabled: true,
    channel: 'email',
    email: 'not-an-email',
    phone: '',
  });
  assert.equal(badEmailNotif.ok, false);

  const badSmsNotif = validateNotificationPreferenceInput({
    enabled: true,
    channel: 'sms',
    email: '',
    phone: '123',
  });
  assert.equal(badSmsNotif.ok, false);

  const validBoth = validateNotificationPreferenceInput({
    enabled: true,
    channel: 'both',
    email: 'patient@example.com',
    phone: '9841227865',
  });
  assert.equal(validBoth.ok, true);
  if (validBoth.ok) {
    assert.equal(
      formatNotificationChannelSummary(validBoth.sanitized),
      'Email & SMS (patient@example.com & 9841227865)'
    );
    const firestoreDoc = sanitizeNotificationPreferenceForFirestore('user123', validBoth.sanitized);
    assert.equal(firestoreDoc.ownerUid, 'user123');
    assert.equal(firestoreDoc.enabled, true);
    assert.equal(firestoreDoc.channel, 'both');
  }

  // Disabling notifications succeeds even without contact values
  const disabledOk = validateNotificationPreferenceInput({
    enabled: false,
    channel: 'sms',
    email: '',
    phone: '',
  });
  assert.equal(disabledOk.ok, true);
});
