# Film Festival Booking Platform

A free ticketing platform for indie film screenings at multiple locations.

## Features

- Film submissions by filmmakers
- Multi-location support with location admins
- Free ticket booking with QR codes
- Role-based access (Organizers, Location Admins, Platform Admin)
- Responsive design

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Set up environment variables:
   ```
   cp .env.example .env
   ```

3. Initialize the database:
   ```
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. Run the development server:
   ```
   npm run dev
   ```

## Login Credentials (after seeding)

- **Platform Admin:** admin@filmfest.com / password123
- **Filmmaker:** filmmaker@example.com / password123
- **Location Admin:** admin@mumbai.filmfest.com / password123

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Prisma (SQLite for dev)
- NextAuth.js
- Framer Motion

## License

MIT
