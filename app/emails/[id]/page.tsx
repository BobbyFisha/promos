import { Navigation } from "@/components/navigation"
import { EmailDetail } from "@/components/emails/email-detail"

export default async function EmailDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <EmailDetail emailId={id} />
      </main>
    </div>
  )
}
