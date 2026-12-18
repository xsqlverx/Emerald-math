import React from 'react';
import { CountUp } from './Motion';

const figures = [
  { value: '8+', label: 'Years teaching' },
  { value: '150+', label: 'Courtice students' },
  { value: '+18%', label: 'Average improvement in one semester' },
];

export const RecordSection: React.FC = () => {
  return (
    <section className="section section--band" aria-labelledby="record-heading">
      <div className="container" data-reveal>
        <div className="section__head">
          <h2 id="record-heading">The record, as reported.</h2>
          <p className="lead section__lead">
            Figures supplied by Emerald Math. Ask how they were measured.
          </p>
        </div>

        <div className="figures">
          {figures.map((figure) => (
            <div className="figure" key={figure.label}>
              <p className="figure__value"><CountUp value={figure.value} /></p>
              <p className="figure__label">{figure.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
