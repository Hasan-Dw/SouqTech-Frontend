import { Outlet } from 'react-router-dom'
import { TooltipProvider } from '../ui/tooltip'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { SearchOverlay } from './SearchOverlay'
import { CompareTray } from './CompareTray'
import { ScrollTelemetry } from './ScrollTelemetry'

export function SiteLayout() {
  return (
    <TooltipProvider delayDuration={120}>
      <div className="flex min-h-svh flex-col bg-void">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <SearchOverlay />
        <CompareTray />
        <ScrollTelemetry />
      </div>
    </TooltipProvider>
  )
}
