import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { formatNumber } from '@/lib/format'

type TrendPoint = { day: string; resolved: number }

type OverviewHeroProps = {
  resolvedToday: number
  delta: number
  trend: TrendPoint[]
  liveAgents: number
  totalAgents: number
}

export function OverviewHero({ resolvedToday, delta, trend, liveAgents, totalAgents }: OverviewHeroProps) {
  const deltaLabel = `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%`

  return (
    <section
      aria-labelledby="hero-heading"
      className="grid gap-8 overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground lg:grid-cols-[1fr_1.2fr] lg:p-8"
    >
      <div className="flex flex-col justify-between gap-8">
        <p className="inline-flex w-fit items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-medium">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-current" />
          </span>
          {liveAgents} of {totalAgents} agents live
        </p>

        <div>
          <h2 id="hero-heading" className="text-sm font-medium opacity-80">
            Inquiries resolved today
          </h2>
          <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
            {formatNumber(resolvedToday)}
          </p>
          <p className="mt-3 text-sm opacity-90">
            <span className="font-semibold">{deltaLabel}</span> compared with yesterday
          </p>
        </div>
      </div>

      <div className="h-48" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="heroResolvedFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.3} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="resolved"
              stroke="currentColor"
              strokeWidth={2}
              fill="url(#heroResolvedFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
