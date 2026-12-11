import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_MUTED, CHART_PRIMARY } from '@/lib/data/analytics'

type VolumePoint = { day: string; resolved: number; escalated: number }

const TOOLTIP_STYLE = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  fontSize: 12,
  color: 'var(--card-foreground)',
}

export function VolumeChart({ data }: { data: VolumePoint[] }) {
  return (
    <section
      aria-labelledby="volume-heading"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 lg:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="volume-heading" className="font-semibold">
            Inquiry volume
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Resolved and escalated, last {data.length} days</p>
        </div>
        <ul className="flex items-center gap-4 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            Resolved
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-muted-foreground" />
            Escalated
          </li>
        </ul>
      </header>

      <div className="h-72 w-full" role="img" aria-label="Area chart of resolved and escalated inquiries per day">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="volumeResolvedFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={CHART_PRIMARY} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_PRIMARY} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={CHART_MUTED} strokeOpacity={0.15} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              minTickGap={16}
              tick={{ fill: CHART_MUTED, fontSize: 12 }}
            />
            <YAxis tickLine={false} axisLine={false} width={48} tick={{ fill: CHART_MUTED, fontSize: 12 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Area
              type="monotone"
              dataKey="resolved"
              stroke={CHART_PRIMARY}
              strokeWidth={2}
              fill="url(#volumeResolvedFill)"
            />
            <Area
              type="monotone"
              dataKey="escalated"
              stroke={CHART_MUTED}
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
