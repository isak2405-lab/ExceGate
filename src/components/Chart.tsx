import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export function Chart({ data, dataKey = "price", color = "#3b82f6" }: { data: any[]; dataKey?: string; color?: string; }) {
  if (!data || data.length === 0) {
    return <div className="h-64 w-full flex items-center justify-center text-slate-600 font-mono text-[10px] uppercase tracking-widest border border-dashed border-slate-800 rounded-lg">AWAITING DATA STREAM...</div>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          <XAxis 
            dataKey="time" 
            tickFormatter={(time) => {
              try { return format(new Date(time), 'HH:mm:ss'); } catch { return ''; }
            }}
            stroke="#475569"
            fontSize={10}
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            domain={['auto', 'auto']}
            stroke="#475569"
            fontSize={10}
            tickFormatter={(val) => val.toFixed(4)}
            width={60}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0F0F12', border: '1px solid #1e293b', borderRadius: '8px', fontFamily: 'monospace', fontSize: '12px', color: '#cbd5e1' }}
            itemStyle={{ color: '#f8fafc' }}
            labelFormatter={(label) => {
              try { return format(new Date(label), 'HH:mm:ss'); } catch { return label; }
            }}
          />
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color, stroke: '#000', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
