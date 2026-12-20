import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DepthCard, useMotionPreference } from './Motion';
import { DeliveryMode } from '../types';

interface FormatsSectionProps {
  onSelectDeliveryMode: (mode: DeliveryMode) => void;
}

type FormatView = 'both' | 'in-person' | 'online';

const views: { value: FormatView; label: string }[] = [
  { value: 'both', label: 'Both' },
  { value: 'in-person', label: 'In person' },
  { value: 'online', label: 'Online' },
];

const panels = [
  {
    view: 'in-person' as const,
    id: 'inperson',
    title: 'At the Courtice studio.',
    note: 'For students who think better with pen on paper.',
    facts: [
      ['Setting', 'Courtice, Ontario.'],
      ['Directions', 'Joseph shares the address by phone after confirming your time.'],
      ['Groups', 'For five or more students, ask about lessons at a family’s home.'],
    ],
    action: 'Choose in person',
    mode: 'in-person' as DeliveryMode,
  },
  {
    view: 'online' as const,
    id: 'online',
    title: 'On a shared whiteboard.',
    note: 'For families who need the session to come to them.',
    facts: [
      ['Setting', 'Online in Courtice and Calgary.'],
      ['Bring', 'A stylus or mouse, same notes.'],
      ['After', 'A PDF of the board, same day.'],
    ],
    action: 'Choose online',
    mode: 'online' as DeliveryMode,
  },
];

export const FormatsSection: React.FC<FormatsSectionProps> = ({
  onSelectDeliveryMode,
}) => {
  const [view, setView] = useState<FormatView>('both');
  const reducedMotion = useMotionPreference();
  const visiblePanels =
    view === 'both' ? panels : panels.filter((panel) => panel.view === view);

  return (
    <section id="formats-section" className="section">
      <div className="container formats__grid" data-reveal>
        <div className="formats__side">
          <h2>In the room, or online.</h2>
          <p className="lead">
            Courtice families can choose either format. Calgary lessons are online only.
          </p>

          <div className="tabs" role="group" aria-label="Format view">
            {views.map((item) => (
              <button
                className="tab"
                key={item.value}
                type="button"
                aria-pressed={view === item.value}
                onClick={() => setView(item.value)}
              >
                {view === item.value && <motion.span className="tab__indicator" layoutId="format-selection" initial={false} transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }} />}
                <span className="tab__label">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="formats__stage">
          <AnimatePresence mode="wait" initial={false}>
          <motion.div key={view}
            initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : -8 }}
            transition={{ duration: reducedMotion ? 0 : .24, ease: [.16, 1, .3, 1] }}
            className={
              view === 'both' ? 'format-grid' : 'format-grid format-grid--single'
            }
          >
            {visiblePanels.map((panel) => (
              <DepthCard
                id={`delivery-card-${panel.id}`}
                key={panel.id}
              >
                <h3>{panel.title}</h3>
                <p className="format__note">{panel.note}</p>

                <table className="format__facts">
                  <caption className="visually-hidden">
                    {panel.title} details
                  </caption>
                  <tbody>
                    {panel.facts.map(([term, detail]) => (
                      <tr key={term}>
                        <th scope="row">{term}</th>
                        <td>{detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="format__action">
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => onSelectDeliveryMode(panel.mode)}
                  >
                    {panel.action}
                  </button>
                </div>
              </DepthCard>
            ))}
          </motion.div>
          </AnimatePresence>

          <p className="formats__statement">
            Joseph will confirm the format when he calls.
          </p>
        </div>
      </div>
    </section>
  );
};
