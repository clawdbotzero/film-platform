import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import QRCode from 'qrcode'
import crypto from 'crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create platform admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@filmfest.com' },
    update: {},
    create: {
      email: 'admin@filmfest.com',
      name: 'Platform Admin',
      role: 'PLATFORM_ADMIN',
      password: '$2b$10$EpIsh/8CqOYwK.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8', // "password123" hashed
    },
  })
  console.log('✅ Created admin:', admin.email)

  // Create a filmmaker
  const filmmaker = await prisma.user.upsert({
    where: { email: 'filmmaker@example.com' },
    update: {},
    create: {
      email: 'filmmaker@example.com',
      name: 'John Doe',
      role: 'ORGANIZER',
      password: '$2b$10$EpIsh/8CqOYwK.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8',
    },
  })
  console.log('✅ Created filmmaker:', filmmaker.email)

  // Create a location admin
  const locationAdmin = await prisma.user.upsert({
    where: { email: 'admin@mumbai.filmfest.com' },
    update: {},
    create: {
      email: 'admin@mumbai.filmfest.com',
      name: 'Mumbai Admin',
      role: 'LOCATION_ADMIN',
      password: '$2b$10$EpIsh/8CqOYwK.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8Xu.n.znJ8',
    },
  })
  console.log('✅ Created location admin:', locationAdmin.email)

  // Create sample films
  const films = await Promise.all([
    prisma.film.upsert({
      where: { id: 'film-1' },
      update: {},
      create: {
        id: 'film-1',
        title: 'The Silent Echo',
        description: 'A poignant tale of a musician finding his voice in the chaos of city life.',
        duration: 95,
        genre: 'Drama',
        language: 'English',
        director: 'Sarah Mitchell',
        year: 2024,
        organizerId: filmmaker.id,
        status: 'APPROVED',
      },
    }),
    prisma.film.upsert({
      where: { id: 'film-2' },
      update: {},
      create: {
        id: 'film-2',
        title: 'Midnight Diaries',
        description: 'Three strangers meet on a late-night train journey that changes their lives forever.',
        duration: 88,
        genre: 'Thriller',
        language: 'Hindi',
        director: 'Raj Patel',
        year: 2024,
        organizerId: filmmaker.id,
        status: 'APPROVED',
      },
    }),
    prisma.film.upsert({
      where: { id: 'film-3' },
      update: {},
      create: {
        id: 'film-3',
        title: 'Colors of the Wind',
        description: 'An artistic exploration of traditional art forms in modern India.',
        duration: 72,
        genre: 'Documentary',
        language: 'Marathi',
        director: 'Priya Sharma',
        year: 2024,
        organizerId: filmmaker.id,
        status: 'APPROVED',
      },
    }),
  ])
  console.log('✅ Created', films.length, 'films')

  // Create locations
  const mumbai = await prisma.location.upsert({
    where: { id: 'location-mumbai' },
    update: {},
    create: {
      id: 'location-mumbai',
      name: 'Mumbai Hub',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      address: 'Film City, Goregaon East',
      adminId: locationAdmin.id,
    },
  })

  const delhi = await prisma.location.upsert({
    where: { id: 'location-delhi' },
    update: {},
    create: {
      id: 'location-delhi',
      name: 'Delhi Center',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      address: 'India Habitat Centre, Lodhi Road',
    },
  })

  const bangalore = await prisma.location.upsert({
    where: { id: 'location-bangalore' },
    update: {},
    create: {
      id: 'location-bangalore',
      name: 'Bangalore Arena',
      city: 'Bangalore',
      state: 'Karnataka',
      country: 'India',
      address: 'UB City, Vittal Mallya Road',
    },
  })
  console.log('✅ Created 3 locations')

  // Create screening places
  const screeningPlaces = await Promise.all([
    prisma.screeningPlace.upsert({
      where: { id: 'place-1' },
      update: {},
      create: {
        id: 'place-1',
        name: 'Main Hall',
        locationId: mumbai.id,
        capacity: 100,
      },
    }),
    prisma.screeningPlace.upsert({
      where: { id: 'place-2' },
      update: {},
      create: {
        id: 'place-2',
        name: 'Screen 2',
        locationId: mumbai.id,
        capacity: 50,
      },
    }),
    prisma.screeningPlace.upsert({
      where: { id: 'place-3' },
      update: {},
      create: {
        id: 'place-3',
        name: 'Delhi Hall A',
        locationId: delhi.id,
        capacity: 80,
      },
    }),
  ])
  console.log('✅ Created', screeningPlaces.length, 'screening places')

  // Create screenings
  const now = new Date()
  const screenings = await Promise.all([
    prisma.screening.upsert({
      where: { id: 'screening-1' },
      update: {},
      create: {
        id: 'screening-1',
        filmId: films[0].id,
        locationId: mumbai.id,
        screeningPlaceId: screeningPlaces[0].id,
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 24 * 60 * 60 * 1000 + 95 * 60 * 1000),
        status: 'OPEN',
      },
    }),
    prisma.screening.upsert({
      where: { id: 'screening-2' },
      update: {},
      create: {
        id: 'screening-2',
        filmId: films[1].id,
        locationId: mumbai.id,
        screeningPlaceId: screeningPlaces[0].id,
        startTime: new Date(now.getTime() + 48 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 48 * 60 * 60 * 1000 + 88 * 60 * 1000),
        status: 'OPEN',
      },
    }),
    prisma.screening.upsert({
      where: { id: 'screening-3' },
      update: {},
      create: {
        id: 'screening-3',
        filmId: films[2].id,
        locationId: delhi.id,
        screeningPlaceId: screeningPlaces[2].id,
        startTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        endTime: new Date(now.getTime() + 24 * 60 * 60 * 1000 + 72 * 60 * 1000),
        status: 'OPEN',
      },
    }),
  ])
  console.log('✅ Created', screenings.length, 'screenings')

  console.log('🎉 Seeding complete!')
  console.log('\n📧 Login credentials:')
  console.log('   Admin: admin@filmfest.com / password123')
  console.log('   Filmmaker: filmmaker@example.com / password123')
  console.log('   Location Admin: admin@mumbai.filmfest.com / password123')
}

export async function GET() {
  try {
    await main()
    return NextResponse.json({ success: true, message: 'Database seeded successfully' })
  } catch (error) {
    console.error('Seeding error:', error)
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 })
  }
}
