# Google Workspace MCP

A comprehensive Model Context Protocol (MCP) server for Google Workspace APIs. Provides tools for Gmail, Calendar, Drive, Docs, Sheets, Slides, Contacts, Tasks, and Forms.

Originally forked from [aaronsb/google-workspace-mcp](https://github.com/aaronsb/google-workspace-mcp), substantially extended with:
- **Google Docs** - Read, create, append, replace, find/replace
- **Google Sheets** - Full CRUD, batch operations, formatting, find/replace (17+ tools)
- **Google Slides** - Read, create, batch updates, thumbnails
- **Google Tasks** - Full task management (feature-flagged)
- **Google Forms** - Read-only form and response access (feature-flagged)
- **Enhanced Calendar** - `get_current_time` utility, `find_free_slots` with mutual availability
- **Improved tool schemas** - Following [Anthropic's tool design best practices](https://www.anthropic.com/engineering/writing-tools-for-agents)

## Installation

```bash
npm install
npm run build
```

## Configuration

The server requires Google OAuth credentials via environment variables:

```bash
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

### Optional Feature Flags

```bash
# Enable Google Tasks and Forms tools (requires additional OAuth scopes)
ENABLE_GOOGLE_TASKS_FORMS=true
```

## Usage

```bash
npm start
```

The server runs as an MCP server over stdio, compatible with any MCP client.

## Available Tools

### Gmail
- `search_workspace_emails` - Search with Gmail query syntax
- `get_workspace_email_thread` - Fetch conversation threads
- `send_workspace_email` - Send emails with reply threading

### Calendar
- `get_current_time` - Current time with `upcomingDays` lookup table
- `find_free_slots` - Check availability (self and others)
- `list_workspace_calendars` - List accessible calendars
- `list_workspace_calendar_events` - List events with filtering
- `get_workspace_calendar_event` - Get event details
- `create_workspace_calendar_event` - Create events
- `manage_workspace_calendar_event` - Update/respond to events
- `delete_workspace_calendar_event` - Delete events

### Drive
- `list_drive_files` - List files with filtering
- `search_drive_files` - Full-text search
- `upload_drive_file` - Upload files
- `download_drive_file` - Download with format conversion
- `create_drive_folder` - Create folders
- `update_drive_permissions` - Manage sharing
- `delete_drive_file` - Delete files

### Docs
- `read_workspace_document` - Read document content
- `create_workspace_document` - Create new documents
- `append_to_workspace_document` - Append text
- `replace_workspace_document` - Replace content
- `find_and_replace_workspace_document` - Find/replace text
- `extract_workspace_document_id` - Extract ID from URL
- `list_workspace_document_tabs` - List document tabs

### Sheets
- `read_workspace_spreadsheet` - Read metadata and values
- `read_workspace_spreadsheet_values` - Read specific ranges
- `create_workspace_spreadsheet` - Create spreadsheets
- `append_to_workspace_spreadsheet` - Append rows
- `update_workspace_spreadsheet_values` - Update ranges
- `clear_workspace_spreadsheet_values` - Clear ranges
- `list_workspace_spreadsheet_sheets` - List sheets/tabs
- `add_workspace_spreadsheet_sheet` - Add sheets
- `delete_workspace_spreadsheet_sheet` - Delete sheets
- `batch_read_workspace_spreadsheet_values` - Batch read
- `batch_update_workspace_spreadsheet_values` - Batch update
- `find_and_replace_workspace_spreadsheet` - Find/replace
- `format_workspace_spreadsheet_cells` - Apply formatting
- `extract_workspace_spreadsheet_id` - Extract ID from URL

### Slides
- `read_workspace_presentation` - Read presentation content
- `create_workspace_presentation` - Create presentations
- `list_workspace_presentation_slides` - List slides
- `get_workspace_slide` - Get specific slide
- `batch_update_workspace_presentation` - Batch updates
- `get_workspace_slide_thumbnail` - Generate thumbnails
- `extract_workspace_presentation_id` - Extract ID from URL

### Contacts
- `search_workspace_contacts` - Search by name/email/org
- `get_workspace_contacts` - List all contacts

### Tasks (requires `ENABLE_GOOGLE_TASKS_FORMS=true`)
- `list_task_lists` - List task lists
- `list_tasks` - List tasks with filtering
- `create_task` - Create tasks
- `update_task` - Update tasks
- `complete_task` - Mark complete
- `delete_task` - Delete tasks

### Forms (requires `ENABLE_GOOGLE_TASKS_FORMS=true`)
- `list_forms` - List accessible forms
- `get_form` - Get form structure
- `list_form_responses` - Get form responses
- `get_form_response` - Get specific response

## Development

```bash
# Build
npm run build

# Run locally
npm start
```

## License

MIT License - See [LICENSE](LICENSE) file.

**Attribution:** Originally based on [aaronsb/google-workspace-mcp](https://github.com/aaronsb/google-workspace-mcp) by Aaron Bockelie.
