export type DeliveryMode = 'in-person' | 'online';

export interface IntakeFormData {
  parentName: string;
  phoneNumber: string;
  email?: string;
  studentGrade: string;
  preferredMode: DeliveryMode;
  notes?: string;
}

export interface CurriculumTrack {
  id: string;
  title: string;
  gradeSpan: string;
  badge: string;
  summary: string;
  courses: {
    code?: string;
    name: string;
    focus: string[];
  }[];
  keyTakeaway: string;
}
