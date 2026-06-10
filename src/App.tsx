import React, { useState, useEffect } from 'react';
import { Database, Sparkles, RefreshCw, AlertCircle, HelpCircle } from 'lucide-react';
import { Dataset, ChartConfig } from './types';
import { SAMPLE_DATASETS } from './data/samples';
import DataImporter from './components/DataImporter';
import DataTablePreview from './components/DataTablePreview';
import DashboardStats from './components/DashboardStats';
import ChartExplorer from './components/ChartExplorer';

export default function App() {
  // Preload the sales marketing dataset as the initial active state
  const [activeDataset, setActiveDataset] = useState<Dataset>(SAMPLE_DATASETS[0]);
  
  // Custom default configurations for the initial dataset
  const [chartConfig, setChartConfig] = useState<ChartConfig>({
    type: 'bar',
    xAxisKey: 'Mes',
    yAxisKey: 'Ventas_USD',
    groupByKey: '',
    aggregation: 'avg',
    colorPalette: 'indigo',
    showGrid: true,
    showLegend: true,
    showTooltip: true,
    stacked: false,
    isSmooth: true
  });

  // When dataset changes, automatically adapt chart configuration to avoid errors
  useEffect(() => {
    if (!activeDataset) return;
    
    const { columns } = activeDataset;
    // Find numeric columns
    const numericCols = columns.filter(c => c.type === 'number');
    const firstNumeric = numericCols.length > 0 ? numericCols[0].key : '';
    
    // Find ideal X axis keys (categorical or dates)
    const idealXCol = columns.find(c => c.type === 'string' || c.type === 'date') || columns[0];
    const defaultXKey = idealXCol ? idealXCol.key : '';

    setChartConfig(prev => ({
      ...prev,
      xAxisKey: defaultXKey,
      yAxisKey: firstNumeric,
      groupByKey: '', // Reset grouping
      aggregation: 'none' // default
    }));
  }, [activeDataset]);

  const handleDatasetLoaded = (newDataset: Dataset) => {
    setActiveDataset(newDataset);
  };

  // Reset current active dataset back to factory state
  const handleResetActiveDataset = () => {
    const original = SAMPLE_DATASETS.find(d => d.id === activeDataset.id);
    if (original) {
      setActiveDataset(JSON.parse(JSON.stringify(original)));
    }
  };

  return (
    <div id="app-root-layout" className="min-h-screen bg-zinc-950 text-zinc-100 antialiased font-sans flex flex-col">
      {/* 1. Header Hero section */}
      <header id="main-header" className="bg-zinc-900/40 border-b border-zinc-800/80 backdrop-blur-md py-6 px-4 sm:px-6 lg:px-8 shrink-0 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-indigo-600/20 text-indigo-400 border border-indigo-500/10 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full inline-block">
                BI Sandbox
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">v1.2.0</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Visualizador de Datos Interactivo
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl leading-normal">
              Sube tus archivos, pega cadenas de datos o selecciona muestras integradas. Modifica representaciones gráficas y realiza agregaciones multidimensionales al instante.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-restart-dataset"
              onClick={handleResetActiveDataset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-xl bg-zinc-900 shadow-sm transition-colors cursor-pointer"
              title="Restaurar valores de fábrica del conjunto actual"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Restaurar Dataset
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Dashboard Stage */}
      <main id="main-content-area" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Intro Help Indicator when empty */}
        {!activeDataset && (
          <div id="no-dataset-alert" className="p-6 bg-zinc-900 rounded-2xl border border-zinc-800 flex flex-col items-center text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-indigo-500" />
            <h3 className="text-sm font-semibold text-zinc-200">No hay datos activos</h3>
            <p className="text-xs text-zinc-500 max-w-md">
              Selecciona o carga un conjunto de datos a continuación para poner a prueba el motor de renderizado interactivo.
            </p>
          </div>
        )}

        {activeDataset && (
          <>
            {/* Quick stats summarizing core data values */}
            <section id="metrics-view">
              <DashboardStats
                dataset={activeDataset}
                xAxisKey={chartConfig.xAxisKey}
                yAxisKey={chartConfig.yAxisKey}
              />
            </section>

            {/* Core Recharts engine and styling configuration */}
            <section id="charting-exploration-view">
              <ChartExplorer
                dataset={activeDataset}
                config={chartConfig}
                onChangeConfig={setChartConfig}
              />
            </section>

            {/* Structured Schema and Table previews */}
            <section id="data-preview-view">
              <DataTablePreview dataset={activeDataset} />
            </section>
          </>
        )}

        {/* Importer Panel - placed at bottom or top as central data manager */}
        <section id="data-importer-view" className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <div className="p-1 bg-zinc-800 text-zinc-300 border border-zinc-700/30 rounded-lg">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-zinc-200 uppercase tracking-widest leading-none">
                Gestor de Datos Activo
              </h2>
              <p className="text-[10px] text-zinc-500 mt-1">Carga o pega tus propios datos para graficarlos en el panel</p>
            </div>
          </div>
          
          <DataImporter
            onDatasetLoaded={handleDatasetLoaded}
            currentDatasetId={activeDataset?.id || ''}
          />
        </section>

      </main>

      {/* 3. Footer */}
      <footer id="main-footer" className="bg-zinc-950 border-t border-zinc-900/60 py-6 shrink-0 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-zinc-500">
          <p>© 2026 Panel de Visualización de Datos Interactivo. Todos los gráficos renderizan del lado del cliente.</p>
          <div className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold text-zinc-400">Formato dinámico automatizado</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
