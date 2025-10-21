import { nanoid } from "nanoid"
import { addEmail, addService, addTest, getAllEmails, type Email, type Service, type Test } from "./db"

/**
 * Seed the database with example data for demo purposes
 * Only runs if the database is empty
 */
export async function seedDatabase(): Promise<boolean> {
  try {
    // Check if database already has data
    const existingEmails = await getAllEmails()
    if (existingEmails.length > 0) {
      console.log("[v0] Database already has data, skipping seed")
      return false
    }

    console.log("[v0] Seeding database with example data...")

    // Create test emails
    const emails: Email[] = [
      {
        id: nanoid(),
        masked: "ch***n@outlook.com",
        note: "Primary test email for VPN services",
        createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000, // 30 days ago
      },
      {
        id: nanoid(),
        masked: "te***r@gmail.com",
        note: "Used for streaming and music services",
        createdAt: Date.now() - 20 * 24 * 60 * 60 * 1000, // 20 days ago
      },
      {
        id: nanoid(),
        masked: "ai***t@proton.me",
        note: "AI and productivity tools testing",
        createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000, // 10 days ago
      },
    ]

    const services: Service[] = [
      // VPN Services
      {
        id: nanoid(),
        name: "NordVPN",
        category: "VPN",
        baseCountry: "Panama",
        website: "https://nordvpn.com",
        auditInfo: "Audited by PwC Switzerland, no-logs policy verified",
      },
      {
        id: nanoid(),
        name: "Surfshark",
        category: "VPN",
        baseCountry: "Netherlands",
        website: "https://surfshark.com",
        auditInfo: "Independent security audit completed",
      },
      {
        id: nanoid(),
        name: "ProtonVPN",
        category: "VPN",
        baseCountry: "Switzerland",
        website: "https://protonvpn.com",
        auditInfo: "Open source, independently audited",
      },
      // Streaming Services
      {
        id: nanoid(),
        name: "Netflix",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://netflix.com",
      },
      {
        id: nanoid(),
        name: "Disney+",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://disneyplus.com",
      },
      {
        id: nanoid(),
        name: "Hulu",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://hulu.com",
        auditInfo: "30 días gratis en algunos planes",
      },
      {
        id: nanoid(),
        name: "Paramount+",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://paramountplus.com",
        auditInfo: "7 días gratis, algunas promociones 30 días",
      },
      {
        id: nanoid(),
        name: "Discovery+",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://discoveryplus.com",
        auditInfo: "7 días gratis",
      },
      {
        id: nanoid(),
        name: "Peacock",
        category: "Streaming",
        baseCountry: "United States",
        website: "https://peacocktv.com",
        auditInfo: "Según disponibilidad, no siempre free trial",
      },
      // Music Services
      {
        id: nanoid(),
        name: "Spotify Premium",
        category: "Music",
        baseCountry: "Sweden",
        website: "https://spotify.com",
      },
      {
        id: nanoid(),
        name: "Apple Music",
        category: "Music",
        baseCountry: "United States",
        website: "https://music.apple.com",
      },
      {
        id: nanoid(),
        name: "IDAGIO",
        category: "Music",
        baseCountry: "Germany",
        website: "https://idagio.com",
        auditInfo: "1 mes gratis para nuevos usuarios - música clásica",
      },
      {
        id: nanoid(),
        name: "Qobuz",
        category: "Music",
        baseCountry: "France",
        website: "https://qobuz.com",
        auditInfo: "30 días de prueba gratis - Hi-Res streaming",
      },
      {
        id: nanoid(),
        name: "Deezer",
        category: "Music",
        baseCountry: "France",
        website: "https://deezer.com",
        auditInfo: "30 días gratis para nuevos usuarios",
      },
      {
        id: nanoid(),
        name: "YouTube Music",
        category: "Music",
        baseCountry: "United States",
        website: "https://music.youtube.com",
        auditInfo: "1 mes gratis para nuevos usuarios",
      },
      {
        id: nanoid(),
        name: "Amazon Music Unlimited",
        category: "Music",
        baseCountry: "United States",
        website: "https://music.amazon.com",
        auditInfo: "30 días gratis para nuevos usuarios",
      },
      {
        id: nanoid(),
        name: "TIDAL",
        category: "Music",
        baseCountry: "Norway",
        website: "https://tidal.com",
        auditInfo: "30 días gratis en algunos países - Hi-Res",
      },
      // AI Services
      {
        id: nanoid(),
        name: "ChatGPT Plus",
        category: "AI",
        baseCountry: "United States",
        website: "https://openai.com",
      },
      {
        id: nanoid(),
        name: "OpenAI API",
        category: "AI",
        baseCountry: "United States",
        website: "https://platform.openai.com",
      },
      {
        id: nanoid(),
        name: "DALL·E",
        category: "AI",
        baseCountry: "United States",
        website: "https://openai.com/dall-e",
      },
      {
        id: nanoid(),
        name: "Jasper",
        category: "AI",
        baseCountry: "United States",
        website: "https://jasper.ai",
        auditInfo: "7 días de prueba gratis en plan Pro - generación de contenido",
      },
      {
        id: nanoid(),
        name: "Nexos.ai",
        category: "AI",
        baseCountry: "United States",
        website: "https://nexos.ai",
        auditInfo: "14 días de prueba gratis - AI para empresas",
      },
      {
        id: nanoid(),
        name: "CoLoop AI Analysis Platform",
        category: "AI",
        baseCountry: "United States",
        website: "https://coloop.ai",
        auditInfo: "30 días de prueba gratis - análisis cualitativo",
      },
      {
        id: nanoid(),
        name: "Agentz",
        category: "AI",
        baseCountry: "United States",
        website: "https://agentz.ai",
        auditInfo: "14 días de prueba gratis - asistente para web/llamadas/SMS",
      },
      {
        id: nanoid(),
        name: "Spark AI",
        category: "AI",
        baseCountry: "United States",
        website: "https://spark.ai",
        auditInfo: "30 días de prueba gratis - generación de posts en redes",
      },
      {
        id: nanoid(),
        name: "Terapage.ai",
        category: "AI",
        baseCountry: "United States",
        website: "https://terapage.ai",
        auditInfo: "14 días de prueba gratis - investigación de mercado",
      },
      {
        id: nanoid(),
        name: "Centrus AI",
        category: "AI",
        baseCountry: "United States",
        website: "https://centrus.ai",
        auditInfo: "Free plan permanente, sin tarjeta - documentos/equipos",
      },
      // Other Services
      {
        id: nanoid(),
        name: "OrangeQC",
        category: "Otros",
        baseCountry: "United States",
        website: "https://orangeqc.com",
        auditInfo: "30 días de prueba gratis - inspección/control de calidad",
      },
      {
        id: nanoid(),
        name: "Nintex",
        category: "Otros",
        baseCountry: "United States",
        website: "https://nintex.com",
        auditInfo: "30 días de prueba gratis - automatización de procesos",
      },
      {
        id: nanoid(),
        name: "IBM MaaS360",
        category: "Otros",
        baseCountry: "United States",
        website: "https://ibm.com/maas360",
        auditInfo: "30 días de prueba gratis - gestión de dispositivos/seguridad TI",
      },
      {
        id: nanoid(),
        name: "Filecamp",
        category: "Otros",
        baseCountry: "Norway",
        website: "https://filecamp.com",
        auditInfo: "30 días de prueba gratis - almacenamiento/colaboración",
      },
      {
        id: nanoid(),
        name: "SKU IQ",
        category: "Otros",
        baseCountry: "United States",
        website: "https://skuiq.com",
        auditInfo: "30 días de prueba gratis - gestión de inventario",
      },
      {
        id: nanoid(),
        name: "Aha!",
        category: "Otros",
        baseCountry: "United States",
        website: "https://aha.io",
        auditInfo: "30 días de prueba gratis - gestión de producto/roadmap",
      },
      {
        id: nanoid(),
        name: "Salesforce Platform",
        category: "Otros",
        baseCountry: "United States",
        website: "https://salesforce.com",
        auditInfo: "30 días de prueba gratis - plataforma CRM",
      },
      {
        id: nanoid(),
        name: "Uptrends",
        category: "Otros",
        baseCountry: "Netherlands",
        website: "https://uptrends.com",
        auditInfo: "30 días de prueba gratis - monitoreo web/API",
      },
      {
        id: nanoid(),
        name: "M‑Files",
        category: "Otros",
        baseCountry: "Finland",
        website: "https://m-files.com",
        auditInfo: "30 días de prueba gratis - gestión documental/automatización",
      },
      {
        id: nanoid(),
        name: "Zoho Books",
        category: "Otros",
        baseCountry: "India",
        website: "https://zoho.com/books",
        auditInfo: "Software de contabilidad - verificar periodo actual",
      },
      {
        id: nanoid(),
        name: "Sprout Social",
        category: "Otros",
        baseCountry: "United States",
        website: "https://sproutsocial.com",
        auditInfo: "30 días gratis - gestión de redes sociales",
      },
      {
        id: nanoid(),
        name: "M‑Files Hubshare",
        category: "Otros",
        baseCountry: "Finland",
        website: "https://hubshare.com",
        auditInfo: "30 días de prueba - plataforma colaborativa/documental",
      },
      {
        id: nanoid(),
        name: "KeepTraK",
        category: "Otros",
        baseCountry: "United States",
        website: "https://keeptrak.com",
        auditInfo: "30 días gratis - mantenimiento/gestión de activos",
      },
    ]

    // Create tests with various expiration dates
    const now = Date.now()
    const tests: Test[] = [
      // Active test expiring in 2 days
      {
        id: nanoid(),
        userEmailId: emails[0].id,
        serviceId: services[0].id, // NordVPN
        startDate: now - 28 * 24 * 60 * 60 * 1000,
        endDate: now + 2 * 24 * 60 * 60 * 1000,
        price: 11.99,
        status: "active",
        results: {
          speedLossPercent: 15.3,
          streamingWorks: true,
          notes: "Good performance, Netflix works well",
        },
        createdAt: now - 28 * 24 * 60 * 60 * 1000,
      },
      // Active test expiring in 5 days
      {
        id: nanoid(),
        userEmailId: emails[0].id,
        serviceId: services[1].id, // Surfshark
        startDate: now - 25 * 24 * 60 * 60 * 1000,
        endDate: now + 5 * 24 * 60 * 60 * 1000,
        price: 12.95,
        status: "active",
        results: {
          speedLossPercent: 22.1,
          streamingWorks: true,
          notes: "Slightly slower but reliable",
        },
        createdAt: now - 25 * 24 * 60 * 60 * 1000,
      },
      // Active test expiring in 10 days
      {
        id: nanoid(),
        userEmailId: emails[0].id,
        serviceId: services[2].id, // ProtonVPN
        startDate: now - 20 * 24 * 60 * 60 * 1000,
        endDate: now + 10 * 24 * 60 * 60 * 1000,
        price: 9.99,
        status: "active",
        results: {
          speedLossPercent: 18.7,
          streamingWorks: false,
          notes: "Privacy-focused but streaming blocked",
        },
        createdAt: now - 20 * 24 * 60 * 60 * 1000,
      },
      // Active streaming test expiring in 4 days
      {
        id: nanoid(),
        userEmailId: emails[1].id,
        serviceId: services[3].id, // Netflix
        startDate: now - 26 * 24 * 60 * 60 * 1000,
        endDate: now + 4 * 24 * 60 * 60 * 1000,
        price: 15.49,
        status: "active",
        results: {
          notes: "Great content library, 4K quality works well",
        },
        createdAt: now - 26 * 24 * 60 * 60 * 1000,
      },
      // Active music test expiring in 8 days
      {
        id: nanoid(),
        userEmailId: emails[1].id,
        serviceId: services[9].id, // Spotify
        startDate: now - 22 * 24 * 60 * 60 * 1000,
        endDate: now + 8 * 24 * 60 * 60 * 1000,
        price: 10.99,
        status: "active",
        results: {
          notes: "Excellent music discovery, offline mode works great",
        },
        createdAt: now - 22 * 24 * 60 * 60 * 1000,
      },
      // Active AI test expiring in 6 days
      {
        id: nanoid(),
        userEmailId: emails[2].id,
        serviceId: services[17].id, // ChatGPT Plus
        startDate: now - 24 * 24 * 60 * 60 * 1000,
        endDate: now + 6 * 24 * 60 * 60 * 1000,
        price: 20.0,
        status: "active",
        results: {
          notes: "GPT-4 access is valuable, faster response times",
        },
        createdAt: now - 24 * 24 * 60 * 60 * 1000,
      },
      {
        id: nanoid(),
        userEmailId: emails[2].id,
        serviceId: services[27].id, // OrangeQC
        startDate: now - 15 * 24 * 60 * 60 * 1000,
        endDate: now + 15 * 24 * 60 * 60 * 1000,
        price: 0,
        status: "active",
        results: {
          notes: "Testing quality control features for business use",
        },
        createdAt: now - 15 * 24 * 60 * 60 * 1000,
      },
      // Expired test
      {
        id: nanoid(),
        userEmailId: emails[0].id,
        serviceId: services[0].id, // NordVPN (previous trial)
        startDate: now - 90 * 24 * 60 * 60 * 1000,
        endDate: now - 60 * 24 * 60 * 60 * 1000,
        price: 11.99,
        status: "expired",
        results: {
          speedLossPercent: 14.2,
          streamingWorks: true,
          notes: "Previous trial - decided to test again",
        },
        createdAt: now - 90 * 24 * 60 * 60 * 1000,
      },
      // Cancelled test
      {
        id: nanoid(),
        userEmailId: emails[1].id,
        serviceId: services[3].id, // Netflix (previous)
        startDate: now - 120 * 24 * 60 * 60 * 1000,
        endDate: now - 90 * 24 * 60 * 60 * 1000,
        price: 15.49,
        status: "cancelled",
        results: {
          notes: "Cancelled early - not enough time to watch",
        },
        createdAt: now - 120 * 24 * 60 * 60 * 1000,
      },
    ]

    // Insert all data
    await Promise.all([
      ...emails.map((email) => addEmail(email)),
      ...services.map((service) => addService(service)),
      ...tests.map((test) => addTest(test)),
    ])

    console.log("[v0] Database seeded successfully!")
    console.log(`  - ${emails.length} emails`)
    console.log(`  - ${services.length} services`)
    console.log(`  - ${tests.length} tests`)

    return true
  } catch (error) {
    console.error("[v0] Failed to seed database:", error)
    return false
  }
}
