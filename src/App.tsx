import { About } from './components/About'
import { ChatSupport } from './components/ChatSupport'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Rating } from './components/Rating'
import { ResumeModal } from './components/ResumeModal'
import { Services } from './components/Services'
import { Skills } from './components/Skills'
import { Tools } from './components/Tools'
import { WelcomeVoice } from './components/WelcomeVoice'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <Skills />
        <Experience />
        <Tools />
        <Rating />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <ResumeModal />
      <ChatSupport />
      <WelcomeVoice />
    </>
  )
}
