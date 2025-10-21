"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Icons, getCategoryIcon } from "@/lib/icons"
import { getAllServices, getTestsByService, deleteService, type Service } from "@/lib/db"
import { ServiceFormDialog } from "./service-form-dialog"
import { useToast } from "@/hooks/use-toast"

interface ServiceWithCount extends Service {
  testCount: number
}

export function ServiceList() {
  const [services, setServices] = useState<ServiceWithCount[]>([])
  const [filteredServices, setFilteredServices] = useState<ServiceWithCount[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | undefined>()
  const { toast } = useToast()

  useEffect(() => {
    loadServices()
  }, [])

  useEffect(() => {
    let filtered = services

    if (categoryFilter !== "all") {
      filtered = filtered.filter((s) => s.category === categoryFilter)
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.auditInfo?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredServices(filtered)
  }, [searchQuery, categoryFilter, services])

  async function loadServices() {
    try {
      const allServices = await getAllServices()

      const servicesWithCounts = await Promise.all(
        allServices.map(async (service) => {
          const tests = await getTestsByService(service.id)
          return {
            ...service,
            testCount: tests.length,
          }
        }),
      )

      setServices(servicesWithCounts)
      setFilteredServices(servicesWithCounts)
    } catch (error) {
      console.error("[v0] Failed to load services:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(service: ServiceWithCount) {
    if (service.testCount > 0) {
      toast({
        title: "Cannot delete",
        description: "This service has associated tests. Delete the tests first.",
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Are you sure you want to delete ${service.name}?`)) {
      return
    }

    try {
      await deleteService(service.id)
      toast({
        title: "Service deleted",
        description: "The service has been deleted successfully.",
      })
      loadServices()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete service. Please try again.",
        variant: "destructive",
      })
    }
  }

  function handleEdit(service: Service) {
    setEditingService(service)
    setDialogOpen(true)
  }

  function handleDialogClose() {
    setDialogOpen(false)
    setEditingService(undefined)
  }

  if (loading) {
    return <div className="text-center py-8">Loading services...</div>
  }

  const categories = ["all", "VPN", "Streaming", "Music", "AI", "Other"]

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 w-full">
            <div className="relative flex-1 max-w-md w-full">
              <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Icons.Plus className="h-4 w-4 mr-2" />
            Add Service
          </Button>
        </div>

        {filteredServices.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchQuery || categoryFilter !== "all"
                  ? "No services found matching your filters."
                  : "No services yet. Add your first service!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => {
              const Icon = getCategoryIcon(service.category)
              return (
                <Card key={service.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      {service.name}
                    </CardTitle>
                    <CardDescription>
                      <span className="inline-block px-2 py-1 text-xs rounded-full bg-secondary text-secondary-foreground">
                        {service.category}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {service.baseCountry && (
                        <p className="text-muted-foreground">
                          <span className="font-medium">Country:</span> {service.baseCountry}
                        </p>
                      )}
                      {service.website && (
                        <p className="text-muted-foreground truncate">
                          <span className="font-medium">Website:</span>{" "}
                          <a
                            href={service.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {service.website}
                          </a>
                        </p>
                      )}
                      <p className="text-muted-foreground">{service.testCount} tests</p>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(service)} className="flex-1">
                        <Icons.Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(service)}>
                        <Icons.Trash className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      <ServiceFormDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        service={editingService}
        onSuccess={() => {
          loadServices()
          handleDialogClose()
        }}
      />
    </>
  )
}
