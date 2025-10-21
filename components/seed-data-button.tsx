"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Icons } from "@/lib/icons"
import { seedDatabase } from "@/lib/seed-data"
import { useToast } from "@/hooks/use-toast"

export function SeedDataButton() {
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  async function handleSeed() {
    if (!confirm("This will add example data to your database. Continue?")) {
      return
    }

    setLoading(true)

    try {
      const seeded = await seedDatabase()

      if (seeded) {
        toast({
          title: "Database seeded",
          description: "Example data has been added. Reloading page...",
        })

        setTimeout(() => {
          window.location.reload()
        }, 1500)
      } else {
        toast({
          title: "Database not empty",
          description: "Seed data is only added to empty databases.",
        })
      }
    } catch (error) {
      toast({
        title: "Seed failed",
        description: "Failed to add example data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleSeed} disabled={loading}>
      <Icons.TrendingUp className="h-4 w-4 mr-2" />
      {loading ? "Adding data..." : "Add Example Data"}
    </Button>
  )
}
