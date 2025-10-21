"use client"

import type React from "react"
import { useState } from "react"
import { nanoid } from "nanoid"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addService, updateService, type Service } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"

interface ServiceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  service?: Service
  onSuccess: () => void
}

const categories = ["VPN", "Streaming", "Music", "AI", "Other"] as const

export function ServiceFormDialog({ open, onOpenChange, service, onSuccess }: ServiceFormDialogProps) {
  const [name, setName] = useState(service?.name || "")
  const [category, setCategory] = useState<Service["category"]>(service?.category || "Other")
  const [baseCountry, setBaseCountry] = useState(service?.baseCountry || "")
  const [website, setWebsite] = useState(service?.website || "")
  const [auditInfo, setAuditInfo] = useState(service?.auditInfo || "")
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const isEditing = !!service

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      if (isEditing) {
        await updateService({
          ...service,
          name,
          category,
          baseCountry: baseCountry || undefined,
          website: website || undefined,
          auditInfo: auditInfo || undefined,
        })
        toast({
          title: "Service updated",
          description: "The service has been updated successfully.",
        })
      } else {
        await addService({
          id: nanoid(),
          name,
          category,
          baseCountry: baseCountry || undefined,
          website: website || undefined,
          auditInfo: auditInfo || undefined,
        })
        toast({
          title: "Service added",
          description: "The service has been added successfully.",
        })
      }

      onSuccess()
      onOpenChange(false)
      resetForm()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save service. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  function resetForm() {
    setName("")
    setCategory("Other")
    setBaseCountry("")
    setWebsite("")
    setAuditInfo("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Service" : "Add New Service"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the service details." : "Add a new service to track trials for."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Service Name *</Label>
              <Input
                id="name"
                placeholder="e.g., NordVPN, Netflix"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as Service["category"])}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="baseCountry">Base Country</Label>
              <Input
                id="baseCountry"
                placeholder="e.g., United States"
                value={baseCountry}
                onChange={(e) => setBaseCountry(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="auditInfo">Audit Info / Notes</Label>
            <Textarea
              id="auditInfo"
              placeholder="Add any audit information or notes about this service..."
              value={auditInfo}
              onChange={(e) => setAuditInfo(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false)
                resetForm()
              }}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : isEditing ? "Update" : "Add Service"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
