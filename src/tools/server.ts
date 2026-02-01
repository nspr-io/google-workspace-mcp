import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import logger from '../utils/logger.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool
} from "@modelcontextprotocol/sdk/types.js";

// Get docker hash from environment
const DOCKER_HASH = process.env.DOCKER_HASH || 'unknown';

// Import tool definitions and registry
import { allTools } from './definitions.js';
import { ToolRegistry } from '../modules/tools/registry.js';

// Import handlers
import {
  handleListWorkspaceAccounts,
  handleAuthenticateWorkspaceAccount,
  handleCompleteWorkspaceAuth,
  handleRemoveWorkspaceAccount
} from './account-handlers.js';

import {
  handleSearchWorkspaceEmails,
  handleGetWorkspaceEmailThread,
  handleSendWorkspaceEmail,
  handleGetWorkspaceGmailSettings,
  handleManageWorkspaceDraft,
  handleManageWorkspaceLabel,
  handleManageWorkspaceLabelAssignment,
  handleManageWorkspaceLabelFilter,
  handleManageWorkspaceAttachment
} from './gmail-handlers.js';

import {
  handleGetCurrentTime,
  handleFindFreeSlots,
  handleListWorkspaceCalendars,
  handleListWorkspaceCalendarEvents,
  handleGetWorkspaceCalendarEvent,
  handleManageWorkspaceCalendarEvent,
  handleCreateWorkspaceCalendarEvent,
  handleDeleteWorkspaceCalendarEvent
} from './calendar-handlers.js';

import {
  handleListDriveFiles,
  handleSearchDriveFiles,
  handleUploadDriveFile,
  handleDownloadDriveFile,
  handleCreateDriveFolder,
  handleUpdateDrivePermissions,
  handleDeleteDriveFile,
  handleCopyDriveFile,
  handleMoveDriveFile,
  handleTrashDriveFile,
  handleUntrashDriveFile,
  handleListFileRevisions,
  handleDownloadFileRevision
} from './drive-handlers.js';

// Import contact handlers
import { handleGetContacts, handleSearchContacts } from './contacts-handlers.js';

// Import docs handlers
import {
  handleReadDocument,
  handleCreateDocument,
  handleAppendDocument,
  handleReplaceDocument,
  handleFindAndReplace,
  handleExtractDocumentId,
  handleListDocumentTabs
} from './docs-handlers.js';

// Import slides handlers
import {
  handleReadPresentation,
  handleCreatePresentation,
  handleListSlides,
  handleGetSlide,
  handleExtractPresentationId,
  handleBatchUpdatePresentation,
  handleGetSlideThumbnail
} from './slides-handlers.js';

// Import sheets handlers
import {
  handleReadSpreadsheet,
  handleReadSpreadsheetValues,
  handleCreateSpreadsheet,
  handleAppendValues,
  handleUpdateValues,
  handleClearValues,
  handleListSheets,
  handleAddSheet,
  handleDeleteSheet,
  handleExtractSpreadsheetId,
  handleBatchGetValues,
  handleBatchUpdateValues,
  handleFindReplace,
  handleFormatCells
} from './sheets-handlers.js';

// Import tasks handlers
import {
  handleListTaskLists,
  handleListTasks,
  handleCreateTask,
  handleUpdateTask,
  handleCompleteTask,
  handleDeleteTask
} from './tasks-handlers.js';

// Import forms handlers
import {
  handleListForms,
  handleGetForm,
  handleListFormResponses,
  handleGetFormResponse
} from './forms-handlers.js';

// Import error types
import { AccountError } from '../modules/accounts/types.js';
import { GmailError } from '../modules/gmail/types.js';
import { CalendarError } from '../modules/calendar/types.js';
import { ContactsError } from '../modules/contacts/types.js';

// Import service initializer
import { initializeAllServices } from '../utils/service-initializer.js';

// Import types and type guards
import {
  CalendarEventParams,
  ListCalendarsArgs,
  SendEmailArgs,
  AuthenticateAccountArgs,
  ManageDraftParams,
  ManageAttachmentParams
} from './types.js';
import {
  ManageLabelParams,
  ManageLabelAssignmentParams,
  ManageLabelFilterParams
} from '../modules/gmail/services/label.js';

import {
  assertBaseToolArguments,
  assertListCalendarsArgs,
  assertCalendarEventParams,
  assertEmailEventIdArgs,
  assertSendEmailArgs,
  assertManageDraftParams,
  assertManageLabelParams,
  assertManageLabelAssignmentParams,
  assertManageLabelFilterParams,
  assertDriveFileListArgs,
  assertDriveSearchArgs,
  assertDriveUploadArgs,
  assertDriveDownloadArgs,
  assertDriveFolderArgs,
  assertDrivePermissionArgs,
  assertDriveDeleteArgs,
  assertDriveCopyArgs,
  assertDriveMoveArgs,
  assertDriveTrashArgs,
  assertDriveRevisionsArgs,
  assertDriveDownloadRevisionArgs,
  assertManageAttachmentParams,
  assertGetContactsParams,
  assertReadDocumentArgs,
  assertCreateDocumentArgs,
  assertAppendDocumentArgs,
  assertReplaceDocumentArgs,
  assertFindReplaceArgs,
  assertExtractIdArgs,
  assertListTabsArgs,
  assertReadPresentationArgs,
  assertCreatePresentationArgs,
  assertListSlidesArgs,
  assertGetSlideArgs,
  assertExtractPresentationIdArgs,
  assertReadSpreadsheetArgs,
  assertReadSpreadsheetValuesArgs,
  assertCreateSpreadsheetArgs,
  assertAppendSpreadsheetArgs,
  assertUpdateSpreadsheetValuesArgs,
  assertClearSpreadsheetValuesArgs,
  assertListSpreadsheetSheetsArgs,
  assertAddSpreadsheetSheetArgs,
  assertDeleteSpreadsheetSheetArgs,
  assertExtractSpreadsheetIdArgs,
  assertBatchGetSpreadsheetValuesArgs,
  assertBatchUpdateSpreadsheetValuesArgs,
  assertFindReplaceSpreadsheetArgs,
  assertFormatSpreadsheetCellsArgs,
  assertBatchUpdatePresentationArgs,
  assertGetSlideThumbnailArgs,
  assertListTaskListsArgs,
  assertListTasksArgs,
  assertCreateTaskArgs,
  assertUpdateTaskArgs,
  assertCompleteTaskArgs,
  assertDeleteTaskArgs,
  assertListFormsArgs,
  assertGetFormArgs,
  assertListFormResponsesArgs,
  assertGetFormResponseArgs
} from './type-guards.js';

export class GSuiteServer {
  private server: Server;
  private toolRegistry: ToolRegistry;

  constructor() {
    this.toolRegistry = new ToolRegistry(allTools);
    this.server = new Server(
      {
        name: "Google Workspace MCP Server",
        version: "0.1.0"
      },
      {
        capabilities: {
          tools: {
            list: true,
            call: true
          }
        }
      }
    );

    this.setupRequestHandlers();
  }

  private setupRequestHandlers(): void {
    // Tools are registered through the ToolRegistry which serves as a single source of truth
    // for both tool discovery (ListToolsRequestSchema) and execution (CallToolRequestSchema).
    // Tools only need to be defined once in allTools and the registry handles making them
    // available to both handlers.
    
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      // Get tools with categories organized
      const categories = this.toolRegistry.getCategories();
      const toolsByCategory: { [key: string]: Tool[] } = {};
      
      for (const category of categories) {
        // Convert ToolMetadata to Tool (strip out category and aliases for SDK compatibility)
        toolsByCategory[category.name] = category.tools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema
        }));
      }

      return {
        tools: allTools.map(tool => ({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema
        })),
        _meta: {
          categories: toolsByCategory,
          aliases: Object.fromEntries(
            allTools.flatMap(tool => 
              (tool.aliases || []).map(alias => [alias, tool.name])
            )
          )
        }
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request, extra) => {
      try {
        const args = request.params.arguments || {};
        const toolName = request.params.name;
        
        // Look up the tool using the registry
        const tool = this.toolRegistry.getTool(toolName);
        if (!tool) {
          // Generate helpful error message with suggestions
          const errorMessage = this.toolRegistry.formatErrorWithSuggestions(toolName);
          throw new Error(errorMessage);
        }
        
        let result;
        // Use the canonical tool name for the switch
        switch (tool.name) {
          // Account Management
          case 'list_workspace_accounts':
            result = await handleListWorkspaceAccounts();
            break;
          case 'authenticate_workspace_account':
            result = await handleAuthenticateWorkspaceAccount(args as AuthenticateAccountArgs);
            break;
          case 'complete_workspace_auth':
            assertBaseToolArguments(args);
            result = await handleCompleteWorkspaceAuth(args);
            break;
          case 'remove_workspace_account':
            assertBaseToolArguments(args);
            result = await handleRemoveWorkspaceAccount(args);
            break;

          // Gmail Operations
          case 'search_workspace_emails':
            assertBaseToolArguments(args);
            result = await handleSearchWorkspaceEmails(args);
            break;
          case 'get_workspace_email_thread':
            assertBaseToolArguments(args);
            result = await handleGetWorkspaceEmailThread(args as { email: string; threadId: string; maxMessages?: number; includeBody?: boolean });
            break;
          case 'send_workspace_email':
            assertSendEmailArgs(args);
            result = await handleSendWorkspaceEmail(args as SendEmailArgs);
            break;
          case 'get_workspace_gmail_settings':
            assertBaseToolArguments(args);
            result = await handleGetWorkspaceGmailSettings(args);
            break;
          case 'manage_workspace_draft':
            assertManageDraftParams(args);
            result = await handleManageWorkspaceDraft(args as ManageDraftParams);
            break;

          case 'manage_workspace_attachment':
            assertManageAttachmentParams(args);
            result = await handleManageWorkspaceAttachment(args as ManageAttachmentParams);
            break;

          // Calendar Operations
          case 'get_current_time':
            assertBaseToolArguments(args);
            result = await handleGetCurrentTime(args);
            break;
          case 'find_free_slots':
            assertBaseToolArguments(args);
            result = await handleFindFreeSlots(args);
            break;
          case 'list_workspace_calendars':
            assertListCalendarsArgs(args);
            result = await handleListWorkspaceCalendars(args as ListCalendarsArgs);
            break;
          case 'list_workspace_calendar_events':
            assertCalendarEventParams(args);
            result = await handleListWorkspaceCalendarEvents(args as CalendarEventParams);
            break;
          case 'get_workspace_calendar_event':
            assertEmailEventIdArgs(args);
            result = await handleGetWorkspaceCalendarEvent(args);
            break;
          case 'manage_workspace_calendar_event':
            assertBaseToolArguments(args);
            result = await handleManageWorkspaceCalendarEvent(args);
            break;
          case 'create_workspace_calendar_event':
            assertBaseToolArguments(args);
            result = await handleCreateWorkspaceCalendarEvent(args);
            break;
          case 'delete_workspace_calendar_event':
            assertEmailEventIdArgs(args);
            result = await handleDeleteWorkspaceCalendarEvent(args);
            break;

          // Label Management
          case 'manage_workspace_label':
            assertManageLabelParams(args);
            result = await handleManageWorkspaceLabel(args as unknown as ManageLabelParams);
            break;
          case 'manage_workspace_label_assignment':
            assertManageLabelAssignmentParams(args);
            result = await handleManageWorkspaceLabelAssignment(args as unknown as ManageLabelAssignmentParams);
            break;
          case 'manage_workspace_label_filter':
            assertManageLabelFilterParams(args);
            result = await handleManageWorkspaceLabelFilter(args as unknown as ManageLabelFilterParams);
            break;

          // Drive Operations
          case 'list_drive_files':
            assertDriveFileListArgs(args);
            result = await handleListDriveFiles(args);
            break;
          case 'search_drive_files':
            assertDriveSearchArgs(args);
            result = await handleSearchDriveFiles(args);
            break;
          case 'upload_drive_file':
            assertDriveUploadArgs(args);
            result = await handleUploadDriveFile(args);
            break;
          case 'download_drive_file':
            assertDriveDownloadArgs(args);
            result = await handleDownloadDriveFile(args);
            break;
          case 'create_drive_folder':
            assertDriveFolderArgs(args);
            result = await handleCreateDriveFolder(args);
            break;
          case 'update_drive_permissions':
            assertDrivePermissionArgs(args);
            result = await handleUpdateDrivePermissions(args);
            break;
          case 'delete_drive_file':
            assertDriveDeleteArgs(args);
            result = await handleDeleteDriveFile(args);
            break;
          case 'copy_drive_file':
            assertDriveCopyArgs(args);
            result = await handleCopyDriveFile(args);
            break;
          case 'move_drive_file':
            assertDriveMoveArgs(args);
            result = await handleMoveDriveFile(args);
            break;
          case 'trash_drive_file':
            assertDriveTrashArgs(args);
            result = await handleTrashDriveFile(args);
            break;
          case 'untrash_drive_file':
            assertDriveTrashArgs(args);
            result = await handleUntrashDriveFile(args);
            break;
          case 'list_file_revisions':
            assertDriveRevisionsArgs(args);
            result = await handleListFileRevisions(args);
            break;
          case 'download_file_revision':
            assertDriveDownloadRevisionArgs(args);
            result = await handleDownloadFileRevision(args);
            break;

          // Contact Operations
          case 'get_workspace_contacts':
            assertGetContactsParams(args);
            result = await handleGetContacts(args);
            break;
          case 'search_workspace_contacts':
            assertBaseToolArguments(args);
            result = await handleSearchContacts(args as { email: string; query: string; max_results?: number; maxResults?: number; returnJson?: boolean });
            break;

          // Google Docs Operations
          case 'read_workspace_document':
            assertReadDocumentArgs(args);
            result = await handleReadDocument(args);
            break;
          case 'create_workspace_document':
            assertCreateDocumentArgs(args);
            result = await handleCreateDocument(args);
            break;
          case 'append_to_workspace_document':
            assertAppendDocumentArgs(args);
            result = await handleAppendDocument(args);
            break;
          case 'replace_workspace_document':
            assertReplaceDocumentArgs(args);
            result = await handleReplaceDocument(args);
            break;
          case 'find_and_replace_workspace_document':
            assertFindReplaceArgs(args);
            result = await handleFindAndReplace(args);
            break;
          case 'extract_workspace_document_id':
            assertExtractIdArgs(args);
            result = await handleExtractDocumentId(args);
            break;
          case 'list_workspace_document_tabs':
            assertListTabsArgs(args);
            result = await handleListDocumentTabs(args);
            break;

          // Google Slides Operations
          case 'read_workspace_presentation':
            assertReadPresentationArgs(args);
            result = await handleReadPresentation(args);
            break;
          case 'create_workspace_presentation':
            assertCreatePresentationArgs(args);
            result = await handleCreatePresentation(args);
            break;
          case 'list_workspace_presentation_slides':
            assertListSlidesArgs(args);
            result = await handleListSlides(args);
            break;
          case 'get_workspace_slide':
            assertGetSlideArgs(args);
            result = await handleGetSlide(args);
            break;
          case 'extract_workspace_presentation_id':
            assertExtractPresentationIdArgs(args);
            result = await handleExtractPresentationId(args);
            break;
          case 'batch_update_workspace_presentation':
            assertBatchUpdatePresentationArgs(args);
            result = await handleBatchUpdatePresentation(args);
            break;
          case 'get_workspace_slide_thumbnail':
            assertGetSlideThumbnailArgs(args);
            result = await handleGetSlideThumbnail(args);
            break;

          // Google Sheets Operations
          case 'read_workspace_spreadsheet':
            assertReadSpreadsheetArgs(args);
            result = await handleReadSpreadsheet(args);
            break;
          case 'read_workspace_spreadsheet_values':
            assertReadSpreadsheetValuesArgs(args);
            result = await handleReadSpreadsheetValues(args);
            break;
          case 'create_workspace_spreadsheet':
            assertCreateSpreadsheetArgs(args);
            result = await handleCreateSpreadsheet(args);
            break;
          case 'append_to_workspace_spreadsheet':
            assertAppendSpreadsheetArgs(args);
            result = await handleAppendValues(args as { email: string; spreadsheetId: string; range: string; values: (string | number | boolean | null)[][]; valueInputOption?: 'RAW' | 'USER_ENTERED' });
            break;
          case 'update_workspace_spreadsheet_values':
            assertUpdateSpreadsheetValuesArgs(args);
            result = await handleUpdateValues(args as { email: string; spreadsheetId: string; range: string; values: (string | number | boolean | null)[][]; valueInputOption?: 'RAW' | 'USER_ENTERED' });
            break;
          case 'clear_workspace_spreadsheet_values':
            assertClearSpreadsheetValuesArgs(args);
            result = await handleClearValues(args);
            break;
          case 'list_workspace_spreadsheet_sheets':
            assertListSpreadsheetSheetsArgs(args);
            result = await handleListSheets(args);
            break;
          case 'add_workspace_spreadsheet_sheet':
            assertAddSpreadsheetSheetArgs(args);
            result = await handleAddSheet(args);
            break;
          case 'delete_workspace_spreadsheet_sheet':
            assertDeleteSpreadsheetSheetArgs(args);
            result = await handleDeleteSheet(args);
            break;
          case 'extract_workspace_spreadsheet_id':
            assertExtractSpreadsheetIdArgs(args);
            result = await handleExtractSpreadsheetId(args);
            break;
          case 'batch_read_workspace_spreadsheet_values':
            assertBatchGetSpreadsheetValuesArgs(args);
            result = await handleBatchGetValues(args as { email: string; spreadsheetId: string; ranges: string[]; majorDimension?: 'ROWS' | 'COLUMNS'; returnJson?: boolean });
            break;
          case 'batch_update_workspace_spreadsheet_values':
            assertBatchUpdateSpreadsheetValuesArgs(args);
            result = await handleBatchUpdateValues(args as { email: string; spreadsheetId: string; data: { range: string; values: (string | number | boolean | null)[][] }[]; valueInputOption?: 'RAW' | 'USER_ENTERED' });
            break;
          case 'find_and_replace_workspace_spreadsheet':
            assertFindReplaceSpreadsheetArgs(args);
            result = await handleFindReplace(args as { email: string; spreadsheetId: string; find: string; replacement: string; sheetId?: number; matchCase?: boolean; matchEntireCell?: boolean; searchByRegex?: boolean; includeFormulas?: boolean });
            break;
          case 'format_workspace_spreadsheet_cells':
            assertFormatSpreadsheetCellsArgs(args);
            result = await handleFormatCells(args as { email: string; spreadsheetId: string; sheetId: number; startRowIndex: number; endRowIndex: number; startColumnIndex: number; endColumnIndex: number; bold?: boolean; italic?: boolean; underline?: boolean; strikethrough?: boolean; fontSize?: number; textColor?: { red?: number; green?: number; blue?: number }; backgroundColor?: { red?: number; green?: number; blue?: number }; borderStyle?: 'NONE' | 'DOTTED' | 'DASHED' | 'SOLID' | 'SOLID_MEDIUM' | 'SOLID_THICK' | 'DOUBLE'; borderColor?: { red?: number; green?: number; blue?: number } });
            break;

          // Google Tasks Operations
          case 'list_task_lists':
            assertListTaskListsArgs(args);
            result = await handleListTaskLists(args);
            break;
          case 'list_tasks':
            assertListTasksArgs(args);
            result = await handleListTasks(args);
            break;
          case 'create_task':
            assertCreateTaskArgs(args);
            result = await handleCreateTask(args);
            break;
          case 'update_task':
            assertUpdateTaskArgs(args);
            result = await handleUpdateTask(args);
            break;
          case 'complete_task':
            assertCompleteTaskArgs(args);
            result = await handleCompleteTask(args);
            break;
          case 'delete_task':
            assertDeleteTaskArgs(args);
            result = await handleDeleteTask(args);
            break;

          // Google Forms Operations (read-only)
          case 'list_forms':
            assertListFormsArgs(args);
            result = await handleListForms(args);
            break;
          case 'get_form':
            assertGetFormArgs(args);
            result = await handleGetForm(args);
            break;
          case 'list_form_responses':
            assertListFormResponsesArgs(args);
            result = await handleListFormResponses(args);
            break;
          case 'get_form_response':
            assertGetFormResponseArgs(args);
            result = await handleGetFormResponse(args);
            break;

          default:
            throw new Error(`Unknown tool: ${request.params.name}`);
        }

        // Wrap result in McpToolResponse format
        // Handle different result types appropriately:
        // - undefined: return success message
        // - string: return as-is (pre-formatted text from handlers)
        // - object: JSON stringify (compact to save tokens)
        let responseText: string;
        if (result === undefined) {
          responseText = JSON.stringify({ status: 'success', message: 'Operation completed successfully' });
        } else if (typeof result === 'string') {
          // String results are pre-formatted - don't double-stringify
          responseText = result;
        } else {
          // Objects get compact JSON (no pretty-print to save tokens)
          responseText = JSON.stringify(result);
        }
        
        return {
          content: [{
            type: 'text',
            text: responseText
          }],
          _meta: {}
        };
      } catch (error) {
        const response = this.formatErrorResponse(error);
        return {
          content: [{ type: 'text', text: JSON.stringify(response, null, 2) }],
          isError: true,
          _meta: {}
        };
      }
    });
  }

  private formatErrorResponse(error: unknown) {
    if (error instanceof AccountError || error instanceof GmailError || error instanceof CalendarError || error instanceof ContactsError) {
      const details = error instanceof GmailError ? error.details :
                     error instanceof AccountError ? error.resolution :
                     error instanceof CalendarError ? error.message :
                     error instanceof ContactsError ? error.details :
                     'Please try again or contact support if the issue persists';
      
      return {
        status: 'error',
        error: error.message,
        resolution: details
      };
    }

    return {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      resolution: 'Please try again or contact support if the issue persists'
    };
  }

  async run(): Promise<void> {
    try {
      // Initialize server
      logger.info(`google-workspace-mcp v0.9.0 (docker: ${DOCKER_HASH})`);
      
      // Initialize all services
      await initializeAllServices();
      
      // Set up error handler
      this.server.onerror = (error) => console.error('MCP Error:', error);
      
      // Connect transport
      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      logger.info('Google Workspace MCP server running on stdio');
    } catch (error) {
      logger.error('Fatal server error:', error);
      throw error;
    }
  }
}
