import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

// Line chart of a metric (e.g. best 1RM) over workout sessions.
export default function ProgressLineChart({ data, dataKey = 'best1RM', unit = 'kg' }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke="#262d26" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#8b918b', fontSize: 11 }}
          axisLine={{ stroke: '#262d26' }}
          tickLine={false}
          tickFormatter={(iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        />
        <YAxis
          tick={{ fill: '#8b918b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          domain={['auto', 'auto']}
          tickFormatter={(v) => `${v}`}
        />
        <Tooltip
          contentStyle={{
            background: '#141814',
            border: '1px solid #262d26',
            borderRadius: 12,
            color: '#fff',
            fontSize: 12,
          }}
          formatter={(value) => [`${value} ${unit}`, 'Best']}
          labelFormatter={(iso) => new Date(iso).toLocaleDateString()}
          labelStyle={{ color: '#a1a7a1', fontWeight: 600 }}
        />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke="#c8f542"
          strokeWidth={2.5}
          dot={{ r: 3, fill: '#c8f542', strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
