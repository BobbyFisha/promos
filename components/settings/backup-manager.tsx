"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Icons } from "@/lib/icons"
import { exportBackup, downloadBackup, readBackupFile, decryptBackup, type BackupData } from "@/lib/backup"
import { importAllData } from "@/lib/db"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

export function BackupManager() {
  const [exportPassphrase, setExportPassphrase] = useState("")
  const [importPassphrase, setImportPassphrase] = useState("")
  const [importFile, setImportFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<BackupData | null>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  async function handleExport(e: React.FormEvent) {
    e.preventDefault()

    if (!exportPassphrase) {
      toast({
        title: "Passphrase required",
        description: "Please enter a passphrase to encrypt your backup.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const encrypted = await exportBackup(exportPassphrase)
      downloadBackup(encrypted)

      toast({
        title: "Backup created",
        description: "Your encrypted backup has been downloaded.",
      })

      setExportPassphrase("")
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : "Failed to create backup",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      setImportFile(file)
      setPreviewData(null)
    }
  }

  async function handlePreview(e: React.FormEvent) {
    e.preventDefault()

    if (!importFile || !importPassphrase) {
      toast({
        title: "Missing information",
        description: "Please select a backup file and enter the passphrase.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const fileContent = await readBackupFile(importFile)
      const decrypted = await decryptBackup(fileContent, importPassphrase)

      setPreviewData(decrypted)

      toast({
        title: "Backup decrypted",
        description: "Preview the backup data below before importing.",
      })
    } catch (error) {
      toast({
        title: "Decryption failed",
        description: error instanceof Error ? error.message : "Failed to decrypt backup",
        variant: "destructive",
      })
      setPreviewData(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleImport() {
    if (!previewData) return

    if (
      !confirm(
        "This will replace ALL existing data with the backup. This action cannot be undone. Are you sure you want to continue?",
      )
    ) {
      return
    }

    setLoading(true)

    try {
      await importAllData({
        emails: previewData.emails as never[],
        services: previewData.services as never[],
        tests: previewData.tests as never[],
        settings: previewData.settings as never,
      })

      toast({
        title: "Backup restored",
        description: "Your data has been restored successfully. Reloading page...",
      })

      // Reload page to refresh all data
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : "Failed to import backup",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Export Backup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.Download className="h-5 w-5" />
            Export Backup
          </CardTitle>
          <CardDescription>Create an encrypted backup of all your data</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleExport} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="export-passphrase">Encryption Passphrase *</Label>
              <Input
                id="export-passphrase"
                type="password"
                placeholder="Enter a strong passphrase"
                value={exportPassphrase}
                onChange={(e) => setExportPassphrase(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Remember this passphrase - you'll need it to restore your backup. It cannot be recovered if lost.
              </p>
            </div>
            <Button type="submit" disabled={loading}>
              <Icons.Download className="h-4 w-4 mr-2" />
              {loading ? "Creating Backup..." : "Export Backup"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Import Backup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.Upload className="h-5 w-5" />
            Import Backup
          </CardTitle>
          <CardDescription>Restore your data from an encrypted backup file</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePreview} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="import-file">Backup File *</Label>
              <Input id="import-file" type="file" accept=".json" onChange={handleFileSelect} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="import-passphrase">Decryption Passphrase *</Label>
              <Input
                id="import-passphrase"
                type="password"
                placeholder="Enter your passphrase"
                value={importPassphrase}
                onChange={(e) => setImportPassphrase(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={loading || !importFile}>
              <Icons.Search className="h-4 w-4 mr-2" />
              {loading ? "Decrypting..." : "Preview Backup"}
            </Button>
          </form>

          {/* Preview */}
          {previewData && (
            <div className="mt-6 p-4 rounded-lg border border-border bg-muted/50">
              <h3 className="font-medium mb-3">Backup Preview</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">Created:</span> {format(previewData.timestamp, "PPpp")}
                </p>
                <p>
                  <span className="font-medium">Version:</span> {previewData.version}
                </p>
                <p>
                  <span className="font-medium">Emails:</span> {(previewData.emails as unknown[]).length}
                </p>
                <p>
                  <span className="font-medium">Services:</span> {(previewData.services as unknown[]).length}
                </p>
                <p>
                  <span className="font-medium">Tests:</span> {(previewData.tests as unknown[]).length}
                </p>
              </div>
              <div className="mt-4 p-3 rounded bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive font-medium">
                  Warning: Importing will replace all existing data!
                </p>
              </div>
              <Button onClick={handleImport} disabled={loading} className="mt-4" variant="destructive">
                <Icons.Upload className="h-4 w-4 mr-2" />
                {loading ? "Importing..." : "Import Backup"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
