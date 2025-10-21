"use client"

import type React from "react"

import { useState } from "react"
import { nanoid } from "nanoid"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { addEmail, updateEmail, type Email } from "@/lib/db"
import { maskEmail } from "@/lib/crypto"
import { useToast } from "@/hooks/use-toast"

interface EmailFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  email?: Email
  onSuccess: () => void
}

export function EmailFormDialog({ open, onOpenChange, email, onSuccess }: EmailFormDialogProps) {
  const [fullEmail, setFullEmail] = useState(email?.masked || "")
  const [note, setNote] = useState(email?.note || "")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const isEditing = !!email

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const masked = maskEmail(fullEmail)

      if (isEditing) {
        await updateEmail({
          ...email,
          masked,
          note,
        })
        toast({
          title: "Email updated",
          description: "The email has been updated successfully.",
        })
      } else {
        await addEmail({
          id: nanoid(),
          masked,
          note,
          createdAt: Date.now(),
        })
        toast({
          title: "Email added",
          description: "The email has been added successfully.",
        })
      }

      onSuccess()
      onOpenChange(false)
      setFullEmail("")
      setNote("")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save email. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Email" : "Add New Email"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the email details." : "Add a new test email to track subscriptions."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="test@example.com"
              value={fullEmail}
              onChange={(e) => setFullEmail(e.target.value)}
              required
              disabled={isEditing}
            />
            <p className="text-xs text-muted-foreground">Will be displayed as: {maskEmail(fullEmail || "")}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note (Optional)</Label>
            <Textarea
              id="note"
              placeholder="Add any notes about this email..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEditing ? "Update" : "Add Email"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
