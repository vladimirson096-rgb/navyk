import type { Difficulty, InterviewFormat, Locale, MethodologyKey, SalesFormat } from "./catalog";

export type Level = "easy" | "medium" | "hard";
export type Module = "sales" | "interview";

export interface ScenarioSnapshot {
  id?: string;
  title: string;
  product: string;
  audience: string;
  description: string;
}

export interface VacancySnapshot {
  id?: string;
  title?: string;
  description: string;
  analysis?: VacancyAnalysis;
}

export interface VacancyAnalysis {
  title: string;
  level: string;
  summary: string;
  must_have: string[];
  nice_to_have: string[];
  skills: string[];
  focus_topics: string[];
  suggested_format: InterviewFormat;
}

export interface IntakePayload {
  position: string;
  match_percent?: number;
  missing_skills: string[];
  vacancy_description?: string;
  candidate_name?: string;
  locale?: Locale;
}

export interface TrainingConfig {
  module: Module;
  locale: Locale;
  // продажи
  methodology?: MethodologyKey;
  sphere?: string;
  customSphere?: string;
  persona?: string;
  salesFormat?: SalesFormat;
  scenario?: ScenarioSnapshot;
  // собеседование
  direction?: string;
  spec?: string;
  skills?: string[];
  customTopic?: string;
  interviewFormat?: InterviewFormat;
  vacancy?: VacancySnapshot;
  intake?: IntakePayload;
  // общее
  difficulty: Difficulty;
  level: Level;
  length: number;
  exam: boolean;
  examMinutes?: number;
  review?: { skills: string[]; items: string[] };
}

export interface Criterion {
  name: string;
  score: number;
  comment: string;
}
export interface ComplianceStep {
  step: string;
  name: string;
  done: boolean;
  comment: string;
}
export interface Evaluation {
  score: number;
  verdict: string;
  criteria: Criterion[];
  compliance?: ComplianceStep[];
  strengths: string[];
  weaknesses: string[];
  improved: string;
  follow_up?: string | null;
  correct?: boolean;
  correct_index?: number;
  explanation?: string;
}

export interface TaskView {
  type: "open" | "quiz";
  text: string;
  context?: string;
  options?: string[];
  skill?: string;
  speaker: "client" | "interviewer" | "system";
}

export interface ItemView {
  index: number;
  task: TaskView;
  hints: string[];
  answer?: { text: string; choice?: number };
  evaluation?: Evaluation | null; // null = скрыто (экзамен)
  skipped?: boolean;
}

export interface Summary {
  score: number;
  verdict: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  next_focus: string[];
}

export interface TrainingView {
  id: string;
  module: Module;
  title: string;
  status: "active" | "finished";
  config: TrainingConfig;
  step: number;
  total: number;
  deadline: string | null;
  score: number | null;
  summary: Summary | null;
  items: ItemView[];
  canHint: boolean;
  createdAt: string;
}
