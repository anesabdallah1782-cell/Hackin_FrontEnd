// Shapes returned by the FastAPI backend (/api/v1).

export type Role = "citizen" | "platform_admin";
export type ActivityType = "tree_planting" | "cleanup";
export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";
export type RegistrationStatus = "registered" | "attended_verified" | "no_show" | "cancelled";
export type SuggestionStatus = "pending" | "addressed";

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: Role;
  wilaya: string;
  commune: string | null;
  avatar_url: string | null;
  total_points: number;
  monthly_points: number;
  is_active: boolean;
  created_at: string;
}

export interface EventRead {
  id: string;
  title: string;
  description: string;
  activity_type: ActivityType;
  wilaya: string;
  commune: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  start_at: string;
  end_at: string;
  max_participants: number;
  points_reward: number;
  provided_supplies: string[];
  required_items: string[];
  status: EventStatus;
  cancellation_reason: string | null;
  registered_count: number;
  spots_remaining: number;
  is_full: boolean;
  distance_km: number | null;
}

export interface EventDetail extends EventRead {
  my_registration_status: RegistrationStatus | null;
}

export interface EventCreate {
  title: string;
  description: string;
  activity_type: ActivityType;
  wilaya: string;
  commune: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  start_at: string;
  end_at: string;
  max_participants: number;
  points_reward: number;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  full_name: string;
  wilaya: string;
  commune: string | null;
  avatar_url: string | null;
  points: number;
}

export interface LeaderboardResponse {
  period: "all_time" | "monthly";
  wilaya: string | null;
  total: number;
  items: LeaderboardEntry[];
}

export interface Wilaya {
  code: number;
  name: string;
  name_ar: string;
}

export interface Suggestion {
  id: string;
  citizen_id: string;
  citizen_name: string;
  location: string;
  image_url: string;
  dirty_confidence: number;
  status: SuggestionStatus;
  event_id: string | null;
  addressed_at: string | null;
  created_at: string;
}
