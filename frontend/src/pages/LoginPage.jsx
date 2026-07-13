import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { PlaneTakeoff, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginUser } from '../api/authApi'
import { useAuthStore } from '../store/authStore'
import usePageTitle from '../hooks/usePageTitle'

const BG_IMAGE = 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=80'

export default function LoginPage() {
  usePageTitle('Sign In')
  const navigate = useNavigate()
  const setAuth  = useAuthStore((s) => s.setAuth)

  // Show session expired message if redirected from a 401
  useEffect(() => {
    if (sessionStorage.getItem('session_expired')) {
      sessionStorage.removeItem('session_expired')
      toast.error('Your session expired. Please sign in again.')
    }
  }, [])

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    try {
      const res = await loginUser(data)
      setAuth(res.data.token, res.data.user)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — airport image */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-end p-12 overflow-hidden">
        <img src={BG_IMAGE} alt="Airport terminal"
          className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center">
              <PlaneTakeoff size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold text-lg tracking-tight">FlightMate</span>
          </div>
          <h2 className="text-white text-3xl font-bold leading-tight max-w-xs">
            Never miss your flight again.
          </h2>
          <p className="text-gray-300 text-sm mt-3 max-w-xs leading-relaxed">
            Upload your ticket, get the optimal departure time, and schedule an EV ride — all in under 3 minutes.
          </p>
          <div className="flex flex-wrap gap-2 mt-5">
            {['OCR Ticket Scan', 'Smart Departure Time', 'EV Ride Booking', 'Email Reminders'].map((f) => (
              <span key={f}
                className="text-xs bg-white/10 backdrop-blur text-white/80 px-3 py-1 rounded-full border border-white/10">
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 bg-white sm:px-12 lg:px-16">
        {/* Mobile brand */}
        <div className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <PlaneTakeoff size={14} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 tracking-tight">FlightMate</span>
        </div>

        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Sign in</h1>
          <p className="text-sm text-gray-400 mt-1.5">Good to have you back</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-5">
            <Field id="email" label="Email" type="email" placeholder="you@example.com"
              reg={register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
              })} error={errors.email} />

            <Field id="password" label="Password" type="password" placeholder="••••••••"
              reg={register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'At least 6 characters' },
              })} error={errors.password} />

            <button type="submit" disabled={isSubmitting}
              className="mt-1 w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800
                text-white text-sm font-semibold py-3 rounded-xl transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <>Sign In <ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-400">
            No account?{' '}
            <Link to="/register" className="text-gray-900 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ id, label, type, placeholder, reg, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {label}
      </label>
      <input id={id} type={type} placeholder={placeholder}
        className={`rounded-xl border px-4 py-3 text-sm text-gray-900
          placeholder:text-gray-300 outline-none transition-all
          focus:ring-2 focus:ring-gray-900 focus:border-gray-900
          ${error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300'}`}
        {...reg} />
      {error && <p className="text-xs text-red-500">{error.message}</p>}
    </div>
  )
}
