import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  PlaneTakeoff, Car, ChevronRight, CheckCircle,
  Clock, AlertTriangle, Navigation, Upload, ArrowRight
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { listTickets } from '../api/ticketApi'
import { listRides } from '../api/rideApi'

// Reliable airport image — Unsplash CDN with correct access token format
const HERO_IMG = 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=80'

const STATUS_CONFIG = {
  CONFIRMED:         { label: 'Confirmed',    icon: CheckCircle,   color: 'text-emerald-600', bg: 'bg-emerald-50' },
  PENDING_REVIEW:    { label: 'Needs Review', icon: Clock,         color: 'text-amber-600',   bg: 'bg-amber-50' },
  PROCESSING_FAILED: { label: 'Manual Entry', icon: AlertTriangle, color: 'text-red-500',     bg: 'bg-red-50' },
}

const HOW_IT_WORKS = [
  {
    step: '01', title: 'Upload Ticket',
    desc: 'PDF or photo — OCR extracts flight details instantly.',
    img: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=600&q=80',
    color: 'bg-blue-600',
  },
  {
    step: '02', title: 'Plan Journey',
    desc: 'Enter your address. We calculate your exact departure time.',
    img: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=600&q=80',
    color: 'bg-violet-600',
  },
  {
    step: '03', title: 'Book EV Ride',
    desc: 'Driver assigned instantly. OTP + email confirmation sent.',
    img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=600&q=80',
    color: 'bg-emerald-600',
  },
]

const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: true }) : '—'

import usePageTitle from '../hooks/usePageTitle'

export default function DashboardPage() {
  usePageTitle('Dashboard')
  const user    = useAuthStore((s) => s.user)
  const [tickets, setTickets] = useState([])
  const [rides,   setRides]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([listTickets(), listRides()])
      .then(([tRes, rRes]) => { setTickets(tRes.data); setRides(rRes.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const archivedRideFlights = new Set(
    rides
      .filter((r) => ['COMPLETED', 'CANCELLED'].includes(r.status))
      .map((r) => r.flightNumber)
      .filter(Boolean)
  )

  const activeTickets = tickets.filter(
    (t) => !(t.status === 'CONFIRMED' && t.flightNumber && archivedRideFlights.has(t.flightNumber))
  )

  const total       = activeTickets.length
  const pending     = activeTickets.filter((t) => t.status === 'PENDING_REVIEW').length
  const activeRides = rides.filter((r) => !['CANCELLED','COMPLETED'].includes(r.status)).length
  const firstName   = user?.fullName?.split(' ')[0] || 'Traveler'
  const isEmpty     = activeTickets.length === 0 && !loading

  return (
    <div className="flex flex-col gap-7">

      {/* Hero banner with airport image */}
      <div className="relative rounded-2xl overflow-hidden" style={{ minHeight: 180 }}>
        <img src={HERO_IMG} alt="Airport"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/50 to-black/10" />
        <div className="relative z-10 p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-white/60 text-sm font-medium">Welcome back</p>
            <h1 className="text-white text-2xl font-bold mt-0.5">{firstName}</h1>
            <p className="text-white/60 text-sm mt-1">
              {isEmpty ? 'Upload your first ticket to get started.' : "Here's your travel overview."}
            </p>
          </div>
          <Link to="/upload"
            className="flex items-center gap-2 bg-white text-gray-900 hover:bg-gray-100
              text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shrink-0
              w-fit">
            <Upload size={14} />
            Upload Ticket
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Tickets',      value: total,       accent: '#2563eb' },
          { label: 'Needs Review', value: pending,     accent: '#d97706' },
          { label: 'Active Rides', value: activeRides, accent: '#059669' },
        ].map(({ label, value, accent }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400 font-medium mt-0.5">{label}</p>
            <div className="mt-2.5 h-[3px] rounded-full w-7" style={{ background: accent }} />
          </div>
        ))}
      </div>

      {isEmpty ? (
        /* Empty state with visual cards */
        <div className="flex flex-col gap-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">How it works</p>
          <div className="grid sm:grid-cols-3 gap-3">
            {HOW_IT_WORKS.map(({ step, title, desc, img, color }) => (
              <div key={step} className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <div className="relative h-32 overflow-hidden">
                  <img src={img} alt={title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30" />
                  <span className={`absolute top-3 left-3 text-white text-xs font-bold
                    font-mono px-2 py-0.5 rounded-md ${color}`}>
                    {step}
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-gray-800 text-sm">{title}</p>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="relative rounded-2xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1526632839500-6e0f6e8c80e5?auto=format&fit=crop&w=1400&q=80"
              alt="EV car" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/85" />
            <div className="relative z-10 p-7 flex flex-col sm:flex-row items-center
              justify-between gap-4">
              <div>
                <p className="text-white font-semibold text-lg">Ready for your first trip?</p>
                <p className="text-gray-400 text-sm mt-0.5">
                  Upload a boarding pass and we'll handle the rest.
                </p>
              </div>
              <Link to="/upload"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500
                  text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shrink-0">
                Get Started
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Tickets */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recent Tickets</p>
              <Link to="/upload" className="text-xs text-blue-600 hover:underline font-medium">+ Add</Link>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden"
              style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              {loading ? (
                <div className="py-10 text-center text-sm text-gray-400">Loading...</div>
              ) : (
                <ul>
                  {activeTickets.map((ticket, i) => {
                    const cfg = STATUS_CONFIG[ticket.status] ?? STATUS_CONFIG.PENDING_REVIEW
                    const Icon = cfg.icon
                    const isConfirmed = ticket.status === 'CONFIRMED'
                    return (
                      <li key={ticket.id}
                        className={i < activeTickets.length - 1 ? 'border-b border-gray-50' : ''}>
                        <Link
                          to={isConfirmed ? `/tickets/${ticket.id}` : `/tickets/${ticket.id}/confirm`}
                          className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors group">
                          <div className="w-9 h-9 rounded-lg bg-gray-900 flex items-center justify-center shrink-0">
                            <PlaneTakeoff size={15} className="text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-900 text-sm">
                                {ticket.flightNumber || 'Unknown'}
                              </span>
                              {ticket.departureAirport && ticket.arrivalAirport && (
                                <span className="text-xs text-gray-400 font-mono">
                                  {ticket.departureAirport} — {ticket.arrivalAirport}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {ticket.departureDate || 'Date pending'}
                              {ticket.departureTime ? ` · ${ticket.departureTime}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`flex items-center gap-1 text-xs font-medium
                              px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                              <Icon size={10} />{cfg.label}
                            </span>
                            <ChevronRight size={14}
                              className="text-gray-300 group-hover:text-gray-500 transition-colors" />
                          </div>
                        </Link>
                        {isConfirmed && (
                          <div className="px-5 pb-3.5 -mt-1">
                            <Link to={`/tickets/${ticket.id}/plan`}
                              className="inline-flex items-center gap-1.5 text-xs text-blue-600
                                hover:text-blue-800 font-medium">
                              <Navigation size={11} />Plan journey
                            </Link>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Active rides */}
          {activeRides > 0 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Rides</p>
                <Link to="/history" className="text-xs text-blue-600 hover:underline font-medium">View all</Link>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                {rides.filter((r) => !['CANCELLED','COMPLETED'].includes(r.status))
                  .map((ride, i, arr) => (
                    <Link key={ride.id} to={`/rides/${ride.id}`}
                      className={`flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors group
                        ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
                      <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                        <Car size={15} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {ride.flightNumber || 'Flight'} · {ride.departureAirport || '—'}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">Pickup at {fmtTime(ride.scheduledPickup)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                          {ride.status}
                        </span>
                        <ChevronRight size={14} className="text-gray-300 group-hover:text-gray-500" />
                      </div>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
