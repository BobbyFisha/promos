import { getAllEmails, getAllServices, getAllTests, getSettings } from "./db"
import { encryptData, decryptData } from "./crypto"

export interface BackupData {
  version: number
  timestamp: number
  emails: unknown[]
  services: unknown[]
  tests: unknown[]
  settings: unknown
}

/**
 * Export all data as encrypted JSON
 */
export async function exportBackup(passphrase: string): Promise<string> {
  try {
    const [emails, services, tests, settings] = await Promise.all([
      getAllEmails(),
      getAllServices(),
      getAllTests(),
      getSettings(),
    ])

    const backupData: BackupData = {
      version: 1,
      timestamp: Date.now(),
      emails,
      services,
      tests,
      settings,
    }

    const jsonData = JSON.stringify(backupData, null, 2)
    const encrypted = await encryptData(jsonData, passphrase)

    return encrypted
  } catch (error) {
    console.error("[v0] Backup export failed:", error)
    throw new Error("Failed to create backup")
  }
}

/**
 * Import and decrypt backup data
 * Returns the decrypted backup data for preview before importing
 */
export async function decryptBackup(encryptedData: string, passphrase: string): Promise<BackupData> {
  try {
    const decrypted = await decryptData(encryptedData, passphrase)
    const backupData = JSON.parse(decrypted) as BackupData

    // Validate backup structure
    if (!backupData.version || !backupData.timestamp) {
      throw new Error("Invalid backup format")
    }

    return backupData
  } catch (error) {
    console.error("[v0] Backup decryption failed:", error)
    throw new Error("Failed to decrypt backup. Check your passphrase.")
  }
}

/**
 * Download backup file
 */
export function downloadBackup(encryptedData: string, filename?: string): void {
  const blob = new Blob([encryptedData], { type: "application/json" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = filename || `promos-backup-${Date.now()}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(link.href)
}

/**
 * Read backup file
 */
export function readBackupFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      resolve(content)
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsText(file)
  })
}
