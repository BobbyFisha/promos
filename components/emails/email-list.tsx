"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Icons } from "@/lib/icons"
import { getAllEmails, getTestsByEmail, deleteEmail, type Email } from "@/lib/db"
import { EmailFormDialog } from "./email-form-dialog"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

interface EmailWithCount extends Email {
  testCount: number
}

export function EmailList() {
  const [emails, setEmails] = useState<EmailWithCount[]>([])
  const [filteredEmails, setFilteredEmails] = useState<EmailWithCount[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingEmail, setEditingEmail] = useState<Email | undefined>()
  const { toast } = useToast()
  const router = useRouter()

  const handleDialogClose = () => setDialogOpen(false)

  useEffect(() => {
    loadEmails()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = emails.filter(
        (email) =>
          email.masked.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.note?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredEmails(filtered)
    } else {
      setFilteredEmails(emails)
    }
  }, [searchQuery, emails])

  async function loadEmails() {
    try {
      const allEmails = await getAllEmails()

      const emailsWithCounts = await Promise.all(
        allEmails.map(async (email) => {
          const tests = await getTestsByEmail(email.id)
          return {
            ...email,
            testCount: tests.length,
          }
        }),
      )

      setEmails(emailsWithCounts)
      setFilteredEmails(emailsWithCounts)
    } catch (error) {
      console.error("[v0] Failed to load emails:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(email: EmailWithCount, e: React.MouseEvent) {
    e.stopPropagation()

    if (email.testCount > 0) {
      toast({
        title: "Cannot delete",
        description: "This email has associated tests. Delete the tests first.",
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Are you sure you want to delete ${email.masked}?`)) {
      return
    }

    try {
      await deleteEmail(email.id)
      toast({
        title: "Email deleted",
        description: "The email has been deleted successfully.",
      })
      loadEmails()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete email. Please try again.",
        variant: "destructive",
      })
    }
  }

  function handleEdit(email: Email, e: React.MouseEvent) {
    e.stopPropagation()
    setEditingEmail(email)
    setDialogOpen(true)
  }

  if (loading) {
    return <div className="text-center py-8">Loading emails...</div>
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setDialogOpen(true)}>
            <Icons.Plus className="h-4 w-4 mr-2" />
            Add Email
          </Button>
        </div>

        {filteredEmails.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchQuery ? "No emails found matching your search." : "No emails yet. Add your first test email!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEmails.map((email) => (
              <Card
                key={email.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/emails/${email.id}`)}
              >
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icons.Mail className="h-5 w-5 text-muted-foreground" />
                    {email.masked}
                  </CardTitle>
                  {email.note && <CardDescription className="line-clamp-2">{email.note}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{email.testCount} tests</p>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={(e) => handleEdit(email, e)} title="Edit email">
                        <Icons.Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={(e) => handleDelete(email, e)} title="Delete email">
                        <Icons.Trash className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <EmailFormDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        email={editingEmail}
        onSuccess={() => {
          loadEmails()
          handleDialogClose()
        }}
      />
    </>
  )
}
