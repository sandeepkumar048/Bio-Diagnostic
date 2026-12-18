import { useEffect, useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Home, Trash2 } from 'lucide-react';
import { BOOKABLE_TEST_OPTIONS, LAB_CONTACT, LAB_IMAGES } from '../data/labData';
import {
  createAppointmentRecord,
  getTodayLocalIso,
  getTomorrowLocalIso,
  validateAppointmentForm,
  type AppointmentValidationErrors,
  type BookedAppointment,
} from '../utils/labLogic';
import { SafeImage } from './SafeImage';

export interface AppointmentPreselection {
  testName?: string;
  homeCollection?: boolean;
  nonce: number;
}

interface AppointmentSectionProps {
  preselection: AppointmentPreselection;
  bookings: BookedAppointment[];
  onAddBooking: (booking: BookedAppointment) => void;
  onCancelBooking: (bookingRef: string) => void;
}

const TIME_SLOTS = [
  '06:30 AM - 08:30 AM (Fasting Ideal)',
  '08:30 AM - 11:00 AM',
  '11:00 AM - 02:00 PM',
  '02:00 PM - 05:00 PM',
  '05:00 PM - 07:30 PM',
] as const;

export function AppointmentSection({
  preselection,
  bookings,
  onAddBooking,
  onCancelBooking,
}: AppointmentSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredBranch, setPreferredBranch] = useState<string>(
    LAB_CONTACT.branches[0].name
  );
  const [preferredDate, setPreferredDate] = useState(getTomorrowLocalIso);
  const [preferredTime, setPreferredTime] = useState<string>(TIME_SLOTS[0]);
  const [selectedTest, setSelectedTest] = useState<string>(
    BOOKABLE_TEST_OPTIONS[1] || BOOKABLE_TEST_OPTIONS[0]
  );
  const [homeCollection, setHomeCollection] = useState(false);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<AppointmentValidationErrors>({});
  const [latestConfirmation, setLatestConfirmation] =
    useState<BookedAppointment | null>(null);

  const todayIso = getTodayLocalIso();

  useEffect(() => {
    if (preselection.nonce === 0) return;
    if (preselection.testName) {
      setSelectedTest(preselection.testName);
    }
    if (typeof preselection.homeCollection === 'boolean') {
      setHomeCollection(preselection.homeCollection);
    }
    setLatestConfirmation(null);
    setErrors({});
  }, [preselection]);

  const selectableOptions = BOOKABLE_TEST_OPTIONS.includes(selectedTest)
    ? BOOKABLE_TEST_OPTIONS
    : [selectedTest, ...BOOKABLE_TEST_OPTIONS];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateAppointmentForm(
      {
        fullName,
        phone,
        email,
        preferredBranch,
        preferredDate,
        preferredTime,
        selectedTest,
        homeCollection,
        address,
        notes,
      },
      todayIso
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const record = createAppointmentRecord({
      fullName,
      phone,
      email,
      preferredBranch,
      preferredDate,
      preferredTime,
      selectedTest,
      homeCollection,
      address,
      notes,
    });

    onAddBooking(record);
    setLatestConfirmation(record);
    setErrors({});
    setFullName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setNotes('');
  };

  return (
    <section
      id="appointment"
      className="scroll-mt-20 bg-[#F7F9FD] dark:bg-[#09102B] py-20 lg:py-24 transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Consultation photo + Scheduled bookings list */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[24px] overflow-hidden shadow-[0_18px_50px_rgba(14,29,92,0.12)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)] border border-[#0E1D5C]/10 dark:border-[#24346B] bg-white dark:bg-[#131F4A]">
              <SafeImage
                src={LAB_IMAGES.appointment}
                alt="Biodiagnostics Path Labs specialist assisting a smiling patient with quick mobile appointment scheduling"
                fallbackLabel="Schedule Diagnostic Test Appointment"
                className="w-full aspect-[3/2] object-cover"
              />
            </div>

            {bookings.length > 0 && (
              <div
                data-testid="scheduled-bookings-list"
                className="rounded-2xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] p-5 shadow-[0_10px_30px_rgba(14,29,92,0.06)]"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base font-bold text-[#0E1D5C] dark:text-white flex items-center gap-2">
                    <Calendar
                      className="w-4 h-4 text-[#E63920] dark:text-[#FF624A]"
                      aria-hidden="true"
                    />
                    <span>Your Scheduled Appointments ({bookings.length})</span>
                  </h3>
                </div>
                <ul className="space-y-3">
                  {bookings.map((b) => (
                    <li
                      key={b.bookingRef}
                      className="rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/10 dark:border-[#24346B] p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold text-[#D63018] dark:text-[#FF624A]">
                          {b.bookingRef}
                        </div>
                        <div className="text-sm font-semibold text-[#111629] dark:text-white truncate">
                          {b.selectedTest}
                        </div>
                        <div className="text-xs text-[#647087] dark:text-[#CBD5E1] mt-0.5">
                          {b.fullName} · {b.preferredDate} ·{' '}
                          {b.homeCollection
                            ? 'Home Collection'
                            : b.preferredBranch || 'Sukedhara, Kathmandu'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(b.bookingRef)}
                        aria-label={`Cancel appointment ${b.bookingRef}`}
                        className="p-2 rounded-lg text-[#647087] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right column: Online Appointment Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/10 dark:border-[#24346B] shadow-[0_18px_50px_rgba(14,29,92,0.08)] p-6 sm:p-9">
              <p className="text-sm font-semibold text-[#D63018] dark:text-[#FF624A] tracking-wide mb-2">
                Book Appointment
              </p>
              <h2
                className="font-display text-3xl sm:text-[34px] font-bold leading-tight text-[#0E1D5C] dark:text-white mb-2.5"
                style={{ textWrap: 'balance' }}
              >
                Schedule Your Medical Test Appointment
              </h2>
              <p className="text-sm sm:text-[15px] text-[#647087] dark:text-[#CBD5E1] mb-7">
                Book diagnostic tests and preventive checkups online for clinic visit or doorstep
                sample collection.
              </p>

              {latestConfirmation && (
                <div
                  role="status"
                  data-testid="booking-confirmation"
                  className="mb-6 rounded-2xl bg-[#EEF2FB] dark:bg-[#09102B] border border-[#0E1D5C]/20 dark:border-[#E63920]/40 p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-[#2ECC71] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <h3 className="font-display text-base font-bold text-[#0E1D5C] dark:text-white">
                        Appointment Confirmed ·{' '}
                        <span className="font-mono text-[#D63018] dark:text-[#FF624A]">
                          {latestConfirmation.bookingRef}
                        </span>
                      </h3>
                      <p className="text-sm text-[#111629] dark:text-[#CBD5E1] mt-1">
                        Scheduled <strong>{latestConfirmation.selectedTest}</strong> for{' '}
                        <strong>{latestConfirmation.fullName}</strong> on{' '}
                        <span className="font-mono">{latestConfirmation.preferredDate}</span> (
                        {latestConfirmation.preferredTime}).
                        {latestConfirmation.homeCollection
                          ? ` Home phlebotomist dispatched from ${latestConfirmation.preferredBranch} to ${latestConfirmation.address}.`
                          : ` Please visit Biodiagnostics Path Labs (${latestConfirmation.preferredBranch}).`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-fullname"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Full Name <span className="text-[#E63920]">*</span>
                    </label>
                    <input
                      id="booking-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                      }}
                      placeholder="Enter patient full name"
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Phone Number <span className="text-[#E63920]">*</span>
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="e.g. 9841227865"
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Preferred Date <span className="text-[#E63920]">*</span>
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIso}
                      value={preferredDate}
                      onChange={(e) => {
                        setPreferredDate(e.target.value);
                        if (errors.preferredDate)
                          setErrors((p) => ({ ...p, preferredDate: undefined }));
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm font-mono text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    />
                    {errors.preferredDate && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.preferredDate}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-test"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Select Test / Package <span className="text-[#E63920]">*</span>
                    </label>
                    <select
                      id="booking-test"
                      value={selectedTest}
                      onChange={(e) => {
                        setSelectedTest(e.target.value);
                        if (errors.selectedTest)
                          setErrors((p) => ({ ...p, selectedTest: undefined }));
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    >
                      {selectableOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.selectedTest && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.selectedTest}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                    >
                      Preferred Time Slot
                    </label>
                    <select
                      id="booking-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-branch"
                    className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                  >
                    Preferred Laboratory Branch
                  </label>
                  <select
                    id="booking-branch"
                    value={preferredBranch}
                    onChange={(e) => setPreferredBranch(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20"
                  >
                    {LAB_CONTACT.branches.map((branch) => (
                      <option key={branch.name} value={branch.name}>
                        {branch.name} — {branch.address} ({branch.phone})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Home Sample Collection checkbox */}
                <div className="rounded-2xl bg-[#EEF2FB]/80 dark:bg-[#09102B] border border-[#0E1D5C]/12 dark:border-[#24346B] p-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      id="booking-home-collection"
                      type="checkbox"
                      checked={homeCollection}
                      onChange={(e) => {
                        setHomeCollection(e.target.checked);
                        if (!e.target.checked && errors.address) {
                          setErrors((p) => ({ ...p, address: undefined }));
                        }
                      }}
                      className="w-4 h-4 rounded accent-[#E63920] cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-[#0E1D5C] dark:text-white flex items-center gap-2">
                      <Home
                        className="w-4 h-4 text-[#E63920] dark:text-[#FF624A]"
                        aria-hidden="true"
                      />
                      <span>Request Home Sample Collection</span>
                    </span>
                  </label>

                  {homeCollection && (
                    <div className="mt-3.5">
                      <label
                        htmlFor="booking-address"
                        className="block text-xs font-medium text-[#111629] dark:text-slate-300 mb-1.5"
                      >
                        Home Collection Address <span className="text-[#E63920]">*</span>
                      </label>
                      <input
                        id="booking-address"
                        type="text"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (errors.address) setErrors((p) => ({ ...p, address: undefined }));
                        }}
                        placeholder="Street name, Tole, Ward number, Landmark (Kathmandu Valley)"
                        className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920]"
                      />
                      {errors.address && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {errors.address}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-sm font-medium text-[#111629] dark:text-slate-200 mb-1.5"
                  >
                    Message or Clinical Notes (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mention fasting preferences, doctor referral notes, or senior patient assistance..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-sm text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] focus:ring-2 focus:ring-[#E63920]/20 resize-y"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#E63920] hover:bg-[#cc2e17] text-white text-[15px] font-semibold px-9 py-3.5 rounded-full shadow-[0_12px_28px_rgba(230,57,32,0.28)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1D5C]"
                >
                  Book Appointment
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
