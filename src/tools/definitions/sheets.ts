import { ToolMetadata } from "../../modules/tools/registry.js";

// Google Sheets Tools
export const sheetsTools: ToolMetadata[] = [
  {
    name: 'read_workspace_spreadsheet',
    category: 'Sheets/Spreadsheets',
    description: `Read metadata and optionally values from a Google Sheets spreadsheet.

    Returns human-readable text by default. Use returnJson: true for the raw Google Sheets API response.

    Usage examples:
    
    1. Get spreadsheet info (sheets list):
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz" }
    
    2. Read specific range:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1:D10" }
    
    3. With row/column limits:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1", "maxRows": 100, "maxCols": 10 }
    
    4. Get raw JSON:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "returnJson": true }
    
    Response includes:
    - Spreadsheet title and URL
    - List of sheets with dimensions
    - Data values (if range specified)
    - Truncation indicator if data exceeds limits`,
    aliases: ['read_spreadsheet', 'get_spreadsheet', 'view_spreadsheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID (from URL or extract_workspace_spreadsheet_id)'
        },
        range: {
          type: 'string',
          description: 'Optional A1 notation range to read (e.g., "Sheet1!A1:D10"). If omitted, returns metadata only.'
        },
        maxRows: {
          type: 'number',
          description: 'Maximum rows to return (default: 1000)'
        },
        maxCols: {
          type: 'number',
          description: 'Maximum columns to return (default: 26)'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return raw Google Sheets API JSON instead of formatted text (default: false)'
        }
      },
      required: ['spreadsheetId']
    }
  },
  {
    name: 'read_workspace_spreadsheet_values',
    category: 'Sheets/Data',
    description: `Read values from a specific range in a Google Sheets spreadsheet.

    Use this for focused data extraction. For spreadsheet metadata, use read_workspace_spreadsheet.

    Usage examples:
    
    1. Read a range:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1:D10" }
    
    2. Read entire sheet:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1" }
    
    3. Read by columns:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A:D", "majorDimension": "COLUMNS" }
    
    A1 notation examples:
    - "Sheet1!A1:D10" - specific range
    - "Sheet1" - entire sheet
    - "A1:D10" - range in first sheet
    - "Sheet1!A:D" - columns A through D`,
    aliases: ['read_sheet_values', 'get_sheet_data', 'get_spreadsheet_values'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        range: {
          type: 'string',
          description: 'A1 notation range to read (e.g., "Sheet1!A1:D10")'
        },
        majorDimension: {
          type: 'string',
          enum: ['ROWS', 'COLUMNS'],
          description: 'How to group values - by ROWS (default) or COLUMNS'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return raw ValueRange JSON instead of formatted text (default: false)'
        }
      },
      required: ['spreadsheetId', 'range']
    }
  },
  {
    name: 'create_workspace_spreadsheet',
    category: 'Sheets/Spreadsheets',
    description: `Create a new Google Sheets spreadsheet.

    Usage examples:
    
    1. Create empty spreadsheet:
       { "email": "user@example.com", "title": "Q1 Budget" }
    
    2. Create with named sheets:
       { "email": "user@example.com", "title": "Project Tracker", "sheetTitles": ["Tasks", "Timeline", "Resources"] }
    
    Returns the new spreadsheet's ID and URL.`,
    aliases: ['create_spreadsheet', 'new_spreadsheet', 'make_spreadsheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        title: {
          type: 'string',
          description: 'Title for the new spreadsheet'
        },
        sheetTitles: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional names for initial sheets (otherwise creates one "Sheet1")'
        }
      },
      required: ['title']
    }
  },
  {
    name: 'append_to_workspace_spreadsheet',
    category: 'Sheets/Data',
    description: `Append rows of data to a Google Sheets spreadsheet.

    Data is added after the last row containing data in the specified range.
    Values are interpreted by Google Sheets (formulas, dates, etc.) by default.

    Usage examples:
    
    1. Append single row:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A:D", "values": [["John", "Doe", "john@example.com", "2024-01-15"]] }
    
    2. Append multiple rows:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1", "values": [["Name", "Score"], ["Alice", 95], ["Bob", 87]] }
    
    3. Append raw values (no formula interpretation):
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A:B", "values": [["=SUM(A1:A10)"]], "valueInputOption": "RAW" }
    
    valueInputOption:
    - USER_ENTERED (default): Values parsed as if typed by user (formulas work)
    - RAW: Values stored exactly as provided (formulas stored as text)`,
    aliases: ['append_spreadsheet', 'add_rows', 'append_sheet_data'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        range: {
          type: 'string',
          description: 'A1 notation range for where to append (e.g., "Sheet1!A:D" or "Sheet1")'
        },
        values: {
          type: 'array',
          items: {
            type: 'array',
            items: {
              oneOf: [
                { type: 'string' },
                { type: 'number' },
                { type: 'boolean' },
                { type: 'null' }
              ]
            }
          },
          description: '2D array of values to append (rows of cells)'
        },
        valueInputOption: {
          type: 'string',
          enum: ['RAW', 'USER_ENTERED'],
          description: 'How to interpret values: RAW (literal) or USER_ENTERED (parse formulas/dates, default)'
        }
      },
      required: ['spreadsheetId', 'range', 'values']
    }
  },
  {
    name: 'update_workspace_spreadsheet_values',
    category: 'Sheets/Data',
    description: `Update values in a specific range of a Google Sheets spreadsheet.

    Overwrites existing data in the specified range. Use append_to_workspace_spreadsheet to add data without overwriting.

    Usage examples:
    
    1. Update specific cells:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1:B2", "values": [["Name", "Score"], ["Alice", 100]] }
    
    2. Update single cell:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1", "values": [["Updated Value"]] }
    
    3. Update with raw values:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1", "values": [["=SUM(B1:B10)"]], "valueInputOption": "RAW" }`,
    aliases: ['update_spreadsheet', 'update_sheet_values', 'write_spreadsheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        range: {
          type: 'string',
          description: 'A1 notation range to update (e.g., "Sheet1!A1:D10")'
        },
        values: {
          type: 'array',
          items: {
            type: 'array',
            items: {
              oneOf: [
                { type: 'string' },
                { type: 'number' },
                { type: 'boolean' },
                { type: 'null' }
              ]
            }
          },
          description: '2D array of values to write (rows of cells)'
        },
        valueInputOption: {
          type: 'string',
          enum: ['RAW', 'USER_ENTERED'],
          description: 'How to interpret values: RAW (literal) or USER_ENTERED (parse formulas/dates, default)'
        }
      },
      required: ['spreadsheetId', 'range', 'values']
    }
  },
  {
    name: 'clear_workspace_spreadsheet_values',
    category: 'Sheets/Data',
    description: `Clear values from a range in a Google Sheets spreadsheet.

    Removes cell contents but preserves formatting. For complete cell removal, use the Sheets UI.

    Usage examples:
    
    1. Clear a range:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1!A1:D10" }
    
    2. Clear entire sheet:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "range": "Sheet1" }`,
    aliases: ['clear_spreadsheet', 'clear_sheet_values', 'erase_spreadsheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        range: {
          type: 'string',
          description: 'A1 notation range to clear (e.g., "Sheet1!A1:D10")'
        }
      },
      required: ['spreadsheetId', 'range']
    }
  },
  {
    name: 'list_workspace_spreadsheet_sheets',
    category: 'Sheets/Spreadsheets',
    description: `List all sheets (tabs) in a Google Sheets spreadsheet.

    Returns sheet names, IDs, and dimensions.

    Usage example:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz" }
    
    Use sheetId (numeric) for operations like delete_workspace_spreadsheet_sheet.`,
    aliases: ['list_sheets', 'get_sheets', 'show_sheets'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        }
      },
      required: ['spreadsheetId']
    }
  },
  {
    name: 'add_workspace_spreadsheet_sheet',
    category: 'Sheets/Spreadsheets',
    description: `Add a new sheet (tab) to an existing Google Sheets spreadsheet.

    Usage examples:
    
    1. Add sheet with default size:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "title": "Q2 Data" }
    
    2. Add sheet with custom dimensions:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "title": "Large Dataset", "rowCount": 5000, "columnCount": 52 }`,
    aliases: ['add_sheet', 'create_sheet', 'new_sheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        title: {
          type: 'string',
          description: 'Name for the new sheet'
        },
        rowCount: {
          type: 'number',
          description: 'Initial row count (default: 1000)'
        },
        columnCount: {
          type: 'number',
          description: 'Initial column count (default: 26)'
        }
      },
      required: ['spreadsheetId', 'title']
    }
  },
  {
    name: 'delete_workspace_spreadsheet_sheet',
    category: 'Sheets/Spreadsheets',
    description: `Delete a sheet (tab) from a Google Sheets spreadsheet.

    WARNING: This permanently deletes the sheet and all its data.

    Usage example:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "sheetId": 123456789 }
    
    Get the numeric sheetId from list_workspace_spreadsheet_sheets.
    Note: Cannot delete the last remaining sheet in a spreadsheet.`,
    aliases: ['delete_sheet', 'remove_sheet'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        sheetId: {
          type: 'number',
          description: 'Numeric sheet ID (from list_workspace_spreadsheet_sheets, NOT the sheet name)'
        }
      },
      required: ['spreadsheetId', 'sheetId']
    }
  },
  {
    name: 'extract_workspace_spreadsheet_id',
    category: 'Sheets/Utility',
    description: `Extract a Google Sheets spreadsheet ID from a URL or validate an existing ID.

    This is a utility tool that helps parse various Google Sheets URL formats.

    Supported formats:
    - https://docs.google.com/spreadsheets/d/{id}/edit
    - https://docs.google.com/spreadsheets/d/{id}/edit#gid=0
    - https://docs.google.com/spreadsheets/d/{id}
    - Just the spreadsheet ID itself

    Usage examples:
    
    1. Extract from URL:
       { "input": "https://docs.google.com/spreadsheets/d/1ABC123xyz/edit#gid=0" }
    
    2. Validate existing ID:
       { "input": "1ABC123xyz" }
    
    Returns the extracted/validated spreadsheet ID.`,
    aliases: ['parse_spreadsheet_url', 'get_spreadsheet_id', 'spreadsheet_id_from_url'],
    inputSchema: {
      type: 'object',
      properties: {
        input: {
          type: 'string',
          description: 'Google Sheets URL or spreadsheet ID to parse'
        }
      },
      required: ['input']
    }
  },
  {
    name: 'batch_read_workspace_spreadsheet_values',
    category: 'Sheets/Data',
    description: `Read values from multiple ranges in a single API call.

    More efficient than multiple read_workspace_spreadsheet_values calls - uses 1 API request instead of N.
    Ideal for reading from multiple sheets or non-contiguous ranges.

    Usage examples:
    
    1. Read from multiple sheets:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "ranges": ["Sheet1!A1:D10", "Sheet2!A1:B5"] }
    
    2. Read multiple ranges from same sheet:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "ranges": ["Sheet1!A1:C10", "Sheet1!E1:E10", "Sheet1!G1:H10"] }
    
    3. Read by columns:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "ranges": ["Sheet1!A:A", "Sheet1!D:D"], "majorDimension": "COLUMNS" }
    
    Returns data for each range in the same order as requested.
    
    Performance: Reduces API quota usage significantly for multi-range operations.`,
    aliases: ['batch_read_spreadsheet', 'multi_range_read', 'batch_get_values'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        ranges: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of A1 notation ranges to read (e.g., ["Sheet1!A1:D10", "Sheet2!A1:B5"])'
        },
        majorDimension: {
          type: 'string',
          enum: ['ROWS', 'COLUMNS'],
          description: 'How to group values - by ROWS (default) or COLUMNS'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return raw JSON instead of formatted text (default: false)'
        }
      },
      required: ['spreadsheetId', 'ranges']
    }
  },
  {
    name: 'batch_update_workspace_spreadsheet_values',
    category: 'Sheets/Data',
    description: `Update values in multiple ranges in a single API call.

    More efficient than multiple update_workspace_spreadsheet_values calls - uses 1 API request instead of N.
    Ideal for writing to multiple sheets or non-contiguous ranges atomically.

    Usage examples:
    
    1. Update multiple sheets:
       { 
         "email": "user@example.com", 
         "spreadsheetId": "1ABC123xyz", 
         "data": [
           { "range": "Sheet1!A1:B2", "values": [["Name", "Score"], ["Alice", 95]] },
           { "range": "Sheet2!A1:B1", "values": [["Summary", "Total"]] }
         ]
       }
    
    2. Update scattered ranges:
       { 
         "email": "user@example.com", 
         "spreadsheetId": "1ABC123xyz", 
         "data": [
           { "range": "Sheet1!A1", "values": [["Updated Header"]] },
           { "range": "Sheet1!D5", "values": [[100]] },
           { "range": "Sheet1!F10:G11", "values": [["X", "Y"], [1, 2]] }
         ]
       }
    
    Performance: Reduces API quota usage significantly. All updates are applied atomically.`,
    aliases: ['batch_update_spreadsheet', 'multi_range_update', 'batch_write_values'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              range: {
                type: 'string',
                description: 'A1 notation range (e.g., "Sheet1!A1:B2")'
              },
              values: {
                type: 'array',
                items: {
                  type: 'array',
                  items: {
                    oneOf: [
                      { type: 'string' },
                      { type: 'number' },
                      { type: 'boolean' },
                      { type: 'null' }
                    ]
                  }
                },
                description: '2D array of values for this range'
              }
            },
            required: ['range', 'values']
          },
          description: 'Array of {range, values} objects to update'
        },
        valueInputOption: {
          type: 'string',
          enum: ['RAW', 'USER_ENTERED'],
          description: 'How to interpret values: RAW (literal) or USER_ENTERED (parse formulas/dates, default)'
        }
      },
      required: ['spreadsheetId', 'data']
    }
  },
  {
    name: 'find_and_replace_workspace_spreadsheet',
    category: 'Sheets/Data',
    description: `Find and replace text throughout a Google Sheets spreadsheet.

    Can search entire spreadsheet or limit to a specific sheet.
    Supports regex, case-sensitive matching, and formula search.

    Usage examples:
    
    1. Simple find/replace in all sheets:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "find": "old text", "replacement": "new text" }
    
    2. Replace in specific sheet only:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "find": "TODO", "replacement": "DONE", "sheetId": 0 }
    
    3. Case-sensitive with regex:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "find": "^[A-Z]+$", "replacement": "UPPERCASE", "matchCase": true, "searchByRegex": true }
    
    4. Match entire cell only:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "find": "Yes", "replacement": "No", "matchEntireCell": true }
    
    Returns count of occurrences changed.
    Note: Get sheetId from list_workspace_spreadsheet_sheets (numeric ID, not name).`,
    aliases: ['find_replace_spreadsheet', 'search_replace_sheet', 'spreadsheet_find_replace'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        find: {
          type: 'string',
          description: 'Text to find (or regex pattern if searchByRegex is true)'
        },
        replacement: {
          type: 'string',
          description: 'Text to replace with'
        },
        sheetId: {
          type: 'number',
          description: 'Numeric sheet ID to limit search (omit for all sheets)'
        },
        matchCase: {
          type: 'boolean',
          description: 'Case-sensitive matching (default: false)'
        },
        matchEntireCell: {
          type: 'boolean',
          description: 'Only match if entire cell equals find text (default: false)'
        },
        searchByRegex: {
          type: 'boolean',
          description: 'Treat find as regex pattern (default: false)'
        },
        includeFormulas: {
          type: 'boolean',
          description: 'Search within formula text, not just values (default: false)'
        }
      },
      required: ['spreadsheetId', 'find', 'replacement']
    }
  },
  {
    name: 'format_workspace_spreadsheet_cells',
    category: 'Sheets/Formatting',
    description: `Apply formatting to a range of cells in a Google Sheets spreadsheet.

    Supports text formatting (bold, italic, etc.), colors, and borders.
    Uses 0-based row/column indices with exclusive end indices.

    Usage examples:
    
    1. Make header row bold:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "sheetId": 0, "startRowIndex": 0, "endRowIndex": 1, "startColumnIndex": 0, "endColumnIndex": 5, "bold": true }
    
    2. Highlight cells with background color:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "sheetId": 0, "startRowIndex": 0, "endRowIndex": 10, "startColumnIndex": 0, "endColumnIndex": 3, "backgroundColor": { "red": 1, "green": 0.95, "blue": 0.8 } }
    
    3. Add borders and text color:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "sheetId": 0, "startRowIndex": 0, "endRowIndex": 5, "startColumnIndex": 0, "endColumnIndex": 4, "borderStyle": "SOLID", "textColor": { "red": 0, "green": 0, "blue": 0.5 } }
    
    4. Multiple formatting options:
       { "email": "user@example.com", "spreadsheetId": "1ABC123xyz", "sheetId": 0, "startRowIndex": 0, "endRowIndex": 1, "startColumnIndex": 0, "endColumnIndex": 10, "bold": true, "fontSize": 14, "backgroundColor": { "red": 0.2, "green": 0.2, "blue": 0.4 }, "textColor": { "red": 1, "green": 1, "blue": 1 } }
    
    Index conversion from A1 notation:
    - Row 1 = startRowIndex: 0, endRowIndex: 1
    - Column A = startColumnIndex: 0, endColumnIndex: 1
    - Range A1:D10 = startRowIndex: 0, endRowIndex: 10, startColumnIndex: 0, endColumnIndex: 4
    
    Color values are floats 0.0 to 1.0 (e.g., { "red": 1, "green": 0, "blue": 0 } = pure red).
    Border styles: NONE, DOTTED, DASHED, SOLID, SOLID_MEDIUM, SOLID_THICK, DOUBLE`,
    aliases: ['format_cells', 'style_spreadsheet', 'format_sheet_range'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        spreadsheetId: {
          type: 'string',
          description: 'Google Sheets spreadsheet ID'
        },
        sheetId: {
          type: 'number',
          description: 'Numeric sheet ID (from list_workspace_spreadsheet_sheets)'
        },
        startRowIndex: {
          type: 'number',
          description: 'Starting row index (0-based, inclusive)'
        },
        endRowIndex: {
          type: 'number',
          description: 'Ending row index (0-based, exclusive)'
        },
        startColumnIndex: {
          type: 'number',
          description: 'Starting column index (0-based, inclusive)'
        },
        endColumnIndex: {
          type: 'number',
          description: 'Ending column index (0-based, exclusive)'
        },
        bold: {
          type: 'boolean',
          description: 'Apply bold formatting'
        },
        italic: {
          type: 'boolean',
          description: 'Apply italic formatting'
        },
        underline: {
          type: 'boolean',
          description: 'Apply underline formatting'
        },
        strikethrough: {
          type: 'boolean',
          description: 'Apply strikethrough formatting'
        },
        fontSize: {
          type: 'number',
          description: 'Font size in points'
        },
        textColor: {
          type: 'object',
          properties: {
            red: { type: 'number', description: '0.0 to 1.0' },
            green: { type: 'number', description: '0.0 to 1.0' },
            blue: { type: 'number', description: '0.0 to 1.0' }
          },
          description: 'Text color (RGB values 0.0-1.0)'
        },
        backgroundColor: {
          type: 'object',
          properties: {
            red: { type: 'number', description: '0.0 to 1.0' },
            green: { type: 'number', description: '0.0 to 1.0' },
            blue: { type: 'number', description: '0.0 to 1.0' }
          },
          description: 'Background color (RGB values 0.0-1.0)'
        },
        borderStyle: {
          type: 'string',
          enum: ['NONE', 'DOTTED', 'DASHED', 'SOLID', 'SOLID_MEDIUM', 'SOLID_THICK', 'DOUBLE'],
          description: 'Border style to apply to all edges and inner lines'
        },
        borderColor: {
          type: 'object',
          properties: {
            red: { type: 'number', description: '0.0 to 1.0' },
            green: { type: 'number', description: '0.0 to 1.0' },
            blue: { type: 'number', description: '0.0 to 1.0' }
          },
          description: 'Border color (RGB values 0.0-1.0, default: black)'
        }
      },
      required: ['spreadsheetId', 'sheetId', 'startRowIndex', 'endRowIndex', 'startColumnIndex', 'endColumnIndex']
    }
  }
];
