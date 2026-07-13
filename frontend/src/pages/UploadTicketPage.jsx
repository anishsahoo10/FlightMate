import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Loader2, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import FileDropzone from '../components/FileDropzone'
import Button from '../components/Button'
import { uploadTicket } from '../api/ticketApi'

// Reliable plane animation — using a public domain airport image instead of GIF
// (GIFs from Giphy block hotlinking in production — use a static image instead)
const PLANE_IMG = 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?auto=format&fit=crop&w=1400&q=80'

import usePageTitle from '../hooks/usePageTitle'

export default function UploadTicketPage() {
  usePageTitle('Upload Ticket')
  const navigate = useNavigate()
  const [file, setFile]       = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)

  const handleUpload = async () => {
    if (!file) { toast.error('Select a file first'); return }
    setUploading(true)
    setProgress(0)
    try {
      const res = await uploadTicket(file, setProgress)
      toast.success('Details extracted — please review.')
      navigate(`/tickets/${res.data.id}/confirm`)
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Upload failed')
    } finally { setUploading(false) }
  }

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900">Upload Ticket</h1>
          <p className="text-xs text-gray-400 mt-0.5">PDF, JPG or PNG — max 10 MB</p>
        </div>
      </div>

      {/* Visual header */}
      <div className="relative rounded-2xl overflow-hidden bg-gray-900 h-40">
        <img src={PLANE_IMG} alt="Airport"
          className="absolute inset-0 w-full h-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
        <div className="absolute bottom-0 left-0 p-5">
          <p className="text-white font-semibold">Smart ticket scanning</p>
          <p className="text-gray-400 text-xs mt-0.5">
            OCR reads your boarding pass — no manual typing needed
          </p>
        </div>
      </div>

      {/* Drop zone card */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col gap-4"
        style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <FileDropzone onFile={setFile} disabled={uploading} />

        {uploading && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <Loader2 size={11} className="animate-spin" />
                Extracting flight details...
              </span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <Button onClick={handleUpload} loading={uploading} disabled={!file || uploading} className="w-full">
          <Upload size={15} />
          {uploading ? 'Processing...' : 'Upload & Extract Details'}
        </Button>
      </div>

      {/* Supported formats */}
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Supported formats</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { format: 'PDF', desc: 'Airline app exports — best accuracy' },
            { format: 'JPG / PNG', desc: 'Photos of boarding pass' },
            { format: 'WebP', desc: 'Screenshots from any device' },
            { format: 'Manual',  desc: 'Fill in details yourself if needed' },
          ].map(({ format, desc }) => (
            <div key={format} className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-700">{format}</p>
                <p className="text-xs text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
