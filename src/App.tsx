import { About } from './components/About'
import { BookCall } from './components/BookCall'
import { ChatSupport } from './components/ChatSupport'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { FAQ } from './components/FAQ'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { PortfolioSamples } from './components/PortfolioSamples'
import { Rating } from './components/Rating'
import { ResumeModal } from './components/ResumeModal'
import { Services } from './components/Services'
import { Skills } from './components/Skills'
import { Tools } from './components/Tools'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <PortfolioSamples />
        <Skills />
        <Experience />
        <Tools />
        <Rating />
        <FAQ />
        <BookCall />
        <Contact />
      </main>
      <Footer />
      <ResumeModal />
      <ChatSupport />
    </>
  )
}
