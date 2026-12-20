import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TutorBio } from './components/TutorBio';
import { RecordSection } from './components/RecordSection';
import { CurriculumSection } from './components/CurriculumSection';
import { FormatsSection } from './components/FormatsSection';
import { StudioSection } from './components/StudioSection';
import { IntakeForm } from './components/IntakeForm';
import { Footer } from './components/Footer';
import {City} from './schedule';
import { DeliveryMode } from './types';
import { useSiteMotion } from './components/Motion';

export default function App() {
  useSiteMotion();
  const [selectedGrade, setSelectedGrade] = useState('');
  const [city, changeCity] = useState<City>('Courtice');
  const [slot, setSlot] = useState('');
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>('in-person');
  const phoneNumber = '(437) 427-7040';

  const setCity = (next: City) => {
    changeCity(next);
    if (next === 'Calgary') setSelectedMode('online');
  };

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scrollToAssessment = () => {
    const intakeSection = document.getElementById('assessment-intake');
    if (intakeSection) {
      intakeSection.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleSelectGradeTrack = (gradeSuggestion: string) => {
    setSelectedGrade(gradeSuggestion);
    scrollToAssessment();
  };

  const handleSelectDeliveryMode = (mode: DeliveryMode) => {
    if (mode === 'in-person') setCity('Courtice');
    setSelectedMode(mode);
    scrollToAssessment();
  };

  return (
    <div className="page">
      <Navbar onBookClick={scrollToAssessment} phoneNumber={phoneNumber} />

      <main id="main-content">
        <Hero onBookClick={scrollToAssessment} phoneNumber={phoneNumber} />
        <TutorBio />
        <RecordSection />
        <CurriculumSection onSelectGradeTrack={handleSelectGradeTrack} />
        <FormatsSection onSelectDeliveryMode={handleSelectDeliveryMode} />
        <StudioSection city={city} setCity={setCity} slot={slot} setSlot={setSlot} onContinue={scrollToAssessment} />
        <IntakeForm
          city={city} setCity={setCity} slot={slot} setSlot={setSlot}
          studentGrade={selectedGrade}
          onGradeChange={setSelectedGrade}
          preferredMode={selectedMode}
          onModeChange={setSelectedMode}
          phoneNumber={phoneNumber}
        />
      </main>

      <Footer phoneNumber={phoneNumber} onBookClick={scrollToAssessment} />
    </div>
  );
}
