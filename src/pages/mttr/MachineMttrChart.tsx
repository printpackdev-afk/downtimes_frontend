
import {
  ResponsiveContainer,
  // LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Area,
  ComposedChart,
} from "recharts";

interface IgetMTTRfromLast7Days {
  machine_name: string;
  mttrFromlastDays: number[];
}

interface Props {
  machine: IgetMTTRfromLast7Days;
}

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remaining = Math.round(minutes % 60);

  return hours > 0
    ? `${hours}h ${remaining}m`
    : `${remaining} min`;
};

export const MachineMttrChart = ({ machine }: Props) => {

  const data = machine.mttrFromlastDays.map((mttr, index) => ({
    day: `Day ${index + 1}`,
    mttr,
  }));

  const average =
    data.length > 0
      ? data.reduce((sum, item) => sum + item.mttr, 0) / data.length
      : 0;

  const latest = data[data.length - 1]?.mttr ?? 0;

  const difference = latest - average;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Header */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">

        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {machine.machine_name}
          </h3>

          <p className="text-sm text-slate-500">
            Mean time to repair · Last 7 days
          </p>
        </div>

        <span className={`rounded-lg px-3 py-1 text-xs font-bold ${
          difference > 0
            ? "bg-red-100 text-red-700"
            : "bg-emerald-100 text-emerald-700"
        }`}>
          {difference > 0 ? "Above average" : "At or below average"}
        </span>

      </div>

      {/* Statistics */}
      <div className="mb-5 grid grid-cols-2 gap-3">

        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">7-day average</p>
          <p className="mt-1 text-xl font-bold text-slate-800">
            {formatMinutes(average)}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">Latest MTTR</p>
          <p className="mt-1 text-xl font-bold text-slate-800">
            {formatMinutes(latest)}
          </p>
        </div>

      </div>

      {/* Chart */}
      <div className="h-64 w-full">

        <ResponsiveContainer width="100%" height="100%">

          <ComposedChart
            data={data}
            margin={{ top: 10, right: 12, left: -15, bottom: 0 }}
          >

            <defs>
              <linearGradient
                id={`mttr-${machine.machine_name.replace(/\W/g, "")}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="day"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value}m`}
            />

            <Tooltip
              formatter={(value) => [
                formatMinutes(Number(value)),
                "MTTR"
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 15px rgba(0,0,0,0.08)"
              }}
            />

            <ReferenceLine
              y={average}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              label={{
                value: "Average",
                position: "insideTopRight",
                fill: "#d97706",
                fontSize: 11
              }}
            />

            <Area
              type="monotone"
              dataKey="mttr"
              stroke="none"
              fill={`url(#mttr-${machine.machine_name.replace(/\W/g, "")})`}
            />

            <Line
              type="monotone"
              dataKey="mttr"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: "#2563eb",
                strokeWidth: 2,
                stroke: "#fff"
              }}
              activeDot={{
                r: 7,
                strokeWidth: 3,
                stroke: "#bfdbfe"
              }}
            />

          </ComposedChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
};
