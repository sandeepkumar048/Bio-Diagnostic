import type { HealthPackage, PackageCategory, PatientReport } from '../data/labData';

export interface AppointmentFormInput {
  fullName: string;
  phone: string;
  email: string;
  preferredBranch: string;
  preferredDate: string;
  preferredTime: string;
  selectedTest: string;
  homeCollection: boolean;
  address: string;
  notes: string;
}

export interface AppointmentValidationErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  preferredDate?: string;
  selectedTest?: string;
  address?: string;
}

export interface BookedAppointment extends AppointmentFormInput {
  bookingRef: string;
  createdAt: string;
}

export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayLocalIso(now: Date = new Date()): string {
  return formatLocalIsoDate(now);
}

export function getTomorrowLocalIso(now: Date = new Date()): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return formatLocalIsoDate(next);
}

export function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('977') && digits.length >= 12) {
    return digits.slice(3);
  }
  return digits;
}

export function validateAppointmentForm(
  input: AppointmentFormInput,
  todayIso: string = getTodayLocalIso()
): { isValid: boolean; errors: AppointmentValidationErrors } {
  const errors: AppointmentValidationErrors = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter the patient full name (at least 2 characters).';
  }

  const digits = normalizePhoneDigits(input.phone);
  if (digits.length < 7 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone or mobile number.';
  }

  const emailTrimmed = input.email.trim();
  if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.preferredDate.trim()) {
    errors.preferredDate = 'Please select a preferred appointment date.';
  } else if (input.preferredDate < todayIso) {
    errors.preferredDate = 'Please select today or an upcoming date.';
  }

  if (!input.selectedTest.trim()) {
    errors.selectedTest = 'Please choose a diagnostic test or package.';
  }

  if (input.homeCollection && input.address.trim().length < 6) {
    errors.address = 'Please enter a complete home collection address and landmark.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createAppointmentRecord(
  input: AppointmentFormInput,
  now: Date = new Date(),
  randomSuffix?: string
): BookedAppointment {
  const suffix =
    randomSuffix ??
    String(Math.floor(1000 + Math.random() * 9000));
  const year = now.getFullYear();

  return {
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    preferredBranch: input.preferredBranch.trim(),
    preferredDate: input.preferredDate.trim(),
    preferredTime: input.preferredTime.trim(),
    selectedTest: input.selectedTest.trim(),
    homeCollection: input.homeCollection,
    address: input.homeCollection ? input.address.trim() : '',
    notes: input.notes.trim(),
    bookingRef: `BDL-${year}-${suffix}`,
    createdAt: now.toISOString(),
  };
}

export function calculatePackageSavings(
  originalPrice: number,
  price: number
): { savingsAmount: number; discountPercent: number } {
  if (originalPrice <= 0 || price >= originalPrice) {
    return { savingsAmount: 0, discountPercent: 0 };
  }
  const savingsAmount = originalPrice - price;
  const discountPercent = Math.round((savingsAmount / originalPrice) * 100);
  return { savingsAmount, discountPercent };
}

export function filterHealthPackages(
  packages: readonly HealthPackage[],
  category: PackageCategory,
  searchQuery: string
): HealthPackage[] {
  const q = searchQuery.trim().toLowerCase();

  return packages.filter((pkg) => {
    const matchesCategory = category === 'All' || pkg.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;

    const searchable = [
      pkg.name,
      pkg.tagline,
      pkg.description,
      pkg.category,
      ...pkg.testsIncluded,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(q);
  });
}

export type ReportLookupResult =
  | { ok: true; report: PatientReport }
  | { ok: false; error: string };

export function lookupPatientReport(
  reports: readonly PatientReport[],
  rawPatientId: string,
  rawMobile: string
): ReportLookupResult {
  const cleanId = rawPatientId.trim().toUpperCase();
  const cleanMobile = normalizePhoneDigits(rawMobile);

  if (!cleanId) {
    return { ok: false, error: 'Please enter your Patient ID (e.g. BDL-2026-1042).' };
  }

  if (cleanMobile.length < 7) {
    return { ok: false, error: 'Please enter the registered mobile number used at booking.' };
  }

  const found = reports.find(
    (r) =>
      r.patientId.toUpperCase() === cleanId &&
      normalizePhoneDigits(r.mobile) === cleanMobile
  );

  if (!found) {
    return {
      ok: false,
      error:
        'No matching clinical record was found for that Patient ID and mobile number. Check your receipt or try one of the sample records.',
    };
  }

  return { ok: true, report: found };
}

export function formatReportText(report: PatientReport): string {
  const divider = '='.repeat(64);
  const rows = report.biomarkers
    .map(
      (b) =>
        `- ${b.parameter}: ${b.value} ${b.unit} (Ref: ${b.referenceRange}) [${b.status}]`
    )
    .join('\n');

  return [
    divider,
    'BIODIAGNOSTICS PATH LABS — A REFERENCE LABORATORY',
    'Nepal Government Approved | ISO 15189:2022 | ilac-MRA | QAI',
    'Sukedhara, Kathmandu (01-4536400) | Gwarko, Lalitpur (01-5200364)',
    divider,
    `Patient ID   : ${report.patientId}`,
    `Patient Name : ${report.patientName} (${report.ageGender})`,
    `Panel        : ${report.panelName}`,
    `Referred By  : ${report.referredBy}`,
    `Collected    : ${report.collectedAt}`,
    `Status       : ${report.status} (${report.reportedAt})`,
    '',
    'CLINICAL BIOMARKER RESULTS',
    '-'.repeat(64),
    rows,
    '',
    'CLINICAL SUMMARY',
    report.summaryNote,
    '',
    `Sign-Off     : ${report.pathologist}`,
    divider,
  ].join('\n');
}

export function validateNewsletterEmail(email: string): {
  ok: boolean;
  error?: string;
} {
  const trimmed = email.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter your email address.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, error: 'Please enter a valid email address (e.g. name@example.com).' };
  }
  return { ok: true };
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  topic: string,
  branch: string,
  customNote: string
): string {
  const digits = phoneNumber.replace(/\D/g, '');
  const parts = [
    `Hello Biodiagnostics Path Labs,`,
    `Inquiry Topic: ${topic.trim()}`,
    `Preferred Branch: ${branch.trim()}`,
  ];
  const note = customNote.trim();
  if (note) {
    parts.push(`Message: ${note}`);
  }
  const text = encodeURIComponent(parts.join('\n'));
  return `https://wa.me/${digits}?text=${text}`;
}
