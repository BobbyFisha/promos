import { openDB, type DBSchema, type IDBPDatabase } from "idb"

// Database schema types
export interface Email {
  id: string
  masked: string
  fullEncrypted?: string // Optional encrypted full email
  note?: string
  createdAt: number
}

export interface Service {
  id: string
  name: string
  category: "VPN" | "Streaming" | "Music" | "AI" | "Other"
  baseCountry?: string
  auditInfo?: string
  website?: string
}

export interface TestResults {
  speedLossPercent?: number
  streamingWorks?: boolean
  notes?: string
}

export interface Test {
  id: string
  userEmailId: string
  serviceId: string // Legacy field, keeping for compatibility
  serviceName: string // Added service name to avoid lookups
  serviceCategory: string // Added category for filtering
  startDate: number
  endDate: number
  price: number
  refundDate?: number
  status: "active" | "expired" | "cancelled" | "refunded"
  results?: TestResults
  createdAt: number
}

export interface Settings {
  id: string
  usePassphraseForBackups: boolean
  maskedEmailDefault: boolean
  notificationPreferences: {
    sevenDays: boolean
    threeDays: boolean
    oneDay: boolean
  }
}

interface PromosDB extends DBSchema {
  emails: {
    key: string
    value: Email
  }
  services: {
    key: string
    value: Service
  }
  tests: {
    key: string
    value: Test
    indexes: {
      "by-email": string
      "by-service": string
      "by-status": string
      "by-endDate": number
      "by-serviceName": string
      "by-serviceCategory": string
    }
  }
  settings: {
    key: string
    value: Settings
  }
}

const DB_NAME = "promos-tracker"
const DB_VERSION = 1

let dbInstance: IDBPDatabase<PromosDB> | null = null

/**
 * Initialize and return the IndexedDB instance
 * Creates object stores and indexes on first run
 */
export async function getDB(): Promise<IDBPDatabase<PromosDB>> {
  if (dbInstance) {
    return dbInstance
  }

  dbInstance = await openDB<PromosDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create emails store
      if (!db.objectStoreNames.contains("emails")) {
        db.createObjectStore("emails", { keyPath: "id" })
      }

      // Create services store
      if (!db.objectStoreNames.contains("services")) {
        db.createObjectStore("services", { keyPath: "id" })
      }

      // Create tests store with indexes
      if (!db.objectStoreNames.contains("tests")) {
        const testStore = db.createObjectStore("tests", { keyPath: "id" })
        testStore.createIndex("by-email", "userEmailId")
        testStore.createIndex("by-service", "serviceId")
        testStore.createIndex("by-status", "status")
        testStore.createIndex("by-endDate", "endDate")
        testStore.createIndex("by-serviceName", "serviceName")
        testStore.createIndex("by-serviceCategory", "serviceCategory")
      }

      // Create settings store
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "id" })
      }
    },
  })

  return dbInstance
}

// Email operations
export async function addEmail(email: Email): Promise<void> {
  const db = await getDB()
  await db.add("emails", email)
}

export async function getEmail(id: string): Promise<Email | undefined> {
  const db = await getDB()
  return db.get("emails", id)
}

export async function getAllEmails(): Promise<Email[]> {
  const db = await getDB()
  return db.getAll("emails")
}

export async function updateEmail(email: Email): Promise<void> {
  const db = await getDB()
  await db.put("emails", email)
}

export async function deleteEmail(id: string): Promise<void> {
  const db = await getDB()
  await db.delete("emails", id)
}

// Service operations
export async function addService(service: Service): Promise<void> {
  const db = await getDB()
  await db.add("services", service)
}

export async function getService(id: string): Promise<Service | undefined> {
  const db = await getDB()
  return db.get("services", id)
}

export async function getAllServices(): Promise<Service[]> {
  const db = await getDB()
  return db.getAll("services")
}

export async function updateService(service: Service): Promise<void> {
  const db = await getDB()
  await db.put("services", service)
}

export async function deleteService(id: string): Promise<void> {
  const db = await getDB()
  await db.delete("services", id)
}

// Test operations
export async function addTest(test: Test): Promise<void> {
  const db = await getDB()
  await db.add("tests", test)
}

export async function getTest(id: string): Promise<Test | undefined> {
  const db = await getDB()
  return db.get("tests", id)
}

export async function getAllTests(): Promise<Test[]> {
  const db = await getDB()
  return db.getAll("tests")
}

export async function getTestsByEmail(emailId: string): Promise<Test[]> {
  const db = await getDB()
  return db.getAllFromIndex("tests", "by-email", emailId)
}

export async function getTestsByService(serviceId: string): Promise<Test[]> {
  const db = await getDB()
  return db.getAllFromIndex("tests", "by-service", serviceId)
}

export async function getTestsByStatus(status: Test["status"]): Promise<Test[]> {
  const db = await getDB()
  return db.getAllFromIndex("tests", "by-status", status)
}

export async function getTestsByServiceName(serviceName: string): Promise<Test[]> {
  const db = await getDB()
  return db.getAllFromIndex("tests", "by-serviceName", serviceName)
}

export async function getTestsByServiceCategory(serviceCategory: string): Promise<Test[]> {
  const db = await getDB()
  return db.getAllFromIndex("tests", "by-serviceCategory", serviceCategory)
}

export async function updateTest(test: Test): Promise<void> {
  const db = await getDB()
  await db.put("tests", test)
}

export async function deleteTest(id: string): Promise<void> {
  const db = await getDB()
  await db.delete("tests", id)
}

// Settings operations
export async function getSettings(): Promise<Settings> {
  const db = await getDB()
  const settings = await db.get("settings", "default")

  if (!settings) {
    // Return default settings
    const defaultSettings: Settings = {
      id: "default",
      usePassphraseForBackups: true,
      maskedEmailDefault: true,
      notificationPreferences: {
        sevenDays: true,
        threeDays: true,
        oneDay: true,
      },
    }
    await db.put("settings", defaultSettings)
    return defaultSettings
  }

  return settings
}

export async function updateSettings(settings: Settings): Promise<void> {
  const db = await getDB()
  await db.put("settings", settings)
}

// Utility: Clear all data (for testing or reset)
export async function clearAllData(): Promise<void> {
  const db = await getDB()
  await db.clear("emails")
  await db.clear("services")
  await db.clear("tests")
  await db.clear("settings")
}

/**
 * Import all data from a backup (replaces existing data)
 */
export async function importAllData(data: {
  emails: Email[]
  services: Service[]
  tests: Test[]
  settings: Settings
}): Promise<void> {
  const db = await getDB()

  // Clear existing data
  await Promise.all([db.clear("emails"), db.clear("services"), db.clear("tests"), db.clear("settings")])

  // Import new data
  const tx = db.transaction(["emails", "services", "tests", "settings"], "readwrite")

  await Promise.all([
    ...data.emails.map((email) => tx.objectStore("emails").add(email)),
    ...data.services.map((service) => tx.objectStore("services").add(service)),
    ...data.tests.map((test) => tx.objectStore("tests").add(test)),
    tx.objectStore("settings").add(data.settings),
  ])

  await tx.done
}
