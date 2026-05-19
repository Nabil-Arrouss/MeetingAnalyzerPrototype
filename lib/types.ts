export interface ActionItem {
  task: string;
  owner: string;
  deadline: string;
}

export interface MeetingAnalysis {
  summary: string;
  decisions: string[];
  action_items: ActionItem[];
  open_questions: string[];
}

export interface MeetingRecord {
  id: string;
  transcript: string;
  summary: string;
  decisions: string[];
  actionItems: ActionItem[];
  openQuestions: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AnalyzeResponse {
  meetingId: string;
  analysis: MeetingAnalysis;
}

export interface ApiError {
  error: string;
  details?: string;
}
