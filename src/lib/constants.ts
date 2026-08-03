// Shared option lists used across onboarding, profile, projects, and giving.

export const CAUSES = [
  "Building",
  "Missions",
  "Youth",
  "Welfare",
  "Education",
  "Media",
  "Worship",
  "Community",
  "Benevolence",
  "Outreach",
] as const;

export const PROJECT_CATEGORIES = [
  "Building",
  "Missions",
  "Youth",
  "Welfare",
  "Education",
  "Media",
  "Worship",
  "Equipment",
  "Community",
  "Outreach",
] as const;

export const CURRENCIES = [
  { code: "NGN", symbol: "₦", label: "Nigerian Naira" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GHS", symbol: "₵", label: "Ghanaian Cedi" },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling" },
] as const;

export const GIVING_STYLES = [
  { value: "PLANNER", title: "The Planner", blurb: "You give on a schedule and like things automated." },
  { value: "STEADY", title: "The Steady Giver", blurb: "Small, consistent gifts, faithfully over time." },
  { value: "SPONTANEOUS", title: "The Spontaneous Giver", blurb: "You give when you feel led, in the moment." },
  { value: "GENEROUS", title: "The Big-Hearted Giver", blurb: "Larger gifts when it counts, less often." },
] as const;

export const GENDERS = ["MALE", "FEMALE", "OTHER", "UNSPECIFIED"] as const;
export const MARITAL = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED", "UNSPECIFIED"] as const;

export function titleCase(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}
