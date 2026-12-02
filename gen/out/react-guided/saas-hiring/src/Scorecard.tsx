import { useState } from 'react'

type Criterion = {
  id: string
  name: string
  anchors: [string, string, string, string]
}

const criteria: Criterion[] = [
  {
    id: 'diagnose',
    name: 'Finds the cause before promising a fix',
    anchors: ['Promises a fix blind', 'Asks one vague question', 'Asks the right questions', 'Narrows it to a likely cause'],
  },
  {
    id: 'next',
    name: 'Gives the customer a clear next step',
    anchors: ['No next step', 'Next step is unclear', 'Clear next step', 'Clear step and a fallback'],
  },
  {
    id: 'tone',
    name: 'Calm, plain, owns the problem',
    anchors: ['Defensive or scripted', 'Polite but generic', 'Warm and direct', 'Warm, direct, accountable'],
  },
]

type Decision = 'advance' | 'decline' | null

export function Scorecard() {
  const [scores, setScores] = useState<Record<string, number | null>>({ diagnose: null, next: null, tone: null })
  const [decision, setDecision] = useState<Decision>(null)

  const filled = Object.values(scores).filter((s): s is number => s !== null)
  const complete = filled.length === criteria.length
  const total = filled.reduce((a, b) => a + b, 0)
  const revealed = decision !== null

  function reset() {
    setScores({ diagnose: null, next: null, tone: null })
    setDecision(null)
  }

  return (
    <div className="relative bg-sheet border border-ink/15 shadow-[0_1px_0_#c9d1db,0_18px_40px_-24px_rgba(26,34,56,0.45)]">
      {/* Header strip */}
      <div className="flex items-baseline justify-between gap-4 border-b border-rule px-5 py-3 sm:px-6">
        <p className="text-sm text-ink-soft">
          Support engineer, level II
        </p>
        <p className="text-sm text-ink-soft">You are reviewer 2 of 3</p>
      </div>

      <div className="px-5 pt-5 pb-6 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="wide text-xl font-bold leading-tight">
            Applicant 417
          </h2>
          <p className="text-sm" aria-live="polite">
            <span className="text-ink-soft">Name: </span>
            <span className="redact font-semibold" data-revealed={revealed}>
              {revealed ? 'Dana Okafor' : 'Hidden until you decide'}
            </span>
          </p>
        </div>

        {/* The task and the answer */}
        <div className="mt-4 border-l-4 border-ink/80 pl-4">
          <p className="text-sm text-ink-soft">
            Task, 20 minutes: a customer says exports have failed since Tuesday. Write your first reply.
          </p>
          <blockquote className="mt-2 text-[0.95rem] leading-relaxed">
            “Hi Priya, thanks for flagging this, and sorry it’s been since Tuesday. Two quick checks so I can
            pin it down: <span className="marked">are the failed exports all over 50,000 rows, and did anyone change
            the date filter last week?</span> While I look, you can still pull the data from Reports, Raw
            data, which isn’t affected. I’ll update you by 3pm either way.”
          </blockquote>
        </div>

        {/* Rubric */}
        <fieldset className="mt-6" disabled={revealed}>
          <legend className="text-sm font-semibold">Score against the rubric</legend>
          <ul className="mt-2 divide-y divide-rule border-y border-rule">
            {criteria.map((c) => {
              const value = scores[c.id]
              return (
                <li key={c.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
                  <div>
                    <p className="text-[0.95rem] font-medium leading-snug">{c.name}</p>
                    <p className="text-sm text-ink-soft min-h-[1.4em]">
                      {value ? c.anchors[value - 1] : 'Not scored'}
                    </p>
                  </div>
                  <div className="flex gap-1" role="radiogroup" aria-label={c.name}>
                    {[1, 2, 3, 4].map((n) => {
                      const on = value === n
                      return (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={`${n}: ${c.anchors[n - 1]}`}
                          onClick={() => setScores((s) => ({ ...s, [c.id]: n }))}
                          className={`narrow h-9 w-9 border text-base font-semibold transition-colors disabled:cursor-not-allowed ${
                            on
                              ? 'border-ink bg-ink text-sheet'
                              : 'border-rule bg-sheet text-ink hover:border-ink'
                          }`}
                        >
                          {n}
                        </button>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ul>
        </fieldset>

        {/* Decision */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            <span className="narrow text-2xl font-bold tabular-nums">{total}</span>
            <span className="text-ink-soft"> of 12</span>
          </p>

          {!revealed ? (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!complete}
                onClick={() => setDecision('decline')}
                className="border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink/5 disabled:border-rule disabled:text-ink-soft/60 disabled:hover:bg-transparent"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={!complete}
                onClick={() => setDecision('advance')}
                className="bg-ink px-4 py-2 text-sm font-semibold text-sheet hover:bg-ink/85 disabled:bg-rule disabled:text-ink-soft/70"
              >
                Advance to interview
              </button>
            </div>
          ) : (
            <button type="button" onClick={reset} className="text-sm font-semibold underline underline-offset-4">
              Score it again
            </button>
          )}
        </div>

        <div aria-live="polite">
          {!complete && !revealed && (
            <p className="mt-3 text-sm text-ink-soft">Score all three to decide.</p>
          )}
          {revealed && (
            <div
              className={`mt-4 border-l-4 py-1 pl-4 text-sm ${
                decision === 'advance' ? 'border-pass' : 'border-fail'
              }`}
            >
              <p className="font-semibold">
                {decision === 'advance' ? 'Advanced.' : 'Declined.'} Now you can see who it is.
              </p>
              <p className="mt-1 text-ink-soft">
                Dana spent six years running warehouse operations and has no support title on their CV. A keyword
                filter would have dropped them before anyone read this reply.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
