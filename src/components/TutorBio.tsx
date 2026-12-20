import React from 'react';

const method = [
  ['Diagnose', 'Find the prerequisite that broke.'],
  ['Rebuild', 'Teach it slowly, with worked examples.'],
  ['Rehearse', 'Apply it to the current unit and test.'],
  ['Report', 'Tell the parent what changed.'],
];

export const TutorBio: React.FC = () => {
  return (
    <section id="tutor-bio-section" className="section">
      <div className="container coach__grid" data-reveal>
        <div className="coach__copy">
          <img className="coach__portrait" src="/joseph-mathew.png" width="1122" height="1402" loading="lazy" alt="Joseph Mathew, math tutor at Emerald Math" />
          <h2>Meet Joseph.</h2>

          <p className="lead coach__lead">
            No franchise, no rotating staff. Joseph teaches the same student each week.
          </p>

          <p className="coach__bio">
            Most math anxiety starts with a missing prerequisite, not a missing ability.
            Find the gap, rebuild it, then return to the school's unit.
          </p>

          <div className="coach__signature">
            <p className="coach__name">Joseph Mathew</p>
            <p className="coach__role">Head instructor, Courtice</p>
          </div>

          <ul className="coach__facts">
            <li>Grades 1–10</li>
            <li>Courtice studio and online</li>
            <li>Individual and group lessons</li>
          </ul>
        </div>

        <div className="coach__method">
          <ol className="method">
            {method.map(([name, line]) => (
              <li key={name}>
                <span className="method__name">{name}</span>
                <p>{line}</p>
              </li>
            ))}
          </ol>

          <p className="method__note">
            Every session ends with a two-minute parent debrief.
          </p>
        </div>
      </div>
    </section>
  );
};
