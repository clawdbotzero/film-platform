'use client'

import Link from 'next/link'
import { MapPin, Users, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

interface LocationCardProps {
  location: {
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
      startTime: Date
      film: {
        title: string
      }
    }>
  }
}

export function LocationCard({ location }: LocationCardProps) {
  const upcomingCount = location.screenings.length
  const totalCapacity = location.screeningPlaces.reduce((acc, p) => acc + p.capacity, 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        href={`/locations/${location.id}`}
        className="block p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full bg-primary/10">
            <MapPin className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-1">{location.name}</h3>
            <p className="text-muted-foreground text-sm mb-2">
              {location.city}, {location.state || location.country}
            </p>
            
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{location.screeningPlaces.length} screens</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{upcomingCount} upcoming</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
