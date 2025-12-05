# StudioOps

Multi-workspace client ops platform for managing client communications across multiple studios/businesses. Starting with Gmail reply assistance, architected to add Asana integration later.

## Features

- **Multi-workspace Architecture**: Support multiple workspaces (e.g., "WonderJar Creative" and "MediaWorks")
- **Per-workspace Gmail OAuth**: Each workspace has its own Gmail connection
- **Style Guide System**: Customizable tone, phrases, greetings, and sign-offs per workspace
- **Client Context Database**: Per-client overrides for personalized communication
- **AI Reply Generation**: Claude-powered draft replies with style guide injection
- **Draft Management**: Push approved drafts to Gmail

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS + shadcn/ui
- SQLite via Drizzle ORM
- Google APIs for Gmail
- Anthropic SDK for Claude (claude-sonnet-4-20250514)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `GOOGLE_CLIENT_ID` - From Google Cloud Console
- `GOOGLE_CLIENT_SECRET` - From Google Cloud Console
- `GOOGLE_REDIRECT_URI` - Set to `http://localhost:3000/api/auth/google/callback`
- `ANTHROPIC_API_KEY` - From Anthropic Console
- `NEXT_PUBLIC_APP_URL` - Set to `http://localhost:3000`

### 3. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the Gmail API
4. Configure OAuth consent screen
5. Create OAuth 2.0 credentials (Web application)
6. Add `http://localhost:3000/api/auth/google/callback` as authorized redirect URI

### 4. Initialize Database

```bash
npm run db:push   # Create tables
npm run db:seed   # Add sample workspaces
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
/src
  /app
    /[workspace]           # Workspace-scoped routes
      /dashboard          # Workspace overview
      /emails             # Email list and reply composer
      /clients            # Client management
      /settings           # Workspace settings
    /api
      /auth/google        # Gmail OAuth flow
      /emails             # Email fetching
      /generate-reply     # Claude reply generation
      /drafts             # Draft management
      /clients            # Client CRUD
      /settings           # Style guide updates
  /components
    header.tsx            # Navigation with workspace switcher
    email-list.tsx        # Email listing component
    email-viewer.tsx      # Email detail and reply composer
    style-guide-form.tsx  # Style guide configuration
  /lib
    /db
      schema.ts           # Drizzle ORM schema
      index.ts            # Database connection
      seed.ts             # Sample data seeder
    gmail.ts              # Gmail API utilities
    claude.ts             # Claude API for reply generation
    workspace.ts          # Workspace utilities
    clients.ts            # Client management
```

## Database Schema

- **workspaces**: Multi-tenant workspace definitions
- **gmail_tokens**: OAuth tokens per workspace
- **style_guides**: Communication preferences per workspace
- **clients**: Client profiles with custom overrides
- **email_cache**: Cached emails for faster loading
- **drafts**: Generated draft replies

## Usage

### 1. Select or Create Workspace
Navigate to a workspace from the home page or use the switcher in the header.

### 2. Connect Gmail
Go to Settings > Connections and click "Connect Gmail Account".

### 3. Configure Style Guide
Go to Settings > Style Guide and customize:
- Business name and sender title
- Default tone (professional, casual, friendly-professional)
- Sign-off preferences
- Phrases to use/avoid
- Greetings for new vs returning clients
- Boilerplate (scheduling links, CTAs)

### 4. Add Clients (Optional)
Go to Clients and add client profiles with:
- Custom tone overrides
- Context notes
- Past project references

### 5. Respond to Emails
Go to Emails, select an email, and:
- Click "Generate Reply" for AI-assisted drafts
- Add context before generating if needed
- Edit the draft manually
- Use "Refine with AI" to iterate
- Push to Gmail Drafts when ready

## Phase 2 (Future)

- Asana integration with same workspace scoping
- Cross-tool workflows (email → task, task complete → draft follow-up)
- Client CRM view pulling from both email history and task history

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema to database
npm run db:seed      # Seed sample workspaces
npm run db:generate  # Generate migrations
npm run db:migrate   # Run migrations
```
