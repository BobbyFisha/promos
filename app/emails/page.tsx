import { Navigation } from "@/components/navigation"
import { EmailList } from "@/components/emails/email-list"

export default function EmailsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Test Emails</h1>
            <p className="text-muted-foreground mt-2">Manage your test email addresses for trial subscriptions</p>
          </div>

          <EmailList />
        </div>
      </main>
    </div>
  )
}
