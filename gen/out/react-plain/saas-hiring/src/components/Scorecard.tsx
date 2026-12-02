import { useState } from 'react'

type Criterion = {
  name: string
  score: number
  evidence: string
  note: string
}

const criteria: Criterion[] = [
  {
    name: 'Reasons about failure modes',
    score: 4,
    evidence:
      '“If the ledger write succeeds but the webhook times out, we retry with the same idempotency key, so the second charge is a no-op rather than a double debit.”',
    note: 'Names the failure, the mechanism, and the outcome. Matches level 4 anchor.',
  },
  {
    name: 'Explains trade-offs plainly',
    score: 3,
    evidence:
      '“A queue adds a moving part, but it means a slow bank API can’t block checkout.”',
    note: 'Clear trade-off; does not quantify the cost of the extra component.',
  },
  {
    name: 'Writes testable code',
    score: 3,
    evidence: 'Submitted 4 unit tests covering the refund path, including partial refunds.',
    note: 'No test for concurrent refunds, which the prompt hinted at.',
  },
  {
    name: 'Communicates with non-engineers',
    score: 2,
    evidence: '“Just tell finance it’s eventually consistent.”',
    note: 'Correct, but would not land with the stated audience. Level 2 anchor.',
  },
]

function Dots({ score }: { score: number }) {
  return (
    <span className="flex gap-1" aria-label={`${score} out of 4`}>
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${i <= score ? 'bg-moss' : 'border border-rule bg-transparent'}`}
        />
      ))}
    </span>
  )
}

export function Scorecard() {
  const [open, setOpen] = useState(0)

  return (
    <div className="relative rounded-sm border border-ink/15 bg-[#fbf9f4] shadow-[0_1px_0_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(40,30,10,0.25)]">
      <div className="flex items-center justify-between border-b border-rule px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-ink-3">
        <span>Screening record</span>
        <span>Backend Eng. · Payments</span>
      </div>

      <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-4">
        <div>
          <p className="font-serif text-2xl leading-tight">Applicant 0412</p>
          <p className="mt-1 text-sm text-ink-3">
            Name, photo, school and employers hidden until you advance.
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-3xl leading-none">
            12<span className="text-base text-ink-3">/16</span>
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-3">rubric total</p>
        </div>
      </div>

      <ul className="border-t border-rule">
        {criteria.map((c, i) => {
          const isOpen = open === i
          return (
            <li key={c.name} className="border-b border-rule last:border-b-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm transition-colors hover:bg-paper-2/60"
              >
                <span className={isOpen ? 'font-medium' : ''}>{c.name}</span>
                <Dots score={c.score} />
              </button>
              {isOpen && (
                <div className="px-5 pb-4">
                  <p className="border-l-2 border-moss pl-3 font-serif text-[15px] italic leading-snug text-ink-2">
                    {c.evidence}
                  </p>
                  <p className="mt-2 pl-3.5 text-xs text-ink-3">{c.note}</p>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 bg-paper-2/50 px-5 py-3">
        <span className="text-xs text-ink-2">Suggested: advance. You decide.</span>
        <div className="flex gap-2">
          <span className="rounded-sm border border-ink/20 px-3 py-1.5 text-xs">Hold</span>
          <span className="rounded-sm bg-ink px-3 py-1.5 text-xs text-paper">Advance to interview</span>
        </div>
      </div>
    </div>
  )
}
