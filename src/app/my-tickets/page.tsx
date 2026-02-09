'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Calendar, MapPin, Clock, Ticket } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDate, formatTime } from '@/lib/utils'

interface TicketData {
  id: string
  ticketNumber: string
  attendeeName: string
  status: string
  bookedAt: string
  screening: {
    id: string
    startTime: string
    endTime: string
    film: {
      id: string
      title: string
      description: string
      duration: number
      genre: string
      director: string
    }
    location: {
      id: string
      name: string
      city: string
      address: string | null
    }
    screeningPlace: {
      id: string
      name: string
    }
  }
}

function MyTicketsContent() {
  const searchParams = useSearchParams()
  const ticketNumber = searchParams.get('ticket')
  
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchTickets = async () => {
    try {
      const params = ticketNumber ? `?ticketNumber=${ticketNumber}` : ''
      const res = await fetch(`/api/tickets${params}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to fetch tickets')
        return
      }

      setTickets(Array.isArray(data) ? data : [data])
    } catch {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [ticketNumber])

  if (loading) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <Ticket className="h-16 w-16 mx-auto mb-4 animate-pulse text-primary" />
          <p className="text-muted-foreground">Loading tickets...</p>
        </div>
      </div>
    )
  }

  if (error && !tickets.length) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <Ticket className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    )
  }

  if (!tickets.length) {
    return (
      <div className="min-h-screen py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto text-center"
        >
          <Ticket className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">No tickets found</h1>
          <p className="text-muted-foreground mb-6">
            You haven&apos;t booked any tickets yet. Browse our upcoming screenings to book free tickets!
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Browse Screenings
          </a>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <Ticket className="h-12 w-12 mx-auto mb-4 text-primary" />
          <h1 className="text-3xl font-bold mb-2">My Tickets</h1>
          <p className="text-muted-foreground">
            {tickets.length} ticket{tickets.length > 1 ? 's' : ''} booked
          </p>
        </div>

        <div className="grid gap-6">
          {tickets.map((ticket, index) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-lg border bg-card overflow-hidden"
            >
              <div className="p-6">
                {/* Film Info */}
                <div className="mb-4">
                  <h2 className="text-xl font-bold mb-1">{ticket.screening.film.title}</h2>
                  <p className="text-muted-foreground text-sm">
                    {ticket.screening.film.director} • {ticket.screening.film.genre}
                  </p>
                </div>

                {/* Screening Details */}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{formatDate(ticket.screening.startTime)}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(ticket.screening.startTime)} ({ticket.screening.film.duration} min)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">{ticket.screening.location.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {ticket.screening.location.city}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Ticket Info */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Ticket #</p>
                    <p className="font-mono font-medium">{ticket.ticketNumber}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    ticket.status === 'VALID'
                      ? 'bg-green-100 text-green-700'
                      : ticket.status === 'USED'
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {ticket.status}
                  </div>
                </div>
              </div>

              {/* QR Code Section */}
              <div className="bg-muted/30 p-4 text-center">
                <p className="text-sm text-muted-foreground mb-2">Show this QR code at the venue</p>
                <div className="inline-block bg-white p-4 rounded-lg">
                  <img
                    src={`/api/tickets/${ticket.ticketNumber}/qr`}
                    alt="Ticket QR Code"
                    className="w-48 h-48"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Ticket holder: {ticket.attendeeName}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto text-center">
        <Ticket className="h-16 w-16 mx-auto mb-4 animate-pulse text-primary" />
        <p className="text-muted-foreground">Loading tickets...</p>
      </div>
    </div>
  )
}

export default function MyTicketsPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <MyTicketsContent />
    </Suspense>
  )
}
