import { sheets_v4 } from 'googleapis';

// Re-export Google API types for convenience
export type Spreadsheet = sheets_v4.Schema$Spreadsheet;
export type Sheet = sheets_v4.Schema$Sheet;
export type SheetProperties = sheets_v4.Schema$SheetProperties;
export type CellData = sheets_v4.Schema$CellData;
export type RowData = sheets_v4.Schema$RowData;
export type GridData = sheets_v4.Schema$GridData;
export type ValueRange = sheets_v4.Schema$ValueRange;
export type BatchUpdateRequest = sheets_v4.Schema$BatchUpdateSpreadsheetRequest;
export type BatchUpdateResponse = sheets_v4.Schema$BatchUpdateSpreadsheetResponse;
export type Request = sheets_v4.Schema$Request;

export interface ReadSpreadsheetOptions {
  range?: string; // A1 notation (e.g., "Sheet1!A1:D10")
  maxRows?: number;
  maxCols?: number;
  returnJson?: boolean; // Default: false (human-readable text)
}

export interface ReadValuesOptions {
  range: string; // A1 notation, required
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

export interface CreateSpreadsheetOptions {
  title: string;
  sheetTitles?: string[]; // Optional initial sheet names
}

export interface AppendValuesOptions {
  spreadsheetId: string;
  range: string; // A1 notation for where to start appending
  values: (string | number | boolean | null)[][]; // 2D array of values
  valueInputOption?: 'RAW' | 'USER_ENTERED'; // Default: USER_ENTERED
}

export interface UpdateValuesOptions {
  spreadsheetId: string;
  range: string; // A1 notation
  values: (string | number | boolean | null)[][];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

export interface ClearValuesOptions {
  spreadsheetId: string;
  range: string; // A1 notation
}

export interface AddSheetOptions {
  spreadsheetId: string;
  title: string;
  rowCount?: number;
  columnCount?: number;
}

export interface DeleteSheetOptions {
  spreadsheetId: string;
  sheetId: number; // Numeric sheet ID (not title)
}

export interface SheetInfo {
  sheetId: number;
  title: string;
  index: number;
  rowCount?: number;
  columnCount?: number;
}

export interface SpreadsheetResponse {
  title: string;
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheets?: SheetInfo[];
  values?: (string | number | boolean | null)[][];
  truncated?: boolean;
}

export interface SheetsOperationResult {
  success: boolean;
  data?: SpreadsheetResponse | Spreadsheet | SheetInfo | ValueRange;
  error?: string;
  updatedCells?: number;
  updatedRows?: number;
  updatedColumns?: number;
  clearedRange?: string;
}

export interface ListSheetsOptions {
  spreadsheetId: string;
}

export interface ExtractIdResult {
  success: boolean;
  spreadsheetId?: string;
  error?: string;
}

// Batch operations
export interface BatchGetValuesOptions {
  spreadsheetId: string;
  ranges: string[]; // Array of A1 notation ranges
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

export interface BatchUpdateValuesOptions {
  spreadsheetId: string;
  data: {
    range: string;
    values: (string | number | boolean | null)[][];
  }[];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

export interface BatchValuesResult {
  range: string;
  values: (string | number | boolean | null)[][];
}

export interface BatchOperationResult {
  success: boolean;
  data?: BatchValuesResult[];
  error?: string;
  totalUpdatedCells?: number;
  totalUpdatedRows?: number;
  totalUpdatedSheets?: number;
}

// Find and replace
export interface FindReplaceOptions {
  spreadsheetId: string;
  find: string;
  replacement: string;
  sheetId?: number; // If omitted, searches all sheets
  matchCase?: boolean;
  matchEntireCell?: boolean;
  searchByRegex?: boolean;
  includeFormulas?: boolean;
}

export interface FindReplaceResult {
  success: boolean;
  error?: string;
  occurrencesChanged?: number;
  valuesChanged?: number;
  rowsChanged?: number;
  sheetsChanged?: number;
  formulasChanged?: number;
}

// Cell formatting
export interface CellColor {
  red?: number;   // 0.0 to 1.0
  green?: number; // 0.0 to 1.0
  blue?: number;  // 0.0 to 1.0
  alpha?: number; // 0.0 to 1.0
}

export type BorderStyle = 'NONE' | 'DOTTED' | 'DASHED' | 'SOLID' | 'SOLID_MEDIUM' | 'SOLID_THICK' | 'DOUBLE';

export interface FormatCellsOptions {
  spreadsheetId: string;
  sheetId: number;
  startRowIndex: number;
  endRowIndex: number; // Exclusive
  startColumnIndex: number;
  endColumnIndex: number; // Exclusive
  // Text formatting
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontSize?: number;
  // Colors
  textColor?: CellColor;
  backgroundColor?: CellColor;
  // Borders (if any border property is set, applies to all sides unless specific sides are set)
  borderStyle?: BorderStyle;
  borderColor?: CellColor;
}

export interface FormatResult {
  success: boolean;
  error?: string;
  spreadsheetId?: string;
}
