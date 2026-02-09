import Link from 'next/link'
import { Film, MapPin, Calendar, ArrowRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import { LocationCard } from '@/components/location-card'
import { ScreeningCard } from '@/components/screening-card'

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
    take: 6,
  })
}

async function getUpcomingScreenings() {
  return prisma.screening.findMany({
    where: { status: { in: ['OPEN', 'SCHEDULED'] } },
    include: {
      film: true,
      location: true,
      screeningPlace: true,
      tickets: true,
    },
    orderBy: { startTime: 'asc' },
    take: 6,
  })
}

async function getFeaturedFilms() {
  return prisma.film.findMany({
    where: { status: 'APPROVED' },
    include: {
      organizer: {
        select: { name: true },
      },
      screenings: {
        take: 1,
        orderBy: { startTime: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 3,
  })
}

export default async function HomePage() {
  const [locations, upcomingScreenings, featuredFilms] = await Promise.all([
    getLocations(),
    getUpcomingScreenings(),
    getFeaturedFilms(),
  ])

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
              Discover Independent Cinema
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Free tickets to indie film screenings in your city. 
              Support emerging filmmakers and experience unique stories.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/locations"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Browse Screenings
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/submit-film"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-6 py-3 text-lg font-medium hover:bg-accent transition-colors"
              >
                Submit Your Film
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <MapPin className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">{locations.length}</div>
              <div className="text-sm text-muted-foreground">Cities</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Film className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">{featuredFilms.length}+</div>
              <div className="text-sm text-muted-foreground">Films</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">{upcomingScreenings.length}</div>
              <div className="text-sm text-muted-foreground">Upcoming Screenings</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Film className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">Free</div>
              <div className="text-sm text-muted-foreground">Tickets</div>
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Our Locations</h2>
            <Link
              href="/locations"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {locations.map((location) => (
              <LocationCard key={location.id} location={location} />
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Screenings Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Upcoming Screenings</h2>
            <Link
              href="/screenings"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingScreenings.map((screening) => (
              <ScreeningCard key={screening.id} screening={screening} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Are You a Filmmaker?
            </h2>
            <p className="text-muted-foreground mb-6">
              Submit your film for screening at our venues across the country. 
              Get your work in front of engaged audiences.
            </p>
            <Link
              href="/submit-film"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Submit Your Film
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
