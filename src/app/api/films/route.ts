import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

// GET /api/films - List all approved films
export async function GET() {
  try {
    const films = await prisma.film.findMany({
      where: { status: 'APPROVED' },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        screenings: {
          include: {
            location: true,
            screeningPlace: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(films)
  } catch (error) {
    console.error('Error fetching films:', error)
    return NextResponse.json({ error: 'Failed to fetch films' }, { status: 500 })
  }
}

// POST /api/films - Create a new film (organizer only)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || !['ORGANIZER', 'LOCATION_ADMIN', 'PLATFORM_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { title, description, duration, genre, language, director, year, trailerUrl } = body

    const film = await prisma.film.create({
      data: {
        title,
        description,
        duration: parseInt(duration),
        genre,
        language,
        director,
        year: parseInt(year),
        trailerUrl,
        organizerId: session.user.id,
        status: 'APPROVED', // Auto-approve for now, can be changed to PENDING
      },
    })

    return NextResponse.json(film)
  } catch (error) {
    console.error('Error creating film:', error)
    return NextResponse.json({ error: 'Failed to create film' }, { status: 500 })
  }
}
