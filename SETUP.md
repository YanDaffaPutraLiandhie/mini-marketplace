# Setup Guide

## Requirements

- Node.js
- npm
- Git
- Supabase account

## 1. Clone Repository

```bash
git clone https://github.com/YanDaffaPutraLiandhie/mini-marketplace
cd mini-marketplace
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 4. Configure Supabase

- Create a Supabase project.
- Create the `listings` table.
- Create the `messages` table.
- Create a Storage bucket named `listing-images`.
- Configure Row Level Security policies.
- Configure Storage policies.

## 5. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000.

## 6. Build for Production

```bash
npm run build
npm start
```
