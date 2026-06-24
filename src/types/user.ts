export interface User {
  id: string;
  email: string | null;
  created_at: string;
  subscription_tier: "free" | "pro" | "agency";
}
