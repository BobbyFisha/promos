import { format } from "date-fns"

/**
 * Generate an .ics calendar file for a test expiration
 */
export function generateICS(params: {
  serviceName: string
  emailMasked: string
  endDate: number
  notes?: string
  testId: string
}): string {
  const { serviceName, emailMasked, endDate, notes, testId } = params

  // Format dates for ICS (YYYYMMDDTHHMMSSZ)
  const endDateFormatted = format(endDate, "yyyyMMdd")
  const now = format(Date.now(), "yyyyMMdd'T'HHmmss'Z'")

  // Create deep link to the app
  const appUrl = typeof window !== "undefined" ? `${window.location.origin}#test-${testId}` : ""

  // Build ICS content
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Promos Tracker//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${testId}@promos-tracker`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${endDateFormatted}`,
    `SUMMARY:Trial Expiring: ${serviceName}`,
    `DESCRIPTION:Trial for ${serviceName} (${emailMasked}) expires today.${notes ? `\\n\\nNotes: ${notes}` : ""}${appUrl ? `\\n\\nView in app: ${appUrl}` : ""}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${serviceName} trial expires today`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n")

  return icsContent
}

/**
 * Download an .ics file
 */
export function downloadICS(icsContent: string, filename: string): void {
  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}
