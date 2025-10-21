"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { getCategoryIcon } from "@/lib/icons"
import type { Service } from "@/lib/db"
import { QuickTestForm } from "./quick-test-form"

interface ServiceSelectorProps {
  category: string
  services: Service[]
  emailId: string
  onSuccess: () => void
}

export function ServiceSelector({ category, services, emailId, onSuccess }: ServiceSelectorProps) {
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set())
  const [activeFormServiceId, setActiveFormServiceId] = useState<string | null>(null)

  const Icon = getCategoryIcon(category)
  const categoryServices = services.filter((s) => s.category === category)

  function toggleService(serviceId: string) {
    const newSelected = new Set(selectedServices)
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId)
      if (activeFormServiceId === serviceId) {
        setActiveFormServiceId(null)
      }
    } else {
      newSelected.add(serviceId)
    }
    setSelectedServices(newSelected)
  }

  function handleAddTest(serviceId: string) {
    setActiveFormServiceId(serviceId)
  }

  function handleFormSuccess() {
    setActiveFormServiceId(null)
    setSelectedServices(new Set())
    onSuccess()
  }

  function handleFormCancel() {
    setActiveFormServiceId(null)
  }

  if (categoryServices.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5" />
            {category}
          </CardTitle>
          <CardDescription>No services available in this category</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-5 w-5" />
          {category}
        </CardTitle>
        <CardDescription>Select from {categoryServices.length} pre-loaded services to add tests</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categoryServices.map((service) => (
            <div key={service.id} className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <Checkbox
                    id={service.id}
                    checked={selectedServices.has(service.id)}
                    onCheckedChange={() => toggleService(service.id)}
                  />
                  <label
                    htmlFor={service.id}
                    className="text-sm font-medium cursor-pointer truncate"
                    title={service.name}
                  >
                    {service.name}
                  </label>
                </div>
                {selectedServices.has(service.id) && activeFormServiceId !== service.id && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAddTest(service.id)}
                    className="ml-2 shrink-0"
                  >
                    Add Test
                  </Button>
                )}
              </div>
              {activeFormServiceId === service.id && (
                <QuickTestForm
                  service={service}
                  emailId={emailId}
                  onSuccess={handleFormSuccess}
                  onCancel={handleFormCancel}
                />
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
