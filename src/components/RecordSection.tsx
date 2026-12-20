import React from 'react';
import { CountUp } from './Motion';

const figures = [
  { value: '13+', label: 'Years teaching' },
  { value: '150+', label: 'Students taught online' },
  { value: '20', label: 'Minutes for the required assessment' },
];

export const RecordSection: React.FC = () => {
  return (
    <section className="section section--band" aria-labelledby="record-heading">
      <div className="container" data-reveal>
        <div className="section__head">
          <h2 id="record-heading">Teaching experience.</h2>
          <p className="lead section__lead">
            Joseph teaches Grades 1–10 in Courtice and online.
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
