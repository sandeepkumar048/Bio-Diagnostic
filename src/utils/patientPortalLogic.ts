import type { BiomarkerResult, PatientReport } from '../data/labData';
import type { BookedAppointment } from './labLogic';

export const ALLOWED_BRANCHES = [
  'Sukedhara Branch (Kathmandu)',
  'Gwarko Branch (Lalitpur)',
] as const;

export type PreferredBranchOption = (typeof ALLOWED_BRANCHES)[number];

export const NOTIFICATION_CHANNELS = ['email', 'sms', 'both'] as const;

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export interface NotificationPreferenceInput {
  enabled: boolean;
  channel: NotificationChannel;
  email: string;
  phone: string;
}

export interface PatientNotificationPreference extends NotificationPreferenceInput {
  ownerUid: string;
}

export interface PatientProfileData {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  ageGender: string;
  preferredBranch: PreferredBranchOption;
  patientCode: string;
}

export interface PatientProfileUpdateInput {
  fullName: string;
  phone: string;
  ageGender: string;
  preferredBranch: PreferredBranchOption;
}

export interface StoredPatientReport extends PatientReport {
  ownerUid: string;
  createdAtMs?: number;
}

export interface StoredPatientAppointment extends BookedAppointment {
  ownerUid: string;
  status: 'Scheduled' | 'Cancelled';
  createdAtMs?: number;
}

// Verbatim patterns synchronized with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_PATTERNS = {
  id: /^[a-zA-Z0-9_-]+$/,
  patientCode: /^BDL-[0-9]{4}-[A-Z0-9]{4,8}$/,
  reportId: /^[A-Z0-9-]+$/,
  bookingRef: /^BDL-[0-9]{4}-[0-9]{4}$/,
  isoDate: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  notificationEmail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  notificationPhone: /^[0-9+\-\s()]{7,24}$/,
} as const;

export const BLUEPRINT_LIMITS = {
  uidMax: 128,
  fullNameMin: 2,
  fullNameMax: 120,
  emailMax: 160,
  phoneMax: 24,
  ageGenderMax: 40,
  patientCodeMax: 32,
  panelNameMax: 120,
  referredByMax: 120,
  collectedAtMax: 80,
  reportedAtMax: 80,
  pathologistMax: 140,
  summaryNoteMax: 1000,
  biomarkersMax: 25,
  branchMax: 140,
  timeMax: 60,
  addressMax: 240,
  notesMax: 500,
} as const;

function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function derivePatientCode(uid: string, year: number = new Date().getFullYear()): string {
  const alnum = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = (alnum.slice(0, 6) || '1001').padEnd(4, '0');
  return `BDL-${year}-${suffix}`;
}

export function sanitizePatientProfileCreate(
  uid: string,
  displayName: string | null | undefined,
  email: string | null | undefined
): PatientProfileData {
  const cleanName = clampString(displayName || 'Registered Patient', BLUEPRINT_LIMITS.fullNameMax);
  const fullName = cleanName.length >= BLUEPRINT_LIMITS.fullNameMin ? cleanName : 'Registered Patient';
  const cleanEmail = clampString(email || '', BLUEPRINT_LIMITS.emailMax);

  return {
    uid: clampString(uid, BLUEPRINT_LIMITS.uidMax),
    fullName,
    email: cleanEmail,
    phone: '',
    ageGender: '',
    preferredBranch: ALLOWED_BRANCHES[0],
    patientCode: derivePatientCode(uid),
  };
}

export function validateProfileUpdateInput(
  input: PatientProfileUpdateInput
): { ok: true; sanitized: PatientProfileUpdateInput } | { ok: false; error: string } {
  const fullName = clampString(input.fullName, BLUEPRINT_LIMITS.fullNameMax);
  if (fullName.length < BLUEPRINT_LIMITS.fullNameMin) {
    return { ok: false, error: 'Full name must be at least 2 characters.' };
  }

  const phone = clampString(input.phone, BLUEPRINT_LIMITS.phoneMax);
  if (phone && phone.replace(/\D/g, '').length < 7) {
    return { ok: false, error: 'Please enter a valid 7 to 15 digit phone number (or leave blank).' };
  }

  const ageGender = clampString(input.ageGender, BLUEPRINT_LIMITS.ageGenderMax);
  const preferredBranch: PreferredBranchOption = ALLOWED_BRANCHES.includes(input.preferredBranch)
    ? input.preferredBranch
    : ALLOWED_BRANCHES[0];

  return {
    ok: true,
    sanitized: {
      fullName,
      phone,
      ageGender,
      preferredBranch,
    },
  };
}

export function sanitizeLabReportForFirestore(
  ownerUid: string,
  report: PatientReport,
  overridePatientName?: string
): Omit<StoredPatientReport, 'createdAtMs' | 'mobile'> {
  const cleanBiomarkers: BiomarkerResult[] = report.biomarkers
    .slice(0, BLUEPRINT_LIMITS.biomarkersMax)
    .map((b) => ({
      parameter: clampString(b.parameter, 100) || 'Biomarker',
      value: clampString(b.value, 40) || '—',
      unit: clampString(b.unit, 30) || '—',
      referenceRange: clampString(b.referenceRange, 60) || '—',
      status:
        b.status === 'Borderline' || b.status === 'Attention' ? b.status : 'Normal',
    }));

  const patientName = clampString(
    overridePatientName || report.patientName,
    BLUEPRINT_LIMITS.fullNameMax
  );

  return {
    ownerUid: clampString(ownerUid, BLUEPRINT_LIMITS.uidMax),
    patientId: clampString(report.patientId.toUpperCase(), BLUEPRINT_LIMITS.patientCodeMax),
    patientName: patientName.length >= 2 ? patientName : 'Registered Patient',
    ageGender: clampString(report.ageGender, BLUEPRINT_LIMITS.ageGenderMax) || 'Adult',
    panelName: clampString(report.panelName, BLUEPRINT_LIMITS.panelNameMax) || 'Diagnostic Panel',
    referredBy: clampString(report.referredBy, BLUEPRINT_LIMITS.referredByMax),
    collectedAt: clampString(report.collectedAt, BLUEPRINT_LIMITS.collectedAtMax) || 'Recent Visit',
    reportedAt: clampString(report.reportedAt, BLUEPRINT_LIMITS.reportedAtMax) || 'Verified',
    status: report.status === 'Sample Processing' ? 'Sample Processing' : 'Report Ready',
    pathologist:
      clampString(report.pathologist, BLUEPRINT_LIMITS.pathologistMax) ||
      'Verified by MD Pathologist',
    summaryNote:
      clampString(report.summaryNote, BLUEPRINT_LIMITS.summaryNoteMax) ||
      'Clinical findings reviewed.',
    biomarkers: cleanBiomarkers,
  };
}

export function sanitizeAppointmentForFirestore(
  ownerUid: string,
  booking: BookedAppointment
): Omit<StoredPatientAppointment, 'createdAt' | 'createdAtMs'> {
  return {
    ownerUid: clampString(ownerUid, BLUEPRINT_LIMITS.uidMax),
    bookingRef: clampString(booking.bookingRef, BLUEPRINT_LIMITS.patientCodeMax),
    fullName: clampString(booking.fullName, BLUEPRINT_LIMITS.fullNameMax),
    phone: clampString(booking.phone, BLUEPRINT_LIMITS.phoneMax),
    email: clampString(booking.email, BLUEPRINT_LIMITS.emailMax),
    preferredBranch: clampString(booking.preferredBranch, BLUEPRINT_LIMITS.branchMax),
    preferredDate: clampString(booking.preferredDate, 20),
    preferredTime: clampString(booking.preferredTime, BLUEPRINT_LIMITS.timeMax),
    selectedTest: clampString(booking.selectedTest, BLUEPRINT_LIMITS.panelNameMax),
    homeCollection: Boolean(booking.homeCollection),
    address: booking.homeCollection
      ? clampString(booking.address, BLUEPRINT_LIMITS.addressMax)
      : '',
    notes: clampString(booking.notes, BLUEPRINT_LIMITS.notesMax),
    status: 'Scheduled',
  };
}

export function validateNotificationPreferenceInput(
  input: NotificationPreferenceInput
): { ok: true; sanitized: NotificationPreferenceInput } | { ok: false; error: string } {
  const channel: NotificationChannel = NOTIFICATION_CHANNELS.includes(input.channel)
    ? input.channel
    : 'email';
  const enabled = Boolean(input.enabled);
  const email = clampString(input.email, BLUEPRINT_LIMITS.emailMax);
  const phone = clampString(input.phone, BLUEPRINT_LIMITS.phoneMax);

  if (enabled && (channel === 'email' || channel === 'both')) {
    if (email.length < 5 || !BLUEPRINT_PATTERNS.notificationEmail.test(email)) {
      return {
        ok: false,
        error: 'Please enter a valid email address to receive report notifications.',
      };
    }
  }

  if (enabled && (channel === 'sms' || channel === 'both')) {
    const digitCount = phone.replace(/\D/g, '').length;
    if (
      phone.length < 7 ||
      digitCount < 7 ||
      digitCount > 15 ||
      !BLUEPRINT_PATTERNS.notificationPhone.test(phone)
    ) {
      return {
        ok: false,
        error: 'Please enter a valid 7 to 15 digit mobile number for SMS alerts.',
      };
    }
  }

  return {
    ok: true,
    sanitized: {
      enabled,
      channel,
      email,
      phone,
    },
  };
}

export function sanitizeNotificationPreferenceForFirestore(
  ownerUid: string,
  input: NotificationPreferenceInput
): PatientNotificationPreference {
  const channel: NotificationChannel = NOTIFICATION_CHANNELS.includes(input.channel)
    ? input.channel
    : 'email';
  return {
    ownerUid: clampString(ownerUid, BLUEPRINT_LIMITS.uidMax),
    enabled: Boolean(input.enabled),
    channel,
    email: clampString(input.email, BLUEPRINT_LIMITS.emailMax),
    phone: clampString(input.phone, BLUEPRINT_LIMITS.phoneMax),
  };
}

export function formatNotificationChannelSummary(pref: NotificationPreferenceInput): string {
  if (!pref.enabled) {
    return 'Notifications off';
  }
  if (pref.channel === 'email') {
    return pref.email ? `Email (${pref.email})` : 'Email';
  }
  if (pref.channel === 'sms') {
    return pref.phone ? `SMS (${pref.phone})` : 'SMS';
  }
  const targets = [pref.email, pref.phone].filter(Boolean).join(' & ');
  return targets ? `Email & SMS (${targets})` : 'Email & SMS';
}

