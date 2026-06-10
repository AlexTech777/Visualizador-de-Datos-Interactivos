export type ColumnType = 'number' | 'string' | 'boolean' | 'date';

export interface ColumnInfo {
  key: string;
  type: ColumnType;
  distinctCount: number;
  sampleValues: any[];
  min?: number;
  max?: number;
}

export interface DataRow {
  [key: string]: any;
}

export interface Dataset {
  id: string;
  name: string;
  description?: string;
  columns: ColumnInfo[];
  rows: DataRow[];
}

export type ChartType = 'bar' | 'line' | 'area' | 'pie' | 'scatter' | 'radar';

export type AggregationType = 'none' | 'sum' | 'avg' | 'count' | 'min' | 'max';

export interface ChartConfig {
  type: ChartType;
  xAxisKey: string;
  yAxisKey: string;
  groupByKey: string; // Optional for multi-series / stack
  aggregation: AggregationType;
  colorPalette: string;
  showGrid: boolean;
  showLegend: boolean;
  showTooltip: boolean;
  stacked: boolean;
  isSmooth: boolean; // For lines/areas
}
