import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { PlaneTakeoff, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { registerUser } from '../api/authApi'

const BG_IMAGE = 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1400&q=80'

import usePageTitle from '../hooks/usePageTitle'

export default function RegisterPage() {
  usePageTitle('Create Account')
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm()
  const password = watch('password')

  const onSubmit = async (data) => {
    try {
      const { confirmPassword, ...payload } = data
      await registerUser(payload)
      toast.success('Account created!')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — image */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-end p-12 overflow-hidden">
        <img src={BG_IMAGE} alt="EV vehicle" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center">
              <PlaneTakeoff size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold text-lg">FlightMate</span>
          </div>
          <h2 className="text-white text-3xl font-bold leading-tight max-w-xs">
            Your airport ride, sorted.
          </h2>
          <p className="text-gray-300 text-sm mt-3 max-w-xs leading-relaxed">
            Join thousands of business travelers who never stress about airport timing again.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            {[
              'Scan ticket with OCR — no typing needed',
              'AI-calculated departure time',
              'Premium EV fleet, assigned instantly',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-white/80">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 bg-white sm:px-12 lg:px-16 overflow-y-auto">
        <div className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <PlaneTakeoff size={14} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900">FlightMate</span>
        </div>

        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Create account</h1>
          <p className="text-sm text-gray-400 mt-1.5">Free forever. No credit card needed.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 flex flex-col gap-4">
            <Field id="fullName" label="Full Name" type="text" placeholder="Jane Smith"
              reg={register('fullName', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })}
              error={errors.fullName} />
            <Field id="email" label="Email" type="email" placeholder="you@example.com"
              reg={register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
              })} error={errors.email} />
            <Field id="password" label="Password" type="password" placeholder="Min. 8 characters"
              reg={register('password', { required: 'Required', minLength: { value: 8, message: 'At least 8 chars' } })}
              error={errors.password} />
            <Field id="confirmPassword" label="Confirm Password" type="password" placeholder="••••••••"
              reg={register('confirmPassword', {
                required: 'Please confirm',
                validate: (v) => v === password || 'Passwords do not match',
              })} error={errors.confirmPassword} />

            <button type="submit" disabled={isSubmitting}
              className="mt-2 w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800
                text-white text-sm font-semibold py-3 rounded-xl transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <>Create Account <ArrowRight size={15} /></>}
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-gray-900 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ id, label, type, placeholder, reg, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</label>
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
