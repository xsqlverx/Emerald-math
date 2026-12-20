import React, {useState} from 'react';
import {City, days, slotName, slots, timeRange} from '../schedule';

interface Props {
  city: City;
  setCity: (city: City) => void;
  slot: string;
  setSlot: (value: string) => void;
  onContinue: () => void;
}

export function StudioSection({city, setCity, slot, setSlot, onContinue}: Props) {
  const [day,setDay] = useState(days[0]);
  const weekend = days.indexOf(day) >= 5;
  const first = weekend ? 9 : 16;
  const last = weekend || day === 'Friday' ? 22 : 21;
  const available = slots.filter(s => s.day === day);
  return <section id="studio-section" className="section">
    <div className="container studio__grid" data-reveal>
      <div className="studio__copy">
        <h2>Find a weekly time.</h2>
        <p className="lead">Choose a one-hour lesson. Joseph will call to confirm your preferred time.</p>
        <p className="studio__address">Part of one session is a required 20-minute assessment. Students need at least 80% to qualify for tutoring.</p>
      </div>
      <div className="weekly">
        <div className="weekly__head">
          <div className="mode" role="group" aria-label="Location and local time">
            {(['Courtice','Calgary'] as const).map(c => <button key={c} type="button" aria-pressed={city===c} onClick={()=>setCity(c)}>{c}</button>)}
          </div>
          <span>{city==='Courtice' ? 'Eastern time · In person or online' : 'Mountain time · Online only'}</span>
        </div>
        <div className="weekly__days" role="group" aria-label="Lesson day">
          {days.map(d=><button type="button" key={d} aria-label={d} aria-pressed={day===d} onClick={()=>setDay(d)}>{d.slice(0,3)}</button>)}
        </div>
        <div className="weekly__hours" role="group" aria-label={day}>
          {Array.from({length:last-first},(_,i)=>{
            const hour = first+i;
            const option=available.find(s=>s.hour===hour);
            const chosen=option?.id===slot;
            return <button key={hour} type="button" disabled={!option} aria-pressed={chosen}
              onClick={()=>option && setSlot(option.id)}>
              {timeRange(hour,city)}
              <small>{!option?'Unavailable':chosen?'✓ Selected':'Available'}</small>
            </button>
          })}
        </div>
        <div className="weekly__head">
          <span aria-live="polite">{slot ? 'Preference · '+slotName(slot,city) : 'Select a time to continue.'}</span>
          <button type="button" className="btn btn--primary" disabled={!slot} onClick={onContinue}>Continue to request</button>
        </div>
      </div>
    </div>
  </section>;
}
