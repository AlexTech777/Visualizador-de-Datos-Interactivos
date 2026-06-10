import { ColumnType, ColumnInfo, DataRow, Dataset } from '../types';

/**
 * Attempts to parse a string into its most logical primitive type.
 */
function parseValue(val: string): any {
  if (val === undefined || val === null) return '';
  const trimmed = val.trim();
  if (trimmed === '') return '';

  // Boolean detection
  const lower = trimmed.toLowerCase();
  if (lower === 'true' || lower === 'verdadero' || lower === 'sí' || lower === 'si') return true;
  if (lower === 'false' || lower === 'falso' || lower === 'no') return false;

  // Number detection
  // Clean possible formatting elements, e.g. currency signs or percentage signs at the end, but store as numeric
  let cleanNum = trimmed.replace(/[$,€]/g, '').trim();
  if (cleanNum.endsWith('%')) {
    const rawVal = parseFloat(cleanNum.slice(0, -1));
    return isNaN(rawVal) ? trimmed : rawVal;
  }
  
  // Simple negative/decimal format check
  if (/^-?\d+(\.\d+)?$/.test(cleanNum)) {
    const parsed = parseFloat(cleanNum);
    if (!isNaN(parsed)) return parsed;
  }

  // Date detection (YYYY-MM-DD or simple ISO representations)
  if (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?Z?)?$/.test(trimmed)) {
    const parsedDate = Date.parse(trimmed);
    if (!isNaN(parsedDate)) {
      return trimmed; // Return raw string but we mark type as date
    }
  }

  return trimmed;
}

/**
 * Parses a CSV / TSV text block into a high-fidelity list of DataRow objects.
 */
export function parseCSV(rawText: string, delimiter?: string): DataRow[] {
  if (!rawText || !rawText.trim()) return [];

  // Split lines, handling quotes or line endings
  const lines = rawText.split(/\r?\n/);
  if (lines.length === 0) return [];

  // Detect delimiter if not given
  if (!delimiter) {
    const firstLine = lines[0];
    const commas = (firstLine.match(/,/g) || []).length;
    const tabs = (firstLine.match(/\t/g) || []).length;
    const semicolons = (firstLine.match(/;/g) || []).length;
    
    if (tabs > commas && tabs > semicolons) delimiter = '\t';
    else if (semicolons > commas && semicolons > tabs) delimiter = ';';
    else delimiter = ',';
  }

  // Parse header
  const headers = splitCSVLine(lines[0], delimiter).map(h => h.trim().replace(/^["']|["']$/g, ''));
  if (headers.length === 0 || headers.every(h => h === '')) return [];

  const rows: DataRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = splitCSVLine(line, delimiter);
    const row: DataRow = {};

    headers.forEach((header, index) => {
      if (!header) return;
      const rawVal = values[index];
      row[header] = rawVal !== undefined ? parseValue(rawVal) : '';
    });

    rows.push(row);
  }

  return rows;
}

/**
 * Split a CSV line, respecting quotes.
 */
function splitCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

/**
 * Infer ColumnInfo configurations from an array of DataRows.
 */
export function inferColumns(rows: DataRow[]): ColumnInfo[] {
  if (rows.length === 0) return [];

  const allKeys = Array.from(new Set(rows.flatMap(r => Object.keys(r))));
  const columns: ColumnInfo[] = [];

  allKeys.forEach(key => {
    // Collect non-empty values
    const values = rows.map(r => r[key]).filter(v => v !== undefined && v !== null && v !== '');
    
    if (values.length === 0) {
      columns.push({
        key,
        type: 'string',
        distinctCount: 0,
        sampleValues: []
      });
      return;
    }

    // Determine type by checking the majority of values
    let numberCount = 0;
    let booleanCount = 0;
    let dateCount = 0;

    values.forEach(v => {
      if (typeof v === 'number') numberCount++;
      else if (typeof v === 'boolean') booleanCount++;
      else if (typeof v === 'string') {
        const isDate = /^\d{4}-\d{2}-\d{2}/.test(v) && !isNaN(Date.parse(v));
        if (isDate) dateCount++;
      }
    });

    let primaryType: ColumnType = 'string';
    const total = values.length;
    if (numberCount / total > 0.5) primaryType = 'number';
    else if (booleanCount / total > 0.5) primaryType = 'boolean';
    else if (dateCount / total > 0.5) primaryType = 'date';

    // Normalize types in rows to guarantee matching types
    rows.forEach(row => {
      const raw = row[key];
      if (raw === undefined || raw === null || raw === '') {
        row[key] = primaryType === 'number' ? null : '';
        return;
      }
      if (primaryType === 'number') {
        const num = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(/[$,€]/g, '').trim());
        row[key] = isNaN(num) ? null : num;
      } else if (primaryType === 'boolean') {
        row[key] = !!raw;
      } else {
        row[key] = String(raw);
      }
    });

    const distinctValues = Array.from(new Set(rows.map(r => r[key]).filter(v => v !== null && v !== '')));
    const sampleValues = distinctValues.slice(0, 5);

    const info: ColumnInfo = {
      key,
      type: primaryType,
      distinctCount: distinctValues.length,
      sampleValues
    };

    if (primaryType === 'number') {
      const validNums = rows.map(r => r[key]).filter(v => typeof v === 'number' && v !== null) as number[];
      if (validNums.length > 0) {
        info.min = Math.min(...validNums);
        info.max = Math.max(...validNums);
      }
    }

    columns.push(info);
  });

  return columns;
}

/**
 * Parsers a raw JSON array of objects.
 */
export function parseJSON(rawText: string): DataRow[] {
  try {
    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed)) {
      return parsed.map(item => {
        const row: DataRow = {};
        Object.keys(item).forEach(k => {
          row[k] = parseValue(String(item[k]));
        });
        return row;
      });
    } else if (typeof parsed === 'object' && parsed !== null) {
      // Single object - wrap in array
      const row: DataRow = {};
      Object.keys(parsed).forEach(k => {
        row[k] = parseValue(String(parsed[k]));
      });
      return [row];
    }
  } catch (e) {
    console.error('Invalid JSON parse input', e);
  }
  return [];
}

/**
 * Converts a table layout dataset (tab-separated or comma-separated columns)
 * to a standardized custom Dataset representation.
 */
export function buildDatasetFromText(id: string, name: string, rawText: string): Dataset | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  let rows: DataRow[] = [];
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    rows = parseJSON(trimmed);
  } else {
    rows = parseCSV(trimmed);
  }

  if (rows.length === 0) return null;

  const columns = inferColumns(rows);
  return {
    id,
    name,
    columns,
    rows
  };
}
