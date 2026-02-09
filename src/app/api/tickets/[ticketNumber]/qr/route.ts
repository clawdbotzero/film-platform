import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { generateQRCode } from '@/lib/qr'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ ticketNumber: string }> }
) {
  try {
    const { ticketNumber } = await params

    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber },
      include: {
        screening: {
          include: {
            film: true,
            location: true,
          },
        },
      },
    })

    if (!ticket) {
      return new NextResponse('Ticket not found', { status: 404 })
    }

    // Create QR code data
    const qrData = JSON.stringify({
      ticketId: ticket.ticketNumber,
      film: ticket.screening.film.title,
      location: ticket.screening.location.name,
      time: ticket.screening.startTime,
      attendee: ticket.attendeeName,
    })

    // Generate QR code as data URL
    const qrCodeDataUrl = await generateQRCode(qrData)

    // Return the QR code image
    return new NextResponse(qrCodeDataUrl, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Error generating QR code:', error)
    return new NextResponse('Failed to generate QR code', { status: 500 })
  }
}
