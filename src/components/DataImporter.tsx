import React, { useState, useRef } from 'react';
import { Upload, Table, Clipboard, Check, Database, AlertCircle } from 'lucide-react';
import { Dataset, DataRow } from '../types';
import { SAMPLE_DATASETS } from '../data/samples';
import { buildDatasetFromText } from '../utils/parser';

interface DataImporterProps {
  onDatasetLoaded: (dataset: Dataset) => void;
  currentDatasetId: string;
}

export default function DataImporter({ onDatasetLoaded, currentDatasetId }: DataImporterProps) {
  const [activeTab, setActiveTab] = useState<'sample' | 'paste' | 'upload'>('sample');
  const [pasteContent, setPasteContent] = useState('');
  const [customName, setCustomName] = useState('Nuevo Conjunto de Datos');
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Success indicator for copy-paste or upload
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSelectSample = (dataset: Dataset) => {
    onDatasetLoaded(dataset);
    setError(null);
    setSuccessMessage(`Cargado correctamente: "${dataset.name}"`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handlePasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pasteContent.trim()) {
      setError('Por favor, introduce o pega datos de tipo tabla primero.');
      return;
    }

    const name = customName.trim() || 'Datos Pegados Manualmente';
    const parsed = buildDatasetFromText(
      `paste_${Date.now()}`,
      name,
      pasteContent
    );

    if (parsed && parsed.rows.length > 0) {
      onDatasetLoaded(parsed);
      setSuccessMessage(`¡Éxito! Datos estructurados con ${parsed.rows.length} registros.`);
      setPasteContent('');
      setTimeout(() => setSuccessMessage(null), 4000);
    } else {
      setError('No pudimos reconocer el formato. Asegúrate de suministrar una primera fila identificativa (cabeceras) seguida de valores, o un arreglo JSON válido.');
    }
  };

  // Upload handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        const name = file.name.replace(/\.[^/.]+$/, ""); // strip extension
        const parsed = buildDatasetFromText(
          `file_${Date.now()}`,
          name,
          content
        );

        if (parsed && parsed.rows.length > 0) {
          onDatasetLoaded(parsed);
          setSuccessMessage(`¡Subido con éxito! "${name}" (${parsed.rows.length} registros, ${parsed.columns.length} columnas).`);
          setTimeout(() => setSuccessMessage(null), 4000);
        } else {
          setError('Fallo al analizar el archivo. Asegúrate de cargar un formato .csv o .json legible con cabeceras.');
        }
      }
    };
    reader.onerror = () => {
      setError('Ocurrió un error al intentar leer el archivo de tu equipo local.');
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div id="data-importer-container" className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-sm overflow-hidden transition-all duration-300">
      {/* Tabs list */}
      <div className="flex border-b border-zinc-800 bg-zinc-950/40 p-1.5 gap-1.5">
        <button
          id="btn-tab-sample"
          onClick={() => { setActiveTab('sample'); setError(null); }}
          className={`flex items-center justify-center gap-2 flex-1 py-3 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'sample'
              ? 'bg-zinc-900 text-white shadow-sm border border-zinc-800 font-bold'
              : 'text-zinc-450 hover:text-zinc-100 hover:bg-zinc-850/50'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Ejemplos Predefinidos
        </button>

        <button
          id="btn-tab-paste"
          onClick={() => { setActiveTab('paste'); setError(null); }}
          className={`flex items-center justify-center gap-2 flex-1 py-3 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'paste'
              ? 'bg-zinc-900 text-white shadow-sm border border-zinc-800 font-bold'
              : 'text-zinc-450 hover:text-zinc-100 hover:bg-zinc-850/50'
          }`}
        >
          <Clipboard className="w-3.5 h-3.5" />
          Pegar Raw (CSV / JSON)
        </button>

        <button
          id="btn-tab-upload"
          onClick={() => { setActiveTab('upload'); setError(null); }}
          className={`flex items-center justify-center gap-2 flex-1 py-3 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer ${
            activeTab === 'upload'
              ? 'bg-zinc-900 text-white shadow-sm border border-zinc-800 font-bold'
              : 'text-zinc-450 hover:text-zinc-100 hover:bg-zinc-850/50'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Subir Archivo
        </button>
      </div>

      {/* Main Area */}
      <div className="p-6">
        {/* Alerts / feedback */}
        {error && (
          <div id="import-alert-error" className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-950 bg-rose-950/20 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-450" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {successMessage && (
          <div id="import-alert-success" className="mb-4 flex items-center gap-2.5 p-3.5 rounded-xl border border-emerald-950 bg-emerald-950/20 text-emerald-400 text-xs font-medium">
            <Check className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Tab 1: PREDEFINED EXAMPLES */}
        {activeTab === 'sample' && (
          <div id="example-datasets-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SAMPLE_DATASETS.map((dataset) => {
              const isSelected = dataset.id === currentDatasetId;
              return (
                <button
                  key={dataset.id}
                  id={`sample-card-${dataset.id}`}
                  onClick={() => handleSelectSample(dataset)}
                  className={`group relative text-left p-4 rounded-xl border transition-all duration-200 focus:outline-none cursor-pointer ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-950/15 ring-1 ring-indigo-500/20'
                      : 'border-zinc-800 bg-zinc-950/20 hover:border-zinc-700 hover:bg-zinc-850/20'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-indigo-950/60 text-indigo-400 border border-indigo-900/40' : 'bg-zinc-800 text-zinc-300'
                    }`}>
                      {dataset.rows.length} REGISTROS
                    </span>
                    {isSelected && (
                      <span className="flex items-center text-[10px] font-medium text-indigo-400 gap-1 bg-zinc-900/55 px-2 py-0.5 rounded-full border border-indigo-900/40">
                        <Check className="w-3 h-3" /> Activo
                      </span>
                    )}
                  </div>
                  <h4 className="text-[13px] font-semibold text-white group-hover:text-indigo-400 leading-tight mb-1">
                    {dataset.name}
                  </h4>
                  <p className="text-[11px] text-zinc-450 leading-relaxed group-hover:text-zinc-300 line-clamp-2">
                    {dataset.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Tab 2: COPY-PASTE TEXTAREA */}
        {activeTab === 'paste' && (
          <form onSubmit={handlePasteSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-350 mb-1">
                  Nombre del conjunto de datos:
                </label>
                <input
                  id="paste-dataset-name"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="ej. Mis Reportes Mensuales"
                  className="w-full text-xs px-3 py-2 border border-zinc-800 rounded-lg bg-zinc-950 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:bg-zinc-900 transition-all font-sans"
                />
              </div>
              <div className="flex flex-col justify-end">
                <span className="text-[10px] text-zinc-500 leading-normal pb-1">
                  *Soporta valores separados por comas, tabuladores o formato JSON (ej. <code className="font-mono bg-zinc-950 px-1 py-0.5 rounded text-zinc-400">[{`{"col1": "val1"}`}...]</code>)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-350 mb-1">
                Pega tus datos (CSV, Tabulador, JSON):
              </label>
              <textarea
                id="raw-paste-textarea"
                rows={5}
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder={`Mes,Ventas_USD,Gastos,Leads_Nuevos
Enero,15000,1200,320
Febrero,18500,1500,410
Marzo,22000,1800,580`}
                className="w-full text-xs font-mono p-3 border border-zinc-800 rounded-xl bg-zinc-950 text-zinc-200 placeholder-zinc-650 focus:outline-none focus:bg-zinc-900 focus:border-indigo-500 transition-all resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                id="submit-pasted-data"
                type="submit"
                className="inline-flex items-center gap-1.5 bg-indigo-600 border border-transparent text-white px-4 py-2.5 text-xs font-semibold rounded-lg hover:bg-indigo-500 focus:outline-none cursor-pointer shadow-md transition-all duration-200"
              >
                <Table className="w-3.5 h-3.5" />
                Interpretar y Visualizar Datos
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: FILE DRAG DROP ZONE */}
        {activeTab === 'upload' && (
          <div className="space-y-4">
            <div
              id="file-dropzone-container"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-950/20'
                  : 'border-zinc-805 bg-zinc-950/20 hover:border-indigo-500/60 hover:bg-zinc-850/10'
              }`}
            >
              <input
                id="hidden-file-input"
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.json"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="inline-flex items-center justify-center p-3 bg-indigo-950/40 text-indigo-400 border border-indigo-900/30 rounded-xl mb-3 group-hover:scale-105 transition-all">
                <Upload className="w-5 h-5" />
              </div>
              <h5 className="text-[13px] font-semibold text-zinc-200 mb-1">
                Arrastra tu archivo aquí o <span className="text-indigo-400 decoration-transparent hover:underline">haz clic para examinar</span>
              </h5>
              <p className="text-[10px] text-zinc-500 max-w-xs leading-normal font-sans">
                Admite archivos CSV, TSV estructurados u objetos JSON legibles (.csv, .tsv, .json)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
