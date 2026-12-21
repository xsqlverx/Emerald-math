import React from 'react';
import { useAnimatedDetails } from './Motion';

interface CurriculumSectionProps {
  onSelectGradeTrack: (gradeSuggestion: string) => void;
}

const tracks = [
  {
    id: 'grades-3-4', gradeSpan: 'Grades 3 and 4', title: 'Making sense of numbers',
    codes: 'Place value, multiplication, fractions',
    focus: ['Compare and round whole numbers', 'Add and subtract using place value', 'Connect multiplication and division with arrays', 'Compare fractions with pictures and number lines'],
    outcome: 'Students practise explaining how they reached an answer.',
    select: [3,4],
  },
  {
    id: 'grades-5-8',
    gradeSpan: 'Grades 5 to 8',
    title: 'Foundations before high school',
    codes: 'Fractions, integers, decimals',
    focus: [
      'Fraction, decimal, and percent operations',
      'Integer arithmetic without a calculator',
      'Word problems translated step by step',
      'Grade 6 practice and exam habits',
    ],
    outcome: 'The aim is independent homework, without the nightly negotiation.',
    select: [5,6,7,8],
  },
  {
    id: 'grades-9-10',
    gradeSpan: 'Grades 9 and 10',
    title: 'The transition years',
    codes: 'Algebra, graphing, factoring',
    focus: [
      'Linear relations, rates, and coding',
      'Quadratics, factoring, and analytic geometry',
      'Algebraic fluency and graphing',
      'Grade 9 unit test preparation',
    ],
    outcome: 'Connect equations to graphs and real problems.',
    select: [9,10],
  },
  {
    id: 'grades-11-12',
    gradeSpan: 'Grades 11 and 12',
    title: 'Senior high school math',
    codes: 'Functions, trigonometry, calculus',
    focus: [
      'Sketch transformations of functions',
      'Solve trigonometric equations',
      'Model growth and decay with exponents and logarithms',
      'Use derivatives to find rates of change',
    ],
    outcome: 'Students practise choosing a method and explaining why it works.',
    select: [11,12],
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
            Explore topics by grade, then choose your child’s grade.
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
                    {track.select.map(grade => <button key={grade}
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => onSelectGradeTrack('Grade ' + grade)}
                    >
                      Grade {grade}
                    </button>)}
                  </div>
                </div>
              </div>
            </details>
  );
}
