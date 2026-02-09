'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { MapPin, Users, Film, Calendar, Plus, Settings, Ticket, CheckCircle, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDate, formatTime } from '@/lib/utils'

interface Location {
  id: string
  name: string
  city: string
  state: string | null
  country: string
  address: string | null
  screeningPlaces: Array<{
    id: string
    name: string
    capacity: number
  }>
  screenings: Array<{
    id: string
    startTime: string
    tickets: Array<{ id: string }>
    film: {
      title: string
    }
  }>
}

interface TicketData {
  id: string
  ticketNumber: string
  attendeeName: string
  attendeeEmail: string
  status: string
  bookedAt: string
  screening: {
    film: {
      title: string
    }
    screeningPlace: {
      name: string
    }
    startTime: string
  }
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const [locations, setLocations] = useState<Location[]>([])
  const [recentTickets, setRecentTickets] = useState<TicketData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'authenticated') {
      fetchData()
    }
  }, [status])

  const fetchData = async () => {
    try {
      const [locationsRes, ticketsRes] = await Promise.all([
        fetch('/api/locations'),
        fetch('/api/tickets'),
      ])

      const locationsData = await locationsRes.json()
      const ticketsData = await ticketsRes.json()

      if (locationsRes.ok) setLocations(locationsData)
      if (ticketsRes.ok) setRecentTickets(ticketsData.slice(0, 10))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Settings className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Settings className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
          <p className="text-muted-foreground mb-6">
            You need admin privileges to access this page.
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

  // Check if user has admin privileges
  if (!['LOCATION_ADMIN', 'PLATFORM_ADMIN'].includes(session?.user?.role || '')) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Settings className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don&apos;t have permission to access this page.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    )
  }

  const totalTickets = locations.reduce(
    (acc, loc) => acc + loc.screenings.reduce((sAcc, s) => sAcc + s.tickets.length, 0),
    0
  )
  const totalCapacity = locations.reduce(
    (acc, loc) => acc + loc.screeningPlaces.reduce((pAcc, p) => pAcc + p.capacity, 0),
    0
  )

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {session?.user?.name}</p>
          </div>
          <Link
            href="/admin/screenings/new"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Schedule Screening
          </Link>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Locations</span>
            </div>
            <p className="text-3xl font-bold">{locations.length}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Film className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Screens</span>
            </div>
            <p className="text-3xl font-bold">
              {locations.reduce((acc, loc) => acc + loc.screeningPlaces.length, 0)}
            </p>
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
            <p className="text-3xl font-bold">{totalTickets}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-lg border bg-card p-6"
          >
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Total Capacity</span>
            </div>
            <p className="text-3xl font-bold">{totalCapacity}</p>
          </motion.div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Locations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-lg border bg-card"
          >
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Your Locations</h2>
            </div>

            {loading ? (
              <div className="p-6 text-center text-muted-foreground">
                Loading...
              </div>
            ) : locations.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No locations found.
              </div>
            ) : (
              <div className="divide-y max-h-96 overflow-y-auto">
                {locations.map((location) => (
                  <div key={location.id} className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-medium">{location.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {location.city}, {location.state || location.country}
                        </p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {location.screeningPlaces.length} screens
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {location.screeningPlaces.map((place) => (
                        <span
                          key={place.id}
                          className="text-xs px-2 py-0.5 rounded bg-muted"
                        >
                          {place.name} ({place.capacity})
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Tickets */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-lg border bg-card"
          >
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Recent Bookings</h2>
            </div>

            {loading ? (
              <div className="p-6 text-center text-muted-foreground">
                Loading...
              </div>
            ) : recentTickets.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No bookings yet.
              </div>
            ) : (
              <div className="divide-y max-h-96 overflow-y-auto">
                {recentTickets.map((ticket) => (
                  <div key={ticket.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{ticket.attendeeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {ticket.screening.film.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {ticket.screening.screeningPlace.name} • {formatDate(ticket.screening.startTime)}
                        </p>
                      </div>
                      <div className="text-right">
                        {ticket.status === 'VALID' ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : ticket.status === 'USED' ? (
                          <CheckCircle className="h-4 w-4 text-blue-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
