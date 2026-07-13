import { Component } from 'react'

/**
 * Catches any JavaScript errors in the component tree and shows
 * a friendly recovery screen instead of a blank white page.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unknown error' }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-8 max-w-md w-full text-center"
          style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <span className="text-red-500 text-xl">!</span>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-sm text-gray-400 mb-6">
            An unexpected error occurred. Your data is safe.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => window.location.reload()}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm
                font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Reload page
            </button>
            <button
              onClick={() => { this.setState({ hasError: false }); window.location.href = '/dashboard' }}
              className="flex-1 py-2.5 rounded-xl bg-gray-900 text-white text-sm
                font-medium hover:bg-gray-800 transition-colors">
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }
}
