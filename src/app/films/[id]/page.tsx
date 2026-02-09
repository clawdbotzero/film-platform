import prisma from '@/lib/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Clock, Calendar, MapPin, ArrowLeft } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/utils'

interface PageProps {
  params: Promise<{ id: string }>
}

async function getFilm(id: string) {
  return prisma.film.findUnique({
    where: { id },
    include: {
      organizer: {
        select: { name: true, email: true },
      },
      screenings: {
        where: { status: { in: ['OPEN', 'SCHEDULED'] } },
        orderBy: { startTime: 'asc' },
        include: {
          location: true,
          screeningPlace: true,
          tickets: true,
        },
      },
    },
  })
}

export default async function FilmDetailPage({ params }: PageProps) {
  const { id } = await params
  const film = await getFilm(id)

  if (!film) {
    notFound()
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/films"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to films
        </Link>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Film Info */}
          <div className="md:col-span-2">
            <div className="rounded-lg border bg-card p-6">
              <h1 className="text-3xl font-bold mb-4">{film.title}</h1>

              <div className="flex flex-wrap gap-2 mb-6">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                  {film.genre}
                </span>
                <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
                  {film.language}
                </span>
                <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm">
                  {film.year}
                </span>
                <span className="px-3 py-1 rounded-full bg-muted text-muted-foreground text-sm flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {film.duration} min
                </span>
              </div>

              <p className="text-lg mb-6">{film.description}</p>

              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Director</p>
                  <p className="font-medium">{film.director}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Filmmaker</p>
                  <p className="font-medium">{film.organizer.name || 'Unknown'}</p>
                </div>
              </div>

              {film.trailerUrl && (
                <div className="mb-6">
                  <a
                    href={film.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline"
                  >
                    Watch Trailer →
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div>
            <div className="rounded-lg border bg-card p-6 sticky top-24">
              <h2 className="font-semibold text-lg mb-4">Upcoming Screenings</h2>

              {film.screenings.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No upcoming screenings scheduled.
                </p>
              ) : (
                <div className="space-y-4">
                  {film.screenings.map((screening) => (
                    <div key={screening.id} className="bg-muted/30 rounded-md p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{formatDate(screening.startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatTime(screening.startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {screening.location.name}, {screening.location.city}
                        </span>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <span className={`text-sm font-medium ${
                          (screening.screeningPlace.capacity - screening.tickets.length) > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {(screening.screeningPlace.capacity - screening.tickets.length) > 0 
                            ? `${screening.screeningPlace.capacity - screening.tickets.length} seats available` 
                            : 'Sold Out'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
