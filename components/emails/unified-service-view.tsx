"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Icons, getCategoryIcon, getServiceIcon } from "@/lib/icons"
import { getTestsByEmail, addTest, updateTest, deleteTest, type Test } from "@/lib/db"
import { getDaysRemaining, getExpirationColor, formatDate } from "@/lib/utils/date-helpers"
import { useToast } from "@/hooks/use-toast"
import { generateICS, downloadICS } from "@/lib/utils/ics-generator"
import { PREDEFINED_SERVICES, type PredefinedService } from "@/lib/predefined-services"

export function UnifiedServiceView({ emailId, emailMasked }: { emailId: string; emailMasked: string }) {
  const [tests, setTests] = useState<Test[]>([])
  const [editingServiceName, setEditingServiceName] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Test>>({})
  const { toast } = useToast()

  useEffect(() => {
    loadData()
  }, [emailId])

  async function loadData() {
    try {
      const testsData = await getTestsByEmail(emailId)
      setTests(testsData)
    } catch (error) {
      console.error("[v0] Failed to load data:", error)
    }
  }

  const categories = ["VPN", "Streaming", "Music", "AI", "Otros"] as const

  const servicesByCategory = categories.reduce(
    (acc, category) => {
      acc[category] = PREDEFINED_SERVICES.filter((s) => s.category === category)
      return acc
    },
    {} as Record<string, PredefinedService[]>,
  )

  const testsByServiceName = new Map(tests.map((t) => [t.serviceName, t]))

  function handleServiceToggle(service: PredefinedService) {
    const existingTest = testsByServiceName.get(service.name)

    if (existingTest) {
      // If test exists, open for editing
      setEditingServiceName(service.name)
      setFormData(existingTest)
    } else {
      // If no test, create new one with defaults
      setEditingServiceName(service.name)
      const now = Date.now()
      const thirtyDaysLater = now + 30 * 24 * 60 * 60 * 1000
      setFormData({
        userEmailId: emailId,
        serviceName: service.name,
        serviceCategory: service.category,
        startDate: now,
        endDate: thirtyDaysLater,
        price: 0,
        status: "active",
        results: {},
      })
    }
  }

  async function handleSave(serviceName: string) {
    try {
      const existingTest = testsByServiceName.get(serviceName)

      if (existingTest) {
        // Update existing test
        await updateTest({ ...existingTest, ...formData } as Test)
        toast({
          title: "Prueba actualizada",
          description: "Los detalles de la prueba se han actualizado correctamente.",
        })
      } else {
        // Create new test
        const service = PREDEFINED_SERVICES.find((s) => s.name === serviceName)
        if (!service) return

        const newTest: Test = {
          id: crypto.randomUUID(),
          userEmailId: emailId,
          serviceId: "", // Legacy field, keeping for compatibility
          serviceName: service.name,
          serviceCategory: service.category,
          startDate: formData.startDate || Date.now(),
          endDate: formData.endDate || Date.now() + 30 * 24 * 60 * 60 * 1000,
          price: formData.price || 0,
          refundDate: formData.refundDate,
          status: formData.status || "active",
          results: formData.results || {},
          createdAt: Date.now(),
        }
        await addTest(newTest)
        toast({
          title: "Prueba creada",
          description: "La prueba se ha creado correctamente.",
        })
      }

      setEditingServiceName(null)
      setFormData({})
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar la prueba. Inténtalo de nuevo.",
        variant: "destructive",
      })
    }
  }

  async function handleDelete(serviceName: string) {
    const test = testsByServiceName.get(serviceName)
    if (!test) return

    if (!confirm("¿Estás seguro de que quieres eliminar esta prueba?")) {
      return
    }

    try {
      await deleteTest(test.id)
      toast({
        title: "Prueba eliminada",
        description: "La prueba se ha eliminado correctamente.",
      })
      setEditingServiceName(null)
      setFormData({})
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la prueba. Inténtalo de nuevo.",
        variant: "destructive",
      })
    }
  }

  function handleCancel() {
    setEditingServiceName(null)
    setFormData({})
  }

  function handleExportICS(service: PredefinedService, test: Test) {
    const icsContent = generateICS({
      serviceName: service.name,
      emailMasked,
      endDate: test.endDate,
      notes: test.results?.notes,
      testId: test.id,
    })

    const filename = `${service.name.replace(/\s+/g, "-")}-expiration.ics`
    downloadICS(icsContent, filename)

    toast({
      title: "Evento exportado",
      description: `${filename} se ha descargado.`,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pruebas Gratuitas</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="VPN" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category)
              const count = servicesByCategory[category].filter((s) => testsByServiceName.has(s.name)).length
              return (
                <TabsTrigger key={category} value={category} className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{category}</span>
                  {count > 0 && <span className="text-xs">({count})</span>}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {categories.map((category) => (
            <TabsContent key={category} value={category} className="space-y-3 mt-4">
              {servicesByCategory[category].length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No hay servicios de {category} disponibles
                </p>
              ) : (
                <div className="space-y-3">
                  {servicesByCategory[category].map((service) => {
                    const test = testsByServiceName.get(service.name)
                    const isEditing = editingServiceName === service.name
                    const ServiceIcon = getServiceIcon(service.name)
                    const daysRemaining = test ? getDaysRemaining(test.endDate) : null

                    return (
                      <div key={service.name} className="p-4 rounded-lg border border-border">
                        <div className="flex items-start gap-3">
                          <div className="flex items-center pt-1">
                            <Checkbox
                              checked={!!test || isEditing}
                              onCheckedChange={() => handleServiceToggle(service)}
                              className="h-5 w-5"
                            />
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <ServiceIcon className="h-5 w-5" />
                              <h3 className="font-medium">{service.name}</h3>
                            </div>

                            {isEditing ? (
                              <div className="space-y-3 mt-3">
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <Label htmlFor={`start-${service.name}`}>Fecha de inicio</Label>
                                    <Input
                                      id={`start-${service.name}`}
                                      type="date"
                                      value={
                                        formData.startDate
                                          ? new Date(formData.startDate).toISOString().split("T")[0]
                                          : ""
                                      }
                                      onChange={(e) =>
                                        setFormData({ ...formData, startDate: new Date(e.target.value).getTime() })
                                      }
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`end-${service.name}`}>Fecha de fin</Label>
                                    <Input
                                      id={`end-${service.name}`}
                                      type="date"
                                      value={
                                        formData.endDate ? new Date(formData.endDate).toISOString().split("T")[0] : ""
                                      }
                                      onChange={(e) =>
                                        setFormData({ ...formData, endDate: new Date(e.target.value).getTime() })
                                      }
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <Label htmlFor={`price-${service.name}`}>Precio ($)</Label>
                                    <Input
                                      id={`price-${service.name}`}
                                      type="number"
                                      step="0.01"
                                      value={formData.price || 0}
                                      onChange={(e) =>
                                        setFormData({ ...formData, price: Number.parseFloat(e.target.value) })
                                      }
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`status-${service.name}`}>Estado</Label>
                                    <Select
                                      value={formData.status || "active"}
                                      onValueChange={(value) =>
                                        setFormData({ ...formData, status: value as Test["status"] })
                                      }
                                    >
                                      <SelectTrigger id={`status-${service.name}`}>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="active">Activa</SelectItem>
                                        <SelectItem value="expired">Expirada</SelectItem>
                                        <SelectItem value="cancelled">Cancelada</SelectItem>
                                        <SelectItem value="refunded">Reembolsada</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                {service.category === "VPN" && (
                                  <div>
                                    <Label htmlFor={`speed-${service.name}`}>Pérdida de velocidad (%)</Label>
                                    <Input
                                      id={`speed-${service.name}`}
                                      type="number"
                                      value={formData.results?.speedLossPercent || 0}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          results: {
                                            ...formData.results,
                                            speedLossPercent: Number.parseFloat(e.target.value),
                                          },
                                        })
                                      }
                                    />
                                  </div>
                                )}

                                {service.category === "Streaming" && (
                                  <div className="flex items-center gap-2">
                                    <Checkbox
                                      id={`streaming-${service.name}`}
                                      checked={formData.results?.streamingWorks || false}
                                      onCheckedChange={(checked) =>
                                        setFormData({
                                          ...formData,
                                          results: { ...formData.results, streamingWorks: checked as boolean },
                                        })
                                      }
                                    />
                                    <Label htmlFor={`streaming-${service.name}`}>Streaming funciona</Label>
                                  </div>
                                )}

                                <div>
                                  <Label htmlFor={`notes-${service.name}`}>Notas</Label>
                                  <Textarea
                                    id={`notes-${service.name}`}
                                    value={formData.results?.notes || ""}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        results: { ...formData.results, notes: e.target.value },
                                      })
                                    }
                                    rows={2}
                                  />
                                </div>

                                <div className="flex gap-2">
                                  <Button onClick={() => handleSave(service.name)} size="sm">
                                    <Icons.Check className="h-4 w-4 mr-2" />
                                    Guardar
                                  </Button>
                                  <Button onClick={handleCancel} variant="outline" size="sm">
                                    Cancelar
                                  </Button>
                                  {test && (
                                    <Button
                                      onClick={() => handleDelete(service.name)}
                                      variant="destructive"
                                      size="sm"
                                      className="ml-auto"
                                    >
                                      <Icons.Trash className="h-4 w-4" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ) : test ? (
                              <div className="space-y-2">
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                  <span>Inicio: {formatDate(test.startDate)}</span>
                                  <span>Fin: {formatDate(test.endDate)}</span>
                                  <span>Precio: ${test.price.toFixed(2)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-xs px-2 py-1 rounded-full ${
                                      test.status === "active"
                                        ? "bg-green-100 text-green-700"
                                        : test.status === "expired"
                                          ? "bg-gray-100 text-gray-700"
                                          : test.status === "cancelled"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-blue-100 text-blue-700"
                                    }`}
                                  >
                                    {test.status === "active"
                                      ? "Activa"
                                      : test.status === "expired"
                                        ? "Expirada"
                                        : test.status === "cancelled"
                                          ? "Cancelada"
                                          : "Reembolsada"}
                                  </span>
                                  {test.status === "active" && daysRemaining !== null && (
                                    <span className={`text-xs font-medium ${getExpirationColor(daysRemaining)}`}>
                                      {daysRemaining < 0
                                        ? "Expirada"
                                        : daysRemaining === 0
                                          ? "Expira hoy"
                                          : `${daysRemaining} días restantes`}
                                    </span>
                                  )}
                                </div>
                                {test.results && (
                                  <div className="text-sm text-muted-foreground">
                                    {test.results.speedLossPercent !== undefined && (
                                      <p>Pérdida de velocidad: {test.results.speedLossPercent}%</p>
                                    )}
                                    {test.results.streamingWorks !== undefined && (
                                      <p>Streaming: {test.results.streamingWorks ? "✓ Funciona" : "✗ No funciona"}</p>
                                    )}
                                    {test.results.notes && <p className="mt-1">{test.results.notes}</p>}
                                  </div>
                                )}
                                <div className="flex gap-2 mt-2">
                                  <Button variant="outline" size="sm" onClick={() => handleExportICS(service, test)}>
                                    <Icons.Download className="h-4 w-4 mr-2" />
                                    Exportar
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                Haz clic en el círculo para agregar una prueba
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  )
}
