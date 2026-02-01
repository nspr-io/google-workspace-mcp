import { google, sheets_v4 } from 'googleapis';
import { BaseGoogleService } from '../../services/base/BaseGoogleService.js';
import {
  SheetsOperationResult,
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
  BatchOperationResult,
  BatchValuesResult,
  FindReplaceOptions,
  FindReplaceResult,
  FormatCellsOptions,
  FormatResult,
} from './types.js';
import { SHEETS_SCOPES } from './scopes.js';

const DEFAULT_MAX_ROWS = 1000;
const DEFAULT_MAX_COLS = 26; // A-Z
const TRUNCATION_MARKER = '\n\n[TRUNCATED - spreadsheet exceeds row/column limit]';

export class SheetsService extends BaseGoogleService<sheets_v4.Sheets> {
  private initialized = false;

  constructor() {
    super({
      serviceName: 'Google Sheets',
      version: 'v4',
    });
  }

  public async initialize(): Promise<void> {
    try {
      await super.initialize();
      this.initialized = true;
    } catch (error) {
      throw this.handleError(error, 'Failed to initialize Sheets service');
    }
  }

  public async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  private checkInitialized(): void {
    if (!this.initialized) {
      throw this.handleError(
        new Error('Sheets service not initialized'),
        'Please ensure the service is initialized before use'
      );
    }
  }

  /**
   * Construct a Google Sheets URL from spreadsheet ID
   */
  private constructSpreadsheetUrl(spreadsheetId: string): string {
    return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
  }

  /**
   * Extract sheet info from sheet properties
   */
  private extractSheetInfo(sheet: sheets_v4.Schema$Sheet): SheetInfo {
    const props = sheet.properties || {};
    return {
      sheetId: props.sheetId ?? 0,
      title: props.title || 'Untitled Sheet',
      index: props.index ?? 0,
      rowCount: props.gridProperties?.rowCount ?? undefined,
      columnCount: props.gridProperties?.columnCount ?? undefined,
    };
  }

  /**
   * Get spreadsheet metadata and optionally values
   */
  async getSpreadsheet(
    email: string,
    spreadsheetId: string,
    options: ReadSpreadsheetOptions = {}
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      // Get spreadsheet metadata
      const metadataResponse = await client.spreadsheets.get({
        spreadsheetId,
        includeGridData: false,
      });

      const spreadsheet = metadataResponse.data;
      const sheets = spreadsheet.sheets?.map(s => this.extractSheetInfo(s)) || [];

      // If a range is specified, also get values
      let values: (string | number | boolean | null)[][] | undefined;
      let truncated = false;

      if (options.range) {
        const valuesResult = await this.getValues(email, spreadsheetId, {
          range: options.range,
          returnJson: true,
        });

        if (valuesResult.success && valuesResult.data) {
          const valueRange = valuesResult.data as sheets_v4.Schema$ValueRange;
          values = valueRange.values as (string | number | boolean | null)[][] | undefined;

          // Apply truncation if needed
          const maxRows = options.maxRows ?? DEFAULT_MAX_ROWS;
          const maxCols = options.maxCols ?? DEFAULT_MAX_COLS;

          if (values && values.length > maxRows) {
            values = values.slice(0, maxRows);
            truncated = true;
          }
          if (values) {
            values = values.map(row => {
              if (row.length > maxCols) {
                truncated = true;
                return row.slice(0, maxCols);
              }
              return row;
            });
          }
        }
      }

      const result: SpreadsheetResponse = {
        title: spreadsheet.properties?.title || 'Untitled',
        spreadsheetId: spreadsheet.spreadsheetId || spreadsheetId,
        spreadsheetUrl: this.constructSpreadsheetUrl(spreadsheet.spreadsheetId || spreadsheetId),
        sheets,
        values,
        truncated,
      };

      return {
        success: true,
        data: options.returnJson ? spreadsheet : result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Read values from a spreadsheet range
   */
  async getValues(
    email: string,
    spreadsheetId: string,
    options: ReadValuesOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.get({
        spreadsheetId,
        range: options.range,
        majorDimension: options.majorDimension || 'ROWS',
      });

      if (options.returnJson) {
        return {
          success: true,
          data: response.data,
        };
      }

      // Format as SpreadsheetResponse for human-readable output
      const values = response.data.values as (string | number | boolean | null)[][] | undefined;
      const result: SpreadsheetResponse = {
        title: options.range,
        spreadsheetId,
        spreadsheetUrl: this.constructSpreadsheetUrl(spreadsheetId),
        values,
      };

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Create a new spreadsheet
   */
  async createSpreadsheet(
    email: string,
    options: CreateSpreadsheetOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      // Build sheets array if sheet titles provided
      const sheets: sheets_v4.Schema$Sheet[] | undefined = options.sheetTitles?.map((title, index) => ({
        properties: {
          title,
          index,
        },
      }));

      const response = await client.spreadsheets.create({
        requestBody: {
          properties: {
            title: options.title,
          },
          sheets: sheets || undefined,
        },
      });

      const spreadsheet = response.data;
      if (!spreadsheet.spreadsheetId) {
        return {
          success: false,
          error: 'Failed to create spreadsheet - no spreadsheetId returned',
        };
      }

      const result: SpreadsheetResponse = {
        title: options.title,
        spreadsheetId: spreadsheet.spreadsheetId,
        spreadsheetUrl: this.constructSpreadsheetUrl(spreadsheet.spreadsheetId),
        sheets: spreadsheet.sheets?.map(s => this.extractSheetInfo(s)),
      };

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Append values to a spreadsheet (adds rows after existing data)
   */
  async appendValues(
    email: string,
    options: AppendValuesOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.append({
        spreadsheetId: options.spreadsheetId,
        range: options.range,
        valueInputOption: options.valueInputOption || 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: {
          values: options.values,
        },
      });

      const updates = response.data.updates;
      return {
        success: true,
        data: {
          title: options.range,
          spreadsheetId: options.spreadsheetId,
          spreadsheetUrl: this.constructSpreadsheetUrl(options.spreadsheetId),
        },
        updatedCells: updates?.updatedCells ?? undefined,
        updatedRows: updates?.updatedRows ?? undefined,
        updatedColumns: updates?.updatedColumns ?? undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Update values in a specific range
   */
  async updateValues(
    email: string,
    options: UpdateValuesOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.update({
        spreadsheetId: options.spreadsheetId,
        range: options.range,
        valueInputOption: options.valueInputOption || 'USER_ENTERED',
        requestBody: {
          values: options.values,
        },
      });

      return {
        success: true,
        data: {
          title: options.range,
          spreadsheetId: options.spreadsheetId,
          spreadsheetUrl: this.constructSpreadsheetUrl(options.spreadsheetId),
        },
        updatedCells: response.data.updatedCells ?? undefined,
        updatedRows: response.data.updatedRows ?? undefined,
        updatedColumns: response.data.updatedColumns ?? undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Clear values in a range
   */
  async clearValues(
    email: string,
    options: ClearValuesOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.clear({
        spreadsheetId: options.spreadsheetId,
        range: options.range,
      });

      return {
        success: true,
        data: {
          title: options.range,
          spreadsheetId: options.spreadsheetId,
          spreadsheetUrl: this.constructSpreadsheetUrl(options.spreadsheetId),
        },
        clearedRange: response.data.clearedRange ?? undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Add a new sheet to an existing spreadsheet
   */
  async addSheet(
    email: string,
    options: AddSheetOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.batchUpdate({
        spreadsheetId: options.spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: options.title,
                  gridProperties: {
                    rowCount: options.rowCount || 1000,
                    columnCount: options.columnCount || 26,
                  },
                },
              },
            },
          ],
        },
      });

      const addedSheet = response.data.replies?.[0]?.addSheet;
      if (!addedSheet?.properties) {
        return {
          success: false,
          error: 'Failed to add sheet - no sheet properties returned',
        };
      }

      const sheetInfo: SheetInfo = {
        sheetId: addedSheet.properties.sheetId ?? 0,
        title: addedSheet.properties.title || options.title,
        index: addedSheet.properties.index ?? 0,
        rowCount: addedSheet.properties.gridProperties?.rowCount ?? undefined,
        columnCount: addedSheet.properties.gridProperties?.columnCount ?? undefined,
      };

      return {
        success: true,
        data: sheetInfo,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Delete a sheet from a spreadsheet
   */
  async deleteSheet(
    email: string,
    options: DeleteSheetOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      await client.spreadsheets.batchUpdate({
        spreadsheetId: options.spreadsheetId,
        requestBody: {
          requests: [
            {
              deleteSheet: {
                sheetId: options.sheetId,
              },
            },
          ],
        },
      });

      return {
        success: true,
        data: {
          title: `Sheet ${options.sheetId} deleted`,
          spreadsheetId: options.spreadsheetId,
          spreadsheetUrl: this.constructSpreadsheetUrl(options.spreadsheetId),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * List all sheets in a spreadsheet
   */
  async listSheets(
    email: string,
    options: ListSheetsOptions
  ): Promise<SheetsOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.get({
        spreadsheetId: options.spreadsheetId,
        fields: 'spreadsheetId,properties.title,sheets.properties',
      });

      const spreadsheet = response.data;
      const sheets = spreadsheet.sheets?.map(s => this.extractSheetInfo(s)) || [];

      const result: SpreadsheetResponse = {
        title: spreadsheet.properties?.title || 'Untitled',
        spreadsheetId: spreadsheet.spreadsheetId || options.spreadsheetId,
        spreadsheetUrl: this.constructSpreadsheetUrl(spreadsheet.spreadsheetId || options.spreadsheetId),
        sheets,
      };

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Batch read values from multiple ranges in a single API call
   */
  async batchGetValues(
    email: string,
    options: BatchGetValuesOptions
  ): Promise<BatchOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.batchGet({
        spreadsheetId: options.spreadsheetId,
        ranges: options.ranges,
        majorDimension: options.majorDimension || 'ROWS',
      });

      const valueRanges = response.data.valueRanges ?? [];
      const results: BatchValuesResult[] = valueRanges.map(vr => ({
        range: vr.range || '',
        values: (vr.values as (string | number | boolean | null)[][]) ?? [],
      }));

      return {
        success: true,
        data: results,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Batch update values in multiple ranges in a single API call
   */
  async batchUpdateValues(
    email: string,
    options: BatchUpdateValuesOptions
  ): Promise<BatchOperationResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const response = await client.spreadsheets.values.batchUpdate({
        spreadsheetId: options.spreadsheetId,
        requestBody: {
          valueInputOption: options.valueInputOption || 'USER_ENTERED',
          data: options.data.map(d => ({
            range: d.range,
            values: d.values,
          })),
        },
      });

      return {
        success: true,
        totalUpdatedCells: response.data.totalUpdatedCells ?? undefined,
        totalUpdatedRows: response.data.totalUpdatedRows ?? undefined,
        totalUpdatedSheets: response.data.totalUpdatedSheets ?? undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Find and replace text throughout a spreadsheet or specific sheet
   */
  async findAndReplace(
    email: string,
    options: FindReplaceOptions
  ): Promise<FindReplaceResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const findReplaceRequest: sheets_v4.Schema$FindReplaceRequest = {
        find: options.find,
        replacement: options.replacement,
        matchCase: options.matchCase ?? false,
        matchEntireCell: options.matchEntireCell ?? false,
        searchByRegex: options.searchByRegex ?? false,
        includeFormulas: options.includeFormulas ?? false,
      };

      // Scope: specific sheet or all sheets
      if (options.sheetId !== undefined) {
        findReplaceRequest.sheetId = options.sheetId;
      } else {
        findReplaceRequest.allSheets = true;
      }

      const response = await client.spreadsheets.batchUpdate({
        spreadsheetId: options.spreadsheetId,
        requestBody: {
          requests: [{ findReplace: findReplaceRequest }],
        },
      });

      const replies = response.data.replies ?? [];
      const fr = replies[0]?.findReplace;

      return {
        success: true,
        occurrencesChanged: fr?.occurrencesChanged ?? 0,
        valuesChanged: fr?.valuesChanged ?? 0,
        rowsChanged: fr?.rowsChanged ?? 0,
        sheetsChanged: fr?.sheetsChanged ?? 0,
        formulasChanged: fr?.formulasChanged ?? 0,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Format cells (bold, colors, borders)
   */
  async formatCells(
    email: string,
    options: FormatCellsOptions
  ): Promise<FormatResult> {
    try {
      await this.ensureInitialized();
      this.checkInitialized();
      await this.validateScopes(email, [SHEETS_SCOPES.FULL]);

      const client = await this.getAuthenticatedClient(email, (auth) =>
        google.sheets({ version: 'v4', auth })
      );

      const range: sheets_v4.Schema$GridRange = {
        sheetId: options.sheetId,
        startRowIndex: options.startRowIndex,
        endRowIndex: options.endRowIndex,
        startColumnIndex: options.startColumnIndex,
        endColumnIndex: options.endColumnIndex,
      };

      const requests: sheets_v4.Schema$Request[] = [];
      const fields: string[] = [];

      // Build cell format
      const cellFormat: sheets_v4.Schema$CellFormat = {};
      const textFormat: sheets_v4.Schema$TextFormat = {};

      // Text formatting options
      if (options.bold !== undefined) {
        textFormat.bold = options.bold;
        fields.push('userEnteredFormat.textFormat.bold');
      }
      if (options.italic !== undefined) {
        textFormat.italic = options.italic;
        fields.push('userEnteredFormat.textFormat.italic');
      }
      if (options.underline !== undefined) {
        textFormat.underline = options.underline;
        fields.push('userEnteredFormat.textFormat.underline');
      }
      if (options.strikethrough !== undefined) {
        textFormat.strikethrough = options.strikethrough;
        fields.push('userEnteredFormat.textFormat.strikethrough');
      }
      if (options.fontSize !== undefined) {
        textFormat.fontSize = options.fontSize;
        fields.push('userEnteredFormat.textFormat.fontSize');
      }
      if (options.textColor) {
        textFormat.foregroundColor = {
          red: options.textColor.red ?? 0,
          green: options.textColor.green ?? 0,
          blue: options.textColor.blue ?? 0,
        };
        fields.push('userEnteredFormat.textFormat.foregroundColor');
      }

      if (Object.keys(textFormat).length > 0) {
        cellFormat.textFormat = textFormat;
      }

      // Background color
      if (options.backgroundColor) {
        cellFormat.backgroundColor = {
          red: options.backgroundColor.red ?? 1,
          green: options.backgroundColor.green ?? 1,
          blue: options.backgroundColor.blue ?? 1,
        };
        fields.push('userEnteredFormat.backgroundColor');
      }

      // Add repeatCell request if we have any formatting
      if (fields.length > 0) {
        requests.push({
          repeatCell: {
            range,
            cell: {
              userEnteredFormat: cellFormat,
            },
            fields: fields.join(','),
          },
        });
      }

      // Add borders if specified
      if (options.borderStyle || options.borderColor) {
        const border: sheets_v4.Schema$Border = {
          style: options.borderStyle || 'SOLID',
          color: options.borderColor
            ? {
                red: options.borderColor.red ?? 0,
                green: options.borderColor.green ?? 0,
                blue: options.borderColor.blue ?? 0,
              }
            : { red: 0, green: 0, blue: 0 },
        };

        requests.push({
          updateBorders: {
            range,
            top: border,
            bottom: border,
            left: border,
            right: border,
            innerHorizontal: border,
            innerVertical: border,
          },
        });
      }

      if (requests.length === 0) {
        return {
          success: false,
          error: 'No formatting options specified',
        };
      }

      await client.spreadsheets.batchUpdate({
        spreadsheetId: options.spreadsheetId,
        requestBody: { requests },
      });

      return {
        success: true,
        spreadsheetId: options.spreadsheetId,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }
}
