import { Navigation } from "@/components/navigation"
import { StatsOverview } from "@/components/dashboard/stats-overview"
import { ExpiringTests } from "@/components/dashboard/expiring-tests"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Panel de Control</h1>
              <p className="text-muted-foreground mt-2">Rastrea tus suscripciones de prueba y cuentas de prueba</p>
            </div>
          </div>

          <StatsOverview />

          <div className="grid gap-6 lg:grid-cols-2">
            <ExpiringTests />
            <div className="space-y-6">{/* Placeholder for future widgets */}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
