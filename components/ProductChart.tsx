'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface ProductChartProps {
  data: Array<{
    name: string
    price: number
    [key: string]: any
  }>
}

export function ProductChart({ data }: ProductChartProps) {
  if (!data || data.length === 0) return null

  return (
    <div className="mt-4 w-full">
      <h3 className="text-lg font-semibold mb-2">Product Price Chart</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="price" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
