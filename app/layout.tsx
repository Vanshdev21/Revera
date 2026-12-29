import type { Metadata, Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import './globals.css'

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona', display: 'swap' })

export const metadata: Metadata = {
  title: 'Revera Designs | Interiors that start with the right sizes',
  description: 'Revera is Niki Kapoor Taneja’s architecture and interior design studio in Delhi. Measure your room, then book a Design on Call.',
  robots: { index: false }, // demo: remove when the site goes live
}
export const viewport: Viewport = { themeColor: '#d9dad8' }

// Runs before first paint: decides on the intro, and keeps Skip working even before React has loaded.
const boot = `(function(){var d=document.documentElement;try{
if(location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('rv_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!(navigator.connection&&navigator.connection.saveData)){d.dataset.intro='1';setTimeout(function(){if(!window.__rv)end()},9000)}
}catch(e){}
function end(){delete d.dataset.intro;try{sessionStorage.setItem('rv_intro','1')}catch(e){}}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-skip]'))end()});
})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  )
}
