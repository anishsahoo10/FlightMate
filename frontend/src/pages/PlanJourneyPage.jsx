import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { MapPin, Clock, PlaneTakeoff, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTicket } from '../api/ticketApi'
import { planJourney } from '../api/tripApi'
import Button from '../components/Button'

// Maps illustration image — reliable Unsplash URL
const MAP_IMG = 'https://images.unsplash.com/photo-1508919801845-fc2ae1bc2a28?auto=format&fit=crop&w=1400&q=80'

import usePageTitle from '../hooks/usePageTitle'

export default function PlanJourneyPage() {
  usePageTitle('Plan Journey')
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [calculating, setCalculating] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm({ defaultValues: { extraBufferMinutes: 30 } })

  useEffect(() => {
    getTicket(ticketId)
      .then((r) => setTicket(r.data))
      .catch(() => toast.error('Could not load ticket'))
      .finally(() => setLoading(false))
  }, [ticketId])

  const onSubmit = async (data) => {
    setCalculating(true)
    try {
      const res = await planJourney({
        ticketId: Number(ticketId),
        pickupAddress: data.pickupAddress,
        extraBufferMinutes: Number(data.extraBufferMinutes),
      })
      toast.success('Departure time calculated.')
      navigate(`/trips/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not plan journey')
    } finally { setCalculating(false) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  const bufferMin = ticket?.flightType === 'INTERNATIONAL' ? 180 : 90

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Plan Journey</h1>
          <p className="text-xs text-gray-400 mt-0.5">We calculate your exact departure time</p>
        </div>
      </div>

      {/* GIF header */}
      <div className="relative rounded-2xl overflow-hidden bg-gray-900 h-36">
        <img src={MAP_IMG} alt="Route map"
          className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 to-transparent" />
        {ticket && (
          <div className="absolute bottom-0 left-0 p-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/30 flex items-center justify-center">
              <PlaneTakeoff size={16} className="text-blue-300" />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">
                {ticket.flightNumber}
                {ticket.departureAirport && ticket.arrivalAirport
                  ? ` · ${ticket.departureAirport} — ${ticket.arrivalAirport}` : ''}
              </p>
              <p className="text-gray-400 text-xs">{ticket.departureDate} at {ticket.departureTime}</p>
            </div>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col gap-5"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pickupAddress"
              className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pickup Location
            </label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input id="pickupAddress" type="text"
                placeholder="e.g. Connaught Place, New Delhi"
                className={`w-full rounded-xl border pl-9 pr-4 py-3 text-sm
                  placeholder:text-gray-300 outline-none transition-all
                  focus:ring-2 focus:ring-gray-900 focus:border-gray-900
                  ${errors.pickupAddress
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'}`}
                {...register('pickupAddress', { required: 'Pickup address is required' })} />
            </div>
            {errors.pickupAddress && (
              <p className="text-xs text-red-500">{errors.pickupAddress.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="extraBufferMinutes"
              className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Extra Buffer
            </label>
            <div className="relative">
              <Clock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <select id="extraBufferMinutes"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-4 py-3 text-sm
                  text-gray-900 outline-none focus:ring-2 focus:ring-gray-900 appearance-none"
                {...register('extraBufferMinutes')}>
                <option value={0}>No extra time</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes (recommended)</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
          </div>

          {/* Formula preview */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Calculation preview
            </p>
            <div className="space-y-2 text-xs">
              {[
                { label: 'Flight time',     val: ticket?.departureTime || '—', dim: false },
                { label: 'Check-in buffer', val: `- ${bufferMin} min`,          dim: true },
                { label: 'Drive time',      val: '- calculated',                dim: true },
                { label: 'Extra buffer',    val: '- selected',                  dim: true },
              ].map(({ label, val, dim }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-gray-400">{label}</span>
                  <span className={dim ? 'text-amber-600 font-medium' : 'text-gray-700 font-medium'}>{val}</span>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold">
                <span className="text-gray-700">Departure</span>
                <span className="text-blue-600">= calculated</span>
              </div>
            </div>
          </div>

          <Button type="submit" loading={isSubmitting || calculating} className="w-full bg-gray-900 hover:bg-gray-800 rounded-xl py-3">
            Calculate Departure Time
          </Button>
        </form>
      </div>
    </div>
  )
}
