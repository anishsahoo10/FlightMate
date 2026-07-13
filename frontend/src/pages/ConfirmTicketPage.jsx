import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft, AlertTriangle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTicket, confirmTicket } from '../api/ticketApi'
import InputField from '../components/InputField'
import Button from '../components/Button'

import usePageTitle from '../hooks/usePageTitle'

export default function ConfirmTicketPage() {
  usePageTitle('Review Ticket')
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [ticket, setTicket] = useState(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  useEffect(() => {
    getTicket(id)
      .then((res) => {
        setTicket(res.data)
        reset({
          flightNumber:     res.data.flightNumber || '',
          departureDate:    res.data.departureDate || '',
          departureTime:    res.data.departureTime || '',
          departureAirport: res.data.departureAirport || '',
          arrivalAirport:   res.data.arrivalAirport || '',
          flightType:       res.data.flightType || 'DOMESTIC',
        })
      })
      .catch(() => toast.error('Could not load ticket'))
      .finally(() => setLoading(false))
  }, [id, reset])

  const onSubmit = async (data) => {
    try {
      await confirmTicket(id, data)
      toast.success('Flight details saved.')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Confirmation failed')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-sm text-gray-400">Loading...</div>
  )

  const ocrFailed = ticket?.status === 'PROCESSING_FAILED'

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Review Flight Details</h1>
          <p className="text-xs text-gray-400 mt-0.5">Correct anything that looks wrong</p>
        </div>
      </div>

      {/* Status banner */}
      {ocrFailed ? (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-sm text-amber-800">
            OCR could not read your ticket. Please fill in the details manually.
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <CheckCircle size={16} className="text-emerald-500 mt-0.5 shrink-0" />
          <p className="text-sm text-emerald-800">
            Details extracted. Review and confirm before proceeding.
          </p>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-xl border border-gray-100 p-6"
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <InputField id="flightNumber" label="Flight Number" placeholder="e.g. AI302"
              registration={register('flightNumber', { required: 'Required' })}
              error={errors.flightNumber} />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="flightType" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                Type
              </label>
              <select id="flightType"
                className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900
                  outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                {...register('flightType')}>
                <option value="DOMESTIC">Domestic</option>
                <option value="INTERNATIONAL">International</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField id="departureDate" label="Departure Date" type="date"
              registration={register('departureDate', { required: 'Required' })}
              error={errors.departureDate} />
            <InputField id="departureTime" label="Departure Time" type="time"
              registration={register('departureTime', { required: 'Required' })}
              error={errors.departureTime} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField id="departureAirport" label="From (IATA)" placeholder="DEL"
              registration={register('departureAirport', {
                required: 'Required',
                pattern: { value: /^[A-Za-z]{3}$/, message: '3-letter code' },
              })}
              error={errors.departureAirport} />
            <InputField id="arrivalAirport" label="To (IATA)" placeholder="BOM"
              registration={register('arrivalAirport', {
                required: 'Required',
                pattern: { value: /^[A-Za-z]{3}$/, message: '3-letter code' },
              })}
              error={errors.arrivalAirport} />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="button" variant="secondary" onClick={() => navigate('/upload')}
              disabled={isSubmitting} className="flex-1">
              Re-upload
            </Button>
            <Button type="submit" loading={isSubmitting} className="flex-1">
              Confirm Details
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
