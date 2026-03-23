import { useState } from 'react'
import { motion } from 'framer-motion'
import { mockPredictions } from '../../lib/mockData'
import { cn } from '../../lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const departments = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Psychiatry']
const hours = Array.from({ length: 10 }, (_, i) => `${i + 8}:00`)

function getLoadColor(load: number): string {
  if (load >= 85) return '#EF4444'
  if (load >= 70) return '#F59E0B'
  if (load >= 50) return '#00C9A7'
  return '#22C55E'
}

function getLoadBg(load: number): string {
  if (load >= 85) return 'bg-red-500'
  if (load >= 70) return 'bg-yellow-400'
  if (load >= 50) return 'bg-[#00C9A7]'
  return 'bg-green-400'
}

export default function AdminPredictions() {
  const [selectedDept, setSelectedDept] = useState('All')

  // Generate heatmap data: 7 days × 10 hours × departments
  const heatmapData = Array.from({ length: 7 }, (_, dayIdx) => {
    const date = new Date()
    date.setDate(date.getDate() + dayIdx)
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      hours: hours.map(h => ({
        hour: h,
        load: Math.floor(Math.random() * 50) + 30 + (h === '10:00' || h === '11:00' || h === '15:00' ? 20 : 0)
      }))
    }
  })

  const forecastData = departments.map(dept => ({
    dept: dept.slice(0, 5),
    predicted: Math.floor(Math.random() * 40) + 50,
    capacity: 100
  }))

  const alerts = forecastData.filter(d => d.predicted >= 80)

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">ML Demand Predictions</h1>
          <p className="text-sm text-[var(--muted)]">7-day forecast powered by Prophet time series model · 94% accuracy</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--muted)] bg-[var(--card)] border border-[var(--border)] px-3 py-2 rounded-lg">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Model last trained: 2 hrs ago
        </div>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="glass-card p-4 border-l-4 border-red-400">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚨</span>
            <div>
              <p className="font-semibold text-[var(--text)]">High Load Alert</p>
              <p className="text-sm text-[var(--muted)]">
                {alerts.map(a => a.dept).join(', ')} departments predicted to exceed 80% capacity in the next 7 days.
                Consider adding additional staff or extending hours.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Heatmap */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--text)]">7-Day Load Heatmap</h2>
          <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-400" /> Low</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#00C9A7]" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-yellow-400" /> High</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500" /> Critical</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="text-left py-2 px-2 text-[var(--muted)] font-medium w-32">Date</th>
                {hours.map(h => <th key={h} className="py-2 px-1 text-[var(--muted)] font-medium text-center">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {heatmapData.map((day, i) => (
                <tr key={i}>
                  <td className="py-1 px-2 text-[var(--text)] font-medium whitespace-nowrap">{day.date}</td>
                  {day.hours.map((cell, j) => (
                    <td key={j} className="py-1 px-1">
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: (i * 10 + j) * 0.005 }}
                        className={cn('w-full h-8 rounded flex items-center justify-center text-white font-bold text-[10px] cursor-pointer hover:scale-110 transition-transform', getLoadBg(cell.load))}
                        title={`${cell.load}% load`}>
                        {cell.load}%
                      </motion.div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Department forecast */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Department Forecast (Next 24hrs)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={forecastData} barSize={28}>
              <XAxis dataKey="dept" tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--muted)' }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`${v}%`, 'Predicted Load']} />
              <Bar dataKey="predicted" radius={[4, 4, 0, 0]} name="Predicted Load">
                {forecastData.map((entry, i) => (
                  <Cell key={i} fill={getLoadColor(entry.predicted)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Model info */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-[var(--text)] mb-4">Model Information</h2>
          <div className="space-y-4">
            {[
              { label: 'Algorithm', value: 'Facebook Prophet + LSTM Ensemble' },
              { label: 'Training Data', value: '24 months historical records' },
              { label: 'Features', value: 'Day, time, department, season, holidays' },
              { label: 'Accuracy (MAE)', value: '94.2%' },
              { label: 'Forecast Horizon', value: '7 days ahead' },
              { label: 'Update Frequency', value: 'Every 2 hours' }
            ].map(item => (
              <div key={item.label} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                <span className="text-sm text-[var(--muted)]">{item.label}</span>
                <span className="text-sm font-medium text-[var(--text)]">{item.value}</span>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full gradient-btn py-2.5 text-sm font-medium">
            📄 Download Weekly Forecast Report
          </button>
        </div>
      </div>
    </div>
  )
}
