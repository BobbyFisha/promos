"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getAllTests, getAllServices, getAllEmails, type Test } from "@/lib/db"
import { getDaysRemaining, getExpirationColor, formatDate } from "@/lib/utils/date-helpers"
import { getCategoryIcon } from "@/lib/icons"
import Link from "next/link"

interface TestWithDetails extends Test {
  serviceName: string
  serviceCategory: string
  emailMasked: string
}

export function ExpiringTests() {
  const [expiringTests, setExpiringTests] = useState<TestWithDetails[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadExpiringTests()
  }, [])

  async function loadExpiringTests() {
    try {
      const [tests, services, emails] = await Promise.all([getAllTests(), getAllServices(), getAllEmails()])

      // Create lookup maps
      const serviceMap = new Map(services.map((s) => [s.id, s]))
      const emailMap = new Map(emails.map((e) => [e.id, e]))

      // Filter active tests expiring within 7 days
      const now = Date.now()
      const sevenDaysFromNow = now + 7 * 24 * 60 * 60 * 1000

      const expiring = tests
        .filter((test) => test.status === "active" && test.endDate >= now && test.endDate <= sevenDaysFromNow)
        .map((test) => {
          const service = serviceMap.get(test.serviceId)
          const email = emailMap.get(test.userEmailId)
          return {
            ...test,
            serviceName: service?.name || "Unknown",
            serviceCategory: service?.category || "Other",
            emailMasked: email?.masked || "Unknown",
          }
        })
        .sort((a, b) => a.endDate - b.endDate)

      setExpiringTests(expiring)
    } catch (error) {
      console.error("[v0] Failed to load expiring tests:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Expiring Soon</CardTitle>
          <CardDescription>Tests ending within 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expiring Soon</CardTitle>
        <CardDescription>Tests ending within 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        {expiringTests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tests expiring soon</p>
        ) : (
          <div className="space-y-3">
            {expiringTests.map((test) => {
              const daysRemaining = getDaysRemaining(test.endDate)
              const Icon = getCategoryIcon(test.serviceCategory)

              return (
                <Link
                  key={test.id}
                  href={`/emails/${test.userEmailId}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{test.serviceName}</p>
                      <p className="text-xs text-muted-foreground">{test.emailMasked}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${getExpirationColor(daysRemaining)}`}>
                      {daysRemaining === 0 ? "Today" : daysRemaining === 1 ? "Tomorrow" : `${daysRemaining} days`}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDate(test.endDate)}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
