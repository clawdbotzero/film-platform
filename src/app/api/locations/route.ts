import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

// GET /api/locations - List all locations
export async function GET() {
  try {
    const locations = await prisma.location.findMany({
      include: {
        screeningPlaces: true,
        screenings: {
          where: { status: { in: ['OPEN', 'SCHEDULED'] } },
          take: 5,
          orderBy: { startTime: 'asc' },
        },
      },
      orderBy: { city: 'asc' },
    })

    return NextResponse.json(locations)
  } catch (error) {
    console.error('Error fetching locations:', error)
    return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
  }
}

// POST /api/locations - Create a new location (platform admin only)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || session.user.role !== 'PLATFORM_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { name, city, state, country, address, adminEmail } = body

    // Find or create admin user
    let adminId = null
    if (adminEmail) {
      const admin = await prisma.user.findUnique({
        where: { email: adminEmail },
      })
      if (admin) {
        // Update role if needed
        if (admin.role !== 'LOCATION_ADMIN') {
          await prisma.user.update({
            where: { id: admin.id },
            data: { role: 'LOCATION_ADMIN' },
          })
        }
        adminId = admin.id
      }
    }

    const location = await prisma.location.create({
      data: {
        name,
        city,
        state,
        country: country || 'India',
        address,
        adminId,
      },
    })

    return NextResponse.json(location)
  } catch (error) {
    console.error('Error creating location:', error)
    return NextResponse.json({ error: 'Failed to create location' }, { status: 500 })
  }
}
