import LivePanel from './components/LivePanel'
import { CopyCommand, Faq, Features, Footer, HowItWorks, Incident, Nav, Pricing, Stats } from './components/Sections'

function App() {
  return (
    <>
      <Nav />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-16 pb-20 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-28">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-mute">API uptime monitoring</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl">
              Your API broke at 03:12.
              <span className="block text-mute">You knew at 03:12.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink-2 leading-relaxed">
              Lastping sends real requests to your endpoints from 18 regions, checks the response is actually right,
              and pages the right person when it isn't. Configure it in a YAML file that ships with your code.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#pricing" className="rounded-md bg-ink px-5 py-2.5 font-medium text-paper hover:bg-ink-2">
                Start monitoring free
              </a>
              <CopyCommand cmd="npx lastping init" />
            </div>
            <p className="mt-4 text-sm text-mute">Free for 10 monitors. No card required.</p>
          </div>
          <LivePanel />
        </section>
        <Stats />
        <HowItWorks />
        <Features />
        <Incident />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </>
  )
}

export default App
