"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Icons, getCategoryIcon } from "@/lib/icons"
import { getAllTests, getAllEmails, type Test } from "@/lib/db"
import { formatDate, getDaysRemaining, getExpirationColor } from "@/lib/utils/date-helpers"
import { generateICS, downloadICS } from "@/lib/utils/ics-generator"
import { useToast } from "@/hooks/use-toast"
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay } from "date-fns"
import { es } from "date-fns/locale"

interface TestWithDetails extends Test {
  emailMasked: string
}

export function CalendarView() {
  const [tests, setTests] = useState<TestWithDetails[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadTests()
  }, [])

  async function loadTests() {
    try {
      const [testsData, emails] = await Promise.all([getAllTests(), getAllEmails()])

      const emailMap = new Map(emails.map((e) => [e.id, e]))

      const testsWithDetails = testsData
        .map((test) => {
          const email = emailMap.get(test.userEmailId)
          return {
            ...test,
            emailMasked: email?.masked || "Desconocido",
          }
        })
        .filter((t) => t.status === "active") // Only show active tests

      setTests(testsWithDetails)
    } catch (error) {
      console.error("[v0] Failed to load tests:", error)
    } finally {
      setLoading(false)
    }
  }

  function handleExportICS(test: TestWithDetails) {
    const icsContent = generateICS({
      serviceName: test.serviceName,
      emailMasked: test.emailMasked,
      endDate: test.endDate,
      notes: test.results?.notes,
      testId: test.id,
    })

    const filename = `${test.serviceName.replace(/\s+/g, "-")}-expiration.ics`
    downloadICS(icsContent, filename)

    toast({
      title: "Evento exportado",
      description: `${filename} se ha descargado.`,
    })
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Group tests by date
  const testsByDate = tests.reduce(
    (acc, test) => {
      const dateKey = format(test.endDate, "yyyy-MM-dd")
      if (!acc[dateKey]) {
        acc[dateKey] = []
      }
      acc[dateKey].push(test)
      return acc
    },
    {} as Record<string, TestWithDetails[]>,
  )

  const selectedTests = selectedDate ? testsByDate[format(selectedDate, "yyyy-MM-dd")] || [] : []

  if (loading) {
    return <div className="text-center py-8">Cargando calendario...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Calendario de Vencimientos</CardTitle>
              <CardDescription>Ver fechas de vencimiento de pruebas</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              >
                <Icons.Calendar className="h-4 w-4 mr-1" />
                Anterior
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                Hoy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              >
                Siguiente
                <Icons.Calendar className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-center">{format(currentDate, "MMMM yyyy", { locale: es })}</h3>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                {day}
              </div>
            ))}

            {/* Add empty cells for days before month starts */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="p-2" />
            ))}

            {/* Calendar days */}
            {daysInMonth.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd")
              const dayTests = testsByDate[dateKey] || []
              const isSelected = selectedDate && isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(day)}
                  className={`p-2 rounded-lg border transition-colors min-h-[80px] flex flex-col items-start ${
                    isSelected
                      ? "border-primary bg-primary/10"
                      : isToday
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-accent"
                  }`}
                >
                  <span className={`text-sm font-medium ${isToday ? "text-primary" : "text-foreground"}`}>
                    {format(day, "d")}
                  </span>
                  {dayTests.length > 0 && (
                    <div className="mt-1 w-full space-y-1">
                      {dayTests.slice(0, 2).map((test) => {
                        const Icon = getCategoryIcon(test.serviceCategory)
                        return (
                          <div
                            key={test.id}
                            className="text-xs px-1 py-0.5 rounded bg-secondary text-secondary-foreground truncate flex items-center gap-1"
                          >
                            <Icon className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">{test.serviceName}</span>
                          </div>
                        )
                      })}
                      {dayTests.length > 2 && (
                        <div className="text-xs text-muted-foreground">+{dayTests.length - 2} más</div>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Details */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle>Pruebas que vencen el {formatDate(selectedDate.getTime())}</CardTitle>
            <CardDescription>{selectedTests.length} prueba(s) venciendo</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedTests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No hay pruebas que venzan en esta fecha</p>
            ) : (
              <div className="space-y-3">
                {selectedTests.map((test) => {
                  const Icon = getCategoryIcon(test.serviceCategory)
                  const daysRemaining = getDaysRemaining(test.endDate)

                  return (
                    <div
                      key={test.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{test.serviceName}</p>
                          <p className="text-sm text-muted-foreground">{test.emailMasked}</p>
                          <p className={`text-xs font-medium mt-1 ${getExpirationColor(daysRemaining)}`}>
                            {daysRemaining < 0
                              ? "Expirada"
                              : daysRemaining === 0
                                ? "Expira hoy"
                                : `${daysRemaining} días restantes`}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleExportICS(test)}>
                        <Icons.Download className="h-4 w-4 mr-2" />
                        Exportar .ics
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
