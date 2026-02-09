'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { Calendar, Clock, MapPin, Ticket, Users, Loader2, ArrowLeft, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDate, formatTime } from '@/lib/utils'

interface Screening {
  id: string
  startTime: string
  endTime: string
  status: string
  film: {
    id: string
    title: string
    description: string
    duration: number
    genre: string
    language: string
    director: string
    year: number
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
    capacity: number
  }
  availableSeats: number
  totalSeats: number
}

export default function ScreeningBookingPage() {
  const router = useRouter()
  const params = useParams()
  const screeningId = params.id as string

  const [screening, setScreening] = useState<Screening | null>(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Booking form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  })

  useEffect(() => {
    const fetchScreening = async () => {
      try {
        const res = await fetch(`/api/screenings?id=${screeningId}`)
        const data = await res.json()

        if (!res.ok) {
          setError(data.error || 'Screening not found')
          return
        }

        // Handle array response
        const found = Array.isArray(data) ? data.find((s: Screening) => s.id === screeningId) : data
        if (!found) {
          setError('Screening not found')
          return
        }

        setScreening(found)
      } catch {
        setError('Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    fetchScreening()
  }, [screeningId])

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!screening) return

    setBooking(true)
    setError('')

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screeningId: screening.id,
          attendeeName: formData.name,
          attendeeEmail: formData.email,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to book ticket')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/my-tickets?ticket=${data.ticketNumber}`)
      }, 2000)
    } catch {
      setError('Something went wrong')
    } finally {
      setBooking(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading screening details...</p>
        </div>
      </div>
    )
  }

  if (error || !screening) {
    return (
      <div className="min-h-screen py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <Ticket className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Screening not found</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const isSoldOut = screening.availableSeats <= 0
  const isPast = new Date(screening.startTime) < new Date()

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto text-center"
        >
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Ticket Booked!</h1>
          <p className="text-muted-foreground mb-6">
            Your free ticket has been booked successfully. Check your email for confirmation.
          </p>
          <p className="text-sm text-muted-foreground">Redirecting to your tickets...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to screenings
        </Link>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Film Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="rounded-lg border bg-card p-6">
              <h1 className="text-2xl font-bold mb-2">{screening.film.title}</h1>
              <p className="text-muted-foreground mb-4">{screening.film.description}</p>
              
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Director:</span> {screening.film.director}</p>
                <p><span className="font-medium">Year:</span> {screening.film.year}</p>
                <p><span className="font-medium">Genre:</span> {screening.film.genre}</p>
                <p><span className="font-medium">Language:</span> {screening.film.language}</p>
                <p><span className="font-medium">Duration:</span> {screening.film.duration} minutes</p>
              </div>
            </div>
          </motion.div>

          {/* Booking Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="rounded-lg border bg-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <Ticket className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold">Book Free Ticket</h2>
              </div>

              {/* Screening Info */}
              <div className="bg-muted/30 rounded-md p-4 mb-6 space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <span>{formatDate(screening.startTime)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <span>{formatTime(screening.startTime)} ({screening.film.duration} min)</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p>{screening.location.name}</p>
                    <p className="text-sm text-muted-foreground">{screening.location.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span className={isSoldOut ? 'text-red-600' : 'text-green-600'}>
                    {isSoldOut ? 'Sold Out' : `${screening.availableSeats} of ${screening.totalSeats} seats available`}
                  </span>
                </div>
              </div>

              {isSoldOut || isPast ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    {isSoldOut ? 'This screening is fully booked.' : 'This screening has passed.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                      {error}
                    </div>
                  )}

                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1">
                      Your Name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={booking}
                    className="w-full py-3 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {booking ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      <>
                        <Ticket className="h-5 w-5" />
                        Book Free Ticket
                      </>
                    )}
                  </button>

                  <p className="text-xs text-muted-foreground text-center">
                    No account required. You&apos;ll receive a confirmation email with your ticket QR code.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
