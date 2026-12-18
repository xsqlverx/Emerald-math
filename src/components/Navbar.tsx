import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useMotionPreference } from './Motion';

interface NavbarProps {
  onBookClick: () => void;
  phoneNumber?: string;
}

const destinations = [
  { id: 'tutor-bio-section', label: 'The tutor' },
  { id: 'curriculum-section', label: 'Curriculum' },
  { id: 'formats-section', label: 'Formats' },
  { id: 'studio-section', label: 'The studio' },
];

export const Navbar: React.FC<NavbarProps> = ({ onBookClick, phoneNumber = '(587) 664-3477' }) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scrolledRef = useRef(false);
  const reduced = useMotionPreference();
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, 'change', value => {
    const next = value > 16;
    if (next !== scrolledRef.current) { scrolledRef.current = next; setScrolled(next); }
  });

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (visible.length) setActive(visible[visible.length - 1].target.id);
    }, { rootMargin: '-18% 0px -55% 0px', threshold: 0 });
    document.querySelectorAll('main > section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => menuRef.current?.querySelector('a')?.focus());
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); toggleRef.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = matchMedia('(min-width: 66.01rem)');
    const resize = () => { if (desktop.matches) setOpen(false); };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    desktop.addEventListener('change', resize);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      desktop.removeEventListener('change', resize);
    };
  }, [open]);

  return (
    <header ref={headerRef} id="main-navbar" className={`masthead${scrolled ? ' is-scrolled' : ''}${open ? ' is-menu-open' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="container masthead__inner">
        <a className="wordmark" href="#hero-section" aria-label="Emerald Math home" onClick={() => setOpen(false)}>
          <span className="wordmark__symbol" aria-hidden="true">∑</span>Emerald Math
        </a>
        <p className="masthead__dateline">Grades 5 to 12 in Courtice and online.</p>
        <nav className="desktop-nav" aria-label="Main navigation">
          {destinations.map(item => (
            <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}>
              {item.label}
              {active === item.id && <motion.span className="nav-active-line" layoutId="desktop-navigation" initial={false} transition={{ duration: reduced ? 0 : .3, ease: [.16, 1, .3, 1] }} />}
            </a>
          ))}
        </nav>
        <div className="masthead__actions">
          <a id="nav-phone-link" className="call-link" href={`tel:1${cleanPhone}`} aria-label={`Call Joseph at ${phoneNumber}`}>
            <span className="call-long">Call Joseph</span><span className="call-short">Call</span>
          </a>
          <button id="nav-book-assessment-btn" type="button" className="btn btn--primary" onClick={() => { setOpen(false); onBookClick(); }}>
            <span className="nav-book__long">Book assessment</span><span className="nav-book__short">Book</span>
          </button>
          <button ref={toggleRef} className="nav-menu-toggle" type="button" aria-controls="mobile-navigation" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(value => !value)}>
            <span /><span />
          </button>
        </div>
      </div>
      <motion.div className="reading-progress" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
      <AnimatePresence>
        {open && <motion.nav id="mobile-navigation" ref={menuRef} className="mobile-nav" aria-label="Mobile navigation"
          initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -8 }}
          transition={{ duration: reduced ? 0 : .24, ease: [.16, 1, .3, 1] }}>
          <div className="container mobile-nav__inner">
            {destinations.map((item, index) => <motion.a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}
              initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .38, delay: reduced ? 0 : index * .045, ease: [.16, 1, .3, 1] }}
              onClick={() => setOpen(false)}><span>{item.label}</span><span className="mobile-nav__index" aria-hidden="true">0{index + 1}</span></motion.a>)}
            <a className="mobile-nav__phone" href={`tel:1${cleanPhone}`}>Call {phoneNumber}</a>
          </div>
        </motion.nav>}
      </AnimatePresence>
    </header>
  );
};
