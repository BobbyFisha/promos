import { differenceInDays, format } from "date-fns"

/**
 * Calculate days remaining until a date
 * Returns negative number if date has passed
 */
export function getDaysRemaining(endDate: number): number {
  return differenceInDays(endDate, Date.now())
}

/**
 * Get color class based on days remaining
 */
export function getExpirationColor(daysRemaining: number): string {
  if (daysRemaining < 0) return "text-destructive"
  if (daysRemaining <= 1) return "text-red-600"
  if (daysRemaining <= 3) return "text-orange-500"
  if (daysRemaining <= 7) return "text-yellow-600"
  return "text-muted-foreground"
}

/**
 * Format a timestamp for display
 */
export function formatDate(timestamp: number): string {
  return format(timestamp, "MMM dd, yyyy")
}

/**
 * Check if a test is expiring soon (within days)
 */
export function isExpiringSoon(endDate: number, withinDays: number): boolean {
  const daysRemaining = getDaysRemaining(endDate)
  return daysRemaining >= 0 && daysRemaining <= withinDays
}
