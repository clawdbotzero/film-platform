import prisma from '@/lib/prisma'
import { LocationCard } from '@/components/location-card'
import { MapPin } from 'lucide-react'

async function getLocations() {
  return prisma.location.findMany({
    include: {
      screeningPlaces: true,
      screenings: {
        where: { status: { in: ['OPEN', 'SCHEDULED'] } },
        take: 3,
        orderBy: { startTime: 'asc' },
        include: {
          film: true,
          screeningPlace: true,
        },
      },
    },
    orderBy: { city: 'asc' },
  })
}

export default async function LocationsPage() {
  const locations = await getLocations()

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-primary" />
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Our Locations</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Find film screenings at our venues across the country. Each location has multiple 
            screening rooms and hosts regular indie film events.
          </p>
        </div>

        {locations.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No locations available yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => (
              <LocationCard key={location.id} location={location} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
