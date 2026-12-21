import React, { useEffect, useRef, useState } from 'react';
import {City, slots, slotName} from '../schedule';
import { DeliveryMode, IntakeFormData } from '../types';

// Web3Forms public form identifier from the existing Vercel deployment.
const accessKey = import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY?.trim() || 'c43284ee-c550-482f-bf77-6de3cee81466';

interface IntakeFormProps {
  city: City;
  setCity: (city: City) => void;
  slot: string;
  setSlot: (id: string) => void;
  studentGrade: string;
  onGradeChange: (grade: string) => void;
  onModeChange: (mode: DeliveryMode) => void;
  preferredMode: DeliveryMode;
  phoneNumber?: string;
}

const GRADE_OPTIONS = Array.from({length:10}, (_,i) => 'Grade ' + (i+3));

export const IntakeForm: React.FC<IntakeFormProps> = ({
  city, setCity, slot, setSlot,
  studentGrade, preferredMode, onGradeChange, onModeChange,
  phoneNumber = '(437) 427-7040',
}) => {
  const [contact, setContact] = useState<Omit<IntakeFormData, 'studentGrade' | 'preferredMode'>>({
    parentName: '',
    phoneNumber: '',
    email: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle'|'sending'|'saved'|'error'>('idle');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const sending = status === 'sending';

  const statusRef = useRef<HTMLDivElement>(null);

  const formData = {...contact, studentGrade, preferredMode};

  useEffect(() => {
    if (status === 'saved' || status === 'error') {
      statusRef.current?.focus();
    }
  }, [status]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!formData.parentName.trim()) {
      nextErrors.parentName = 'Please enter a parent or guardian name.';
    }

    const cleanPhone = formData.phoneNumber.replace(/[^0-9]/g, '');
    if (!/^[+() .0-9-]+$/.test(formData.phoneNumber) || !/^1?\d{10}$/.test(cleanPhone)) {
      nextErrors.phoneNumber = 'Please enter a valid 10-digit phone number.';
    }

    if (!formData.studentGrade) {
      nextErrors.studentGrade = 'Please choose a student grade.';
    }

    setErrors(nextErrors);
    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || status === 'saved') return;
    const nextErrors = validate();
    const firstError = Object.keys(nextErrors)[0];

    if (firstError) {
      setStatus('idle');
      document.getElementById(firstError)?.focus();
      return;
    }

    if (new FormData(event.currentTarget).get('website')) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {Accept: 'application/json'},
        credentials: 'omit',
        signal: controller.signal,
        body: new URLSearchParams({
          access_key: accessKey,
          subject: 'Weekly tutoring request — ' + formData.studentGrade,
          from_name: 'Emerald Math Intake',
          parent_name: formData.parentName.trim(),
          phone_number: formData.phoneNumber.trim(),
          ...(formData.email?.trim() ? {email: formData.email.trim()} : {}),
          student_grade: formData.studentGrade,
          preferred_mode: formData.preferredMode === 'online' ? 'Online' : 'In person (Courtice)',
          location: city,
          weekly_preference: slotName(slot,city),
          courtice_time: slotName(slot,'Courtice'),
          required_assessment: '20 minutes, 80% minimum acknowledged',
          notes: formData.notes?.trim() || 'None provided',
        }),
      });
      if (!response.ok || (await response.json()).success !== true) throw new Error();
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      window.clearTimeout(timer);
    }
  };

  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');

  return (
    <section id="assessment-intake" className="section section--ink">
      <div className="container intake__grid" data-reveal>
        <div className="intake__copy" id="contact-box">
          <h2>Request a weekly time.</h2>
          <p className="lead intake__lead">Joseph will call to confirm your request and share directions for in-person lessons.</p>
          <p className="intake__list-label">Before enrolment</p>
          <p>Every student takes a 20-minute assessment during part of a requested session. A score of 80% or higher is required to qualify for tutoring.</p>
          <div className="intake__links">
            <a href={`sms:+1${cleanPhone}`}>Text Joseph</a>
            <a href={`tel:+1${cleanPhone}`}>Call {phoneNumber}</a>
          </div>
        </div>

        <div className="intake__form">
          <form method="post" id="math-assessment-form" className="assessment" aria-busy={sending} onSubmit={handleSubmit}>
            {status !== 'saved' && <>
            <div className="field">
              <label htmlFor="parentName">
                Parent or guardian <span aria-hidden="true">*</span>
              </label>
              <input
                id="parentName"
                name="parentName"
                type="text"
                autoComplete="name"
                maxLength={100}
                disabled={sending}
                placeholder="First and last name"
                value={formData.parentName}
                required
                aria-invalid={Boolean(errors.parentName)}
                aria-describedby="parentName-error"
                onChange={(event) => {
                  setContact({ ...contact, parentName: event.target.value });
                  if (errors.parentName) {
                    setErrors({ ...errors, parentName: '' });
                  }
                }}
              />
              <p className="field__error" id="parentName-error">
                {errors.parentName}
              </p>
            </div>

            <div className="field">
              <label htmlFor="phoneNumber">
                Phone <span aria-hidden="true">*</span>
              </label>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                autoComplete="tel"
                maxLength={24}
                disabled={sending}
                placeholder="289 555 0123"
                value={formData.phoneNumber}
                required
                aria-invalid={Boolean(errors.phoneNumber)}
                aria-describedby="phoneNumber-error"
                onChange={(event) => {
                  setContact({ ...contact, phoneNumber: event.target.value });
                  if (errors.phoneNumber) {
                    setErrors({ ...errors, phoneNumber: '' });
                  }
                }}
              />
              <p className="field__error" id="phoneNumber-error">
                {errors.phoneNumber}
              </p>
            </div>

            <div className="field">
              <label htmlFor="email">Parent email (optional)</label>
              <input id="email" name="email" type="email" autoComplete="email"
                maxLength={254} pattern=".+@.+\..+" disabled={sending}
                value={formData.email} onChange={event => setContact({...contact,email:event.target.value})} />
            </div>
            <input hidden name="website" autoComplete="off" tabIndex={-1} />
            <div className="field">
              <label htmlFor="studentGrade">
                Student grade <span aria-hidden="true">*</span>
              </label>
              <select
                id="studentGrade"
                disabled={sending}
                name="studentGrade"
                value={formData.studentGrade}
                required
                aria-invalid={Boolean(errors.studentGrade)}
                aria-describedby="studentGrade-error"
                onChange={(event) => {
                  onGradeChange(event.target.value);
                  if (errors.studentGrade) {
                    setErrors({ ...errors, studentGrade: '' });
                  }
                }}
              >
                <option value="">Choose a grade</option>
                {GRADE_OPTIONS.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
              <p className="field__error" id="studentGrade-error">
                {errors.studentGrade}
              </p>
            </div>

            <div className="field">
              <label htmlFor="city">Location</label>
              <select id="city" disabled={sending} value={city} onChange={e=>setCity(e.target.value as City)}>
                <option value="Courtice">Courtice, Ontario</option>
                <option value="Calgary">Calgary, Alberta · Online only</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="slot">Weekly lesson preference · {city==='Calgary'?'Mountain':'Eastern'} time *</label>
              <select id="slot" required disabled={sending} value={slot} onChange={e=>setSlot(e.target.value)}>
                <option value="">Choose a weekly time</option>
                {slots.map(s=><option key={s.id} value={s.id}>{slotName(s.id,city)}</option>)}
              </select>
            </div>
            <fieldset disabled={sending} className="field fieldset">
              <legend>Format</legend>
              <div className="mode">
                <button
                  type="button"
                  disabled={city==='Calgary'}
                  aria-pressed={formData.preferredMode === 'in-person'}
                  onClick={() =>
                    onModeChange('in-person')
                  }
                >
                  In person
                </button>
                <button
                  type="button"
                  aria-pressed={formData.preferredMode === 'online'}
                  onClick={() =>
                    onModeChange('online')
                  }
                >
                  Online
                </button>
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor="notes">What is the student working on?</label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                maxLength={1500}
                disabled={sending}
                placeholder="Fractions, factoring, exam prep"
                value={formData.notes}
                onChange={(event) =>
                  setContact({ ...contact, notes: event.target.value })
                }
              />
            </div>

            <label className="assessment__connection">
              <input type="checkbox" required disabled={sending} /> I understand that the 20-minute assessment is required and students must score at least 80% to qualify.
            </label>
            <button
              id="submit-assessment-btn"
              className="btn btn--primary assessment__submit"
              type="submit"
              disabled={!ready || sending}
            >
              {sending ? 'Sending request…' : status === 'error' ? 'Try again' : 'Send my request'}
            </button>

            <p className="assessment__connection">Your preferred time is subject to confirmation. Please leave out private student information.</p>
            </>}

            {(status === 'saved' || status === 'error') && (
              <div
                className="assessment__status"
                id="intake-confirmation"
                role="status"
                ref={statusRef}
                tabIndex={-1}
              >
                {status === 'saved' ? <>
                  <h3>Request received</h3>
                  <p>Thank you. Joseph will contact you to confirm the weekly time and assessment.</p>
                </> : <>
                <strong>We couldn’t confirm your request.</strong>
                <p>Try again, <a className="text-link" href="mailto:joseph737.math@gmail.com">email Joseph</a> or call{' '}
                  <a className="text-link" href={`tel:+1${cleanPhone}`}>
                    {phoneNumber}
                  </a>{' '}
                  to arrange the assessment.
                </p></>}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};
