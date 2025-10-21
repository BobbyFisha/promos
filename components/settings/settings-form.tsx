"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { getSettings, updateSettings, type Settings } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"

export function SettingsForm() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadSettings()
  }, [])

  async function loadSettings() {
    try {
      const data = await getSettings()
      setSettings(data)
    } catch (error) {
      console.error("[v0] Failed to load settings:", error)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdate(updates: Partial<Settings>) {
    if (!settings) return

    try {
      const newSettings = { ...settings, ...updates }
      await updateSettings(newSettings)
      setSettings(newSettings)

      toast({
        title: "Settings updated",
        description: "Your preferences have been saved.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (loading || !settings) {
    return <div className="text-center py-8">Loading settings...</div>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Privacy</CardTitle>
          <CardDescription>Control how your data is displayed and stored</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="masked-default">Mask emails by default</Label>
              <p className="text-sm text-muted-foreground">
                Display emails in masked format (e.g., ch***n@outlook.com)
              </p>
            </div>
            <Switch
              id="masked-default"
              checked={settings.maskedEmailDefault}
              onCheckedChange={(checked) => handleUpdate({ maskedEmailDefault: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="backup-passphrase">Require passphrase for backups</Label>
              <p className="text-sm text-muted-foreground">Always encrypt backups with a passphrase</p>
            </div>
            <Switch
              id="backup-passphrase"
              checked={settings.usePassphraseForBackups}
              onCheckedChange={(checked) => handleUpdate({ usePassphraseForBackups: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Choose when to show expiration warnings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notify-7">7 days before expiration</Label>
              <p className="text-sm text-muted-foreground">Show warnings for tests expiring within 7 days</p>
            </div>
            <Switch
              id="notify-7"
              checked={settings.notificationPreferences.sevenDays}
              onCheckedChange={(checked) =>
                handleUpdate({
                  notificationPreferences: { ...settings.notificationPreferences, sevenDays: checked },
                })
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notify-3">3 days before expiration</Label>
              <p className="text-sm text-muted-foreground">Show warnings for tests expiring within 3 days</p>
            </div>
            <Switch
              id="notify-3"
              checked={settings.notificationPreferences.threeDays}
              onCheckedChange={(checked) =>
                handleUpdate({
                  notificationPreferences: { ...settings.notificationPreferences, threeDays: checked },
                })
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notify-1">1 day before expiration</Label>
              <p className="text-sm text-muted-foreground">Show warnings for tests expiring within 1 day</p>
            </div>
            <Switch
              id="notify-1"
              checked={settings.notificationPreferences.oneDay}
              onCheckedChange={(checked) =>
                handleUpdate({
                  notificationPreferences: { ...settings.notificationPreferences, oneDay: checked },
                })
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
