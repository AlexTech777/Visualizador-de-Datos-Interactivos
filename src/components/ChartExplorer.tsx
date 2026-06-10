import React, { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import {
  BarChart2, TrendingUp, Sliders, Settings,
  Grid, HelpCircle, Download, FileJson, Layers, ToggleLeft
} from 'lucide-react';
import { Dataset, ChartConfig, ChartType, AggregationType, DataRow } from '../types';

interface ChartExplorerProps {
  dataset: Dataset;
  config: ChartConfig;
  onChangeConfig: (config: ChartConfig) => void;
}

// Color palettes for charting
const PALETTES: { [key: string]: string[] } = {
  indigo: ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'],
  emerald: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#ecfdf5'],
  amber: ['#f59e0b', '#fbbf24', '#fcd34d', '#fde68a', '#fef3c7'],
  rose: ['#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#fff1f2'],
  ocean: ['#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd', '#f0f9ff'],
  cosmic: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#f3e8ff'],
  rainbow: ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9', '#8b5cf6', '#ec4899', '#14b8a6']
};

export default function ChartExplorer({ dataset, config, onChangeConfig }: ChartExplorerProps) {
  const { columns, rows } = dataset;

  const numericCols = useMemo(() => columns.filter(c => c.type === 'number'), [columns]);
  const allCols = columns;

  // Process and aggregate data for charting
  const processedData = useMemo(() => {
    if (!config.xAxisKey || (!config.yAxisKey && config.type !== 'pie') || rows.length === 0) {
      return [];
    }

    const xKey = config.xAxisKey;
    const yKey = config.yAxisKey;
    const groupKey = config.groupByKey;
    const agg = config.aggregation;

    // First collect all groups if grouped
    const distinctGroups = groupKey 
      ? Array.from(new Set(rows.map(r => String(r[groupKey])).filter(v => v !== null && v !== undefined && v !== '')))
      : [];

    // Group rows by X-axis value
    const groupedMap = new Map<string, DataRow[]>();
    rows.forEach(row => {
      const xVal = String(row[xKey] ?? 'Vacio');
      if (!groupedMap.has(xVal)) {
        groupedMap.set(xVal, []);
      }
      groupedMap.get(xVal)!.push(row);
    });

    const result: any[] = [];

    groupedMap.forEach((matchingRows, xVal) => {
      const entry: any = { name: xVal };

      if (!groupKey) {
        // No grouping, aggregate Y-values directly
        const yVals = matchingRows.map(r => Number(r[yKey])).filter(v => !isNaN(v));
        entry[yKey] = aggregateValues(yVals, agg);
      } else {
        // Grouping active. Pivot data so each group value is a property in the entry.
        distinctGroups.forEach(g => {
          const rowsInGroup = matchingRows.filter(r => String(r[groupKey]) === g);
          const yVals = rowsInGroup.map(r => Number(r[yKey])).filter(v => !isNaN(v));
          entry[g] = yVals.length > 0 ? aggregateValues(yVals, agg) : 0;
        });
      }

      result.push(entry);
    });

    // If date, sort chronologically if values look like dates
    if (columns.find(c => c.key === xKey)?.type === 'date') {
      result.sort((a, b) => Date.parse(a.name) - Date.parse(b.name));
    }

    return result;
  }, [rows, config.xAxisKey, config.yAxisKey, config.groupByKey, config.aggregation, columns]);

  // Aggregate numerical array
  function aggregateValues(vals: number[], type: AggregationType): number {
    if (vals.length === 0) return 0;
    if (type === 'none') return vals[0]; // First value
    if (type === 'sum') return vals.reduce((a, b) => a + b, 0);
    if (type === 'avg') return vals.reduce((a, b) => a + b, 0) / vals.length;
    if (type === 'min') return Math.min(...vals);
    if (type === 'max') return Math.max(...vals);
    if (type === 'count') return vals.length;
    return 0;
  }

  // Get current active series keys (if grouping is on, series are group names, else the single Y axis key)
  const seriesKeys = useMemo(() => {
    if (config.groupByKey) {
      return Array.from(new Set(rows.map(r => String(r[config.groupByKey])).filter(v => v !== null && v !== undefined && v !== '')));
    }
    return [config.yAxisKey];
  }, [rows, config.groupByKey, config.yAxisKey]);

  // Active palette colors
  const activePalette = PALETTES[config.colorPalette] || PALETTES.indigo;

  // Export JSON of processed chart data
  const exportJSON = () => {
    const jsonStr = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(processedData, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonStr);
    downloadAnchor.setAttribute('download', `datos-graficados-${dataset.name}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleChartTypeChange = (type: ChartType) => {
    onChangeConfig({ ...config, type });
  };

  const renderChart = () => {
    if (processedData.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-80 bg-zinc-950/40 border border-dashed border-zinc-800 rounded-2xl p-6 text-center">
          <HelpCircle className="w-8 h-8 text-zinc-500 mb-2" />
          <h4 className="text-xs font-semibold text-zinc-300 font-sans">Aún no se puede generar el gráfico</h4>
          <p className="text-[10px] text-zinc-500 max-w-xs mt-1">
            Por favor, confirma que el Eje X y un Eje Y numérico estén correctamente configurados en el panel de ajustes.
          </p>
        </div>
      );
    }

    const commonProps = {
      data: processedData,
      margin: { top: 20, right: 30, left: 10, bottom: 5 }
    };

    const darkTooltipStyle = {
      fontFamily: 'Inter',
      borderRadius: '12px',
      border: '1px solid #27272a',
      backgroundColor: '#18181b',
      color: '#f4f4f5',
      fontSize: '11px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
    };

    switch (config.type) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />}
            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
            {config.showTooltip && <Tooltip contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#a1a1aa' }} />}
            {seriesKeys.map((key, index) => (
              <Line
                key={key}
                type={config.isSmooth ? "monotone" : "linear"}
                dataKey={key}
                stroke={activePalette[index % activePalette.length]}
                strokeWidth={2.5}
                dot={{ r: 3, strokeWidth: 1 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />}
            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
            {config.showTooltip && <Tooltip contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#a1a1aa' }} />}
            {seriesKeys.map((key, index) => (
              <Area
                key={key}
                type={config.isSmooth ? "monotone" : "linear"}
                dataKey={key}
                stackId={config.stacked ? "1" : undefined}
                stroke={activePalette[index % activePalette.length]}
                fill={activePalette[index % activePalette.length]}
                fillOpacity={0.18}
              />
            ))}
          </AreaChart>
        );

      case 'pie':
        // For circular pie charts we aggregate all Y metrics per category
        const pieData = processedData.map(d => ({
          name: d.name,
          value: seriesKeys.reduce((acc, key) => acc + (Number(d[key]) || 0), 0)
        })).filter(d => d.value > 0);

        if (pieData.length === 0) {
          return (
            <div className="flex flex-col items-center justify-center h-80 bg-zinc-950/40 border border-dashed border-zinc-800 rounded-2xl p-6 text-center">
              <HelpCircle className="w-8 h-8 text-zinc-500 mb-2" />
              <h4 className="text-xs font-semibold text-zinc-300">Sin datos compatibles</h4>
              <p className="text-[10px] text-zinc-500 max-w-xs mt-1">
                La tarta requiere de valores positivos asociados para proyectar la distribución de forma representativa.
              </p>
            </div>
          );
        }

        return (
          <PieChart>
            {config.showTooltip && <Tooltip contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', color: '#a1a1aa' }} />}
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              outerRadius={100}
              innerRadius={config.stacked ? 50 : 0} // stacked toggle triggers donut style
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={activePalette[index % activePalette.length]} />
              ))}
            </Pie>
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />}
            <XAxis dataKey="name" type="category" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
            {config.showTooltip && <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#a1a1aa' }} />}
            {seriesKeys.map((key, index) => (
              <Scatter
                key={key}
                name={key}
                data={processedData.map(d => ({ name: d.name, x: d.name, y: d[key] }))}
                fill={activePalette[index % activePalette.length]}
                line={config.isSmooth}
              />
            ))}
          </ScatterChart>
        );

      case 'radar':
        // Standard bars
        return (
          <BarChart {...commonProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />}
            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
            {config.showTooltip && <Tooltip contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#a1a1aa' }} />}
            {seriesKeys.map((key, index) => (
              <Bar
                key={key}
                dataKey={key}
                stackId={config.stacked ? "a" : undefined}
                fill={activePalette[index % activePalette.length]}
                radius={config.stacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );

      default:
        return (
          <BarChart {...commonProps}>
            {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />}
            <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
            <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
            {config.showTooltip && <Tooltip contentStyle={darkTooltipStyle} />}
            {config.showLegend && <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#a1a1aa' }} />}
            {seriesKeys.map((key, index) => (
              <Bar
                key={key}
                dataKey={key}
                stackId={config.stacked ? "a" : undefined}
                fill={activePalette[index % activePalette.length]}
                radius={config.stacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );
    }
  };

  return (
    <div id="chart-explorer-card" className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-zinc-900 rounded-2xl border border-zinc-800 p-6 shadow-md text-zinc-100">
      
      {/* 1. Left controls panel */}
      <div id="chart-settings-sidebar" className="lg:col-span-4 space-y-5">
        <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
          <div className="p-1.5 bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 rounded-lg">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wide">
              Ajustes de Visualización
            </h3>
            <p className="text-[10px] text-zinc-400">Personaliza ejes y colores</p>
          </div>
        </div>

        {/* 1.1 Choose Chart Type */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
            Tipo de Gráfico
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'bar', label: 'Barras', icon: <BarChart2 className="w-3.5 h-3.5" /> },
              { id: 'line', label: 'Líneas', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'area', label: 'Áreas', icon: <Layers className="w-3.5 h-3.5" /> },
              { id: 'pie', label: 'Tarta', icon: <Sliders className="w-3.5 h-3.5" /> },
              { id: 'scatter', label: 'Nube', icon: <Grid className="w-3.5 h-3.5" /> }
            ].map((t) => {
              const isSelected = config.type === t.id;
              return (
                <button
                  key={t.id}
                  id={`btn-chart-type-${t.id}`}
                  onClick={() => handleChartTypeChange(t.id as ChartType)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-[10px] font-semibold transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/40 text-indigo-400 font-bold ring-1 ring-indigo-500/20'
                      : 'border-zinc-850 bg-zinc-950 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-850/60'
                  }`}
                >
                  {t.icon}
                  <span className="mt-1">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1.2 Choose X & Y Columns */}
        <div className="grid grid-cols-2 gap-3">
          {/* Eje X */}
          <div className="space-y-1">
            <label htmlFor="select-xAxisKey" className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              X Axis (Eje X)
            </label>
            <select
              id="select-xAxisKey"
              value={config.xAxisKey}
              onChange={(e) => onChangeConfig({ ...config, xAxisKey: e.target.value })}
              className="w-full text-xs p-2 bg-zinc-950 rounded-lg border border-zinc-800 text-zinc-200 focus:outline-none focus:border-indigo-500 focus:bg-zinc-900"
            >
              <option value="">Seleccionar...</option>
              {allCols.map(col => (
                <option key={col.key} value={col.key}>
                  {col.key} ({col.type === 'number' ? '#' : col.type === 'date' ? '📅' : 'abc'})
                </option>
              ))}
            </select>
          </div>

          {/* Eje Y */}
          <div className="space-y-1">
            <label htmlFor="select-yAxisKey" className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Y Axis (Eje Y)
            </label>
            <select
              id="select-yAxisKey"
              value={config.yAxisKey}
              onChange={(e) => onChangeConfig({ ...config, yAxisKey: e.target.value })}
              className="w-full text-xs p-2 bg-zinc-950 rounded-lg border border-zinc-800 text-zinc-200 focus:outline-none focus:border-indigo-500 focus:bg-zinc-900"
              disabled={config.type === 'pie' && config.yAxisKey === ''}
            >
              <option value="">Seleccionar...</option>
              {numericCols.map(col => (
                <option key={col.key} value={col.key}>
                  {col.key} (#)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 1.3 Choose Pivot / Grouping column */}
        <div className="grid grid-cols-2 gap-3">
          {/* GroupBy column */}
          <div className="space-y-1">
            <label htmlFor="select-groupByKey" className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Separar Por (Serie)
            </label>
            <select
              id="select-groupByKey"
              value={config.groupByKey}
              onChange={(e) => onChangeConfig({ ...config, groupByKey: e.target.value })}
              className="w-full text-xs p-2 bg-zinc-950 rounded-lg border border-zinc-800 text-zinc-200 focus:outline-none focus:border-indigo-500 focus:bg-zinc-900"
            >
              <option value="">Ninguno (Unificada)</option>
              {allCols.filter(col => col.key !== config.xAxisKey && col.key !== config.yAxisKey && col.distinctCount < 10).map(col => (
                <option key={col.key} value={col.key}>
                  {col.key}
                </option>
              ))}
            </select>
          </div>

          {/* Aggregation method */}
          <div className="space-y-1">
            <label htmlFor="select-aggregation" className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Agregación Y
            </label>
            <select
              id="select-aggregation"
              value={config.aggregation}
              onChange={(e) => onChangeConfig({ ...config, aggregation: e.target.value as AggregationType })}
              className="w-full text-xs p-2 bg-zinc-950 rounded-lg border border-zinc-800 text-zinc-200 focus:outline-none focus:border-indigo-500 focus:bg-zinc-900"
            >
              <option value="none">Sustituir (Uno)</option>
              <option value="sum">Sumar (Total)</option>
              <option value="avg">Promediar (Media)</option>
              <option value="count">Contar Filas</option>
              <option value="min">Mínimo</option>
              <option value="max">Máximo</option>
            </select>
          </div>
        </div>

        {/* 1.4 Color Palette Selection */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
            Paleta de Color ({config.colorPalette})
          </label>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(PALETTES).map((pal) => {
              const isSelected = config.colorPalette === pal;
              const previewColors = PALETTES[pal];
              return (
                <button
                  key={pal}
                  id={`btn-palette-${pal}`}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, colorPalette: pal })}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    isSelected ? 'border-indigo-500 bg-zinc-800' : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-850'
                  }`}
                >
                  <div className="flex gap-0.5">
                    {previewColors.slice(0, 3).map((c, i) => (
                      <span key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <span className="text-[9px] font-semibold text-zinc-300 capitalize">{pal}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1.5 Additional Toggles */}
        <div className="space-y-2 border-t border-zinc-800/80 pt-4">
          <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">
            Componentes de Interfaz
          </h4>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1.5">
              <ToggleLeft className="w-3.5 h-3.5 text-zinc-400" /> Mostrar Rejilla (Grid)
            </span>
            <input
              id="toggle-show-grid"
              type="checkbox"
              checked={config.showGrid}
              onChange={(e) => onChangeConfig({ ...config, showGrid: e.target.checked })}
              className="w-4 h-4 cursor-pointer text-indigo-400 accent-indigo-500 border-zinc-700 bg-zinc-950 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1.5">
              <ToggleLeft className="w-3.5 h-3.5 text-zinc-400" /> Mostrar Leyenda
            </span>
            <input
              id="toggle-show-legend"
              type="checkbox"
              checked={config.showLegend}
              onChange={(e) => onChangeConfig({ ...config, showLegend: e.target.checked })}
              className="w-4 h-4 cursor-pointer text-indigo-400 accent-indigo-500 border-zinc-700 bg-zinc-950 rounded"
            />
          </div>

          {(config.type === 'line' || config.type === 'area' || config.type === 'scatter') && (
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1.5">
                <ToggleLeft className="w-3.5 h-3.5 text-zinc-400" /> Curva Suavizada (Smooth)
              </span>
              <input
                id="toggle-is-smooth"
                type="checkbox"
                checked={config.isSmooth}
                onChange={(e) => onChangeConfig({ ...config, isSmooth: e.target.checked })}
                className="w-4 h-4 cursor-pointer text-indigo-400 accent-indigo-500 border-zinc-700 bg-zinc-950 rounded"
              />
            </div>
          )}

          {(config.type === 'bar' || config.type === 'area' || config.type === 'pie') && (
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-300 flex items-center gap-1.5">
                <ToggleLeft className="w-3.5 h-3.5 text-zinc-400" /> 
                {config.type === 'pie' ? 'Formato Donut' : 'Formato Apilado (Stack)'}
              </span>
              <input
                id="toggle-stacked"
                type="checkbox"
                checked={config.stacked}
                onChange={(e) => onChangeConfig({ ...config, stacked: e.target.checked })}
                className="w-4 h-4 cursor-pointer text-indigo-400 accent-indigo-500 border-zinc-700 bg-zinc-950 rounded"
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Right Chart rendering board */}
      <div id="chart-rendering-canvas" className="lg:col-span-8 flex flex-col justify-between space-y-4">
        {/* Top bar controls */}
        <div className="flex justify-between items-center bg-zinc-950/50 px-4 py-2 rounded-xl border border-zinc-805">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono">
            {dataset.name} • {processedData.length} puntos proyectados
          </span>
          
          {processedData.length > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                id="btn-export-json"
                onClick={exportJSON}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-zinc-300 hover:text-indigo-400 bg-zinc-955 border border-zinc-800 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                title="Exportar Datos Proyectados en JSON"
              >
                <FileJson className="w-3.5 h-3.5" />
                Exportar JSON
              </button>
            </div>
          )}
        </div>

        {/* Chart stage */}
        <div className="flex-1 w-full min-h-[360px] flex items-center justify-center p-2 rounded-2xl bg-zinc-950/40 border border-zinc-850">
          <div className="w-full h-full min-h-[350px]">
            {processedData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                {renderChart()}
              </ResponsiveContainer>
            ) : (
              renderChart()
            )}
          </div>
        </div>

        {/* Footer info banner */}
        <div className="text-[10px] text-zinc-400 leading-normal flex items-start gap-1 p-2 border border-indigo-900/30 rounded-xl bg-indigo-950/10">
          <span className="font-bold text-indigo-400">Tip:</span>
          <span>
            Pasa el cursor sobre los puntos o barras del gráfico para ver detalles y valores precisos. Puedes cambiar de paleta de colores para ajustar el contraste visual del panel.
          </span>
        </div>
      </div>
    </div>
  );
}
