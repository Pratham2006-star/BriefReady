export type User = {
  id: string;
  email: string;
  name: string;
  tokens: number;
  role: "user" | "admin";
};

export type RequirementStatus = "confirmed" | "unclear" | "missing";
export type Requirement = {
  id: string;
  area: string;
  status: RequirementStatus;
  quote?: string;
  question: string;
  answer: string;
};

export type BriefCompletion = {
  draft: string;
  suggestions: Array<{
    area: string;
    suggestion: string;
    reason: string;
  }>;
};

export type Brief = {
  id: string;
  requestId: string;
  projectId: string;
  title: string;
  request: string;
  summary?: string;
  deliverables?: string[];
  requirements: Requirement[];
  completion?: BriefCompletion;
  createdAt: string;
};

export type RequestRecord = {
  id: string;
  projectId: string;
  text: string;
  status: "ready" | "analysed";
  createdAt: string;
};

export type Project = {
  id: string;
  name: string;
  client: string;
  description: string;
  createdAt: string;
  requests: RequestRecord[];
};
