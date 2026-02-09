'use client'

import Link from 'next/link'
import { Calendar, Clock, MapPin, Ticket } from 'lucide-react'
import { motion } from 'framer-motion'
import { formatDate, formatTime } from '@/lib/utils'

interface ScreeningCardProps {
  screening: {
    id: string
    startTime: Date
    endTime: Date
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
    }
    screeningPlace: {
      id: string
      name: string
      capacity: number
    }
    tickets: Array<{ id: string }>
  }
}

export function ScreeningCard({ screening }: ScreeningCardProps) {
  const availableSeats = screening.screeningPlace.capacity - screening.tickets.length
  const isSoldOut = availableSeats <= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="block p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow h-full">
        {/* Film Info */}
        <div className="mb-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <Link href={`/films/${screening.film.id}`}>
              <h3 className="font-semibold text-lg hover:text-primary transition-colors">
                {screening.film.title}
              </h3>
            </Link>
            <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground whitespace-nowrap">
              {screening.film.genre}
            </span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {screening.film.description}
          </p>
          <p className="text-xs text-muted-foreground">
            {screening.film.director} • {screening.film.year} • {screening.film.language}
          </p>
        </div>

        {/* Screening Details */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(screening.startTime)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{formatTime(screening.startTime)} ({screening.film.duration} min)</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <Link href={`/locations/${screening.location.id}`} className="hover:text-primary">
              {screening.location.name}, {screening.location.city}
            </Link>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Ticket className="h-4 w-4" />
            <span>
              {isSoldOut ? (
                <span className="text-destructive">Sold Out</span>
              ) : (
                <span className="text-green-600">{availableSeats} seats available</span>
              )}
            </span>
          </div>
        </div>

        {/* Book Button */}
        <div className="mt-4 pt-4 border-t">
          <Link
            href={`/screenings/${screening.id}`}
            className={`block w-full text-center py-2 rounded-md font-medium transition-colors ${
              isSoldOut
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            {isSoldOut ? 'Sold Out' : 'Book Free Ticket'}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
