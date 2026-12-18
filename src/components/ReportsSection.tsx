import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { usePatientAuth } from '../context/PatientAuthContext';
import { DEMO_REPORTS, type PatientReport } from '../data/labData';
import { lookupPatientReport } from '../utils/labLogic';
import {
  validateNotificationPreferenceInput,
  type NotificationPreferenceInput,
} from '../utils/patientPortalLogic';
import { PatientPortalPanel } from './PatientPortalPanel';
import { ReportNotificationToggle } from './ReportNotificationToggle';

const LOOKUP_NOTIFICATIONS_KEY = 'bdl_report_notifications_v1';

function loadLookupNotificationMap(): Record<string, NotificationPreferenceInput> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOOKUP_NOTIFICATIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

interface ReportsSectionProps {
  onBookNewTest: () => void;
  requestedPortalMode?: { mode: 'portal' | 'lookup'; nonce: number };
}

const PORTAL_HIGHLIGHTS = [
  {
    icon: Lock,
    title: 'Private Patient Account',
    detail: 'Sign in with Google to access encrypted lab reports and booking history.',
  },
  {
    icon: Zap,
    title: 'Fast Digital Reporting',
    detail: 'Same-day release as soon as MD pathologist sign-off completes.',
  },
  {
    icon: Smartphone,
    title: 'Instant PDF Reports',
    detail: 'Inspect structured reference ranges or download verified PDF reports anytime.',
  },
] as const;

export function ReportsSection({
  onBookNewTest,
  requestedPortalMode,
}: ReportsSectionProps) {
  const { user } = usePatientAuth();
  const [activeMode, setActiveMode] = useState<'portal' | 'lookup'>('portal');
  const [patientId, setPatientId] = useState('');
  const [mobile, setMobile] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<PatientReport | null>(null);
  const [downloadingReportId, setDownloadingReportId] = useState<string | null>(null);
  const [downloadedReportId, setDownloadedReportId] = useState<string | null>(null);
  const [lookupNotifications, setLookupNotifications] = useState<
    Record<string, NotificationPreferenceInput>
  >(() => loadLookupNotificationMap());
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (requestedPortalMode && requestedPortalMode.nonce > 0) {
      setActiveMode(requestedPortalMode.mode);
    }
  }, [requestedPortalMode]);

  useEffect(() => {
    if (user) {
      setActiveMode('portal');
    }
  }, [user]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const clearDownloadFeedback = () => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setDownloadedReportId(null);
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    clearDownloadFeedback();
    const res = lookupPatientReport(DEMO_REPORTS, patientId, mobile);
    if (!res.ok) {
      setErrorMessage(res.error);
      setActiveReport(null);
      return;
    }
    setErrorMessage(null);
    setActiveReport(res.report);
  };

  const applySampleCredentials = (sampleId: string, sampleMobile: string) => {
    clearDownloadFeedback();
    setActiveMode('lookup');
    setPatientId(sampleId);
    setMobile(sampleMobile);
    const res = lookupPatientReport(DEMO_REPORTS, sampleId, sampleMobile);
    if (res.ok) {
      setErrorMessage(null);
      setActiveReport(res.report);
    }
  };

  const handleDownloadReport = async (reportToDownload: PatientReport) => {
    clearDownloadFeedback();
    setDownloadingReportId(reportToDownload.patientId);
    try {
      const { downloadClinicalReportPdf } = await import('../utils/reportPdfGenerator');
      await downloadClinicalReportPdf(reportToDownload);
      setDownloadedReportId(reportToDownload.patientId);
      feedbackTimerRef.current = window.setTimeout(() => {
        setDownloadedReportId(null);
        feedbackTimerRef.current = null;
      }, 3000);
    } catch {
      setErrorMessage('Could not generate the PDF report. Please try again.');
    } finally {
      setDownloadingReportId(null);
    }
  };

  const handleSaveLookupNotification = async (
    reportId: string,
    next: NotificationPreferenceInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const validation = validateNotificationPreferenceInput(next);
    if (!validation.ok) {
      return validation;
    }
    setLookupNotifications((prev) => {
      const updated = { ...prev, [reportId]: validation.sanitized };
      try {
        window.localStorage.setItem(LOOKUP_NOTIFICATIONS_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
    return { ok: true };
  };

  return (
    <section
      id="reports"
      className="scroll-mt-20 bg-white dark:bg-[#0D1536] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left column: Portal value proposition & quick demo IDs */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2.5">
              Patient Portal &amp; Online Reports
            </p>
            <h2
              className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              Access Your Medical Reports Anytime &amp; Anywhere
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-8">
              Log in to your private patient account to manage test reports and scheduled bookings,
              or perform an instant receipt lookup using your Patient ID and mobile number.
            </p>

            <div className="space-y-4 mb-8">
              {PORTAL_HIGHLIGHTS.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="flex items-start gap-4">
                  <span className="w-11 h-11 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(14,29,92,0.22)]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-[15px] font-semibold text-[#111629] dark:text-white">
                      {title}
                    </h3>
                    <p className="text-sm text-[#647087] dark:text-[#CBD5E1]">{detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quiet demo credential shortcuts for easy evaluation */}
            <div className="rounded-2xl bg-[#F7F9FD] dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] p-4">
              <p className="text-xs font-semibold text-[#0E1D5C] dark:text-[#FF624A] mb-2">
                Sample Patient Records (Quick Lookup)
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_REPORTS.map((r) => (
                  <button
                    key={r.patientId}
                    type="button"
                    onClick={() => applySampleCredentials(r.patientId, r.mobile)}
                    className="text-xs font-mono px-3 py-1.5 rounded-lg bg-white dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-[#0E1D5C] dark:text-slate-200 hover:border-[#E63920] hover:text-[#D63018] dark:hover:text-[#FF624A] transition-colors cursor-pointer"
                  >
                    {r.patientId} · {r.status === 'Report Ready' ? 'Ready' : 'In Progress'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Patient Login Portal + Quick Receipt Lookup */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_18px_50px_rgba(14,29,92,0.08)] p-6 sm:p-8">
              {/* Mode Switcher */}
              <div
                role="tablist"
                aria-label="Report access method"
                className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EEF2FB] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B] mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMode === 'portal'}
                  onClick={() => setActiveMode('portal')}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeMode === 'portal'
                      ? 'bg-white dark:bg-[#131F4A] text-[#0E1D5C] dark:text-white shadow-sm'
                      : 'text-[#647087] dark:text-slate-400 hover:text-[#0E1D5C] dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[#E63920]" aria-hidden="true" />
                  <span>{user ? 'My Patient Portal' : 'Patient Login Portal'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMode === 'lookup'}
                  onClick={() => setActiveMode('lookup')}
                  className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeMode === 'lookup'
                      ? 'bg-white dark:bg-[#131F4A] text-[#0E1D5C] dark:text-white shadow-sm'
                      : 'text-[#647087] dark:text-slate-400 hover:text-[#0E1D5C] dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Quick Receipt Lookup</span>
                </button>
              </div>

              {activeMode === 'portal' ? (
                <PatientPortalPanel
                  onBookNewTest={onBookNewTest}
                  onDownloadReport={handleDownloadReport}
                  downloadingReportId={downloadingReportId}
                  downloadedReportId={downloadedReportId}
                />
              ) : (
                <>
                  <h3 className="font-display text-2xl font-bold text-[#0E1D5C] dark:text-white mb-6">
                    Check Your Report
                  </h3>

                  <form onSubmit={handleLookup} noValidate className="space-y-4 mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="report-patient-id"
                          className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                        >
                          Patient ID
                        </label>
                        <input
                          id="report-patient-id"
                          type="text"
                          value={patientId}
                          onChange={(e) => setPatientId(e.target.value)}
                          placeholder="e.g. BDL-2026-1042"
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-mono text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="report-mobile"
                          className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                        >
                          Mobile Number
                        </label>
                        <input
                          id="report-mobile"
                          type="tel"
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          placeholder="e.g. 9841227865"
                          className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-mono text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                        />
                      </div>
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-4 py-3 text-sm text-rose-700 dark:text-rose-200"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full btn-primary-gradient text-white text-[15px] font-semibold py-3.5 px-6 rounded-full shadow-[0_10px_24px_rgba(14,29,92,0.24)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920]"
                    >
                      Check Report
                    </button>
                  </form>

                  {/* Status cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="flex items-center gap-3.5 rounded-2xl bg-[#EEF2FB] dark:bg-[#09102B] p-4 border border-[#0E1D5C]/10 dark:border-[#24346B]">
                      <span className="w-10 h-10 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0">
                        <FlaskConical className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#111629] dark:text-white">
                          Sample Processing
                        </div>
                        <div className="text-xs text-[#647087] dark:text-[#CBD5E1]">
                          {activeReport
                            ? activeReport.status === 'Report Ready'
                              ? 'Completed & QC Verified'
                              : 'Analyzer Run In Progress'
                            : 'Barcoded Automated Pipeline'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 rounded-2xl bg-[#EEF2FB] dark:bg-[#09102B] p-4 border border-[#0E1D5C]/10 dark:border-[#24346B]">
                      <span className="w-10 h-10 rounded-xl icon-box-gradient text-white flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#111629] dark:text-white">
                          Report Status
                        </div>
                        <div className="text-xs text-[#647087] dark:text-[#CBD5E1]">
                          {activeReport
                            ? activeReport.status === 'Report Ready'
                              ? 'Ready to Download'
                              : activeReport.reportedAt
                            : 'Ready to Download Once Verified'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Active Clinical Report Result Table */}
                  {activeReport && (
                    <div
                      data-testid="clinical-report-result"
                      className="mt-6 pt-6 border-t border-slate-200 dark:border-[#24346B]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                        <div>
                          <div className="flex items-center gap-2 text-xs font-mono text-[#D63018] dark:text-[#FF624A] mb-1">
                            <span>{activeReport.patientId}</span>
                            <span aria-hidden="true">·</span>
                            <span>{activeReport.collectedAt}</span>
                          </div>
                          <h4 className="font-display text-lg font-bold text-[#0E1D5C] dark:text-white">
                            {activeReport.patientName}{' '}
                            <span className="text-sm font-normal text-[#647087] dark:text-slate-400">
                              ({activeReport.ageGender})
                            </span>
                          </h4>
                          <p className="text-xs text-[#647087] dark:text-[#CBD5E1] mt-0.5">
                            {activeReport.panelName} · Ref: {activeReport.referredBy}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeReport.status === 'Report Ready' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803d] dark:text-[#2ECC71]">
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                              <span>Verified Ready</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                              <Clock className="w-4 h-4" aria-hidden="true" />
                              <span>In Processing</span>
                            </span>
                          )}
                        </div>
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
                                    <span className="text-[#15803d] dark:text-[#2ECC71]">
                                      ✓ Normal
                                    </span>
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

                      <p className="text-xs leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-4">
                        <strong className="text-[#111629] dark:text-white">Clinical Summary:</strong>{' '}
                        {activeReport.summaryNote}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#24346B]">
                        <span className="text-xs text-[#647087] dark:text-slate-400">
                          {activeReport.pathologist}
                        </span>
                        <button
                          type="button"
                          data-testid="lookup-download-pdf-button"
                          disabled={downloadingReportId === activeReport.patientId}
                          onClick={() => void handleDownloadReport(activeReport)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#E63920] text-white hover:bg-[#cc2e17] disabled:opacity-60 transition-colors cursor-pointer"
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

                      <div className="mt-5">
                        <ReportNotificationToggle
                          key={activeReport.patientId}
                          preference={
                            lookupNotifications[activeReport.patientId] ?? {
                              enabled: false,
                              channel: 'sms',
                              email: '',
                              phone: activeReport.mobile,
                            }
                          }
                          defaultPhone={activeReport.mobile}
                          onSave={(next) =>
                            handleSaveLookupNotification(activeReport.patientId, next)
                          }
                          persistenceLabel="Saved on this device · Sign in to sync across devices"
                          contextSubtitle={
                            activeReport.status === 'Report Ready'
                              ? 'Subscribe to Email or SMS alerts for future lab report updates.'
                              : `Get notified by Email or SMS as soon as ${activeReport.patientId} is verified ready.`
                          }
                          testIdPrefix="lookup-notify"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
