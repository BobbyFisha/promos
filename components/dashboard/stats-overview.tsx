"use client"

import { useEffect, useState } from "react"
import { StatCard } from "@/components/stat-card"
import { Icons } from "@/lib/icons"
import { getAllTests, getAllEmails } from "@/lib/db"
import { isExpiringSoon } from "@/lib/utils/date-helpers"

interface Stats {
  activeTests: number
  totalEmails: number
  expiringSoon: number
  totalSpent: number
}

export function StatsOverview() {
  const [stats, setStats] = useState<Stats>({
    activeTests: 0,
    totalEmails: 0,
    expiringSoon: 0,
    totalSpent: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      const [tests, emails] = await Promise.all([getAllTests(), getAllEmails()])

      const activeTests = tests.filter((t) => t.status === "active").length
      const expiringSoon = tests.filter((t) => t.status === "active" && isExpiringSoon(t.endDate, 7)).length
      const totalSpent = tests.reduce((sum, t) => sum + t.price, 0)

      setStats({
        activeTests,
        totalEmails: emails.length,
        expiringSoon,
        totalSpent,
      })
    } catch (error) {
      console.error("[v0] Failed to load stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <StatCard key={i} title="Loading..." value="..." icon={Icons.Clock} />
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Pruebas Activas" value={stats.activeTests} description="En ejecución" icon={Icons.TrendingUp} />
      <StatCard title="Por Vencer" value={stats.expiringSoon} description="En 7 días" icon={Icons.Alert} />
      <StatCard title="Correos de Prueba" value={stats.totalEmails} description="Total registrados" icon={Icons.Mail} />
      <StatCard
        title="Total Gastado"
        value={`$${stats.totalSpent.toFixed(2)}`}
        description="Todo el tiempo"
        icon={Icons.DollarSign}
      />
    </div>
  )
}
