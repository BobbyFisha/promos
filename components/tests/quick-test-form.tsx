"use client"

import type React from "react"
import { useState } from "react"
import { nanoid } from "nanoid"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { addTest, type Test, type Service } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { Icons } from "@/lib/icons"

interface QuickTestFormProps {
  service: Service
  emailId: string
  onSuccess: () => void
  onCancel: () => void
}

export function QuickTestForm({ service, emailId, onSuccess, onCancel }: QuickTestFormProps) {
  const [loading, setLoading] = useState(false)
  const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [endDate, setEndDate] = useState("")
  const [price, setPrice] = useState("0")
  const [status, setStatus] = useState<Test["status"]>("active")
  const [speedLossPercent, setSpeedLossPercent] = useState("")
  const [streamingWorks, setStreamingWorks] = useState(false)
  const [notes, setNotes] = useState("")

  const { toast } = useToast()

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
        id: nanoid(),
        userEmailId: emailId,
        serviceId: service.id,
        startDate: startTimestamp,
        endDate: endTimestamp,
        price: Number.parseFloat(price),
        status,
        results: {
          speedLossPercent: speedLossPercent ? Number.parseFloat(speedLossPercent) : undefined,
          streamingWorks,
          notes: notes || undefined,
        },
        createdAt: Date.now(),
      }

      await addTest(testData)
      toast({
        title: "Test added",
        description: `Test for ${service.name} has been added successfully.`,
      })

      onSuccess()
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

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{service.name}</CardTitle>
            <CardDescription>{service.category}</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <Icons.X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor={`start-${service.id}`}>Start Date *</Label>
              <Input
                id={`start-${service.id}`}
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`end-${service.id}`}>End Date *</Label>
              <Input
                id={`end-${service.id}`}
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`price-${service.id}`}>Price ($) *</Label>
              <Input
                id={`price-${service.id}`}
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`status-${service.id}`}>Status</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as Test["status"])}>
              <SelectTrigger id={`status-${service.id}`}>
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

          {service.category === "VPN" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`speed-${service.id}`}>Speed Loss (%)</Label>
                <Input
                  id={`speed-${service.id}`}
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
                    id={`streaming-${service.id}`}
                    checked={streamingWorks}
                    onCheckedChange={(checked) => setStreamingWorks(checked as boolean)}
                  />
                  <label htmlFor={`streaming-${service.id}`} className="text-sm cursor-pointer">
                    Yes, streaming works
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor={`notes-${service.id}`}>Notes</Label>
            <Textarea
              id={`notes-${service.id}`}
              placeholder="Add any notes about the test..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Add Test"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
