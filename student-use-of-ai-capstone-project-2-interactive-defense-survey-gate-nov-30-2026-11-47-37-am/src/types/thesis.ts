export type GenderType = 'male' | 'female';

export interface ThesisSlide {
  id: string;
  order: number;
  title: string;
  fileName: string;
  imageSrc: string;
  subtitle: string;
  keyTakeaway: string;
  bulletPoints: string[];
  academicNotes: string;
  metrics: { label: string; value: string }[];
}

export interface AiToolOption {
  id: string;
  name: string;
  category: string;
}

export interface LikertQuestion {
  id: string;
  section: '2.1' | '2.2' | '2.3' | '2.4';
  sectionTitle: string;
  prompt: string;
}

export interface SurveyResponse {
  id: string;
  respondentNumber: number;
  fullName: string;
  detectedGender: GenderType;
  detectionReason: string;
  confirmedGender: GenderType;
  age: string;
  programAndYear: string;
  dailyAiHours: string;
  primaryDevice: string;
  likertAnswers: Record<string, number>;
  selectedAiTools25: string[];
  rankedAiTools26: Record<string, number>;
  ethicsVerificationHabit: string;
  institutionalPolicySupport: string;
  openRecommendation: string;
  confirmedLocked: boolean;
  submittedAt: string;
  updatedAt: string;
}

export type ExportFormat = 'xlsx' | 'docx' | 'html' | 'print' | 'survey_submit';

export interface HistoryRecord {
  id: string;
  respondentNumber: number;
  respondentName: string;
  gender: GenderType;
  format: ExportFormat;
  fileName: string;
  timestamp: string;
  responseSnapshot: SurveyResponse;
}
