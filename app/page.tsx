import { Nav } from '@/components/Nav'
import { Hero } from '@/components/Hero'
import { Statement } from '@/components/Statement'
import { Sizes } from '@/components/Sizes'
import { RoomLab } from '@/components/RoomLab'
import { Work } from '@/components/Work'
import { RoomCheck } from '@/components/RoomCheck'
import { Call } from '@/components/Call'
import { Footer } from '@/components/Footer'

export default function Page() {
  return (
    <>
      <Nav />
      <main><Hero /><Statement /><Sizes /><RoomLab /><Work /><RoomCheck /><Call /></main>
      <Footer />
    </>
  )
}
