import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FlaskConical,
  Lock,
  Smartphone,
  Zap,
} from 'lucide-react';
import { DEMO_REPORTS, type PatientReport } from '../data/labData';
import { formatReportText, lookupPatientReport } from '../utils/labLogic';

const PORTAL_HIGHLIGHTS = [
  {
    icon: Lock,
    title: 'Secure Report Access',
    detail: 'Verified with Patient ID and registered mobile number.',
  },
  {
    icon: Zap,
    title: 'Fast Digital Reporting',
    detail: 'Same-day release as soon as MD pathologist sign-off completes.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Friendly Access',
    detail: 'Inspect structured reference ranges or download anytime.',
  },
] as const;

export function ReportsSection() {
  const [patientId, setPatientId] = useState('');
  const [mobile, setMobile] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<PatientReport | null>(null);
  const [downloadFeedback, setDownloadFeedback] = useState(false);

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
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
    setPatientId(sampleId);
    setMobile(sampleMobile);
    const res = lookupPatientReport(DEMO_REPORTS, sampleId, sampleMobile);
    if (res.ok) {
      setErrorMessage(null);
      setActiveReport(res.report);
    }
  };

  const handleDownloadReport = () => {
    if (!activeReport) return;
    const content = formatReportText(activeReport);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeReport.patientId}-clinical-report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadFeedback(true);
    setTimeout(() => setDownloadFeedback(false), 3000);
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
              Online Reports
            </p>
            <h2
              className="font-display text-3xl sm:text-[38px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              Access Your Medical Reports Anytime &amp; Anywhere
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-[#647087] dark:text-[#CBD5E1] mb-8">
              Securely inspect biomarker reference ranges, check real-time specimen processing
              progress, and download verified laboratory reports directly from our online portal.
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
                Sample Patient Records (Click to Preview)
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

          {/* Right column: Check Your Report interactive card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_18px_50px_rgba(14,29,92,0.08)] p-6 sm:p-8">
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
                          <tr
                            key={row.parameter}
                            className="bg-white dark:bg-[#131F4A]"
                          >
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
                      onClick={handleDownloadReport}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#E63920] text-white hover:bg-[#cc2e17] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {downloadFeedback ? 'Report Downloaded' : 'Download Report'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
