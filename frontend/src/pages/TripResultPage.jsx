import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { PlaneTakeoff, MapPin, Clock, Car, ArrowLeft, Navigation, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTrip } from '../api/tripApi'
import Button from '../components/Button'
import RouteMap from '../components/RouteMap'

const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: true }) : '—'
const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString('en-IN', {
  weekday: 'long', day: 'numeric', month: 'long' }) : '—'

import usePageTitle from '../hooks/usePageTitle'

export default function TripResultPage() {
  usePageTitle('Journey Plan')
  const { id } = useParams()
  const navigate = useNavigate()
  const [trip, setTrip]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTrip(id)
      .then((r) => setTrip(r.data))
      .catch(() => { toast.error('Trip not found'); navigate('/dashboard') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  const airportCoords = getAirportCoords(trip.departureAirport)
  const hasMap        = trip.pickupLat != null && trip.pickupLng != null && airportCoords

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Journey Plan</h1>
          <p className="text-xs text-gray-400 mt-0.5">Your recommended departure</p>
        </div>
      </div>

      {/* Hero — departure time card */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden relative"
        style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.15)' }}>
        {/* Subtle top-right glow */}
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <div className="p-6 relative z-10">
          <p className="text-gray-400 text-xs uppercase tracking-wider font-medium">Leave by</p>
          <p className="text-white text-6xl font-bold tracking-tight mt-1">
            {fmtTime(trip.recommendedDeparture)}
          </p>
          <p className="text-gray-400 text-sm mt-1.5">{fmtDate(trip.recommendedDeparture)}</p>

          {/* Route */}
          <div className="mt-5 flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: 'rgba(255,255,255,0.07)' }}>
            <div className="text-center flex-1">
              <p className="text-white text-xl font-bold">{trip.departureAirport || '???'}</p>
              <p className="text-gray-500 text-xs mt-0.5">From</p>
            </div>
            <div className="flex-1 border-t border-dashed border-gray-600 relative">
              <PlaneTakeoff size={12} className="absolute -top-2 left-1/2 -translate-x-1/2 text-gray-500" />
            </div>
            <div className="text-center flex-1">
              <p className="text-white text-xl font-bold">{trip.arrivalAirport || '???'}</p>
              <p className="text-gray-500 text-xs mt-0.5">To</p>
            </div>
          </div>
        </div>
      </div>

      {trip.travelTimeEstimated && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <AlertTriangle size={15} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-800">
            Travel time estimated at 60 min — route could not be calculated.
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Drive time', value: trip.travelTimeMinutes ? `${trip.travelTimeMinutes} min` : '—', icon: Clock },
          { label: 'Distance',   value: trip.distanceKm ? `${trip.distanceKm} km` : '—', icon: Navigation },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3"
            style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center">
              <Icon size={16} className="text-gray-500" />
            </div>
            <div>
              <p className="text-xs text-gray-400">{label}</p>
              <p className="font-bold text-gray-900 text-sm mt-0.5">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown */}
      <div className="bg-white rounded-xl border border-gray-100 p-5"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
          How we calculated this
        </p>
        <div className="space-y-2.5">
          {[
            { label: 'Flight departure',  value: fmtTime(trip.flightDateTime),              color: 'text-gray-800' },
            { label: `${trip.flightType === 'INTERNATIONAL' ? 'Intl' : 'Domestic'} check-in`,
                                          value: `- ${trip.reportingBufferMinutes} min`,    color: 'text-amber-600' },
            { label: 'Drive to airport',  value: `- ${trip.travelTimeMinutes ?? '?'} min`,  color: 'text-amber-600' },
            { label: 'Extra buffer',      value: `- ${trip.extraBufferMinutes} min`,         color: 'text-amber-600' },
          ].map(({ label, value, color }) => (
            <div key={label}
              className="flex justify-between items-center text-sm border-b border-gray-50 pb-2.5 last:border-0 last:pb-0">
              <span className="text-gray-400">{label}</span>
              <span className={`font-medium ${color}`}>{value}</span>
            </div>
          ))}
          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
            <span className="font-semibold text-gray-800 text-sm">Departure</span>
            <span className="font-bold text-blue-600 text-xl">{fmtTime(trip.recommendedDeparture)}</span>
          </div>
        </div>
      </div>

      {/* Pickup */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <MapPin size={15} className="text-blue-500" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-gray-400">Pickup from</p>
          <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{trip.pickupAddress}</p>
        </div>
      </div>

      {/* Map */}
      {hasMap && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Route to Airport</p>
          <RouteMap
            pickupLat={trip.pickupLat} pickupLng={trip.pickupLng}
            airportLat={airportCoords[1]} airportLng={airportCoords[0]}
            pickupLabel={trip.pickupAddress}
            airportLabel={`${trip.departureAirport} Airport`}
            routeGeometry={trip.routeGeometry} />
        </div>
      )}

      <div className="flex flex-col gap-2.5 pb-6">
        <Link to={`/tickets/${trip.ticketId}/plan`}>
          <Button variant="secondary" className="w-full rounded-xl py-2.5">
            <Navigation size={14} />Recalculate
          </Button>
        </Link>
        <Button onClick={() => navigate(`/trips/${id}/book-ride`)}
          className="w-full bg-gray-900 hover:bg-gray-800 rounded-xl py-2.5">
          <Car size={14} />Schedule EV Ride
        </Button>
      </div>
    </div>
  )
}

function getAirportCoords(code) {
  const airports = {
    DEL:[77.0889,28.5562],BOM:[72.8679,19.0896],MAA:[80.1694,12.9900],
    BLR:[77.7063,13.1986],HYD:[78.4298,17.2403],CCU:[88.4469,22.6531],
    COK:[76.3708,10.1520],AMD:[72.6347,23.0772],PNQ:[73.9197,18.5822],
    GOI:[73.8313,15.3808],JAI:[75.8122,26.8243],LKO:[80.8893,26.7606],
    PAT:[85.0880,25.5913],IXC:[76.7885,30.6735],ATQ:[74.7973,31.7096],
    SXR:[74.7742,33.9871],GAU:[85.5328,26.1053],BBI:[85.8178,20.2444],
    VTZ:[83.2244,17.7212],TRV:[76.9201,8.4821],TRZ:[78.7093,10.7654],
    NAG:[79.0472,21.0922],IXM:[78.0934,9.8345],IXB:[88.3286,26.6812],
    IDR:[75.8011,22.7218],BDQ:[73.2263,22.3362],GWL:[78.2278,26.2933],
    DXB:[55.3644,25.2532],SIN:[103.9915,1.3644],KUL:[101.7098,2.7456],
    BKK:[100.7472,13.6900],LHR:[-0.4543,51.4775],CDG:[2.5479,49.0097],
    JFK:[-73.7789,40.6413],CMB:[79.8841,7.1803],KTM:[85.3592,27.6966],
  }
  return code ? airports[code.toUpperCase()] || null : null
}
