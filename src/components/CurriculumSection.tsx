import React from 'react';
import { useAnimatedDetails } from './Motion';

interface CurriculumSectionProps {
  onSelectGradeTrack: (gradeSuggestion: string) => void;
}

const tracks = [
  {
    id: 'grades-5-8',
    gradeSpan: 'Grades 5 to 8',
    title: 'Foundations before high school',
    codes: 'Fractions, integers, EQAO',
    focus: [
      'Fraction, decimal, and percent operations',
      'Integer arithmetic without a calculator',
      'Word problems translated step by step',
      'EQAO Grade 6 practice and exam habits',
    ],
    outcome: 'The aim is independent homework, without the nightly negotiation.',
    select: 'Grade 7 (Pre-Algebra & Proportions)',
  },
  {
    id: 'grades-9-10',
    gradeSpan: 'Grades 9 and 10',
    title: 'The transition years',
    codes: 'MTH1W, MPM2D',
    focus: [
      'Linear relations, rates, and coding in MTH1W',
      'Quadratics, factoring, and analytic geometry',
      'Algebraic fluency and graphing',
      'EQAO Grade 9 and unit test systems',
    ],
    outcome: 'The algebraic base for Grade 11 and 12.',
    select: 'Grade 9 (MTH1W De-streamed Math)',
  },
  {
    id: 'grades-11-12',
    gradeSpan: 'Grades 11 and 12',
    title: 'Senior math and university',
    codes: 'MCR3U, MHF4U, MCV4U, MDM4U',
    focus: [
      'Functions, exponentials, and trigonometry',
      'Logarithms, rational functions, identities',
      'Derivatives, optimization, vectors',
      'Data management and timed practice',
    ],
    outcome: 'Marks aimed at engineering, business, and science programs.',
    select: 'Grade 11 (MCR3U Functions)',
  },
];

export const CurriculumSection: React.FC<CurriculumSectionProps> = ({
  onSelectGradeTrack,
}) => {
  return (
    <section id="curriculum-section" className="section">
      <div className="container curriculum__grid" data-reveal>
        <div className="curriculum__intro">
          <h2>The curriculum, in order.</h2>
          <p className="lead">
            Ontario courses, Grade 5 through Grade 12.
          </p>
        </div>

        <div className="curriculum__list">
          {tracks.map((track) => <CurriculumTrack key={track.id} track={track} onSelectGradeTrack={onSelectGradeTrack} />)}
        </div>
      </div>
    </section>
  );
};

function CurriculumTrack({ track, onSelectGradeTrack }: { track: typeof tracks[number] } & CurriculumSectionProps) {
  const ref = useAnimatedDetails();
  return (
            <details
              ref={ref}
              className="track"
              id={`curriculum-card-${track.id}`}
              key={track.id}
            >
              <summary>
                <h3 className="track__title">{track.title}</h3>
                <span className="track__span">{track.gradeSpan}</span>
                <span className="track__codes">{track.codes}</span>
                <span className="track__mark" aria-hidden="true">
                  +
                </span>
              </summary>

              <div className="track__body">
                <div>
                  <ul className="track__list">
                    {track.focus.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>

                  <p className="track__outcome">{track.outcome}</p>

                  <div className="track__action">
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => onSelectGradeTrack(track.select)}
                    >
                      Choose {track.gradeSpan}
                    </button>
                  </div>
                </div>
              </div>
            </details>
  );
}
