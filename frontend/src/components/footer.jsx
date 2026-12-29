'use client';
import React from 'react';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  WHATSAPP_URL,
} from '../lib/contact';

const FooterIcon = ({ type }) => {
  if (type === 'mail') {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 flex-shrink-0" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="2.2" />
        <path d="M4 7L12 13L20 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 flex-shrink-0" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }
  if (type === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.31 20.62C8.76 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.47 16.05C17.24 16.7 16.12 17.29 15.58 17.37C15.1 17.44 14.49 17.47 13.82 17.26C13.41 17.13 12.88 16.95 12.21 16.66C9.39 15.44 7.55 12.6 7.41 12.41C7.27 12.22 6.26 10.88 6.26 9.49C6.26 8.1 6.99 7.42 7.25 7.14C7.51 6.86 7.82 6.79 8.01 6.79C8.2 6.79 8.39 6.79 8.56 6.8C8.74 6.81 8.98 6.73 9.22 7.31C9.46 7.89 10.04 9.31 10.11 9.46C10.18 9.61 10.23 9.78 10.14 9.97C10.05 10.16 10 10.28 9.86 10.45C9.72 10.62 9.56 10.83 9.43 10.96C9.29 11.11 9.14 11.27 9.31 11.56C9.48 11.85 10.07 12.82 10.94 13.6C12.06 14.6 13.01 14.91 13.3 15.05C13.59 15.19 13.76 15.17 13.93 14.98C14.1 14.79 14.65 14.14 14.84 13.85C15.03 13.56 15.22 13.61 15.49 13.71C15.76 13.81 17.19 14.51 17.48 14.66C17.77 14.81 17.96 14.88 18.03 15C18.1 15.12 18.1 15.7 17.47 16.05Z" />
    </svg>
  );
};

const FOOTER_LINKS = [
  { id: 'mail', label: 'Mail', href: `mailto:${CONTACT_EMAIL}`, external: false, highlight: true },
  { id: 'whatsapp', label: 'WhatsApp', href: WHATSAPP_URL, external: true, highlight: false },
  { id: 'linkedin', label: 'LinkedIn', href: LINKEDIN_URL, external: true, highlight: false },
  { id: 'instagram', label: 'Instagram', href: INSTAGRAM_URL, external: true, highlight: false },
];

export default function Footer() {
  return (
    <footer
      id="success"
      className="relative z-10 font-brut text-ink border-t-[2.5px] border-ink bg-white/80 backdrop-blur-sm"
    >
      <div className="max-w-[1680px] mx-auto px-5 md:px-8 lg:px-10 py-8 flex flex-col md:flex-row gap-4 md:items-end md:justify-between">
        <div>
          <p className="font-display text-xl flex items-center gap-2">
            Ad Meliora
          </p>
          <p className="text-xs font-medium text-ink/70 mt-1">
            Expressive AI solutions, automation workflows, and high-converting digital products.
          </p>
        </div>

        <div className="flex flex-col md:items-end gap-2.5">
          <div className="flex flex-wrap gap-2">
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={item.label}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-ink text-[11px] font-bold text-ink no-underline shadow-[2px_2px_0_#141414] hover:bg-brut-cyan transition-colors ${
                  item.highlight ? 'bg-brut-cyan-bright' : 'bg-white'
                }`}
              >
                <FooterIcon type={item.id} />
                {item.label}
              </a>
            ))}
          </div>
          <p className="text-[11px] font-medium text-ink/60">
            © {new Date().getFullYear()} Ad Meliora. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
