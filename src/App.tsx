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
import { DeliveryMode } from './types';
import { useSiteMotion } from './components/Motion';

export default function App() {
  useSiteMotion();
  const [selectedGrade, setSelectedGrade] = useState<string>(
    'Grade 9 (MTH1W De-streamed Math)'
  );
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>('in-person');
  const phoneNumber = '(587) 664-3477';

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
        <StudioSection phoneNumber={phoneNumber} />
        <IntakeForm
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
