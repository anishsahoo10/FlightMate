import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlaneTakeoff, Car, ChevronRight, Clock, CheckCircle, XCircle, Navigation } from 'lucide-react'
import { listRides } from '../api/rideApi'
import { listTrips } from '../api/tripApi'

const RIDE_BADGE = {
  ASSIGNED:  { label: 'Assigned',  color: 'text-blue-600',  bg: 'bg-blue-50' },
  EN_ROUTE:  { label: 'En Route',  color: 'text-amber-600', bg: 'bg-amber-50' },
  ARRIVED:   { label: 'Arrived',   color: 'text-green-600', bg: 'bg-green-50' },
  COMPLETED: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-50' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-500',   bg: 'bg-red-50' },
}

const TRIP_BADGE = {
  PLANNED:        { label: 'No Ride',    color: 'text-gray-500',  bg: 'bg-gray-50' },
  RIDE_SCHEDULED: { label: 'Scheduled',  color: 'text-blue-600',  bg: 'bg-blue-50' },
  COMPLETED:      { label: 'Completed',  color: 'text-green-700', bg: 'bg-green-50' },
  CANCELLED:      { label: 'Cancelled',  color: 'text-red-500',   bg: 'bg-red-50' },
}

const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: true }) : '—'

const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric' }) : '—'

import usePageTitle from '../hooks/usePageTitle'

export default function TripHistoryPage() {
  usePageTitle('History')
  const [rides, setRides]     = useState([])
  const [trips, setTrips]     = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState('rides')

  useEffect(() => {
    Promise.all([listRides(), listTrips()])
      .then(([rRes, tRes]) => { setRides(rRes.data); setTrips(tRes.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">History</h1>
        <p className="text-xs text-gray-400 mt-0.5">All your past and upcoming trips</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
        {[
          { key: 'rides', label: `Rides (${rides.length})`,          icon: Car },
          { key: 'trips', label: `Journey Plans (${trips.length})`,   icon: Navigation },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3
              rounded-lg text-sm font-medium transition-colors
              ${tab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-14 text-sm text-gray-400">Loading...</div>
      ) : tab === 'rides' ? (
        rides.length === 0 ? (
          <Empty icon={Car} title="No rides yet" desc="Your booked EV rides will appear here." />
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            {rides.map((ride, i) => {
              const s = RIDE_BADGE[ride.status] || RIDE_BADGE.ASSIGNED
              return (
                <Link key={ride.id} to={`/rides/${ride.id}`}
                  className={`flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors
                    ${i < rides.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div className="w-9 h-9 rounded-lg bg-gray-900 flex items-center justify-center shrink-0">
                    <Car size={16} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {ride.flightNumber || 'Flight'}
                      {ride.departureAirport ? ` — ${ride.departureAirport}` : ''}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {fmtDate(ride.scheduledPickup)} · {fmtTime(ride.scheduledPickup)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.bg} ${s.color}`}>
                      {s.label}
                    </span>
                    <ChevronRight size={14} className="text-gray-300" />
                  </div>
                </Link>
              )
            })}
          </div>
        )
      ) : (
        trips.length === 0 ? (
          <Empty icon={Navigation} title="No journey plans" desc="Planned journeys will appear here." />
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
            {trips.map((trip, i) => {
              const s = TRIP_BADGE[trip.status] || TRIP_BADGE.PLANNED
              return (
                <Link key={trip.id} to={`/trips/${trip.id}`}
                  className={`flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors
                    ${i < trips.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
                    <PlaneTakeoff size={15} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {trip.flightNumber || 'Flight'}
                      {trip.departureAirport && trip.arrivalAirport
                        ? ` · ${trip.departureAirport} — ${trip.arrivalAirport}` : ''}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Leave by {fmtTime(trip.recommendedDeparture)}
                      {trip.travelTimeMinutes ? ` · ${trip.travelTimeMinutes} min drive` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.bg} ${s.color}`}>
                      {s.label}
                    </span>
                    <ChevronRight size={14} className="text-gray-300" />
                  </div>
                </Link>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}

function Empty({ icon: Icon, title, desc }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 py-14 flex flex-col items-center gap-3 text-center px-4"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      <div className="w-11 h-11 rounded-full bg-gray-50 border border-gray-200
        flex items-center justify-center">
        <Icon size={19} className="text-gray-400" />
      </div>
      <p className="font-medium text-gray-700 text-sm">{title}</p>
      <p className="text-xs text-gray-400 max-w-xs">{desc}</p>
    </div>
  )
}
