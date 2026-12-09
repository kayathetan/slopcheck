import { Activity, Workouts } from './Activity'
import { Habits, Mood, Water } from './Daily'
import { Heart } from './Heart'
import { Sleep } from './Sleep'
import { today } from './data'

function App() {
  const hour = new Date().getHours()
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs text-muted">
            {today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
          <h1 className="font-serif text-3xl tracking-tight">Good {part}</h1>
        </div>
        <p className="text-xs text-muted">Sample data · today’s entries save in this browser</p>
      </header>

      <main className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Sleep />
        </div>
        <Heart />
        <div className="grid gap-4 lg:col-span-3 lg:grid-cols-3">
          <Activity />
          <Habits />
          <Mood />
        </div>
        <Water />
        <div className="lg:col-span-2">
          <Workouts />
        </div>
      </main>
    </div>
  )
}

export default App
