import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { useLessonEntrance, useMotionPreference, useTiltSurface } from './Motion';

interface HeroProps {
  onBookClick: () => void;
  phoneNumber?: string;
}

export const Hero: React.FC<HeroProps> = ({
  onBookClick,
  phoneNumber = '(587) 664-3477',
}) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  const scope = useLessonEntrance();
  const sheetRef = useTiltSurface<HTMLDivElement>();
  const lessonRef = useRef<HTMLDivElement>(null);
  const lessonVisible = useInView(lessonRef, { once: true, amount: .7 });
  const reducedMotion = useMotionPreference();
  const [lessonRun, setLessonRun] = useState(0);
  useEffect(() => { if (lessonVisible) setLessonRun(run => run || 1); }, [lessonVisible]);

  return (
    <section id="hero-section" className="hero" ref={scope}>
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 data-entrance>Math is a sequence.<br />Gaps compound.</h1>

          <p className="lead hero__lead" data-entrance>
            One-to-one Ontario coaching for Grades 5 to 12, in Courtice or online.
          </p>

          <div className="hero__actions" data-entrance>
            <button
              id="hero-book-assessment-btn"
              type="button"
              className="btn btn--primary"
              onClick={onBookClick}
            >
              Book the free assessment
            </button>

            <a
              id="hero-call-now-btn"
              className="btn btn--secondary"
              href={`tel:1${cleanPhone}`}
            >
              Call {phoneNumber}
            </a>
          </div>

          <p className="hero__availability">Courtice, Ontario. Joseph is taking new students for the 2026 term.</p>

        </div>

        <div className="hero__sheet" data-entrance>
          <div className="sheet depth-surface" ref={sheetRef} aria-label="Sample diagnostic sheet">
            <div className="sheet__top">
              <p className="sheet__title">Diagnostic sheet</p>
              <div className="sheet__controls">
                <span className="sheet__sample">Sample</span>
                <button type="button" className="lesson-replay" aria-label="Replay the worked fraction example" disabled={Boolean(reducedMotion)} onClick={() => setLessonRun(run => run + 1)}>
                  <RotateCcw size={14} aria-hidden="true" /><span>Replay</span>
                </button>
              </div>
            </div>

            <div className="lesson" ref={lessonRef} data-playing={lessonRun > 0} data-run={lessonRun} role="img" aria-label="Worked fraction example: one half plus one third equals three sixths plus two sixths, which equals five sixths.">
              <div key={`equation-${lessonRun}`} className="lesson__equation" aria-hidden="true">
                <span className="lesson__fraction-pair">
                  <span className="fraction lesson__original"><span>1</span><span>2</span></span>
                  <span className="fraction lesson__converted"><span>3</span><span>6</span></span>
                </span>
                <span className="lesson__operator">+</span>
                <span className="lesson__fraction-pair">
                  <span className="fraction lesson__original"><span>1</span><span>3</span></span>
                  <span className="fraction lesson__converted"><span>2</span><span>6</span></span>
                </span>
                <span className="lesson__operator">=</span>
                <span className="fraction lesson__answer"><span>5</span><span>6</span></span>
              </div>
              <div key={`working-${lessonRun}`} className="lesson__working" aria-hidden="true">
                <span>3/6 + 2/6</span>
                <span className="lesson__rule" />
                <span>Common denominators</span>
              </div>
            </div>

            <dl className="sheet__meta">
              <div>
                <dt>Student</dt>
                <dd>Grade 9, MTH1W</dd>
              </div>
              <div>
                <dt>Assessed by</dt>
                <dd>Joseph Mathew</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>October 2026</dd>
              </div>
            </dl>

            <div className="sheet__section">
              <p className="sheet__label">A. Prerequisite check</p>
              <ul className="sheet__rows">
                <li>
                  <span>Fraction operations</span>
                  <span className="sheet__status sheet__status--gap">gap</span>
                </li>
                <li>
                  <span>Solving linear equations</span>
                  <span className="sheet__status">secure</span>
                </li>
                <li>
                  <span>Graphing relations</span>
                  <span className="sheet__status">shaky</span>
                </li>
              </ul>
            </div>

            <div className="sheet__section">
              <p className="sheet__label">B. Plan for the term</p>
              <ul className="sheet__plan">
                <li>
                  <span>Weeks 1 to 2</span>
                  <span>Rebuild fractions and common denominators.</span>
                </li>
                <li>
                  <span>Weeks 3 to 4</span>
                  <span>Linear relations, then the school unit test.</span>
                </li>
              </ul>
            </div>

            <div className="sheet__foot">
              <span>Next step</span>
              <span className="sheet__next">A 20-minute call with Joseph.</span>
            </div>
          </div>

          <p className="sheet__caption" data-entrance>
            A sample sheet from a first conversation. Not a real student.
          </p>
        </div>
      </div>
      <div className="container hero__foot" data-entrance>
        <p className="hero__dateline">Courtice, Ontario. Joseph is taking new students for the 2026 term.</p>
        <p>Ontario curriculum, one to one.</p>
      </div>
    </section>
  );
};
