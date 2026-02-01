import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import { getAccountManager } from '../modules/accounts/index.js';
import { getSheetsService } from '../modules/sheets/index.js';
import { extractSpreadsheetIdFromUrl, formatSpreadsheetAsText, formatOperationResult, formatValuesAsTable, formatSheetsListAsText } from '../modules/sheets/formatters.js';
import { resolveEmail } from '../utils/account.js';
import {
  ReadSpreadsheetOptions,
  ReadValuesOptions,
  CreateSpreadsheetOptions,
  AppendValuesOptions,
  UpdateValuesOptions,
  ClearValuesOptions,
  AddSheetOptions,
  DeleteSheetOptions,
  ListSheetsOptions,
  SpreadsheetResponse,
  SheetInfo,
  BatchGetValuesOptions,
  BatchUpdateValuesOptions,
  FindReplaceOptions,
  FormatCellsOptions,
  CellColor,
  BorderStyle,
} from '../modules/sheets/types.js';
import { McpToolResponse } from './types.js';

// Handler argument types
interface ReadSpreadsheetArgs {
  email?: string;
  spreadsheetId: string;
  range?: string;
  maxRows?: number;
  maxCols?: number;
  returnJson?: boolean;
}

interface ReadValuesArgs {
  email?: string;
  spreadsheetId: string;
  range: string;
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

interface CreateSpreadsheetArgs {
  email?: string;
  title: string;
  sheetTitles?: string[];
}

interface AppendValuesArgs {
  email?: string;
  spreadsheetId: string;
  range: string;
  values: (string | number | boolean | null)[][];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface UpdateValuesArgs {
  email?: string;
  spreadsheetId: string;
  range: string;
  values: (string | number | boolean | null)[][];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface ClearValuesArgs {
  email?: string;
  spreadsheetId: string;
  range: string;
}

interface ListSheetsArgs {
  email?: string;
  spreadsheetId: string;
}

interface AddSheetArgs {
  email?: string;
  spreadsheetId: string;
  title: string;
  rowCount?: number;
  columnCount?: number;
}

interface DeleteSheetArgs {
  email?: string;
  spreadsheetId: string;
  sheetId: number;
}

interface ExtractIdArgs {
  input: string;
}

interface BatchGetValuesArgs {
  email?: string;
  spreadsheetId: string;
  ranges: string[];
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

interface BatchUpdateValuesArgs {
  email?: string;
  spreadsheetId: string;
  data: {
    range: string;
    values: (string | number | boolean | null)[][];
  }[];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface FindReplaceArgs {
  email?: string;
  spreadsheetId: string;
  find: string;
  replacement: string;
  sheetId?: number;
  matchCase?: boolean;
  matchEntireCell?: boolean;
  searchByRegex?: boolean;
  includeFormulas?: boolean;
}

interface FormatCellsArgs {
  email?: string;
  spreadsheetId: string;
  sheetId: number;
  startRowIndex: number;
  endRowIndex: number;
  startColumnIndex: number;
  endColumnIndex: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontSize?: number;
  textColor?: CellColor;
  backgroundColor?: CellColor;
  borderStyle?: BorderStyle;
  borderColor?: CellColor;
}

/**
 * Read spreadsheet metadata and optionally values
 */
export async function handleReadSpreadsheet(args: ReadSpreadsheetArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: ReadSpreadsheetOptions = {
      range: args.range,
      maxRows: args.maxRows,
      maxCols: args.maxCols,
      returnJson: args.returnJson,
    };
    
    const result = await sheetsService.getSpreadsheet(email, args.spreadsheetId, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to read spreadsheet');
    }
    
    if (args.returnJson) {
      return result.data;
    }
    
    // Format as human-readable text
    const response = result.data as SpreadsheetResponse;
    return formatSpreadsheetAsText(response);
  });
}

/**
 * Read values from a specific range
 */
export async function handleReadSpreadsheetValues(args: ReadValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: ReadValuesOptions = {
      range: args.range,
      majorDimension: args.majorDimension,
      returnJson: args.returnJson,
    };
    
    const result = await sheetsService.getValues(email, args.spreadsheetId, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to read spreadsheet values');
    }
    
    if (args.returnJson) {
      return result.data;
    }
    
    // Format as human-readable text
    const response = result.data as SpreadsheetResponse;
    const header = `Range: ${args.range}\nSpreadsheet: ${response.spreadsheetUrl}\n---\n`;
    const table = formatValuesAsTable(response.values);
    return header + table;
  });
}

/**
 * Create a new spreadsheet
 */
export async function handleCreateSpreadsheet(args: CreateSpreadsheetArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: CreateSpreadsheetOptions = {
      title: args.title,
      sheetTitles: args.sheetTitles,
    };
    
    const result = await sheetsService.createSpreadsheet(email, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to create spreadsheet');
    }
    
    const response = result.data as SpreadsheetResponse;
    let message = `Spreadsheet created successfully!\n\nTitle: ${response.title}\nURL: ${response.spreadsheetUrl}\nID: ${response.spreadsheetId}`;
    
    if (response.sheets && response.sheets.length > 0) {
      message += `\nSheets: ${response.sheets.map(s => s.title).join(', ')}`;
    }
    
    return message;
  });
}

/**
 * Append values to a spreadsheet
 */
export async function handleAppendValues(args: AppendValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: AppendValuesOptions = {
      spreadsheetId: args.spreadsheetId,
      range: args.range,
      values: args.values,
      valueInputOption: args.valueInputOption,
    };
    
    const result = await sheetsService.appendValues(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to append values');
    }
    
    return formatOperationResult('Append', args.spreadsheetId, {
      updatedCells: result.updatedCells,
      updatedRows: result.updatedRows,
    });
  });
}

/**
 * Update values in a specific range
 */
export async function handleUpdateValues(args: UpdateValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: UpdateValuesOptions = {
      spreadsheetId: args.spreadsheetId,
      range: args.range,
      values: args.values,
      valueInputOption: args.valueInputOption,
    };
    
    const result = await sheetsService.updateValues(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to update values');
    }
    
    return formatOperationResult('Update', args.spreadsheetId, {
      updatedCells: result.updatedCells,
      updatedRows: result.updatedRows,
    });
  });
}

/**
 * Clear values from a range
 */
export async function handleClearValues(args: ClearValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: ClearValuesOptions = {
      spreadsheetId: args.spreadsheetId,
      range: args.range,
    };
    
    const result = await sheetsService.clearValues(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to clear values');
    }
    
    return formatOperationResult('Clear', args.spreadsheetId, {
      clearedRange: result.clearedRange,
    });
  });
}

/**
 * List sheets in a spreadsheet
 */
export async function handleListSheets(args: ListSheetsArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: ListSheetsOptions = {
      spreadsheetId: args.spreadsheetId,
    };
    
    const result = await sheetsService.listSheets(email, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to list sheets');
    }
    
    const response = result.data as SpreadsheetResponse;
    const header = `Spreadsheet: ${response.title}\nURL: ${response.spreadsheetUrl}\n---\n`;
    const sheetsList = formatSheetsListAsText(response.sheets || []);
    return header + sheetsList;
  });
}

/**
 * Add a new sheet to a spreadsheet
 */
export async function handleAddSheet(args: AddSheetArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: AddSheetOptions = {
      spreadsheetId: args.spreadsheetId,
      title: args.title,
      rowCount: args.rowCount,
      columnCount: args.columnCount,
    };
    
    const result = await sheetsService.addSheet(email, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to add sheet');
    }
    
    const sheetInfo = result.data as SheetInfo;
    return formatOperationResult('Add sheet', args.spreadsheetId, {
      sheetTitle: sheetInfo.title,
    }) + `\nSheet ID: ${sheetInfo.sheetId}`;
  });
}

/**
 * Delete a sheet from a spreadsheet
 */
export async function handleDeleteSheet(args: DeleteSheetArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: DeleteSheetOptions = {
      spreadsheetId: args.spreadsheetId,
      sheetId: args.sheetId,
    };
    
    const result = await sheetsService.deleteSheet(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to delete sheet');
    }
    
    return `Sheet deleted successfully!\n\nSpreadsheet URL: https://docs.google.com/spreadsheets/d/${args.spreadsheetId}/edit\nDeleted sheet ID: ${args.sheetId}`;
  });
}

/**
 * Extract spreadsheet ID from URL or validate existing ID
 */
export async function handleExtractSpreadsheetId(args: ExtractIdArgs): Promise<McpToolResponse | string | object> {
  const spreadsheetId = extractSpreadsheetIdFromUrl(args.input);
  
  if (!spreadsheetId) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Could not extract spreadsheet ID from input: "${args.input}". Expected a Google Sheets URL (e.g., https://docs.google.com/spreadsheets/d/{id}/edit) or a valid spreadsheet ID.`
    );
  }
  
  return `Spreadsheet ID: ${spreadsheetId}`;
}

/**
 * Batch read values from multiple ranges in a single API call
 */
export async function handleBatchGetValues(args: BatchGetValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: BatchGetValuesOptions = {
      spreadsheetId: args.spreadsheetId,
      ranges: args.ranges,
      majorDimension: args.majorDimension,
      returnJson: args.returnJson,
    };
    
    const result = await sheetsService.batchGetValues(email, options);
    
    if (!result.success || !result.data) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to batch read values');
    }
    
    if (args.returnJson) {
      return result.data;
    }
    
    // Format as human-readable text with all ranges
    let output = `Batch Read: ${args.ranges.length} range(s)\nSpreadsheet: https://docs.google.com/spreadsheets/d/${args.spreadsheetId}/edit\n`;
    
    for (const rangeData of result.data) {
      output += `\n--- ${rangeData.range} ---\n`;
      output += formatValuesAsTable(rangeData.values);
    }
    
    return output;
  });
}

/**
 * Batch update values in multiple ranges in a single API call
 */
export async function handleBatchUpdateValues(args: BatchUpdateValuesArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: BatchUpdateValuesOptions = {
      spreadsheetId: args.spreadsheetId,
      data: args.data,
      valueInputOption: args.valueInputOption,
    };
    
    const result = await sheetsService.batchUpdateValues(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to batch update values');
    }
    
    const ranges = args.data.map(d => d.range).join(', ');
    return `Batch update completed successfully!\n\nSpreadsheet: https://docs.google.com/spreadsheets/d/${args.spreadsheetId}/edit\nRanges updated: ${ranges}\nTotal cells updated: ${result.totalUpdatedCells ?? 0}\nTotal rows updated: ${result.totalUpdatedRows ?? 0}\nTotal sheets affected: ${result.totalUpdatedSheets ?? 0}`;
  });
}

/**
 * Find and replace text throughout a spreadsheet or specific sheet
 */
export async function handleFindReplace(args: FindReplaceArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: FindReplaceOptions = {
      spreadsheetId: args.spreadsheetId,
      find: args.find,
      replacement: args.replacement,
      sheetId: args.sheetId,
      matchCase: args.matchCase,
      matchEntireCell: args.matchEntireCell,
      searchByRegex: args.searchByRegex,
      includeFormulas: args.includeFormulas,
    };
    
    const result = await sheetsService.findAndReplace(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to find and replace');
    }
    
    const scope = args.sheetId !== undefined ? `sheet ID ${args.sheetId}` : 'all sheets';
    return `Find and replace completed!\n\nSpreadsheet: https://docs.google.com/spreadsheets/d/${args.spreadsheetId}/edit\nScope: ${scope}\nFind: "${args.find}"\nReplace: "${args.replacement}"\n\nOccurrences changed: ${result.occurrencesChanged ?? 0}\nValues changed: ${result.valuesChanged ?? 0}\nRows changed: ${result.rowsChanged ?? 0}\nSheets changed: ${result.sheetsChanged ?? 0}\nFormulas changed: ${result.formulasChanged ?? 0}`;
  });
}

/**
 * Format cells (bold, colors, borders)
 */
export async function handleFormatCells(args: FormatCellsArgs): Promise<McpToolResponse | string | object> {
  const accountManager = getAccountManager();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(args);
  
  return await accountManager.withTokenRenewal(email, async () => {
    const sheetsService = getSheetsService();
    
    const options: FormatCellsOptions = {
      spreadsheetId: args.spreadsheetId,
      sheetId: args.sheetId,
      startRowIndex: args.startRowIndex,
      endRowIndex: args.endRowIndex,
      startColumnIndex: args.startColumnIndex,
      endColumnIndex: args.endColumnIndex,
      bold: args.bold,
      italic: args.italic,
      underline: args.underline,
      strikethrough: args.strikethrough,
      fontSize: args.fontSize,
      textColor: args.textColor,
      backgroundColor: args.backgroundColor,
      borderStyle: args.borderStyle,
      borderColor: args.borderColor,
    };
    
    const result = await sheetsService.formatCells(email, options);
    
    if (!result.success) {
      throw new McpError(ErrorCode.InternalError, result.error || 'Failed to format cells');
    }
    
    // Build a description of applied formatting (check for explicit values, not truthy)
    const formatOpts: string[] = [];
    if (args.bold !== undefined) formatOpts.push(args.bold ? 'bold' : 'bold=false');
    if (args.italic !== undefined) formatOpts.push(args.italic ? 'italic' : 'italic=false');
    if (args.underline !== undefined) formatOpts.push(args.underline ? 'underline' : 'underline=false');
    if (args.strikethrough !== undefined) formatOpts.push(args.strikethrough ? 'strikethrough' : 'strikethrough=false');
    if (args.fontSize !== undefined) formatOpts.push(`fontSize=${args.fontSize}`);
    if (args.textColor !== undefined) formatOpts.push('textColor');
    if (args.backgroundColor !== undefined) formatOpts.push('backgroundColor');
    if (args.borderStyle !== undefined || args.borderColor !== undefined) formatOpts.push('borders');
    
    const rangeDesc = `rows ${args.startRowIndex}-${args.endRowIndex - 1}, cols ${args.startColumnIndex}-${args.endColumnIndex - 1}`;
    return `Formatting applied successfully!\n\nSpreadsheet: https://docs.google.com/spreadsheets/d/${args.spreadsheetId}/edit\nSheet ID: ${args.sheetId}\nRange: ${rangeDesc} (0-based indices)\nFormatting: ${formatOpts.join(', ') || 'none specified'}`;
  });
}
