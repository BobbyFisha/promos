import { Navigation } from "@/components/navigation"
import { SettingsForm } from "@/components/settings/settings-form"
import { BackupManager } from "@/components/settings/backup-manager"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground mt-2">Manage your preferences and data backups</p>
          </div>

          <Tabs defaultValue="preferences" className="w-full">
            <TabsList>
              <TabsTrigger value="preferences">Preferences</TabsTrigger>
              <TabsTrigger value="backup">Backup & Restore</TabsTrigger>
            </TabsList>
            <TabsContent value="preferences" className="mt-6">
              <SettingsForm />
            </TabsContent>
            <TabsContent value="backup" className="mt-6">
              <BackupManager />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
