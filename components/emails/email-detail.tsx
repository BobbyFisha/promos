"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Icons } from "@/lib/icons"
import { getEmail, type Email } from "@/lib/db"
import { UnifiedServiceView } from "@/components/emails/unified-service-view"
import Link from "next/link"

export function EmailDetail({ emailId }: { emailId: string }) {
  const [email, setEmail] = useState<Email | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEmailDetail()
  }, [emailId])

  async function loadEmailDetail() {
    try {
      const emailData = await getEmail(emailId)
      setEmail(emailData || null)
    } catch (error) {
      console.error("[v0] Failed to load email detail:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  if (!email) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Email no encontrado</p>
        <Button asChild className="mt-4">
          <Link href="/emails">Volver a Emails</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{email.masked}</h1>
          {email.note && <p className="text-muted-foreground mt-2">{email.note}</p>}
        </div>
        <Button variant="outline" asChild>
          <Link href="/emails">
            <Icons.ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Link>
        </Button>
      </div>

      <UnifiedServiceView emailId={emailId} emailMasked={email.masked} />
    </div>
  )
}
