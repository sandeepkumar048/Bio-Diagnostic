import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Home,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  ShieldCheck,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { usePatientAuth } from '../context/PatientAuthContext';
import type { PatientReport } from '../data/labData';
import {
  ALLOWED_BRANCHES,
  type PreferredBranchOption,
} from '../utils/patientPortalLogic';
import { ReportNotificationToggle } from './ReportNotificationToggle';

interface PatientPortalPanelProps {
  onBookNewTest: () => void;
  onDownloadReport: (report: PatientReport) => Promise<void> | void;
  downloadingReportId: string | null;
  downloadedReportId: string | null;
}

type PortalTab = 'reports' | 'appointments' | 'profile';

function GoogleLogoSvg() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function PatientPortalPanel({
  onBookNewTest,
  onDownloadReport,
  downloadingReportId,
  downloadedReportId,
}: PatientPortalPanelProps) {
  const {
    user,
    authReady,
    profile,
    reports,
    appointments,
    notificationPrefs,
    loadingData,
    signingIn,
    authError,
    syncError,
    signInWithGoogle,
    signOutPatient,
    updatePatientProfile,
    saveNotificationPreferences,
    linkReceiptReport,
    cancelPortalAppointment,
  } = usePatientAuth();

  const [activeTab, setActiveTab] = useState<PortalTab>('reports');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  // Link receipt mini-form
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [receiptId, setReceiptId] = useState('');
  const [receiptMobile, setReceiptMobile] = useState('');
  const [linkStatus, setLinkStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [linking, setLinking] = useState(false);

  // Profile editor state
  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [ageGenderInput, setAgeGenderInput] = useState('');
  const [branchInput, setBranchInput] = useState<PreferredBranchOption>(ALLOWED_BRANCHES[0]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Appointment cancel loading ref
  const [cancellingRef, setCancellingRef] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullNameInput(profile.fullName);
      setPhoneInput(profile.phone);
      setAgeGenderInput(profile.ageGender);
      setBranchInput(profile.preferredBranch);
    }
  }, [profile]);

  useEffect(() => {
    if (reports.length === 0) {
      setSelectedReportId(null);
      return;
    }
    if (!selectedReportId || !reports.some((r) => r.patientId === selectedReportId)) {
      setSelectedReportId(reports[0].patientId);
    }
  }, [reports, selectedReportId]);

  const activeReport =
    reports.find((r) => r.patientId === selectedReportId) ?? reports[0] ?? null;

  const handleLinkReceipt = async (e: FormEvent) => {
    e.preventDefault();
    setLinkStatus(null);
    setLinking(true);
    const res = await linkReceiptReport(receiptId, receiptMobile);
    setLinking(false);
    if (!res.ok) {
      setLinkStatus({ type: 'error', message: res.error });
      return;
    }
    setSelectedReportId(res.reportId);
    setReceiptId('');
    setReceiptMobile('');
    setLinkStatus({
      type: 'success',
      message: `Report ${res.reportId} has been securely linked to your account.`,
    });
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileStatus(null);
    setSavingProfile(true);
    const res = await updatePatientProfile({
      fullName: fullNameInput,
      phone: phoneInput,
      ageGender: ageGenderInput,
      preferredBranch: branchInput,
    });
    setSavingProfile(false);
    if (!res.ok) {
      setProfileStatus({ type: 'error', message: res.error });
      return;
    }
    setProfileStatus({
      type: 'success',
      message: 'Patient profile updated and saved securely.',
    });
  };

  const handleCancelBooking = async (bookingRef: string) => {
    setCancellingRef(bookingRef);
    await cancelPortalAppointment(bookingRef);
    setCancellingRef(null);
  };

  if (!authReady) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center">
        <Loader2
          className="w-7 h-7 text-[#0E1D5C] dark:text-[#93A8F5] animate-spin mb-3"
          aria-hidden="true"
        />
        <p className="text-sm text-[#647087] dark:text-[#CBD5E1]">
          Checking secure patient session...
        </p>
      </div>
    );
  }

  // Signed-out authentication card
  if (!user) {
    return (
      <div data-testid="patient-login-card" className="space-y-6">
        <div className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/12 dark:border-[#24346B] p-5 sm:p-6">
          <div className="flex items-start gap-3.5 mb-5">
            <span className="w-11 h-11 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h4 className="font-display text-lg font-bold text-[#0E1D5C] dark:text-white">
                Biodiagnostics Patient Login
              </h4>
              <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mt-1">
                Sign in with your verified Google account to access your private clinical reports,
                download verified results, and manage upcoming appointments across devices.
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 mb-6 text-sm text-[#111629] dark:text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71] shrink-0"
                aria-hidden="true"
              />
              <span>Private medical record isolation — accessible only by your verified account</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71] shrink-0"
                aria-hidden="true"
              />
              <span>Instant access to biomarker reference tables &amp; downloadable lab reports</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71] shrink-0"
                aria-hidden="true"
              />
              <span>Instant Email &amp; SMS alerts when your verified lab reports are ready</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#15803d] dark:text-[#2ECC71] shrink-0"
                aria-hidden="true"
              />
              <span>Cloud-synced clinic &amp; home collection bookings with status tracking</span>
            </li>
          </ul>

          {authError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-4 py-3 text-sm text-rose-700 dark:text-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={signingIn}
            data-testid="google-signin-button"
            className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-white dark:bg-[#131F4A] hover:bg-slate-50 dark:hover:bg-[#1B2B63] text-[#0E1D5C] dark:text-white border-2 border-[#0E1D5C]/20 dark:border-[#3A4F94] font-semibold text-[15px] py-3.5 px-6 shadow-[0_10px_24px_rgba(14,29,92,0.12)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
          >
            {signingIn ? (
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleLogoSvg />
            )}
            <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
          </button>

          <p className="text-xs text-[#647087] dark:text-slate-400 text-center mt-3.5">
            Protected by Firebase Authentication &amp; Zero-Trust Firestore Access Rules
          </p>
        </div>
      </div>
    );
  }

  // Signed-in Patient Dashboard
  const displayName = profile?.fullName || user.displayName || 'Registered Patient';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div data-testid="patient-portal-dashboard" className="space-y-5">
      {/* Authenticated Patient Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#EEF2FB] dark:bg-[#09102B] border border-[#0E1D5C]/12 dark:border-[#24346B] p-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover border-2 border-white dark:border-[#24346B] shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-full icon-box-gradient text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
            >
              {initials || 'PT'}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display text-base font-bold text-[#0E1D5C] dark:text-white truncate">
                {displayName}
              </h4>
              {profile?.patientCode && (
                <span className="text-[11px] font-mono font-semibold text-[#D63018] dark:text-[#FF624A] bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/12 dark:border-[#24346B] px-2 py-0.5 rounded-md">
                  {profile.patientCode}
                </span>
              )}
            </div>
            <p className="text-xs text-[#647087] dark:text-[#CBD5E1] truncate">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOutPatient()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1D5C] dark:text-slate-200 hover:text-[#D63018] dark:hover:text-[#FF624A] bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] px-3.5 py-2 rounded-full transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {(authError || syncError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-4 py-3 text-sm text-rose-700 dark:text-rose-200"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{authError || syncError}</span>
        </div>
      )}

      {/* Portal Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Patient portal sections"
        className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-[#24346B] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reports'}
          onClick={() => setActiveTab('reports')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'reports'
              ? 'bg-[#0E1D5C] text-white dark:bg-[#E63920]'
              : 'bg-[#F7F9FD] dark:bg-[#09102B] text-[#647087] dark:text-slate-300 hover:text-[#0E1D5C] dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" aria-hidden="true" />
          <span>My Lab Reports ({reports.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'appointments'}
          onClick={() => setActiveTab('appointments')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'appointments'
              ? 'bg-[#0E1D5C] text-white dark:bg-[#E63920]'
              : 'bg-[#F7F9FD] dark:bg-[#09102B] text-[#647087] dark:text-slate-300 hover:text-[#0E1D5C] dark:hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4" aria-hidden="true" />
          <span>My Appointments ({appointments.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#0E1D5C] text-white dark:bg-[#E63920]'
              : 'bg-[#F7F9FD] dark:bg-[#09102B] text-[#647087] dark:text-slate-300 hover:text-[#0E1D5C] dark:hover:text-white'
          }`}
        >
          <UserIcon className="w-4 h-4" aria-hidden="true" />
          <span>Patient Profile</span>
        </button>
      </div>

      {loadingData ? (
        <div className="py-10 flex flex-col items-center justify-center text-center">
          <Loader2
            className="w-6 h-6 text-[#0E1D5C] dark:text-[#93A8F5] animate-spin mb-2.5"
            aria-hidden="true"
          />
          <p className="text-sm text-[#647087] dark:text-[#CBD5E1]">
            Syncing your encrypted clinical records...
          </p>
        </div>
      ) : null}

      {/* TAB 1: MY LAB REPORTS */}
      {!loadingData && activeTab === 'reports' && (
        <div className="space-y-5">
          <ReportNotificationToggle
            preference={
              notificationPrefs ?? {
                enabled: false,
                channel: 'email',
                email: profile?.email || user.email || '',
                phone: profile?.phone || '',
              }
            }
            defaultEmail={profile?.email || user.email || ''}
            defaultPhone={profile?.phone || ''}
            onSave={saveNotificationPreferences}
            persistenceLabel="Synced securely to your patient account"
            contextSubtitle="Get notified by Email or SMS the moment your lab reports are verified ready."
            testIdPrefix="portal-notify"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#647087] dark:text-slate-400">
              Select a clinical report to inspect biomarkers or download
            </p>
            <button
              type="button"
              onClick={() => {
                setShowLinkForm((prev) => !prev);
                setLinkStatus(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D63018] dark:text-[#FF624A] hover:underline cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showLinkForm ? 'Close Receipt Linker' : 'Link Lab Receipt'}</span>
            </button>
          </div>

          {showLinkForm && (
            <form
              onSubmit={handleLinkReceipt}
              className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/12 dark:border-[#24346B] p-4 space-y-3"
            >
              <p className="text-xs text-[#647087] dark:text-[#CBD5E1]">
                Link a lab receipt to your account using the Patient ID and mobile number printed on
                your Biodiagnostics receipt.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={receiptId}
                  onChange={(e) => setReceiptId(e.target.value)}
                  placeholder="Patient ID (e.g. BDL-2026-1042)"
                  aria-label="Receipt Patient ID"
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs font-mono text-[#111629] dark:text-white"
                />
                <input
                  type="tel"
                  value={receiptMobile}
                  onChange={(e) => setReceiptMobile(e.target.value)}
                  placeholder="Mobile (e.g. 9841227865)"
                  aria-label="Receipt Mobile Number"
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs font-mono text-[#111629] dark:text-white"
                />
              </div>
              {linkStatus && (
                <p
                  className={`text-xs font-medium ${
                    linkStatus.type === 'success'
                      ? 'text-[#15803d] dark:text-[#2ECC71]'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {linkStatus.message}
                </p>
              )}
              <button
                type="submit"
                disabled={linking}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#0E1D5C] text-white hover:bg-[#182f88] transition-colors cursor-pointer disabled:opacity-60"
              >
                {linking ? 'Linking...' : 'Verify & Link Report'}
              </button>
            </form>
          )}

          {reports.length === 0 ? (
            <div className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B] p-6 text-center">
              <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mb-3">
                No laboratory reports are linked to your account yet.
              </p>
              <button
                type="button"
                onClick={onBookNewTest}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#E63920] text-white hover:bg-[#cc2e17] cursor-pointer"
              >
                Schedule a Diagnostic Test
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {reports.map((rep) => {
                  const isSelected = activeReport?.patientId === rep.patientId;
                  return (
                    <button
                      key={rep.patientId}
                      type="button"
                      onClick={() => setSelectedReportId(rep.patientId)}
                      className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EEF2FB] dark:bg-[#09102B] border-[#0E1D5C] dark:border-[#FF624A] shadow-sm'
                          : 'bg-[#F7F9FD] dark:bg-[#0D1536] border-[#0E1D5C]/10 dark:border-[#24346B] hover:border-[#0E1D5C]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-mono font-semibold text-[#D63018] dark:text-[#FF624A]">
                          {rep.patientId}
                        </span>
                        {rep.status === 'Report Ready' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803d] dark:text-[#2ECC71]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Ready</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Processing</span>
                          </span>
                        )}
                      </div>
                      <div className="font-display text-sm font-bold text-[#0E1D5C] dark:text-white line-clamp-1">
                        {rep.panelName}
                      </div>
                      <div className="text-xs text-[#647087] dark:text-slate-400 mt-0.5 truncate">
                        {rep.collectedAt}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeReport && (
                <div
                  data-testid="portal-active-report"
                  className="pt-5 border-t border-slate-200 dark:border-[#24346B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="text-xs font-mono text-[#D63018] dark:text-[#FF624A] mb-0.5">
                        {activeReport.patientId} · {activeReport.collectedAt}
                      </div>
                      <h5 className="font-display text-lg font-bold text-[#0E1D5C] dark:text-white">
                        {activeReport.panelName}
                      </h5>
                      <p className="text-xs text-[#647087] dark:text-[#CBD5E1]">
                        Patient: {activeReport.patientName} ({activeReport.ageGender}) · Ref:{' '}
                        {activeReport.referredBy}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDownloadReport(activeReport)}
                      disabled={downloadingReportId === activeReport.patientId}
                      data-testid="download-pdf-report-button"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#E63920] text-white hover:bg-[#cc2e17] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {downloadingReportId === activeReport.patientId ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {downloadingReportId === activeReport.patientId
                          ? 'Generating PDF...'
                          : downloadedReportId === activeReport.patientId
                          ? 'PDF Downloaded'
                          : activeReport.status === 'Report Ready'
                          ? 'Download PDF Report'
                          : 'Download Interim PDF'}
                      </span>
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#24346B] mb-4">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-[#EEF2FB] dark:bg-[#09102B] text-[#0E1D5C] dark:text-slate-200 text-xs">
                          <th className="py-2.5 px-3.5 font-semibold">Biomarker</th>
                          <th className="py-2.5 px-3.5 font-semibold">Result</th>
                          <th className="py-2.5 px-3.5 font-semibold">Reference</th>
                          <th className="py-2.5 px-3.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-[#24346B]">
                        {activeReport.biomarkers.map((row) => (
                          <tr key={row.parameter} className="bg-white dark:bg-[#131F4A]">
                            <td className="py-2.5 px-3.5 font-medium text-[#111629] dark:text-slate-100">
                              {row.parameter}
                            </td>
                            <td className="py-2.5 px-3.5 font-mono tabular-nums font-semibold text-[#0E1D5C] dark:text-[#93A8F5]">
                              {row.value}{' '}
                              <span className="text-xs font-normal text-[#647087] dark:text-slate-400">
                                {row.unit}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 font-mono tabular-nums text-xs text-[#647087] dark:text-slate-400">
                              {row.referenceRange}
                            </td>
                            <td className="py-2.5 px-3.5 text-xs font-semibold">
                              {row.status === 'Normal' && (
                                <span className="text-[#15803d] dark:text-[#2ECC71]">✓ Normal</span>
                              )}
                              {row.status === 'Borderline' && (
                                <span className="text-amber-700 dark:text-amber-400">
                                  ▲ Borderline
                                </span>
                              )}
                              {row.status === 'Attention' && (
                                <span className="text-rose-700 dark:text-rose-400">
                                  ! Attention
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="text-xs leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-2">
                    <strong className="text-[#111629] dark:text-white">Clinical Summary:</strong>{' '}
                    {activeReport.summaryNote}
                  </p>
                  <p className="text-xs text-[#647087] dark:text-slate-400">
                    {activeReport.pathologist}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: MY APPOINTMENTS */}
      {!loadingData && activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#647087] dark:text-slate-400">
              Appointments booked while signed in sync automatically to your account
            </p>
            <button
              type="button"
              onClick={onBookNewTest}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#E63920] text-white hover:bg-[#cc2e17] px-3.5 py-2 rounded-full transition-colors cursor-pointer"
            >
              <span>Book New Test</span>
            </button>
          </div>

          {appointments.length === 0 ? (
            <div className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B] p-6 text-center">
              <p className="text-sm text-[#647087] dark:text-[#CBD5E1] mb-1">
                No appointments are synced to your patient account yet.
              </p>
              <p className="text-xs text-[#647087] dark:text-slate-400">
                Schedule a lab visit or home sample collection below and it will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div
                  key={appt.bookingRef}
                  className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B] p-4 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-semibold text-[#D63018] dark:text-[#FF624A]">
                        {appt.bookingRef}
                      </span>
                      {appt.status === 'Scheduled' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803d] dark:text-[#2ECC71]">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Scheduled</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cancelled</span>
                        </span>
                      )}
                    </div>
                    <h5 className="font-display text-sm font-bold text-[#0E1D5C] dark:text-white">
                      {appt.selectedTest}
                    </h5>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#647087] dark:text-[#CBD5E1]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {appt.preferredDate} · {appt.preferredTime}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{appt.preferredBranch}</span>
                      </span>
                    </div>
                    {appt.homeCollection && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-[#0E1D5C] dark:text-[#93A8F5] font-medium pt-0.5">
                        <Home className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Home Collection: {appt.address}</span>
                      </div>
                    )}
                  </div>

                  {appt.status === 'Scheduled' && (
                    <button
                      type="button"
                      onClick={() => void handleCancelBooking(appt.bookingRef)}
                      disabled={cancellingRef === appt.bookingRef}
                      className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingRef === appt.bookingRef ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PATIENT PROFILE */}
      {!loadingData && activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="portal-profile-name"
                className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="portal-profile-name"
                type="text"
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                maxLength={120}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920]"
              />
            </div>

            <div>
              <label
                htmlFor="portal-profile-phone"
                className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1.5"
              >
                Registered Mobile Number
              </label>
              <input
                id="portal-profile-phone"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                maxLength={24}
                placeholder="e.g. 9841227865"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-mono text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920]"
              />
            </div>

            <div>
              <label
                htmlFor="portal-profile-age"
                className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1.5"
              >
                Age / Gender
              </label>
              <input
                id="portal-profile-age"
                type="text"
                value={ageGenderInput}
                onChange={(e) => setAgeGenderInput(e.target.value)}
                maxLength={40}
                placeholder="e.g. 34 Y / Female"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920]"
              />
            </div>

            <div>
              <label
                htmlFor="portal-profile-branch"
                className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1.5"
              >
                Preferred Laboratory Center
              </label>
              <select
                id="portal-profile-branch"
                value={branchInput}
                onChange={(e) => setBranchInput(e.target.value as PreferredBranchOption)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920]"
              >
                {ALLOWED_BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {profileStatus && (
            <div
              role="status"
              className={`rounded-xl px-4 py-2.5 text-xs font-medium ${
                profileStatus.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/50'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800/60'
              }`}
            >
              {profileStatus.message}
            </div>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="btn-primary-gradient text-white text-sm font-semibold px-6 py-3 rounded-full shadow-[0_10px_24px_rgba(14,29,92,0.2)] hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-60"
          >
            {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </form>
      )}
    </div>
  );
}
