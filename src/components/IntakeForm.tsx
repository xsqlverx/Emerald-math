import React, { useEffect, useRef, useState } from 'react';
import { DeliveryMode, IntakeFormData } from '../types';

// Web3Forms public form identifier from the existing Vercel deployment.
const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim() || 'c43284ee-c550-482f-bf77-6de3cee81466';

interface IntakeFormProps {
  studentGrade: string;
  onGradeChange: (grade: string) => void;
  onModeChange: (mode: DeliveryMode) => void;
  preferredMode: DeliveryMode;
  phoneNumber?: string;
}

const GRADE_OPTIONS = [
  'Grade 5 (Foundations & Mental Math)',
  'Grade 6 (Decimals, Fractions, EQAO)',
  'Grade 7 (Pre-Algebra & Proportions)',
  'Grade 8 (High School Transition & Integers)',
  'Grade 9 (MTH1W De-streamed Math)',
  'Grade 10 (MPM2D Principles of Math)',
  'Grade 11 (MCR3U Functions)',
  'Grade 11 (MCF3M Functions & Applications)',
  'Grade 12 (MHF4U Advanced Functions)',
  'Grade 12 (MCV4U Calculus & Vectors)',
  'Grade 12 (MDM4U Data Management)',
];

export const IntakeForm: React.FC<IntakeFormProps> = ({
  studentGrade, preferredMode, onGradeChange, onModeChange,
  phoneNumber = '(587) 664-3477',
}) => {
  const [contact, setContact] = useState<Omit<IntakeFormData, 'studentGrade' | 'preferredMode'>>({
    parentName: '',
    phoneNumber: '',
    email: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle'|'sending'|'saved'|'error'>('idle');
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
          subject: 'New Math Assessment Request: ' + formData.studentGrade,
          from_name: 'Emerald Math Intake',
          parent_name: formData.parentName.trim(),
          phone_number: formData.phoneNumber.trim(),
          ...(formData.email?.trim() ? {email: formData.email.trim()} : {}),
          student_grade: formData.studentGrade,
          preferred_mode: formData.preferredMode === 'online' ? 'Online' : 'In person (4 Granary Lane, Courtice)',
          free_assessment_requested: 'Yes',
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
          <h2>Bring the report card.</h2>

          <p className="lead intake__lead">
            Leave with a plan. Twenty minutes, no charge.
          </p>

          <p className="intake__list-label">What to bring</p>
          <ul className="intake__list">
            <li>The latest test or quiz</li>
            <li>The report card</li>
            <li>The unit coming next</li>
          </ul>

          <p className="intake__phone-label">Prefer to talk?</p>
          <a className="intake__phone" href={`tel:1${cleanPhone}`}>
            {phoneNumber}
          </a>
          <p><a className="text-link" href="mailto:joseph737.math@gmail.com">joseph737.math@gmail.com</a></p>
        </div>

        <div className="intake__form">
          <form id="math-assessment-form" className="assessment" aria-busy={sending} onSubmit={handleSubmit}>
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

            <fieldset disabled={sending} className="field fieldset">
              <legend>Format</legend>
              <div className="mode">
                <button
                  type="button"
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
              <input type="checkbox" required disabled={sending} defaultChecked /> I’m requesting a free 20-minute assessment.
            </label>
            <button
              id="submit-assessment-btn"
              className="btn btn--primary assessment__submit"
              type="submit"
              disabled={sending}
            >
              {sending ? 'Sending request…' : status === 'error' ? 'Try again' : 'Request the assessment'}
            </button>

            <p className="assessment__connection">We’ll use your details to arrange the assessment. Please leave out private student information.</p>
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
                  <p>Thank you. Joseph will contact you to arrange your free assessment.</p>
                </> : <>
                <strong>We couldn’t confirm your request.</strong>
                <p>Try again, <a className="text-link" href="mailto:joseph737.math@gmail.com">email Joseph</a> or call{' '}
                  <a className="text-link" href={`tel:1${cleanPhone}`}>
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
