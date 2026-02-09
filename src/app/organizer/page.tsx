'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Film, Calendar, Users, Plus, Ticket, Clock, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDate, formatTime } from '@/lib/utils'

interface FilmData {
  id: string
  title: string
  description: string
  duration: number
  genre: string
  year: number
  status: string
  createdAt: string
  screenings: Array<{
    id: string
    startTime: string
    tickets: Array<{ id: string }>
    location: {
      name: string
      city: string
    }
  }>
}

interface Stats {
  totalFilms: number
  totalScreenings: number
  totalTickets: number
}

export default function OrganizerDashboard() {
  const { data: session, status } = useSession()
  const [films, setFilms] = useState<FilmData[]>([])
  const [stats, setStats] = useState<Stats>({ totalFilms: 0, totalScreenings: 0, totalTickets: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'authenticated') {
      fetchFilms()
    }
  }, [status])

  const fetchFilms = async () => {
    try {
      const res = await fetch('/api/films')
      const data = await res.json()

      if (res.ok) {
        setFilms(data)
        
        // Calculate stats
        const totalScreenings = data.reduce((acc: number, film: FilmData) => acc + film.screenings.length, 0)
        const totalTickets = data.reduce(
          (acc: number, film: FilmData) =>
            acc + film.screenings.reduce((sAcc: number, s) => sAcc + s.tickets.length, 0),
          0
        )
        setStats({
          totalFilms: data.length,
          totalScreenings,
          totalTickets,
        })
      }
    } catch (error) {
      console.error('Error fetching films:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Film className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Film className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to access the organizer dashboard.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Organizer Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {session?.user?.name}</p>
          </div>
          <Link
            href="/submit-film"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Submit Film
          </Link>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Film className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Total Films</span>
            </div>
            <p className="text-3xl font-bold">{stats.totalFilms}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Screenings</span>
            </div>
            <p className="text-3xl font-bold">{stats.totalScreenings}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Ticket className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Tickets Booked</span>
            </div>
            <p className="text-3xl font-bold">{stats.totalTickets}</p>
          </motion.div>
        </div>

        {/* Films List */}
        <div className="rounded-lg border bg-card">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Your Films</h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-muted-foreground">
              Loading films...
            </div>
          ) : films.length === 0 ? (
            <div className="p-6 text-center">
              <Film className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">You haven&apos;t submitted any films yet.</p>
              <Link
                href="/submit-film"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Submit Your First Film
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {films.map((film) => (
                <div key={film.id} className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{film.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {film.genre} • {film.duration} min • {film.year}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      film.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700'
                        : film.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {film.status}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {film.description}
                  </p>

                  {film.screenings.length > 0 && (
                    <div className="bg-muted/30 rounded-md p-4">
                      <p className="text-sm font-medium mb-2">Upcoming Screenings</p>
                      <div className="space-y-2">
                        {film.screenings.map((screening) => (
                          <div key={screening.id} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>{formatDate(screening.startTime)}</span>
                              <Clock className="h-4 w-4 text-muted-foreground ml-2" />
                              <span>{formatTime(screening.startTime)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">
                                {screening.location.name}, {screening.location.city}
                              </span>
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Users className="h-3 w-3" />
                                {screening.tickets.length}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
