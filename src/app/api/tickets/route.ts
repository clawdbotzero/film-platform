import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { generateTicketNumber, generateQRCodeString } from '@/lib/qr'

// GET /api/tickets - Get tickets (for current user or organizer viewing their film's tickets)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(req.url)
    const screeningId = searchParams.get('screeningId')

    if (!session?.user) {
      // Attendees without accounts can only see their own tickets via ticket number
      const ticketNumber = searchParams.get('ticketNumber')
      if (!ticketNumber) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }

      const ticket = await prisma.ticket.findUnique({
        where: { ticketNumber },
        include: {
          screening: {
            include: {
              film: true,
              location: true,
              screeningPlace: true,
            },
          },
        },
      })

      if (!ticket) {
        return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
      }

      return NextResponse.json(ticket)
    }

    // For logged-in users
    if (session.user.role === 'ORGANIZER') {
      // Organizers can see tickets for their films
      const films = await prisma.film.findMany({
        where: { organizerId: session.user.id },
        select: { id: true },
      })

      const screenings = await prisma.screening.findMany({
        where: {
          filmId: { in: films.map((f) => f.id) },
        },
        select: { id: true },
      })

      const where: any = {
        screeningId: { in: screenings.map((s) => s.id) },
      }

      if (screeningId) {
        where.screeningId = screeningId
      }

      const tickets = await prisma.ticket.findMany({
        where,
        include: {
          screening: {
            include: {
              film: true,
              location: true,
            },
          },
        },
        orderBy: { bookedAt: 'desc' },
      })

      return NextResponse.json(tickets)
    }

    if (session.user.role === 'LOCATION_ADMIN') {
      // Location admins can see all tickets for their location
      const location = await prisma.location.findFirst({
        where: { adminId: session.user.id },
      })

      if (!location) {
        return NextResponse.json({ error: 'Location not found' }, { status: 404 })
      }

      const screenings = await prisma.screening.findMany({
        where: { locationId: location.id },
        select: { id: true },
      })

      const tickets = await prisma.ticket.findMany({
        where: {
          screeningId: { in: screenings.map((s) => s.id) },
        },
        include: {
          screening: {
            include: {
              film: true,
              screeningPlace: true,
            },
          },
        },
        orderBy: { bookedAt: 'desc' },
      })

      return NextResponse.json(tickets)
    }

    // Regular users see their own tickets
    const where: any = {}
    if (screeningId) {
      where.screeningId = screeningId
    }

    const tickets = await prisma.ticket.findMany({
      where: {
        ...where,
        attendeeEmail: session.user.email,
      },
      include: {
        screening: {
          include: {
            film: true,
            location: true,
            screeningPlace: true,
          },
        },
      },
      orderBy: { bookedAt: 'desc' },
    })

    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 })
  }
}

// POST /api/tickets - Book a ticket
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { screeningId, attendeeName, attendeeEmail } = body

    // Validate screening
    const screening = await prisma.screening.findUnique({
      where: { id: screeningId },
      include: {
        tickets: true,
        screeningPlace: true,
      },
    })

    if (!screening) {
      return NextResponse.json({ error: 'Screening not found' }, { status: 404 })
    }

    if (screening.status !== 'OPEN' && screening.status !== 'SCHEDULED') {
      return NextResponse.json({ error: 'Booking is closed for this screening' }, { status: 400 })
    }

    // Check capacity
    const currentBookings = screening.tickets.length
    if (currentBookings >= screening.screeningPlace.capacity) {
      return NextResponse.json({ error: 'This screening is fully booked' }, { status: 400 })
    }

    // Check if attendee already has a ticket for this screening
    const existingTicket = await prisma.ticket.findFirst({
      where: {
        screeningId,
        attendeeEmail: attendeeEmail.toLowerCase(),
      },
    })

    if (existingTicket) {
      return NextResponse.json(
        { error: 'You already have a ticket for this screening' },
        { status: 400 }
      )
    }

    // Create ticket
    const ticketNumber = generateTicketNumber()
    const qrCode = generateQRCodeString(ticketNumber, screeningId)

    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber,
        attendeeName,
        attendeeEmail: attendeeEmail.toLowerCase(),
        screeningId,
        qrCode,
        status: 'VALID',
      },
      include: {
        screening: {
          include: {
            film: true,
            location: true,
            screeningPlace: true,
          },
        },
      },
    })

    return NextResponse.json(ticket)
  } catch (error) {
    console.error('Error creating ticket:', error)
    return NextResponse.json({ error: 'Failed to book ticket' }, { status: 500 })
  }
}
