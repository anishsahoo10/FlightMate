import { Link, useNavigate, useLocation } from 'react-router-dom'
import { PlaneTakeoff, Upload, LayoutDashboard, History, LogOut } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload',    label: 'Upload',    icon: Upload },
  { to: '/history',   label: 'History',   icon: History },
]

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate  = useNavigate()
  const location  = useLocation()

  const handleLogout = () => {
    logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() || 'U'

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40"
      style={{ boxShadow: '0 1px 0 rgba(0,0,0,0.04)' }}>
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-6">

        {/* Brand */}
        <Link to="/dashboard" className="flex items-center gap-2 shrink-0 group">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center
            group-hover:bg-blue-700 transition-colors">
            <PlaneTakeoff size={14} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 tracking-tight text-[15px]">FlightMate</span>
        </Link>

        {/* Center nav */}
        <nav className="hidden sm:flex items-center gap-0.5 flex-1 justify-center">
          {navLinks.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to
            return (
              <Link key={to} to={to}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg
                  text-[13px] font-medium transition-colors
                  ${active
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                  }`}>
                <Icon size={13} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Right — avatar + logout */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center
              text-white text-xs font-bold">
              {initials}
            </div>
            <span className="text-sm text-gray-600 font-medium">
              {user?.fullName?.split(' ')[0] || user?.email?.split('@')[0]}
            </span>
          </div>
          <button onClick={handleLogout} title="Logout"
            className="flex items-center gap-1.5 text-[13px] text-gray-400 hover:text-red-500
              transition-colors px-2 py-1.5 rounded-lg hover:bg-red-50">
            <LogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div className="sm:hidden border-t border-gray-100 flex">
        {navLinks.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to
          return (
            <Link key={to} to={to}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition-colors
                ${active ? 'text-blue-600' : 'text-gray-400'}`}>
              <Icon size={17} />
              {label}
            </Link>
          )
        })}
      </div>
    </header>
  )
}
