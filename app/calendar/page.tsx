import { Navigation } from "@/components/navigation"
import { CalendarView } from "@/components/calendar/calendar-view"

export default function CalendarPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
            <p className="text-muted-foreground mt-2">View and export test expiration dates</p>
          </div>

          <CalendarView />
        </div>
      </main>
    </div>
  )
}
