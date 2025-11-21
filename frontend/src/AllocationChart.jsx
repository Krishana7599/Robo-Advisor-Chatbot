import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

function AllocationChart({ result }) {
  if (!result) return null;

  const data = result.years.map((age, i) => ({
    age,
    equity: result.equityAllocation[i],
    fixedIncome: result.fixedIncomeAllocation[i]
  }));

  return (
    <div style={{ width: "100%", height: 320, marginTop: 24 }}>
      <h3>Asset Allocation Over Time</h3>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="age"
            label={{ value: "Age", position: "insideBottom", offset: -5 }}
          />
          <YAxis
            domain={[0, 100]}
            label={{ value: "Allocation (%)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="equity"
            name="Equity"
            stackId="1"
            fillOpacity={0.8}
          />
          <Area
            type="monotone"
            dataKey="fixedIncome"
            name="Fixed Income"
            stackId="1"
            fillOpacity={0.6}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default AllocationChart;
