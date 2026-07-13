/**
 * Simple confirmation modal — replaces window.confirm().
 *
 * Props:
 *   open     {boolean}   — whether the modal is shown
 *   title    {string}    — modal heading
 *   message  {string}    — body text
 *   onConfirm {function} — called when user clicks confirm
 *   onCancel  {function} — called when user dismisses
 *   danger   {boolean}   — makes confirm button red
 */
export default function ConfirmModal({
  open, title, message, onConfirm, onCancel, danger = false,
  confirmLabel = 'Confirm', cancelLabel = 'Cancel',
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog" aria-modal="true" aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 z-10">
        <h2 id="modal-title" className="text-base font-semibold text-gray-900">
          {title}
        </h2>
        {message && (
          <p className="text-sm text-gray-500 mt-2">{message}</p>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200
              text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium
              text-white transition-colors
              ${danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-gray-900 hover:bg-gray-800'
              }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
