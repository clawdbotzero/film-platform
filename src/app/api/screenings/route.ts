import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

// GET /api/screenings - List screenings (with filters)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const locationId = searchParams.get('locationId')
    const date = searchParams.get('date')
    const filmId = searchParams.get('filmId')

    const where: any = {
      status: { in: ['OPEN', 'SCHEDULED'] },
    }

    if (locationId) where.locationId = locationId
    if (filmId) where.filmId = filmId
    if (date) {
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      where.startTime = { gte: startOfDay, lte: endOfDay }
    }

    const screenings = await prisma.screening.findMany({
      where,
      include: {
        film: true,
        location: true,
        screeningPlace: true,
        tickets: true,
      },
      orderBy: { startTime: 'asc' },
    })

    // Add available seats count
    const screeningsWithSeats = screenings.map((screening) => ({
      ...screening,
      availableSeats: screening.screeningPlace.capacity - screening.tickets.length,
      totalSeats: screening.screeningPlace.capacity,
    }))

    return NextResponse.json(screeningsWithSeats)
  } catch (error) {
    console.error('Error fetching screenings:', error)
    return NextResponse.json({ error: 'Failed to fetch screenings' }, { status: 500 })
  }
}

// POST /api/screenings - Create a new screening (location admin only)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !['LOCATION_ADMIN', 'PLATFORM_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { filmId, locationId, screeningPlaceId, startTime, endTime } = body

    // Check for scheduling conflicts
    const existingScreening = await prisma.screening.findFirst({
      where: {
        screeningPlaceId,
        status: { in: ['SCHEDULED', 'OPEN'] },
        OR: [
          {
            startTime: { lte: new Date(startTime) },
            endTime: { gt: new Date(startTime) },
          },
          {
            startTime: { lt: new Date(endTime) },
            endTime: { gte: new Date(endTime) },
          },
        ],
      },
    })

    if (existingScreening) {
      return NextResponse.json(
        { error: 'This time slot is already booked' },
        { status: 400 }
      )
    }

    const screening = await prisma.screening.create({
      data: {
        filmId,
        locationId,
        screeningPlaceId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        status: 'SCHEDULED',
      },
      include: {
        film: true,
        location: true,
        screeningPlace: true,
      },
    })

    return NextResponse.json(screening)
  } catch (error) {
    console.error('Error creating screening:', error)
    return NextResponse.json({ error: 'Failed to create screening' }, { status: 500 })
  }
}
