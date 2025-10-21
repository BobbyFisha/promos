# Promos Tracker

A local-first trial and subscription tracker for managing test accounts across VPN, streaming, music, AI, and other services.

## Features

- **Local-First Architecture**: All data stored in IndexedDB in your browser
- **Email Management**: Track test emails with automatic masking for privacy
- **Service Catalog**: Organize services by category (VPN, Streaming, Music, AI, Other)
- **Trial Tracking**: Monitor active trials with expiration warnings
- **Calendar View**: Visual calendar showing all expiration dates
- **ICS Export**: Export individual tests as calendar events
- **Encrypted Backups**: Export/import all data with AES-GCM encryption
- **Privacy-Focused**: No external APIs, no data leaves your browser
- **Quick Test Creation**: Simplified flow to add multiple tests at once by category

## Getting Started

### Installation

1. Clone or download this repository
2. Install dependencies:

\`\`\`bash
npm install
\`\`\`

3. Run the development server:

\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### First Time Setup

When you first open the app, you'll see an empty dashboard. You can:

1. **Add Example Data**: Click the "Add Example Data" button on the dashboard to populate the app with sample emails, services, and tests
2. **Start Fresh**: Begin adding your own test emails and services manually

## Usage

### Managing Emails

1. Navigate to the **Emails** page
2. Click **Add Email** to create a new test email
3. Emails are automatically masked for privacy (e.g., `ch***n@outlook.com`)
4. Click on an email to view all associated tests organized by category

### Managing Services

1. Navigate to the **Services** page
2. Click **Add Service** to create a new service
3. Fill in details like name, category, country, and website
4. Services can be filtered by category and searched

### Tracking Tests

1. From an email detail page, click **Add Tests** to enter the quick creation mode
2. Select services by category using checkboxes
3. Click **Add Test** on any selected service to fill in details inline
4. Add multiple tests quickly without leaving the page
5. Tests show days remaining with color-coded urgency
6. Switch back to **View Tests** mode to see all tests organized by category tabs

Alternatively, you can still use the traditional dialog form by clicking **Add Test** in view mode.

### Calendar & Exports

1. Navigate to the **Calendar** page to see all expiration dates
2. Click on any date to see tests expiring that day
3. Export individual tests as `.ics` files to import into Google Calendar, Outlook, etc.

### Backups

1. Navigate to **Settings** > **Backup & Restore**
2. **Export**: Create an encrypted backup with a passphrase
3. **Import**: Restore from a backup file (requires the same passphrase)
4. **Important**: Store your passphrase securely - it cannot be recovered

## Security Notes

### Data Storage

- All data is stored locally in IndexedDB
- No data is sent to external servers
- Emails are masked by default for privacy

### Backups

- Backups use AES-GCM encryption with PBKDF2 key derivation (100,000 iterations)
- Each backup includes a random salt and IV for security
- **Never lose your passphrase** - backups cannot be decrypted without it

### Best Practices

1. Use strong, unique passphrases for backups
2. Store backup files securely (encrypted cloud storage, password manager, etc.)
3. Regularly export backups to prevent data loss
4. Don't store actual passwords in the app - only track trial information

## Development

### Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI**: Tailwind CSS v4 + shadcn/ui components
- **Database**: IndexedDB via `idb` library
- **Encryption**: Web Crypto API (native browser)
- **Date Handling**: date-fns
- **Icons**: Lucide React
- **IDs**: nanoid for unique identifiers

### Project Structure

\`\`\`
app/                    # Next.js pages
components/            # React components
  dashboard/          # Dashboard widgets
  emails/            # Email management
  services/          # Service management
  tests/             # Test/trial management
    quick-test-form.tsx      # Inline test creation form
    service-selector.tsx     # Category-based service selector
    test-form-dialog.tsx     # Traditional dialog form
  calendar/          # Calendar view
  settings/          # Settings and backups
lib/                  # Core utilities
  db.ts              # IndexedDB operations
  crypto.ts          # Encryption utilities
  backup.ts          # Backup/restore logic
  seed-data.ts       # Example data with pre-loaded services
  utils/             # Helper functions
\`\`\`

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Deploying to Vercel

This app is ready to deploy to Vercel:

1. Push your code to GitHub
2. Import the repository in Vercel
3. Deploy with default settings

The app works entirely in the browser, so no server-side configuration is needed.

## Roadmap

Future enhancements could include:

- Browser notifications for expiring trials
- Export data as CSV/Excel
- Dark mode toggle
- Multiple backup encryption methods
- Bulk operations (delete multiple tests, etc.)
- Statistics and spending analytics
- Tags and custom categories

## License

MIT License - feel free to use and modify for your needs.

## Support

For issues or questions, please open an issue on GitHub.

---

**Note**: This is a local-first application. Your data never leaves your browser unless you explicitly export it. For production use with sensitive data, consider additional security reviews and potentially migrating to a secure backend if needed.
