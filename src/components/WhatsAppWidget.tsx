import { useEffect, useState } from 'react';
import { ExternalLink, Phone, Send, X } from 'lucide-react';
import { LAB_CONTACT } from '../data/labData';
import { buildWhatsAppUrl } from '../utils/labLogic';

const INQUIRY_TOPICS = [
  'Home Sample Collection',
  'Diagnostic Test Pricing',
  'Preventive Health Packages',
  'Online Report Assistance',
] as const;

function WhatsAppIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 3.2c-7.058 0-12.8 5.741-12.8 12.8 0 2.256.59 4.46 1.71 6.4L3.2 28.8l6.584-1.69a12.75 12.75 0 0 0 6.22 1.61h.005c7.058 0 12.796-5.742 12.796-12.72 0-3.4-1.324-6.597-3.73-9.001A12.71 12.71 0 0 0 16.004 3.2Zm0 23.36h-.004a10.6 10.6 0 0 1-5.406-1.48l-.388-.23-3.908 1.003 1.044-3.81-.252-.402a10.58 10.58 0 0 1-1.63-5.64c0-5.853 4.764-10.616 10.548-10.616 2.817 0 5.465 1.098 7.456 3.09a10.48 10.48 0 0 1 3.084 7.526c0 5.853-4.764 10.559-10.544 10.559Zm5.786-7.92c-.317-.159-1.875-.925-2.166-1.03-.29-.106-.502-.159-.713.159-.211.317-.819 1.03-1.004 1.242-.185.211-.37.238-.687.079-.317-.159-1.339-.493-2.55-1.573-.943-.84-1.58-1.878-1.765-2.195-.185-.317-.02-.489.139-.647.143-.142.317-.37.476-.555.158-.185.211-.317.317-.529.105-.211.053-.396-.027-.555-.079-.158-.713-1.718-.977-2.352-.257-.618-.519-.534-.713-.544l-.608-.01c-.211 0-.555.079-.845.396-.291.317-1.11 1.084-1.11 2.643s1.136 3.066 1.294 3.277c.159.211 2.235 3.413 5.414 4.786.756.327 1.346.522 1.806.668.76.242 1.451.208 1.997.126.609-.091 1.875-.766 2.139-1.506.265-.74.265-1.374.185-1.506-.079-.132-.29-.211-.607-.37Z" />
    </svg>
  );
}

export function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [selectedBranch, setSelectedBranch] = useState<string>(
    LAB_CONTACT.branches[0].name
  );
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const whatsAppHref = buildWhatsAppUrl(
    LAB_CONTACT.whatsappNumber,
    selectedTopic,
    selectedBranch,
    customNote
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-label="WhatsApp Lab Inquiry"
          className="w-[330px] sm:w-[360px] max-w-[calc(100vw-2.5rem)] rounded-3xl bg-white dark:bg-[#131F4A] border border-[#0E1D5C]/15 dark:border-[#24346B] shadow-[0_20px_60px_rgba(9,16,43,0.26)] overflow-hidden"
        >
          {/* Header */}
          <div className="btn-primary-gradient px-5 py-4 text-white flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-base font-bold leading-snug">
                WhatsApp Patient Desk
              </p>
              <p className="text-xs text-white/90 mt-0.5">
                Quick test inquiries &amp; home collection booking
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp inquiry panel"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#0E1D5C] dark:text-[#FF624A] mb-2">
                Select Inquiry Topic
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {INQUIRY_TOPICS.map((topic) => {
                  const active = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className={`text-left px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EEF2FB] dark:bg-[#0E1D5C]/60 text-[#0E1D5C] dark:text-white border border-[#E63920]'
                          : 'bg-[#F7F9FD] dark:bg-[#09102B] text-[#111629] dark:text-slate-300 border border-transparent hover:border-[#0E1D5C]/15'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="whatsapp-branch"
                className="block text-xs font-semibold text-[#0E1D5C] dark:text-[#FF624A] mb-1.5"
              >
                Preferred Branch
              </label>
              <select
                id="whatsapp-branch"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs text-[#111629] dark:text-white focus:outline-none focus:border-[#E63920]"
              >
                {LAB_CONTACT.branches.map((branch) => (
                  <option key={branch.name} value={branch.name}>
                    {branch.name} ({branch.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="whatsapp-message"
                className="block text-xs font-semibold text-[#0E1D5C] dark:text-[#FF624A] mb-1.5"
              >
                Message (Optional)
              </label>
              <textarea
                id="whatsapp-message"
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g. Need morning home collection for CBC & Thyroid..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F7F9FD] dark:bg-[#09102B] border border-[#0E1D5C]/15 dark:border-[#24346B] text-xs text-[#111629] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#E63920] resize-none"
              />
            </div>

            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-semibold py-3 px-5 shadow-[0_8px_20px_rgba(37,211,102,0.3)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Start WhatsApp Chat</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            </a>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#647087] dark:text-slate-400">
              <Phone className="w-3 h-3 text-[#E63920] dark:text-[#FF624A]" aria-hidden="true" />
              <span>Reception: 01-4536400 · 01-5200364</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating bottom-right WhatsApp trigger button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          isOpen
            ? 'Close WhatsApp inquiry chat'
            : 'Chat on WhatsApp for tests or home collection'
        }
        aria-expanded={isOpen}
        className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white h-13 px-4 sm:px-5 shadow-[0_12px_28px_rgba(37,211,102,0.38)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E1D5C]"
      >
        <WhatsAppIcon className="w-6 h-6 shrink-0" />
        <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
          WhatsApp Us
        </span>
      </button>
    </div>
  );
}
