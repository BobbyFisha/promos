import { Navigation } from "@/components/navigation"
import { ServiceList } from "@/components/services/service-list"

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Pruebas Gratuitas</h1>
            <p className="text-muted-foreground mt-2">Administra los servicios disponibles para pruebas gratuitas</p>
          </div>

          <ServiceList />
        </div>
      </main>
    </div>
  )
}
