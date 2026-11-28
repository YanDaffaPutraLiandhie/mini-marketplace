# Development Guide

## Project Structure

```text
src/
├── app/
│   ├── page.tsx
│   ├── create/
│   │   └── page.tsx
│   ├── listing/
│   │   └── [id]/
│   │       └── page.tsx
│   ├── api/
│   │   └── notify-seller/
│   │       └── route.ts
├── components/
│   └── ListingCard.tsx
└── lib/
    ├── supabase.ts
    ├── types.ts
    └── utils.ts
```

## Architecture

### Frontend

Built with Next.js and React. Client-side components handle search, filtering, form submissions, and interactive UI.

### Database

Supabase PostgreSQL stores listing and messaging data.

### Storage

Supabase Storage is used to store listing images.

### API

Next.js API routes handle backend operations such as seller notifications.

## Database Tables

### listings

Stores marketplace product information.

### messages

Stores messages sent by buyers to sellers.

## Development Workflow

1. Create or modify components.
2. Test the application locally.
3. Check Supabase data and storage.
4. Test responsive layouts.
5. Run a production build.
6. Deploy to Vercel.

## Commands

```bash
npm run dev
npm run build
npm start
```

## Environment Variables

Never commit `.env.local` or expose private API keys.

Public Supabase keys are used by the client application. Private service keys must only be used on the server.
