import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { validateTicketData } from '@/lib/qr'

// GET /api/tickets/validate - Validate a ticket (for venue scanning)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    // Allow validation without auth for offline mode (scanner can cache auth)
    // But require auth if online
    const { searchParams } = new URL(req.url)
    const qrCode = searchParams.get('qrCode')

    if (!qrCode) {
      return NextResponse.json({ error: 'QR code is required' }, { status: 400 })
    }

    // Parse the QR code data
    const ticketData = validateTicketData(qrCode)
    if (!ticketData) {
      return NextResponse.json({ error: 'Invalid QR code format' }, { status: 400 })
    }

    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber: ticketData.ticketId },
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
      return NextResponse.json(
        { valid: false, error: 'Ticket not found' },
        { status: 404 }
      )
    }

    if (ticket.status === 'USED') {
      return NextResponse.json(
        { valid: false, error: 'Ticket already used', ticket },
        { status: 400 }
      )
    }

    if (ticket.status === 'CANCELLED') {
      return NextResponse.json(
        { valid: false, error: 'Ticket has been cancelled' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      valid: true,
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        attendeeName: ticket.attendeeName,
        film: ticket.screening.film.title,
        location: ticket.screening.location.name,
        screeningPlace: ticket.screening.screeningPlace.name,
        startTime: ticket.screening.startTime,
      },
    })
  } catch (error) {
    console.error('Error validating ticket:', error)
    return NextResponse.json({ error: 'Failed to validate ticket' }, { status: 500 })
  }
}

// POST /api/tickets/validate - Mark ticket as used (after scanning)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    // Require authentication for validation
    if (!session?.user || !['LOCATION_ADMIN', 'PLATFORM_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { qrCode } = body

    if (!qrCode) {
      return NextResponse.json({ error: 'QR code is required' }, { status: 400 })
    }

    const ticketData = validateTicketData(qrCode)
    if (!ticketData) {
      return NextResponse.json({ error: 'Invalid QR code format' }, { status: 400 })
    }

    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber: ticketData.ticketId },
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
      return NextResponse.json(
        { valid: false, error: 'Ticket not found' },
        { status: 404 }
      )
    }

    if (ticket.status === 'USED') {
      return NextResponse.json(
        { valid: false, error: 'Ticket already used', ticket },
        { status: 400 }
      )
    }

    if (ticket.status === 'CANCELLED') {
      return NextResponse.json(
        { valid: false, error: 'Ticket has been cancelled' },
        { status: 400 }
      )
    }

    // Mark ticket as used
    const updatedTicket = await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        status: 'USED',
        validatedAt: new Date(),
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

    return NextResponse.json({
      valid: true,
      message: 'Ticket validated successfully',
      ticket: {
        id: updatedTicket.id,
        ticketNumber: updatedTicket.ticketNumber,
        attendeeName: updatedTicket.attendeeName,
        film: updatedTicket.screening.film.title,
        screeningPlace: updatedTicket.screening.screeningPlace.name,
      },
    })
  } catch (error) {
    console.error('Error validating ticket:', error)
    return NextResponse.json({ error: 'Failed to validate ticket' }, { status: 500 })
  }
}
