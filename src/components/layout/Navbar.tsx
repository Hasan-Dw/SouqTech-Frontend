import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'motion/react'
import { Heart, LogOut, Menu, Search, User, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMarketStore } from '../../store/useMarketStore'
import { useUiStore } from '../../store/useUiStore'
import { roleHome, useAuthStore } from '../../store/useAuthStore'
import { LogoLockup } from '../brand/Logo'
import { Button } from '../ui/button'

const links = [
  { label: 'Marketplace', to: '/products' },
  { label: 'Price index', to: '/compare' },
  { label: 'Device finder', to: '/device-finder' },
  { label: 'Merchants', to: '/merchants' },
  { label: 'Workshops', to: '/workshops' },
]

export function Navbar() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const favorites = useMarketStore((state) => state.favorites.length)
  const menuOpen = useUiStore((state) => state.menuOpen)
  const setMenuOpen = useUiStore((state) => state.setMenuOpen)
  const setSearchOpen = useUiStore((state) => state.setSearchOpen)

  useMotionValueEvent(scrollY, 'change', (value) => setScrolled(value > 24))

  useEffect(() => {
    setMenuOpen(false)
    setAccountOpen(false)
  }, [location.pathname, setMenuOpen])

  useEffect(() => {
    if (!accountOpen) return undefined
    const onPointerDown = (event: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = original
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, setMenuOpen])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500',
        scrolled
          ? 'border-b border-white/10 bg-[#060b14]'
          : location.pathname === '/'
            ? 'border-b border-transparent bg-transparent'
            : 'border-b border-white/10 bg-[#060b14]',
      )}
    >
      <div
        className={cn(
          'container-st flex items-center justify-between gap-6 transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          scrolled ? 'h-[68px]' : 'h-[88px]',
        )}
      >
        <Link to="/" aria-label="SouqTech home" className="shrink-0">
          <LogoLockup compact={scrolled} />
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Primary navigation">
          <ul className="flex items-center gap-0.5">
            {links.map((link, index) => {
              const active = location.pathname === link.to
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onMouseEnter={() => setHovered(index)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(index)}
                    onBlur={() => setHovered(null)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex h-9 items-center rounded-full px-4 font-mono text-[10px] uppercase tracking-[0.13em] transition-colors duration-300',
                      active ? 'text-frost' : 'text-chrome/55 hover:text-frost',
                    )}
                  >
                    {hovered === index && (
                      <motion.span
                        layoutId="nav-hover-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.06]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="group flex h-9 items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-3 text-muted transition-colors hover:border-white/25 hover:text-frost"
            aria-label="Search products"
          >
            <Search size={14} />
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] xl:inline">
              Search
            </span>
            <kbd className="hidden border border-white/12 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.08em] text-muted/70 xl:inline">
              ⌘K
            </kbd>
          </button>

          <Link
            to="/account/favorites"
            aria-label={`Favourites${favorites ? `, ${favorites} saved` : ''}`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:border-white/15 hover:bg-white/[0.04] hover:text-frost"
          >
            <Heart size={15} />
            {favorites > 0 && (
              <motion.span
                key={favorites}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ember px-1 font-mono text-[8px] font-semibold text-void"
              >
                {favorites}
              </motion.span>
            )}
          </Link>

          <div ref={accountRef} className="relative hidden sm:block">
            {token ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-label="Account menu"
                  aria-expanded={accountOpen}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full border transition-colors',
                    accountOpen
                      ? 'border-signal/40 bg-signal/10 text-signal'
                      : 'border-transparent text-muted hover:border-white/15 hover:bg-white/[0.04] hover:text-frost',
                  )}
                >
                  <User size={15} />
                </button>
                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-11 w-52 overflow-hidden border border-white/12 bg-[#0a1120] shadow-[0_18px_50px_-12px_rgba(0,0,0,0.8)]"
                    >
                      <div className="border-b border-white/10 px-4 py-3">
                        <p className="truncate font-display text-[13px] text-frost">
                          {user?.name ?? 'Account'}
                        </p>
                        <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                          {user?.role ?? 'customer'}
                        </p>
                      </div>
                      <Link
                        to={user ? roleHome(user.role) : '/account'}
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-chrome/70 transition-colors hover:bg-white/[0.05] hover:text-frost"
                      >
                        <User size={13} /> Dashboard
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false)
                          logout()
                          navigate('/')
                        }}
                        className="flex w-full items-center gap-2.5 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ember/80 transition-colors hover:bg-ember/[0.08] hover:text-ember"
                      >
                        <LogOut size={13} /> Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                to="/login"
                aria-label="Account access"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:border-white/15 hover:bg-white/[0.04] hover:text-frost"
              >
                <User size={15} />
              </Link>
            )}
          </div>

          <Button asChild size="sm" className="ml-1 hidden xl:inline-flex">
            <Link to="/merchant/dashboard">Sell on SouqTech</Link>
          </Button>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-frost lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      <motion.div
        style={{ scaleX: progress }}
        className="absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-signal via-electric to-ember"
        aria-hidden="true"
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 bottom-0 top-[68px] z-40 overflow-y-auto border-t border-white/10 bg-[#060b14] lg:hidden"
          >
            <div className="container-st flex min-h-full flex-col py-8">
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <span className="eyebrow text-muted">Index / Navigation</span>
                <span className="micro text-signal">05 routes</span>
              </div>
              <ul className="flex flex-col">
                {links.map((link, index) => (
                  <motion.li
                    key={link.to}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + index * 0.055, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-white/8"
                  >
                    <Link
                      to={link.to}
                      className="group flex items-baseline justify-between gap-4 py-5"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.03em] text-frost transition-colors group-hover:text-signal">
                        {link.label}
                      </span>
                      <span className="mono text-[10px] text-muted">
                        0{index + 1}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <Button variant="ghost" onClick={() => { setMenuOpen(false); setSearchOpen(true) }}>
                  <Search size={14} /> Search
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/account/favorites">Favourites {favorites > 0 && `(${favorites})`}</Link>
                </Button>
                {token ? (
                  <>
                    <Button asChild variant="ghost">
                      <Link to={user ? roleHome(user.role) : '/account'} onClick={() => setMenuOpen(false)}>
                        Dashboard
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setMenuOpen(false)
                        logout()
                        navigate('/')
                      }}
                    >
                      <LogOut size={14} /> Sign out
                    </Button>
                  </>
                ) : (
                  <Button asChild variant="ghost">
                    <Link to="/login" onClick={() => setMenuOpen(false)}>Account</Link>
                  </Button>
                )}
                <Button asChild>
                  <Link to="/merchant/dashboard">Sell on SouqTech</Link>
                </Button>
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-5">
                <span className="micro text-muted">Damascus · Aleppo · Latakia</span>
                <span className="micro text-signal">LIVE INDEX</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
