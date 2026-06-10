import React, { useState } from 'react';
import { Eye, EyeOff, Hash, Type, Calendar, ToggleLeft } from 'lucide-react';
import { Dataset } from '../types';

interface DataTablePreviewProps {
  dataset: Dataset;
}

export default function DataTablePreview({ dataset }: DataTablePreviewProps) {
  const [showPreview, setShowPreview] = useState(true);
  const { name, columns, rows } = dataset;

  const getColIcon = (type: string) => {
    switch (type) {
      case 'number':
        return <Hash className="w-3 h-3 text-emerald-400" />;
      case 'date':
        return <Calendar className="w-3 h-3 text-sky-450" />;
      case 'boolean':
        return <ToggleLeft className="w-3 h-3 text-amber-400" />;
      default:
        return <Type className="w-3 h-3 text-zinc-400" />;
    }
  };

  const getColLabel = (type: string) => {
    switch (type) {
      case 'number': return 'NÚMERO';
      case 'date': return 'FECHA';
      case 'boolean': return 'BOOLEANO';
      default: return 'TEXTO';
    }
  };

  // Render first 8 rows
  const previewRows = rows.slice(0, 8);

  return (
    <div id="data-preview-container" className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-md overflow-hidden text-zinc-100">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-805/80 bg-zinc-950/40">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 rounded-lg">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide uppercase font-sans">
              Esquema y Muestra de Datos
            </h3>
            <p className="text-[10px] text-zinc-400">
              {rows.length} filas detectadas • {columns.length} atributos
            </p>
          </div>
        </div>

        <button
          id="toggle-preview-visibility"
          onClick={() => setShowPreview(!showPreview)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-450 hover:text-zinc-100 transition-colors cursor-pointer"
        >
          {showPreview ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              Ocultar esquema
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              Ver esquema
            </>
          )}
        </button>
      </div>

      {showPreview && (
        <div className="p-6 space-y-6">
          {/* Column metadata inventory */}
          <div>
            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-3">
              Estructura de Columnas Inferencia
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {columns.map((col) => (
                <div
                  key={col.key}
                  id={`column-badge-${col.key}`}
                  className="p-3 bg-zinc-950/40 rounded-xl border border-zinc-800 flex flex-col justify-between transition-all hover:border-zinc-700/80"
                >
                  <div className="flex items-center gap-1.5 mb-1.55">
                    {getColIcon(col.type)}
                    <span className="text-[10px] uppercase font-bold text-zinc-450 tracking-wider">
                      {getColLabel(col.type)}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-zinc-150 truncate mb-1" title={col.key}>
                    {col.key}
                  </span>
                  <div className="flex flex-col gap-0.5 text-[9px] text-zinc-500">
                    <span>{col.distinctCount} valores únicos</span>
                    {col.type === 'number' && typeof col.min === 'number' && (
                      <span className="font-mono text-zinc-400 leading-none mt-1">
                        [{col.min} - {col.max}]
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Table display */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
              Primeras {previewRows.length} Filas del Dataset
            </h4>
            <div className="border border-zinc-800 bg-zinc-950/20 rounded-xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-950/50 border-b border-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                    <th className="px-4 py-2.5 w-10 text-center font-mono">#</th>
                    {columns.map(col => (
                      <th key={col.key} className="px-4 py-2.5">
                        <div className="flex items-center gap-1">
                          {getColIcon(col.type)}
                          <span>{col.key}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800 text-zinc-300 font-sans">
                  {previewRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-zinc-850/30 transition-colors">
                      <td className="px-4 py-2 text-center font-mono text-[10px] text-zinc-500 bg-zinc-950/10 border-r border-zinc-800/30">
                        {idx + 1}
                      </td>
                      {columns.map(col => {
                        const val = row[col.key];
                        let renderedVal = String(val);
                        if (typeof val === 'number') {
                          // Format cleanly
                          renderedVal = val.toLocaleString(undefined, { maximumFractionDigits: 2 });
                        } else if (typeof val === 'boolean') {
                          renderedVal = val ? 'Sí' : 'No';
                        } else if (val === null || val === undefined || val === '') {
                          renderedVal = '"vacío"';
                        }
                        
                        return (
                          <td key={col.key} className={`px-4 py-2 truncate max-w-[150px] ${
                            val === null || val === undefined || val === '' 
                              ? 'text-zinc-600 italic text-[10px]' 
                              : col.type === 'number' 
                                ? 'font-mono text-zinc-200' 
                                : 'text-zinc-300'
                          }`}>
                            {renderedVal}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > 8 && (
              <p className="text-[10px] text-zinc-500 italic text-right pr-1">
                * Mostrando 8 de {rows.length} filas. El panel procesará la totalidad de los datos para generar las visualizaciones.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
