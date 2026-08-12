import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// Bar chart of total volume per day/week. Styled for the dark theme.
export default function VolumeChart({ data, unit }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke="#262d26" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#8b918b', fontSize: 11 }}
          axisLine={{ stroke: '#262d26' }}
          tickLine={false}
          tickFormatter={(v) => (typeof v === 'string' ? v.slice(5) : v)}
        />
        <YAxis
          tick={{ fill: '#8b918b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}${unit || ''}`}
        />
        <Tooltip
          cursor={{ fill: '#1a1f1a' }}
          contentStyle={{
            background: '#141814',
            border: '1px solid #262d26',
            borderRadius: 12,
            color: '#fff',
            fontSize: 12,
          }}
          formatter={(value) => [`${value.toLocaleString()} ${unit || ''}`, 'Volume']}
          labelStyle={{ color: '#a1a7a1', fontWeight: 600 }}
        />
        <Bar dataKey="volume" fill="#c8f542" radius={[6, 6, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}
