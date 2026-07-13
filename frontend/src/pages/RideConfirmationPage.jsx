import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Car, MapPin, Phone, ArrowLeft, XCircle, CheckCircle, Star, Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { getRide, cancelRide, updateStatus } from '../api/rideApi'
import Button from '../components/Button'
import ConfirmModal from '../components/ConfirmModal'
import usePageTitle from '../hooks/usePageTitle'

const EV_IMG  = 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1400&q=80'
const STEPS   = ['ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'COMPLETED']
const STATUS_LABEL = {
  ASSIGNED:  'Driver Assigned',
  EN_ROUTE:  'Driver En Route',
  ARRIVED:   'Driver Arrived',
  COMPLETED: 'Trip Completed',
  CANCELLED: 'Cancelled',
}

const fmtTime = (dt) => dt ? new Date(dt).toLocaleTimeString('en-IN', {
  hour: '2-digit', minute: '2-digit', hour12: true }) : '—'

export default function RideConfirmationPage() {
  usePageTitle('Ride Confirmation')
  const { id } = useParams()
  const navigate = useNavigate()
  const [ride, setRide]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [advancing, setAdvancing]   = useState(false)
  const [showCancel, setShowCancel] = useState(false)
  const [otpCopied, setOtpCopied]   = useState(false)

  useEffect(() => {
    getRide(id)
      .then((r) => setRide(r.data))
      .catch(() => { toast.error('Booking not found'); navigate('/dashboard') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleCancel = async () => {
    setShowCancel(false)
    setCancelling(true)
    try {
      const r = await cancelRide(id)
      setRide(r.data)
      toast.success('Ride cancelled')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed')
    } finally { setCancelling(false) }
  }

  const handleAdvance = async () => {
    const idx = STEPS.indexOf(ride.status)
    if (idx < 0 || idx >= STEPS.length - 1) return
    setAdvancing(true)
    try { const r = await updateStatus(id, STEPS[idx + 1]); setRide(r.data) }
    catch { toast.error('Update failed') }
    finally { setAdvancing(false) }
  }

  const handleCopyOtp = () => {
    navigator.clipboard.writeText(ride.pickupOtp).then(() => {
      setOtpCopied(true)
      toast.success('OTP copied!')
      setTimeout(() => setOtpCopied(false), 2000)
    })
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  const isCancelled = ride.status === 'CANCELLED'
  const isCompleted = ride.status === 'COMPLETED'
  const currentStep = STEPS.indexOf(ride.status)
  const canAdvance  = !isCancelled && !isCompleted && STEPS.includes(ride.status)

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      {/* Cancel confirmation modal */}
      <ConfirmModal
        open={showCancel}
        title="Cancel this ride?"
        message="Your driver will be released and the booking will be removed from your dashboard."
        confirmLabel="Yes, cancel ride"
        cancelLabel="Keep ride"
        danger
        onConfirm={handleCancel}
        onCancel={() => setShowCancel(false)}
      />

      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Booking #{ride.id}</h1>
          <p className="text-xs text-gray-400 mt-0.5">{STATUS_LABEL[ride.status] || ride.status}</p>
        </div>
      </div>

      {/* Hero */}
      {isCancelled ? (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl p-5">
          <XCircle size={22} className="text-red-500 shrink-0" />
          <div>
            <p className="font-bold text-red-700">Booking Cancelled</p>
            <p className="text-xs text-red-400 mt-0.5">This ride has been cancelled</p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-2xl overflow-hidden bg-gray-900"
          style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.15)', minHeight: 160 }}>
          {ride.status === 'EN_ROUTE' && (
            <img src={EV_IMG} alt="En route"
              className="absolute inset-0 w-full h-full object-cover opacity-20" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent pointer-events-none" />
          <div className="relative z-10 p-6">
            <p className="text-gray-400 text-xs uppercase tracking-wider">Pickup at</p>
            <p className="text-white text-5xl font-bold tracking-tight mt-1">{fmtTime(ride.scheduledPickup)}</p>
            <div className="flex gap-3 mt-4">
              <div className="rounded-lg px-3 py-2 text-xs" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <p className="text-gray-400">Flight</p>
                <p className="text-white font-semibold mt-0.5">{ride.flightNumber || '—'} · {ride.departureAirport || '—'}</p>
              </div>
              <div className="rounded-lg px-3 py-2 text-xs" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <p className="text-gray-400">Departs</p>
                <p className="text-white font-semibold mt-0.5">{fmtTime(ride.flightDateTime)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress tracker */}
      {!isCancelled && (
        <div className="bg-white rounded-xl border border-gray-100 p-5"
          style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Progress</p>
          <div className="flex items-start">
            {STEPS.map((step, i) => {
              const done    = i <= currentStep
              const current = i === currentStep
              return (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                      ${done ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400'}
                      ${current ? 'ring-4 ring-gray-200' : ''}`}>
                      {done && !current ? '✓' : i + 1}
                    </div>
                    <p className={`text-xs mt-1.5 text-center w-16 leading-tight
                      ${done ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                      {STATUS_LABEL[step]?.split(' ').slice(-1)[0]}
                    </p>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 mb-5 ${i < currentStep ? 'bg-gray-900' : 'bg-gray-100'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Driver card */}
      {ride.driverName && !isCancelled && (
        <div className="bg-white rounded-xl border border-gray-100 p-5"
          style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div className="flex items-center gap-4">
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(ride.driverName)}&background=111827&color=fff&size=80&bold=true`}
              alt={ride.driverName}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
            <div className="flex-1">
              <p className="font-bold text-gray-900">{ride.driverName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Star size={11} className="text-amber-400 fill-amber-400" />
                <span className="text-xs text-gray-500">{ride.driverRating?.toFixed(1)}</span>
                <span className="text-gray-200 mx-1">·</span>
                <span className="text-xs text-gray-500">{ride.vehicleColor} {ride.vehicleModel}</span>
              </div>
            </div>
            {ride.driverPhone && (
              <a href={`tel:${ride.driverPhone}`}
                className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100
                  flex items-center justify-center hover:bg-gray-100 transition-colors">
                <Phone size={14} className="text-gray-600" />
              </a>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
            <span className="text-xs text-gray-400">License plate</span>
            <span className="text-xs font-bold text-gray-700 font-mono tracking-widest">
              {ride.licensePlate}
            </span>
          </div>
        </div>
      )}

      {/* OTP with copy button */}
      {ride.pickupOtp && !isCancelled && (
        <div className="bg-gray-900 rounded-2xl p-6 relative"
          style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
          <p className="text-gray-400 text-xs uppercase tracking-wider font-medium text-center mb-3">
            Pickup OTP
          </p>
          <p className="text-white text-5xl font-bold tracking-[0.3em] font-mono text-center">
            {ride.pickupOtp}
          </p>
          <p className="text-gray-500 text-xs mt-3 text-center">Share with your driver at pickup</p>
          <button
            onClick={handleCopyOtp}
            className="absolute top-4 right-4 flex items-center gap-1.5 text-xs
              text-gray-400 hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-white/10"
            aria-label="Copy OTP"
          >
            {otpCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            {otpCopied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}

      {/* Pickup address */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
          <MapPin size={14} className="text-blue-500" />
        </div>
        <p className="text-sm text-gray-700 truncate">{ride.pickupAddress}</p>
      </div>

      {/* Demo controls */}
      {canAdvance && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-400 font-medium mb-2">Demo — simulate next status</p>
          <Button variant="secondary" onClick={handleAdvance} loading={advancing} className="w-full">
            Advance: {STATUS_LABEL[STEPS[currentStep + 1]]}
          </Button>
        </div>
      )}

      {isCompleted && (
        <div className="flex items-center gap-2.5 bg-emerald-50 rounded-xl p-4 border border-emerald-100">
          <CheckCircle size={16} className="text-emerald-500" />
          <p className="text-sm font-medium text-emerald-700">Trip completed. Have a great flight!</p>
        </div>
      )}

      <div className="flex flex-col gap-2.5 pb-6">
        {!isCancelled && !isCompleted && (
          <Button
            variant="danger"
            onClick={() => setShowCancel(true)}
            loading={cancelling}
            className="w-full rounded-xl py-2.5">
            <XCircle size={14} />Cancel Ride
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate('/dashboard')} className="w-full rounded-xl py-2.5">
          Back to Dashboard
        </Button>
      </div>
    </div>
  )
}
