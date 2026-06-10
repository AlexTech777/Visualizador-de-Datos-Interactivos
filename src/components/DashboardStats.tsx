import React from 'react';
import { Dataset, ColumnInfo } from '../types';
import { TrendingUp, Award, BarChart2, Hash, Layers } from 'lucide-react';

interface DashboardStatsProps {
  dataset: Dataset;
  xAxisKey: string;
  yAxisKey: string;
}

export default function DashboardStats({ dataset, xAxisKey, yAxisKey }: DashboardStatsProps) {
  const { rows, columns } = dataset;

  if (rows.length === 0) return null;

  // Find info about the active Y axis column (default to numeric if possible)
  const yColumn = columns.find(c => c.key === yAxisKey) || columns.find(c => c.type === 'number');
  const xColumn = columns.find(c => c.key === xAxisKey);

  const numericCols = columns.filter(c => c.type === 'number');

  // Compute stats for current Y Column
  let totalRows = rows.length;
  let activeColKey = yColumn ? yColumn.key : '';
  let sum = 0;
  let avg = 0;
  let min = Infinity;
  let max = -Infinity;
  let validNumCount = 0;

  if (activeColKey) {
    rows.forEach(r => {
      const val = r[activeColKey];
      if (typeof val === 'number' && !isNaN(val)) {
        sum += val;
        validNumCount++;
        if (val < min) min = val;
        if (val > max) max = val;
      }
    });

    if (validNumCount > 0) {
      avg = sum / validNumCount;
    } else {
      min = 0;
      max = 0;
    }
  }

  // Calculate secondary stats (example: distinct items in X Axis)
  const distinctXCount = xColumn ? xColumn.distinctCount : 0;

  // Find most frequent primary category (string columns)
  let categoricalInsight = { colName: '', topValue: '', topPct: 0 };
  const stringCols = columns.filter(c => c.type === 'string' && c.distinctCount < totalRows && c.key !== xAxisKey);
  if (stringCols.length > 0) {
    const targetCol = stringCols[0];
    const frequencies: { [key: string]: number } = {};
    rows.forEach(r => {
      const val = String(r[targetCol.key]);
      frequencies[val] = (frequencies[val] || 0) + 1;
    });
    
    let topVal = '';
    let topCount = 0;
    Object.keys(frequencies).forEach(k => {
      if (frequencies[k] > topCount) {
        topCount = frequencies[k];
        topVal = k;
      }
    });

    if (topCount > 0) {
      categoricalInsight = {
        colName: targetCol.key,
        topValue: topVal,
        topPct: Math.round((topCount / totalRows) * 100)
      };
    }
  }

  // Secondary numeric KPI
  const secondaryNumCol = numericCols.find(c => c.key !== activeColKey);
  let secondaryStats = { key: '', sum: 0, avg: 0 };
  if (secondaryNumCol) {
    let sSum = 0;
    let sCount = 0;
    rows.forEach(r => {
      const val = r[secondaryNumCol.key];
      if (typeof val === 'number' && !isNaN(val)) {
        sSum += val;
        sCount++;
      }
    });
    if (sCount > 0) {
      secondaryStats = {
        key: secondaryNumCol.key,
        sum: sSum,
        avg: sSum / sCount
      };
    }
  }

  return (
    <div id="dashboard-stats-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* KPI 1: Registros Totales */}
      <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
        <div className="p-3 bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 rounded-xl">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5">
            Total Registros
          </span>
          <span className="block text-2xl font-bold text-white leading-none">
            {totalRows}
          </span>
          <span className="block text-[10px] text-zinc-550 mt-1.5 truncate">
            {columns.length} dimensiones detectadas
          </span>
        </div>
      </div>

      {/* KPI 2: Suma/Total del Atributo Activo */}
      {activeColKey && (
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
          <div className="p-3 bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5 truncate" title={`Suma total: ${activeColKey}`}>
              Suma Total ({activeColKey})
            </span>
            <span className="block text-2xl font-bold text-emerald-400 leading-none truncate">
              {sum.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </span>
            <span className="block text-[10px] text-zinc-500 mt-1.5 truncate">
              Rango: {min.toLocaleString()} ~ {max.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* KPI 3: Promedio de Atributo Activo */}
      {activeColKey && (
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
          <div className="p-3 bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 rounded-xl">
            <BarChart2 className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5 truncate" title={`Promedio: ${activeColKey}`}>
              Promedio ({activeColKey})
            </span>
            <span className="block text-2xl font-bold text-indigo-400 leading-none truncate">
              {avg.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[10px] text-zinc-500 mt-1.5 truncate">
              Basado en {validNumCount} muestras
            </span>
          </div>
        </div>
      )}

      {/* KPI 4: Insight Cualitativo o Secundario */}
      {categoricalInsight.colName ? (
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
          <div className="p-3 bg-purple-950/40 text-purple-400 border border-purple-900/30 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5 truncate" title={`Moda: ${categoricalInsight.colName}`}>
              Mayoría ({categoricalInsight.colName})
            </span>
            <span className="block text-base font-bold text-white truncate leading-snug">
              {categoricalInsight.topValue}
            </span>
            <span className="block text-[10px] text-zinc-550 mt-1">
              Predomina en el {categoricalInsight.topPct}%
            </span>
          </div>
        </div>
      ) : secondaryStats.key ? (
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
          <div className="p-3 bg-amber-950/40 text-amber-400 border border-amber-900/30 rounded-xl">
            <Hash className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5 truncate" title={`Promedio secundario: ${secondaryStats.key}`}>
              Promedio: {secondaryStats.key}
            </span>
            <span className="block text-2xl font-bold text-zinc-100 leading-none truncate">
              {secondaryStats.avg.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </span>
            <span className="block text-[10px] text-zinc-500 mt-1.5">
              Suma Total: {secondaryStats.sum.toLocaleString()}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-sm flex items-center gap-4 transition-all duration-300 hover:border-zinc-750 hover:bg-zinc-900/90">
          <div className="p-3 bg-sky-950/40 text-sky-400 border border-sky-900/30 rounded-xl">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1.5">
              Ejes Cruzados
            </span>
            <span className="block text-2xl font-bold text-zinc-200 leading-none">
              {distinctXCount}
            </span>
            <span className="block text-[10px] text-zinc-550 mt-1.5 truncate">
              Nodos de datos en Eje X
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
