'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { label: 'What We Do', href: '/#what-we-do', id: 'what-we-do' },
  { label: 'Work', href: '/#work', id: 'work' },
  { label: 'Process', href: '/#process', id: 'process' },
  { label: 'About Us', href: '/#dms', id: 'dms' },
];

export default function Header() {
  const pathname = usePathname();
  const [active, setActive] = useState('what-we-do');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const handleStartProject = (e) => {
    setOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent('admeliora:modal', { detail: 'start-project' }));
    }
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      let current = '';
      NAV_LINKS.forEach((l) => {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) current = l.id;
      });
      setActive(current || 'what-we-do');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 font-brut transition-all duration-200 ${
        scrolled
          ? 'bg-[#111827] border-b-[3px] border-ink shadow-[0_4px_0_rgba(25,196,235,0.45)] pointer-events-auto'
          : 'bg-transparent pointer-events-none'
      }`}
    >
      <div
        className={`max-w-[1680px] mx-auto px-5 md:px-8 lg:px-10 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4 transition-all duration-200 ${
          scrolled ? 'py-3' : 'pt-5 pb-3'
        }`}
      >
        {/* Left brand name */}
        <Link
          href="/"
          aria-label="Ad Meliora Home"
          className={`pointer-events-auto font-display text-xl md:text-2xl no-underline tracking-tight justify-self-start whitespace-nowrap transition-colors duration-200 hover:opacity-80 ${
            scrolled ? 'text-white' : 'text-ink'
          }`}
        >
          Ad Meliora
        </Link>

        {/* Center pill nav (true horizontal center) */}
        <nav className="pointer-events-auto hidden md:flex items-center gap-1 justify-self-center bg-white border-[2.5px] border-ink rounded-full px-1.5 py-1 shadow-brut-sm">
          {NAV_LINKS.map((l) => (
            <a
              key={l.id}
              href={l.href}
              className={`px-5 py-1.5 rounded-full text-xs font-bold leading-none text-ink no-underline transition-colors flex items-center justify-center ${
                active === l.id
                  ? 'bg-brut-cyan border-2 border-ink'
                  : 'border-2 border-transparent hover:bg-canvas/60'
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Right CTA (desktop only) */}
        <div className="pointer-events-auto hidden md:flex justify-self-end">
          <Link
            href="/start-project"
            onClick={handleStartProject}
            className="brut-btn bg-brut-cyan-bright text-ink text-xs leading-none uppercase px-5 py-3 no-underline"
          >
            Start a Project
          </Link>
        </div>

        {/* Hamburger button (mobile only) */}
        <div className="pointer-events-auto block md:hidden">
          <button
            className="brut-btn bg-white px-3 py-2 text-ink"
            aria-label="Toggle menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="material-symbols-outlined">{open ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {open && (
        <div className="pointer-events-auto md:hidden mx-5 mt-3 brut-card p-4 flex flex-col gap-2">
          {NAV_LINKS.map((l) => (
            <a
              key={l.id}
              href={l.href}
              onClick={() => setOpen(false)}
              className="font-bold text-ink no-underline py-2 border-b border-ink/10"
            >
              {l.label}
            </a>
          ))}
          <Link
            href="/start-project"
            onClick={handleStartProject}
            className="brut-btn bg-brut-cyan-bright text-ink text-xs uppercase px-4 py-2.5 mt-1 justify-center no-underline"
          >
            Start a Project
          </Link>
        </div>
      )}
    </header>
  );
}
