// Central profile configuration for CivicPulse.
// Update `name` or `role` here and the change will reflect across the app automatically.

export const COORDINATOR_PROFILE = {
  name: 'Laxmi',
  role: 'City Coordinator',
};

// Build 1-2 character avatar initials from the configured display name
export function getInitials(fullName) {
  const words = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'CC';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}
