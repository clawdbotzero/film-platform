import prisma from '@/lib/prisma'
import Link from 'next/link'
import { Film, Clock, Calendar, MapPin } from 'lucide-react'
import { formatDate, formatTime } from '@/lib/utils'

async function getFilms() {
  return prisma.film.findMany({
    where: { status: 'APPROVED' },
    include: {
      organizer: {
        select: { name: true },
      },
      screenings: {
        where: { status: { in: ['OPEN', 'SCHEDULED'] } },
        take: 1,
        orderBy: { startTime: 'asc' },
        include: {
          location: true,
          screeningPlace: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export default async function FilmsPage() {
  const films = await getFilms()

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Film className="h-12 w-12 mx-auto mb-4 text-primary" />
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Browse Films</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover independent films screening near you. All tickets are free!
          </p>
        </div>

        {films.length === 0 ? (
          <div className="text-center py-12">
            <Film className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No films available yet.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {films.map((film) => (
              <Link
                key={film.id}
                href={`/films/${film.id}`}
                className="block rounded-lg border bg-card hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h2 className="font-semibold text-lg leading-tight">{film.title}</h2>
                    <span className="text-xs px-2 py-1 rounded-full bg-muted shrink-0">
                      {film.genre}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {film.description}
                  </p>

                  <div className="text-xs text-muted-foreground space-y-1 mb-4">
                    <p>{film.director} • {film.year}</p>
                    <p>{film.language} • {film.duration} min</p>
                    <p className="text-muted-foreground/70">
                      By {film.organizer.name || 'Unknown'}
                    </p>
                  </div>

                  {film.screenings.length > 0 ? (
                    <div className="bg-muted/30 rounded-md p-3 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(film.screenings[0].startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatTime(film.screenings[0].startTime)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {film.screenings[0].location.name}, {film.screenings[0].location.city}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      No upcoming screenings
                    </p>
                  )}
                </div>

                <div className="px-6 py-3 bg-muted/30 border-t">
                  <span className="text-sm font-medium text-primary">
                    View Details & Book →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
