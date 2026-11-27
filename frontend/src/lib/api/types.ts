export type Role = "student" | "admin";

export type CategoryCode =
  | "competition"
  | "scholarship"
  | "course"
  | "internship"
  | "seminar"
  | "organization";

export type Category = {
  id: string;
  code: string;
  name: string;
  created_at?: string;
};

export type OpportunityStatus = "draft" | "published" | "archived";

export type Opportunity = {
  id: string;
  category_id: string;
  category_code: CategoryCode;
  category_name: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  organizer_name: string;
  registration_url: string | null;
  location: string | null;
  start_at: string | null;
  deadline_at: string | null;
  status: OpportunityStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
  bookmarked: boolean;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type User = {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  created_at: string;
};

export type Profile = {
  user_id: string;
  email: string;
  full_name: string;
  role: Role;
  study_program: string;
  semester: number;
  bio: string | null;
  interests: CategoryCode[];
  created_at: string;
};

export type Recommendation = {
  opportunity: Opportunity;
  reason: string;
};

export type AdminStats = {
  total_opportunities: number;
  published: number;
  draft: number;
  archived: number;
  users: number;
  bookmarks: number;
  upcoming_deadlines: number;
};

export type OpportunityInput = {
  category: CategoryCode;
  title: string;
  summary: string;
  description: string;
  organizer_name: string;
  registration_url?: string | null;
  location?: string | null;
  start_at?: string | null;
  deadline_at?: string | null;
  status: OpportunityStatus;
};

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_at: string | null;
  source_opportunity_id: string | null;
  created_at: string;
  updated_at: string;
};
