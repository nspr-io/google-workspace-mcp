import { ToolMetadata } from "../../modules/tools/registry.js";

// Gmail Tools
export const gmailTools: ToolMetadata[] = [
  {
    name: 'manage_workspace_attachment',
    category: 'Gmail/Messages',
    description: `Manage attachments from Gmail messages and Calendar events using local storage.
    
    IMPORTANT: Before any operation:
    1. Verify account access with list_workspace_accounts
    2. Confirm account if multiple exist
    3. Validate required parameters
    
    Operations:
    - download: Download attachment to local storage
    - upload: Upload new attachment
    - delete: Remove attachment from storage
    
    Storage Location:
    - Files are stored in WORKSPACE_BASE_PATH/attachments
    - Email attachments: .../attachments/email/
    - Calendar attachments: .../attachments/calendar/
    
    Example Flow:
    1. Check account access
    2. Validate message and attachment exist
    3. Perform requested operation
    4. Return attachment metadata`,
    aliases: ['manage_attachment', 'handle_attachment', 'attachment_operation'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the workspace account'
        },
        action: {
          type: 'string',
          enum: ['download', 'upload', 'delete'],
          description: 'Action to perform on the attachment'
        },
        source: {
          type: 'string',
          enum: ['email', 'calendar'],
          description: 'Source type (email or calendar)'
        },
        messageId: {
          type: 'string',
          description: 'ID of the email/event containing the attachment'
        },
        filename: {
          type: 'string',
          description: 'Name of the attachment to manage'
        },
        content: {
          type: 'string',
          description: 'Base64 encoded file content (required for upload)'
        }
      },
      required: ['action', 'source', 'messageId', 'filename']
    }
  },
  {
    name: 'search_workspace_emails',
    category: 'Gmail/Messages',
    description: `Search emails. Example: { "query": "from:alice subject:meeting", "max_results": 10 }

Gmail query syntax: from:, to:, subject:, has:attachment, is:unread, after:YYYY-MM-DD, before:YYYY-MM-DD, label:

Use get_workspace_email_thread with a threadId from results to get full conversation.`,
    aliases: ['search_emails', 'find_emails', 'query_emails'],
    inputSchema: {
      type: 'object',
      properties: {
        // Account (optional for single-account setups)
        email: {
          type: 'string',
          description: 'Gmail account email (optional if only one account connected)'
        },
        
        // PRIMARY: Flat parameters (snake_case per MCP convention)
        query: {
          type: 'string',
          description: 'Gmail search query (e.g., "from:alice subject:meeting has:attachment newer_than:7d")'
        },
        max_results: {
          type: 'number',
          description: 'Maximum emails to return (default: 10, max: 100)'
        },
        
        // COMMON FILTERS: Flat for ease of use
        from: {
          oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' } }
          ],
          description: 'Filter by sender email or name'
        },
        to: {
          oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' } }
          ],
          description: 'Filter by recipient email'
        },
        subject: {
          type: 'string',
          description: 'Filter by subject text'
        },
        after: {
          type: 'string',
          description: 'Emails after date (YYYY-MM-DD)'
        },
        before: {
          type: 'string',
          description: 'Emails before date (YYYY-MM-DD)'
        },
        hasAttachment: {
          type: 'boolean',
          description: 'Filter emails with attachments'
        },
        isUnread: {
          type: 'boolean',
          description: 'Filter by read/unread status'
        },
        labels: {
          type: 'array',
          items: { type: 'string' },
          description: 'Filter by labels (e.g., INBOX, SENT, IMPORTANT)'
        },
        
        // ADDITIONAL OPTIONS (flat)
        pageToken: {
          type: 'string',
          description: 'Pagination token from previous response'
        },
        includeBody: {
          type: 'boolean',
          description: 'Include full email body (default: false, returns snippet only)'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return JSON instead of formatted text (default: false)'
        },
        
        // LEGACY: Nested objects (backwards compatible, not recommended)
        search: {
          type: 'object',
          description: 'Legacy: Nested search object. Prefer flat parameters above.',
          properties: {
            from: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Search by sender email address(es)'
            },
            to: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } }
              ],
              description: 'Search by recipient email address(es)'
            },
            subject: {
              type: 'string',
              description: 'Search in email subject lines'
            },
            content: {
              type: 'string',
              description: 'Raw Gmail query string'
            },
            after: {
              type: 'string',
              description: 'Search emails after this date (YYYY-MM-DD)'
            },
            before: {
              type: 'string',
              description: 'Search emails before this date (YYYY-MM-DD)'
            },
            hasAttachment: {
              type: 'boolean',
              description: 'Filter emails with attachments'
            },
            labels: {
              type: 'array',
              items: { type: 'string' },
              description: 'Include emails with these labels (e.g., INBOX, SENT, IMPORTANT)'
            },
            excludeLabels: {
              type: 'array',
              items: { type: 'string' },
              description: 'Exclude emails with these labels'
            },
            includeSpam: {
              type: 'boolean',
              description: 'Include emails from spam/trash folders'
            },
            isUnread: {
              type: 'boolean',
              description: 'Filter by read/unread status'
            }
          }
        },
        options: {
          type: 'object',
          description: 'Legacy: Nested options object. Prefer flat parameters above.',
          properties: {
            maxResults: {
              type: 'number',
              description: 'Maximum number of emails to return (default: 10)'
            },
            pageToken: {
              type: 'string',
              description: 'Token for pagination'
            },
            format: {
              type: 'string',
              enum: ['minimal', 'metadata', 'full'],
              description: 'Amount of detail to return'
            },
            includeBody: {
              type: 'boolean',
              description: 'Include full email body'
            },
            threadedView: {
              type: 'boolean',
              description: 'Group results by thread'
            },
            sortOrder: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: 'Sort order'
            },
            includeHeaders: {
              type: 'boolean',
              description: 'Include full email headers'
            }
          }
        }
      },
      required: []
    }
  },
  {
    name: 'get_workspace_email_thread',
    category: 'Gmail/Messages',
    description: `Get all messages in an email thread/conversation.

    Use this tool when you need to see the full context of an email conversation,
    including all replies and the original message.

    Use search_workspace_emails to FIND emails, then use this tool to get full thread context.

    Returns messages in chronological order (oldest first) with:
    - Full headers (from, to, cc, date, subject)
    - Body content (plain text preferred, HTML fallback)
    - Attachment metadata

    This is a read-only operation.`,
    aliases: ['get_thread', 'read_thread', 'get_conversation'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        },
        threadId: {
          type: 'string',
          description: 'Thread ID (from search results or message)'
        },
        maxMessages: {
          type: 'number',
          description: 'Maximum messages to return (default: 50, for very long threads)'
        },
        includeBody: {
          type: 'boolean',
          description: 'Include message bodies (default: true). Set false for thread structure only.'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return structured JSON instead of formatted text (default: false)'
        }
      },
      required: ['threadId']
    }
  },
  {
    name: 'send_workspace_email',
    category: 'Gmail/Messages',
    description: `Send an email from a Gmail account.

CRITICAL - PLAIN TEXT vs HTML:
- Default is PLAIN TEXT (isHtml: false). Use for most emails.
- ONLY use isHtml: true when you need formatting like bold, links, or lists.
- If isHtml: true, body MUST be valid HTML (wrap in tags, use <br> for line breaks).
- If isHtml: false (default), body is plain text (line breaks work naturally).

PLAIN TEXT (default - use this most of the time):
{ "to": ["alice@example.com"], "subject": "Quick question", "body": "Hi Alice,\\n\\nCan we meet tomorrow at 3pm?\\n\\nThanks,\\nBob" }

HTML (only when formatting is needed):
{ "to": ["alice@example.com"], "subject": "Meeting Summary", "body": "<p>Hi Alice,</p><p>Key points from our meeting:</p><ul><li>Budget approved</li><li>Launch date: March 1st</li></ul><p>Thanks,<br>Bob</p>", "isHtml": true }

COMMON MISTAKES TO AVOID:
- Don't include HTML tags without setting isHtml: true (they'll show as raw text)
- Don't set isHtml: true for plain messages (unnecessary complexity)
- Don't forget <br> or <p> tags for line breaks in HTML mode

REPLY TO EXISTING EMAIL:
{ "to": ["original-sender@example.com"], "subject": "Re: Meeting Tomorrow", "body": "Sounds good!", "replyToMessageId": "18c5a2b3d4e5f6g7" }

For replies, use replyToMessageId with the Gmail message ID. This auto-sets threading headers.`,
    aliases: ['send_email', 'send_mail', 'create_email'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address to send from'
        },
        to: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of recipient email addresses'
        },
        subject: {
          type: 'string',
          description: 'Email subject (for replies, should match original with "Re: " prefix)'
        },
        body: {
          type: 'string',
          description: 'Email body content'
        },
        isHtml: {
          type: 'boolean',
          description: 'Set true ONLY if body contains HTML tags (<p>, <ul>, <b>, etc.). Default: false (plain text). Most emails should NOT use this.'
        },
        cc: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of CC recipient email addresses'
        },
        bcc: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of BCC recipient email addresses'
        },
        replyToMessageId: {
          type: 'string',
          description: 'Gmail message ID to reply to. Automatically sets threading headers (In-Reply-To, References, threadId). Subject should match the original.'
        },
        attachments: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Unique attachment ID' },
              name: { type: 'string', description: 'Filename' },
              mimeType: { type: 'string', description: 'MIME type (e.g., application/pdf)' },
              size: { type: 'number', description: 'Size in bytes' },
              content: { type: 'string', description: 'Base64-encoded file content' }
            },
            required: ['id', 'name', 'mimeType', 'size', 'content']
          },
          description: 'List of attachments to include with the email'
        }
      },
      required: ['to', 'subject', 'body']
    }
  },
  {
    name: 'get_workspace_gmail_settings',
    category: 'Gmail/Settings',
    description: `Get Gmail settings and profile information for a workspace account.
    
    IMPORTANT: Always verify account access first with list_workspace_accounts.
    
    Common Uses:
    - Check account configuration
    - Verify email settings
    - Access profile information
    
    Response includes:
    - Language settings
    - Signature settings
    - Vacation responder status
    - Filters and forwarding
    - Other account preferences`,
    aliases: ['get_gmail_settings', 'gmail_settings', 'get_mail_settings'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        }
      },
      required: []
    }
  },
  {
    name: 'manage_workspace_draft',
    category: 'Gmail/Drafts',
    description: `Manage Gmail drafts with CRUD operations and sending.
    
    IMPORTANT: Before any operation:
    1. Verify account access with list_workspace_accounts
    2. Confirm account if multiple exist
    3. Validate required data for operation
    
    Operations:
    - create: Create a new draft
    - read: Get a specific draft or list all drafts
    - update: Modify an existing draft
    - delete: Remove a draft
    - send: Send an existing draft
    
    Features:
    - New email drafts
    - Reply drafts with threading
    - Draft modifications
    - Draft sending
    
    Example Flow:
    1. Check account access
    2. Perform desired operation
    3. Confirm success`,
    aliases: ['manage_draft', 'draft_operation', 'handle_draft'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        },
        action: {
          type: 'string',
          enum: ['create', 'read', 'update', 'delete', 'send'],
          description: 'Operation to perform'
        },
        draftId: {
          type: 'string',
          description: 'Draft ID (required for read/update/delete/send)'
        },
        data: {
          type: 'object',
          properties: {
            to: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of recipient email addresses'
            },
            subject: {
              type: 'string',
              description: 'Email subject'
            },
            body: {
              type: 'string',
              description: 'Email body content'
            },
            isHtml: {
              type: 'boolean',
              description: 'Set true ONLY if body contains HTML tags. Default: false (plain text). Most drafts should NOT use this.'
            },
            cc: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of CC recipient email addresses'
            },
            bcc: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of BCC recipient email addresses'
            },
            replyToMessageId: {
              type: 'string',
              description: 'Message ID to reply to (for creating reply drafts)'
            },
            threadId: {
              type: 'string',
              description: 'Thread ID for the email (optional for replies)'
            },
            references: {
              type: 'array',
              items: { type: 'string' },
              description: 'Reference message IDs for email threading'
            },
            inReplyTo: {
              type: 'string',
              description: 'Message ID being replied to (for email threading)'
            }
          }
        }
      },
      required: ['action']
    }
  }
];
