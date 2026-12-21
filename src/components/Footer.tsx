import React from 'react';

interface FooterProps {
  phoneNumber?: string;
  onBookClick: () => void;
}

const links = [
  ['The coach', '#tutor-bio-section'],
  ['Curriculum', '#curriculum-section'],
  ['Formats', '#formats-section'],
  ['The week', '#studio-section'],
];

export const Footer: React.FC<FooterProps> = ({ onBookClick }) => {
  return (
    <footer id="site-footer" className="site-footer">
      <div className="container footer-mast">
        <div className="footer-mast__brand">
          <p className="footer-mast__wordmark">Emerald Math</p>
          <p className="footer-mast__line">
            Math tutoring in Courtice, Ontario, and online for families in Courtice and Calgary.
          </p>
        </div>

        <nav className="footer-mast__nav" aria-label="Page sections">
          <ul>
            {links.map(([label, href]) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
            <li>
              <button type="button" onClick={onBookClick}>
                Assessment
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container footer-colophon">
        <p>Grades 3–12 · Courtice & Calgary.</p>
        <p suppressHydrationWarning>© {new Date().getFullYear()} Emerald Math.</p>
      </div>
    </footer>
  );
};
