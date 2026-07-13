import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Car, Clock, MapPin, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTrip } from '../api/tripApi'
import { bookRide } from '../api/rideApi'
import Button from '../components/Button'

// EV car image from Unsplash
const EV_IMG = 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200&q=80&auto=format&fit=crop'

const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: true }) : '—'

import usePageTitle from '../hooks/usePageTitle'

export default function BookRidePage() {
  usePageTitle('Book Ride')
  const { id: tripId } = useParams()
  const navigate = useNavigate()
  const [trip, setTrip]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [notes, setNotes]     = useState('')

  useEffect(() => {
    getTrip(tripId)
      .then((r) => setTrip(r.data))
      .catch(() => { toast.error('Trip not found'); navigate('/dashboard') })
      .finally(() => setLoading(false))
  }, [tripId, navigate])

  const handleBook = async () => {
    setBooking(true)
    try {
      const res = await bookRide({ tripId: Number(tripId), notes })
      toast.success('Ride booked!')
      navigate(`/rides/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally { setBooking(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Book EV Ride</h1>
          <p className="text-xs text-gray-400 mt-0.5">Premium electric vehicle, assigned instantly</p>
        </div>
      </div>

      {/* Hero image */}
      <div className="relative rounded-2xl overflow-hidden h-44">
        <img src={EV_IMG} alt="EV Car" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 p-5">
          <p className="text-white font-bold text-3xl">{fmtTime(trip.recommendedDeparture)}</p>
          <p className="text-gray-300 text-xs mt-0.5">Your pickup time</p>
        </div>
      </div>

      {/* Trip summary */}
      <div className="bg-white rounded-xl border border-gray-100 p-5"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400">Flight departs</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">{fmtTime(trip.flightDateTime)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Drive time</p>
            <p className="font-bold text-gray-900 text-sm mt-0.5">
              {trip.travelTimeMinutes ? `${trip.travelTimeMinutes} min` : '—'}
            </p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-2">
          <MapPin size={13} className="text-blue-500 shrink-0" />
          <p className="text-xs text-gray-600 truncate">{trip.pickupAddress}</p>
        </div>
      </div>

      {/* Steps */}
      <div className="bg-white rounded-xl border border-gray-100 p-5"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">What happens next</p>
        <div className="space-y-3.5">
          {[
            { n: '01', title: 'Driver assigned',  desc: 'A nearby EV driver picked instantly' },
            { n: '02', title: 'OTP generated',    desc: 'For secure pickup verification' },
            { n: '03', title: 'Track in real time', desc: 'Assigned → En Route → Arrived' },
          ].map(({ n, title, desc }) => (
            <div key={n} className="flex items-start gap-3">
              <span className="text-xs font-bold text-blue-400 font-mono bg-blue-50
                px-1.5 py-0.5 rounded shrink-0 mt-0.5">{n}</span>
              <div>
                <p className="text-sm font-semibold text-gray-800">{title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-white rounded-xl border border-gray-100 p-4"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
          Notes for driver (optional)
        </label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Large suitcase, gate B..."
          rows={2}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm
            text-gray-700 placeholder:text-gray-300 outline-none resize-none
            focus:ring-2 focus:ring-gray-900" />
      </div>

      <div className="pb-6">
        <Button onClick={handleBook} loading={booking}
          className="w-full bg-gray-900 hover:bg-gray-800 rounded-xl py-3">
          <Car size={15} />Confirm Booking
        </Button>
      </div>
    </div>
  )
}
