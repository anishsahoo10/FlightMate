import { useRef, useState } from 'react'
import { Upload, File, X } from 'lucide-react'

const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_MB   = 10

export default function FileDropzone({ onFile, disabled }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [selected, setSelected] = useState(null)
  const [error, setError]       = useState('')

  const validate = (file) => {
    if (!ACCEPTED.includes(file.type)) return 'Only PDF, JPG, PNG, or WebP files are allowed.'
    if (file.size > MAX_MB * 1024 * 1024) return `Maximum file size is ${MAX_MB} MB.`
    return null
  }

  const handleFile = (file) => {
    const err = validate(file)
    if (err) { setError(err); return }
    setError('')
    setSelected(file)
    onFile(file)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const onInputChange = (e) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const clear = (e) => {
    e.stopPropagation()
    setSelected(null)
    setError('')
    onFile(null)
  }

  return (
    <div>
      <div
        role="button" tabIndex={0} aria-label="Upload flight ticket"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && !disabled && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center gap-2.5
          rounded-xl border-2 border-dashed p-9 text-center
          transition-all select-none
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${dragging
            ? 'border-blue-400 bg-blue-50'
            : selected
              ? 'border-emerald-300 bg-emerald-50'
              : 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50'
          }`}>
        <input ref={inputRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp"
          className="hidden" onChange={onInputChange} disabled={disabled} aria-hidden="true" />

        {selected ? (
          <>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <File size={19} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800 break-all">{selected.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{(selected.size / 1024).toFixed(0)} KB</p>
            </div>
            {!disabled && (
              <button type="button" onClick={clear}
                className="absolute top-3 right-3 text-gray-300 hover:text-red-400 transition-colors"
                aria-label="Remove file">
                <X size={16} />
              </button>
            )}
          </>
        ) : (
          <>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center
              ${dragging ? 'bg-blue-100' : 'bg-gray-100'}`}>
              <Upload size={19} className={dragging ? 'text-blue-500' : 'text-gray-400'} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                Drop your ticket here
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                or <span className="text-blue-600 font-medium">browse files</span>
              </p>
            </div>
            <p className="text-xs text-gray-400">PDF, JPG, PNG, WebP · max 10 MB</p>
          </>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-500">{error}</p>}
    </div>
  )
}
