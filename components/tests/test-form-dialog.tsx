"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { nanoid } from "nanoid"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { addTest, updateTest, getAllEmails, getAllServices, type Test, type Email, type Service } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

interface TestFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  test?: Test
  preselectedEmailId?: string
  onSuccess: () => void
}

export function TestFormDialog({ open, onOpenChange, test, preselectedEmailId, onSuccess }: TestFormDialogProps) {
  const [emails, setEmails] = useState<Email[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(false)

  // Form fields
  const [userEmailId, setUserEmailId] = useState(test?.userEmailId || preselectedEmailId || "")
  const [serviceId, setServiceId] = useState(test?.serviceId || "")
  const [startDate, setStartDate] = useState(test ? format(test.startDate, "yyyy-MM-dd") : "")
  const [endDate, setEndDate] = useState(test ? format(test.endDate, "yyyy-MM-dd") : "")
  const [price, setPrice] = useState(test?.price.toString() || "0")
  const [refundDate, setRefundDate] = useState(test?.refundDate ? format(test.refundDate, "yyyy-MM-dd") : "")
  const [status, setStatus] = useState<Test["status"]>(test?.status || "active")
  const [speedLossPercent, setSpeedLossPercent] = useState(test?.results?.speedLossPercent?.toString() || "")
  const [streamingWorks, setStreamingWorks] = useState(test?.results?.streamingWorks || false)
  const [notes, setNotes] = useState(test?.results?.notes || "")

  const { toast } = useToast()
  const isEditing = !!test

  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open])

  async function loadData() {
    try {
      const [emailsData, servicesData] = await Promise.all([getAllEmails(), getAllServices()])
      setEmails(emailsData)
      setServices(servicesData)
    } catch (error) {
      console.error("[v0] Failed to load data:", error)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    try {
      const startTimestamp = new Date(startDate).getTime()
      const endTimestamp = new Date(endDate).getTime()

      if (endTimestamp < startTimestamp) {
        toast({
          title: "Invalid dates",
          description: "End date must be after start date.",
          variant: "destructive",
        })
        setLoading(false)
        return
      }

      const testData: Test = {
        id: test?.id || nanoid(),
        userEmailId,
        serviceId,
        startDate: startTimestamp,
        endDate: endTimestamp,
        price: Number.parseFloat(price),
        refundDate: refundDate ? new Date(refundDate).getTime() : undefined,
        status,
        results: {
          speedLossPercent: speedLossPercent ? Number.parseFloat(speedLossPercent) : undefined,
          streamingWorks,
          notes: notes || undefined,
        },
        createdAt: test?.createdAt || Date.now(),
      }

      if (isEditing) {
        await updateTest(testData)
        toast({
          title: "Test updated",
          description: "The test has been updated successfully.",
        })
      } else {
        await addTest(testData)
        toast({
          title: "Test added",
          description: "The test has been added successfully.",
        })
      }

      onSuccess()
      onOpenChange(false)
      resetForm()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save test. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  function resetForm() {
    if (!preselectedEmailId) {
      setUserEmailId("")
    }
    setServiceId("")
    setStartDate("")
    setEndDate("")
    setPrice("0")
    setRefundDate("")
    setStatus("active")
    setSpeedLossPercent("")
    setStreamingWorks(false)
    setNotes("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Test" : "Add New Test"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the test details." : "Add a new trial test to track."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Basic Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Select value={userEmailId} onValueChange={setUserEmailId} disabled={!!preselectedEmailId}>
                  <SelectTrigger id="email">
                    <SelectValue placeholder="Select email" />
                  </SelectTrigger>
                  <SelectContent>
                    {emails.map((email) => (
                      <SelectItem key={email.id} value={email.id}>
                        {email.masked}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service">Service *</Label>
                <Select value={serviceId} onValueChange={setServiceId}>
                  <SelectTrigger id="service">
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name} ({service.category})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Dates and Price */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Trial Period</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Status and Refund */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Status</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select value={status} onValueChange={(value) => setStatus(value as Test["status"])}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="refundDate">Refund Date (Optional)</Label>
                <Input id="refundDate" type="date" value={refundDate} onChange={(e) => setRefundDate(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Test Results</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="speedLoss">Speed Loss (%)</Label>
                <Input
                  id="speedLoss"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="e.g., 15.5"
                  value={speedLossPercent}
                  onChange={(e) => setSpeedLossPercent(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="block mb-2">Streaming Works</Label>
                <div className="flex items-center space-x-2 h-10">
                  <Checkbox
                    id="streaming"
                    checked={streamingWorks}
                    onCheckedChange={(checked) => setStreamingWorks(checked as boolean)}
                  />
                  <label htmlFor="streaming" className="text-sm cursor-pointer">
                    Yes, streaming works properly
                  </label>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about the test results..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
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
            <Button type="submit" disabled={loading || !userEmailId || !serviceId}>
              {loading ? "Saving..." : isEditing ? "Update Test" : "Add Test"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
