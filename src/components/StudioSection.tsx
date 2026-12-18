import React from 'react';

interface StudioSectionProps {
  phoneNumber?: string;
}

const hours = [
  ['Monday to Thursday', '3:00 to 9:00 pm'],
  ['Friday', '3:00 to 7:00 pm'],
  ['Saturday', '9:00 am to 4:00 pm'],
  ['Sunday', 'By appointment'],
];

export const StudioSection: React.FC<StudioSectionProps> = ({
  phoneNumber = '(587) 664-3477',
}) => {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');

  return (
    <section id="studio-section" className="section">
      <div className="container studio__grid" data-reveal>
        <div className="studio__copy">
          <h2>The week at the studio.</h2>

          <p className="lead">
            Sessions are by appointment. The term is open.
          </p>

          <p className="studio__address">
            4 Granary Lane, Courtice, Ontario. Serving Courtice,
            Bowmanville, and Oshawa.
          </p>

          <a className="studio__phone" href={`tel:1${cleanPhone}`}>
            {phoneNumber}
          </a>
          <p className="studio__note">Call or text.</p>
        </div>

        <div className="studio__hours">
          <table className="hours">
            <caption>Eastern time.</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              {hours.map(([day, time]) => (
                <tr key={day}>
                  <td>{day}</td>
                  <td>{time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
