import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { PlaneTakeoff, Calendar, Clock, ArrowLeft, Navigation, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTicket } from '../api/ticketApi'
import Button from '../components/Button'

import usePageTitle from '../hooks/usePageTitle'

export default function TicketDetailPage() {
  usePageTitle('Flight Ticket')
  const { id } = useParams()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTicket(id)
      .then((res) => setTicket(res.data))
      .catch(() => { toast.error('Ticket not found'); navigate('/') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  return (
    <div className="max-w-md mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">Boarding Pass</h1>
      </div>

      {/* Boarding pass card */}
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100"
        style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>

        {/* Top half — dark header */}
        <div className="bg-gray-900 px-6 pt-6 pb-5 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Flight</p>
              <p className="text-2xl font-bold tracking-tight mt-0.5">
                {ticket.flightNumber || '—'}
              </p>
            </div>
            <div className={`text-xs font-semibold px-3 py-1 rounded-full ${
              ticket.flightType === 'INTERNATIONAL'
                ? 'bg-blue-500/20 text-blue-300'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}>
              {ticket.flightType || 'DOMESTIC'}
            </div>
          </div>

          {/* Route */}
          <div className="flex items-center gap-3 mt-2">
            <div className="text-center">
              <p className="text-3xl font-bold">{ticket.departureAirport || '???'}</p>
              <p className="text-xs text-gray-400 mt-0.5">Departure</p>
            </div>
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full border-t border-dashed border-gray-600 relative">
                <div className="absolute -top-2 left-1/2 -translate-x-1/2
                  bg-gray-900 px-2">
                  <PlaneTakeoff size={14} className="text-gray-400" />
                </div>
              </div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{ticket.arrivalAirport || '???'}</p>
              <p className="text-xs text-gray-400 mt-0.5">Arrival</p>
            </div>
          </div>
        </div>

        {/* Tear line */}
        <div className="relative flex items-center px-4">
          <div className="absolute left-0 w-5 h-5 rounded-full bg-[#f8f9fb]
            border border-gray-100 -translate-x-1/2" />
          <div className="flex-1 border-t-2 border-dashed border-gray-100" />
          <div className="absolute right-0 w-5 h-5 rounded-full bg-[#f8f9fb]
            border border-gray-100 translate-x-1/2" />
        </div>

        {/* Bottom half — details */}
        <div className="px-6 py-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Date</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">
              {ticket.departureDate || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Time</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">
              {ticket.departureTime || '—'}
            </p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Status</p>
            <div className="flex items-center gap-1.5 mt-1">
              <CheckCircle size={13} className="text-emerald-500" />
              <p className="text-sm font-semibold text-emerald-600">Details Confirmed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <Button onClick={() => navigate(`/tickets/${id}/plan`)} className="w-full">
        <Navigation size={15} />
        Plan My Journey
      </Button>
      <Button variant="secondary" onClick={() => navigate('/dashboard')} className="w-full">
        <ArrowLeft size={15} />
        Back to Dashboard
      </Button>
    </div>
  )
}
