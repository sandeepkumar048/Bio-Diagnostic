import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react';
import {
  formatNotificationChannelSummary,
  validateNotificationPreferenceInput,
  type NotificationChannel,
  type NotificationPreferenceInput,
} from '../utils/patientPortalLogic';

interface ReportNotificationToggleProps {
  preference: NotificationPreferenceInput;
  defaultEmail?: string;
  defaultPhone?: string;
  onSave: (
    next: NotificationPreferenceInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  persistenceLabel?: string;
  contextSubtitle?: string;
  testIdPrefix?: string;
}

const CHANNEL_OPTIONS: {
  id: NotificationChannel;
  label: string;
  icon: typeof Mail;
}[] = [
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'both', label: 'Email & SMS', icon: BellRing },
];

export function ReportNotificationToggle({
  preference,
  defaultEmail = '',
  defaultPhone = '',
  onSave,
  persistenceLabel,
  contextSubtitle = 'Receive instant alerts when your clinical lab reports are verified ready.',
  testIdPrefix = 'report-notify',
}: ReportNotificationToggleProps) {
  const [channel, setChannel] = useState<NotificationChannel>(preference.channel);
  const [email, setEmail] = useState<string>(preference.email || defaultEmail);
  const [phone, setPhone] = useState<string>(preference.phone || defaultPhone);
  const [configOpen, setConfigOpen] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  useEffect(() => {
    setChannel(preference.channel);
    setEmail(preference.email || defaultEmail);
    setPhone(preference.phone || defaultPhone);
  }, [preference.channel, preference.email, preference.phone, preference.enabled, defaultEmail, defaultPhone]);

  const isEnabled = preference.enabled;
  const summaryText = formatNotificationChannelSummary(preference);

  const handleMasterToggle = async () => {
    if (saving) return;
    setFeedback(null);

    if (isEnabled) {
      setSaving(true);
      const res = await onSave({
        enabled: false,
        channel,
        email,
        phone,
      });
      setSaving(false);
      if (!res.ok) {
        setFeedback({ type: 'error', message: res.error });
        return;
      }
      setConfigOpen(false);
      setFeedback({
        type: 'info',
        message: 'Report notifications paused. You can re-enable them anytime.',
      });
      return;
    }

    // Enabling: open channel/contact editor and auto-save immediately if contact is already valid
    setConfigOpen(true);
    const candidate: NotificationPreferenceInput = {
      enabled: true,
      channel,
      email: email || defaultEmail,
      phone: phone || defaultPhone,
    };
    const check = validateNotificationPreferenceInput(candidate);
    if (check.ok) {
      setSaving(true);
      const res = await onSave(check.sanitized);
      setSaving(false);
      if (!res.ok) {
        setFeedback({ type: 'error', message: res.error });
        return;
      }
      setFeedback({
        type: 'success',
        message: `Subscribed via ${formatNotificationChannelSummary(check.sanitized)}.`,
      });
    } else {
      setFeedback({
        type: 'info',
        message: 'Choose Email or SMS and confirm your contact details to activate alerts.',
      });
    }
  };

  const handleSavePreferences = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFeedback(null);

    const validation = validateNotificationPreferenceInput({
      enabled: true,
      channel,
      email,
      phone,
    });
    if (!validation.ok) {
      setFeedback({ type: 'error', message: validation.error });
      return;
    }

    setSaving(true);
    const res = await onSave(validation.sanitized);
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: 'error', message: res.error });
      return;
    }

    setFeedback({
      type: 'success',
      message: `Subscribed via ${formatNotificationChannelSummary(validation.sanitized)}.`,
    });
  };

  const showEmailField = channel === 'email' || channel === 'both';
  const showPhoneField = channel === 'sms' || channel === 'both';

  return (
    <div
      data-testid={`${testIdPrefix}-card`}
      className="rounded-2xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/12 dark:border-[#24346B] p-4 sm:p-5 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isEnabled
                ? 'bg-[#E63920] text-white shadow-[0_6px_16px_rgba(230,57,32,0.28)]'
                : 'bg-[#EEF2FB] dark:bg-[#131F4A] text-[#0E1D5C] dark:text-[#93A8F5]'
            }`}
          >
            {isEnabled ? (
              <BellRing className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Bell className="w-5 h-5" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h5 className="font-display text-sm sm:text-[15px] font-bold text-[#0E1D5C] dark:text-white">
                Get Notified
              </h5>
              <span
                data-testid={`${testIdPrefix}-status`}
                className={`text-[11px] font-semibold ${
                  isEnabled
                    ? 'text-[#15803d] dark:text-[#2ECC71]'
                    : 'text-[#647087] dark:text-slate-400'
                }`}
              >
                {isEnabled ? `Active · ${summaryText}` : 'Off'}
              </span>
            </div>
            <p className="text-xs text-[#647087] dark:text-[#CBD5E1] mt-0.5 leading-relaxed">
              {contextSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isEnabled && (
            <button
              type="button"
              onClick={() => {
                setConfigOpen((prev) => !prev);
                setFeedback(null);
              }}
              aria-expanded={configOpen}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E1D5C] dark:text-slate-200 hover:text-[#D63018] dark:hover:text-[#FF624A] px-2.5 py-1.5 rounded-lg border border-[#0E1D5C]/15 dark:border-[#24346B] bg-white dark:bg-[#131F4A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{configOpen ? 'Hide' : 'Edit'}</span>
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={isEnabled}
            aria-label="Get Notified when lab reports are ready"
            data-testid={`${testIdPrefix}-switch`}
            disabled={saving}
            onClick={() => void handleMasterToggle()}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E63920] disabled:opacity-60 ${
              isEnabled
                ? 'bg-[#E63920]'
                : 'bg-[#CBD5E1] dark:bg-[#24346B]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                isEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {configOpen && (
        <form
          onSubmit={handleSavePreferences}
          noValidate
          data-testid={`${testIdPrefix}-form`}
          className="mt-4 pt-4 border-t border-[#0E1D5C]/10 dark:border-[#24346B] space-y-3.5"
        >
          <div>
            <span className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-2">
              Notification Channel
            </span>
            <div
              role="radiogroup"
              aria-label="Notification delivery channel"
              className="grid grid-cols-3 gap-2"
            >
              {CHANNEL_OPTIONS.map(({ id, label, icon: Icon }) => {
                const selected = channel === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`${testIdPrefix}-channel-${id}`}
                    onClick={() => {
                      setChannel(id);
                      setFeedback(null);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#0E1D5C] text-white border-[#0E1D5C] dark:bg-[#E63920] dark:border-[#E63920] shadow-sm'
                        : 'bg-white dark:bg-[#131F4A] text-[#0E1D5C] dark:text-slate-200 border-[#0E1D5C]/15 dark:border-[#24346B] hover:border-[#0E1D5C]/40'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              showEmailField && showPhoneField ? 'sm:grid-cols-2' : ''
            } gap-3`}
          >
            {showEmailField && (
              <div>
                <label
                  htmlFor={`${testIdPrefix}-email`}
                  className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1"
                >
                  Email Address
                </label>
                <input
                  id={`${testIdPrefix}-email`}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={160}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs sm:text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                />
              </div>
            )}

            {showPhoneField && (
              <div>
                <label
                  htmlFor={`${testIdPrefix}-phone`}
                  className="block text-xs font-semibold text-[#111629] dark:text-slate-200 mb-1"
                >
                  Mobile Number (SMS)
                </label>
                <input
                  id={`${testIdPrefix}-phone`}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={24}
                  placeholder="e.g. 9841227865"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs sm:text-sm font-mono text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              data-testid={`${testIdPrefix}-save`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#0E1D5C] text-white hover:bg-[#182f88] dark:bg-[#E63920] dark:hover:bg-[#cc2e17] transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{saving ? 'Saving...' : 'Save Alert Preferences'}</span>
            </button>

            {persistenceLabel && (
              <span className="text-[11px] text-[#647087] dark:text-slate-400">
                {persistenceLabel}
              </span>
            )}
          </div>
        </form>
      )}

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          data-testid={`${testIdPrefix}-feedback`}
          className={`mt-3 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/50'
              : feedback.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800/60'
              : 'bg-[#EEF2FB] dark:bg-[#131F4A] text-[#0E1D5C] dark:text-slate-200 border border-[#0E1D5C]/12 dark:border-[#24346B]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Bell className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
}
