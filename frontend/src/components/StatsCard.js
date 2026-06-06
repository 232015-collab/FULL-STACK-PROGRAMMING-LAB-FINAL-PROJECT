'use client';

import React from 'react';

export default function StatsCard({
  title = '',
  value = 0,
  description = '',
  icon: IconComponent,
  trend = null, // e.g. { type: 'up'|'down', value: '12%' }
  color = 'blue' // blue, green, amber, rose
}) {
  const colorMap = {
    blue: 'from-blue-500/10 to-indigo-500/5 text-blue-400 border-blue-500/20 icon-bg-blue-500/15',
    green: 'from-emerald-500/10 to-teal-500/5 text-emerald-400 border-emerald-500/20 icon-bg-emerald-500/15',
    amber: 'from-amber-500/10 to-orange-500/5 text-amber-400 border-amber-500/20 icon-bg-amber-500/15',
    rose: 'from-rose-500/10 to-pink-500/5 text-rose-400 border-rose-500/20 icon-bg-rose-500/15'
  };

  const selectedColor = colorMap[color] || colorMap.blue;

  return (
    <div className={`p-6 bg-gradient-to-br ${selectedColor.split(' ')[0]} ${selectedColor.split(' ')[1]} border ${selectedColor.split(' ')[2]} rounded-2xl shadow-lg hover:shadow-2xl hover:border-slate-700/50 transition-all duration-300 flex items-start justify-between group`}>
      <div className="flex-1 min-w-0">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
          {title}
        </span>
        <h3 className="text-3xl font-extrabold text-slate-100 tracking-tight group-hover:scale-[1.02] origin-left transition-all duration-300">
          {value}
        </h3>
        <p className="text-xs text-slate-400 mt-2 font-medium">
          {description}
        </p>
        
        {trend && (
          <div className="flex items-center gap-1 mt-2.5">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              trend.type === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
            }`}>
              {trend.type === 'up' ? '▲' : '▼'} {trend.value}
            </span>
            <span className="text-[9px] text-slate-500 font-semibold uppercase">Vs last month</span>
          </div>
        )}
      </div>

      {IconComponent && (
        <div className={`p-3.5 rounded-xl border border-white/5 transition-all duration-300 group-hover:rotate-6 bg-slate-950/45 ${
          color === 'blue' ? 'text-blue-400' :
          color === 'green' ? 'text-emerald-400' :
          color === 'amber' ? 'text-amber-400' :
          'text-rose-400'
        }`}>
          <IconComponent className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
