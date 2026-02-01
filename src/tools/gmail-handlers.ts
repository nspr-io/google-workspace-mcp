import { getGmailService } from '../modules/gmail/index.js';
import { validateEmail, resolveEmail } from '../utils/account.js';
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import { SendEmailParams } from '../modules/gmail/types.js';
import {
  ManageLabelParams,
  ManageLabelAssignmentParams,
  ManageLabelFilterParams
} from '../modules/gmail/services/label.js';
import { getAccountManager } from '../modules/accounts/index.js';
import { AttachmentService } from '../modules/attachments/service.js';
import { ATTACHMENT_FOLDERS } from '../modules/attachments/types.js';

// Singleton instances
let gmailService: ReturnType<typeof getGmailService>;
let accountManager: ReturnType<typeof getAccountManager>;
let attachmentService: AttachmentService;

/**
 * Initialize required services
 */
async function initializeServices() {
  if (!gmailService) {
    gmailService = getGmailService();
    await gmailService.initialize();
  }
  
  if (!accountManager) {
    accountManager = getAccountManager();
  }

  if (!attachmentService) {
    attachmentService = AttachmentService.getInstance();
  }
}

import { 
  GmailAttachment, 
  OutgoingGmailAttachment,
  IncomingGmailAttachment
} from '../modules/gmail/types.js';
import { ManageAttachmentParams } from './types.js';

interface SearchEmailsParams {
  email?: string;
  
  // Flat parameters (snake_case per MCP convention)
  query?: string;
  max_results?: number;
  from?: string | string[];
  to?: string | string[];
  subject?: string;
  after?: string;
  before?: string;
  hasAttachment?: boolean;
  isUnread?: boolean;
  labels?: string[];
  pageToken?: string;
  includeBody?: boolean;
  returnJson?: boolean;
  
  // Legacy nested parameters (backwards compatible)
  search?: {
    from?: string | string[];
    to?: string | string[];
    subject?: string;
    content?: string;
    after?: string;
    before?: string;
    hasAttachment?: boolean;
    labels?: string[];
    excludeLabels?: string[];
    includeSpam?: boolean;
    isUnread?: boolean;
  };
  options?: {
    maxResults?: number;
    pageToken?: string;
    format?: 'full' | 'metadata' | 'minimal';
    includeBody?: boolean;
    includeHeaders?: boolean;
    threadedView?: boolean;
    sortOrder?: 'asc' | 'desc';
  };
  messageIds?: string[];
}

// Format emails as human-readable text (default output)
function formatEmailsAsText(result: { emails: Array<{ id: string; threadId: string; from: string; to: string; subject: string; date: string; snippet?: string; body?: string; labelIds?: string[]; hasAttachments?: boolean }>, nextPageToken?: string, resultSummary: { total: number; returned: number; hasMore: boolean } }): string {
  const { emails, resultSummary } = result;
  
  if (emails.length === 0) {
    return 'No emails found matching your search criteria.';
  }

  const lines: string[] = [];
  lines.push(`Found ${resultSummary.returned} email${resultSummary.returned !== 1 ? 's' : ''}${resultSummary.hasMore ? ` (more available)` : ''}:\n`);

  emails.forEach((email, i) => {
    const isUnread = email.labelIds?.includes('UNREAD');
    const labels = email.labelIds?.filter(l => l !== 'UNREAD' && l !== 'INBOX').join(', ') || '';
    const attachmentNote = email.hasAttachments ? ' [has attachments]' : '';
    
    lines.push(`${i + 1}. **${email.subject || '(no subject)'}**${isUnread ? ' [UNREAD]' : ''}${attachmentNote}`);
    lines.push(`   From: ${email.from}`);
    lines.push(`   Date: ${email.date}`);
    if (email.snippet) {
      lines.push(`   Preview: "${email.snippet.substring(0, 150)}${email.snippet.length > 150 ? '...' : ''}"`);
    }
    lines.push(`   [id: ${email.id}, thread: ${email.threadId}${labels ? `, labels: ${labels}` : ''}]`);
    lines.push('');
  });

  if (result.nextPageToken) {
    lines.push(`More results available. Use pageToken: "${result.nextPageToken}" to continue.`);
  }

  return lines.join('\n');
}

interface SendEmailRequestParams {
  email?: string;
  to: string[];
  subject: string;
  body: string;
  cc?: string[];
  bcc?: string[];
  isHtml?: boolean;
  attachments?: OutgoingGmailAttachment[];
  replyToMessageId?: string;
}

interface ManageDraftParams {
  email?: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'send';
  draftId?: string;
  data?: {
    to: string[];
    subject: string;
    body: string;
    cc?: string[];
    bcc?: string[];
    isHtml?: boolean;
    attachments?: OutgoingGmailAttachment[];
  };
}

export async function handleSearchWorkspaceEmails(params: SearchEmailsParams & Record<string, unknown>) {
  await initializeServices();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  // Merge flat parameters with legacy nested parameters (flat takes precedence)
  // This provides backwards compatibility while supporting the new flat schema
  const mergedSearch: SearchEmailsParams['search'] = {
    // Start with legacy nested search params
    ...params.search,
    // Flat params override nested (preferred API)
    ...(params.from !== undefined && { from: params.from }),
    ...(params.to !== undefined && { to: params.to }),
    ...(params.subject !== undefined && { subject: params.subject }),
    ...(params.after !== undefined && { after: params.after }),
    ...(params.before !== undefined && { before: params.before }),
    ...(params.hasAttachment !== undefined && { hasAttachment: params.hasAttachment }),
    ...(params.isUnread !== undefined && { isUnread: params.isUnread }),
    ...(params.labels !== undefined && { labels: params.labels }),
  };
  
  // Handle query param: maps to search.content, AND-ed with other filters
  // Also accept 'q' as alias for 'query' (common LLM pattern)
  const queryParam = params.query || (params as Record<string, unknown>).q as string | undefined;
  if (queryParam) {
    if (mergedSearch.content) {
      // AND the query with existing content
      mergedSearch.content = `(${mergedSearch.content}) (${queryParam})`;
    } else {
      mergedSearch.content = queryParam;
    }
  }
  
  // Merge options (snake_case canonical, flat params take precedence)
  const mergedOptions: SearchEmailsParams['options'] = {
    ...params.options,
    ...(params.max_results !== undefined && { maxResults: params.max_results }),
    ...(params.pageToken !== undefined && { pageToken: params.pageToken }),
    ...(params.includeBody !== undefined && { includeBody: params.includeBody }),
  };
  
  // Also accept backwards-compatible aliases: maxResults (camelCase), limit
  const unknownParams = params as Record<string, unknown>;
  if ('maxResults' in unknownParams && mergedOptions.maxResults === undefined) {
    mergedOptions.maxResults = unknownParams.maxResults as number;
  }
  if ('limit' in unknownParams && mergedOptions.maxResults === undefined) {
    mergedOptions.maxResults = unknownParams.limit as number;
  }
  
  const { messageIds } = params;
  const search = mergedSearch;
  const options = mergedOptions;

  // Normalize search.from - if it's a partial name (no @), convert to content query
  // This helps when LLMs pass names like "Solena" instead of full email addresses
  let normalizedSearch = { ...search };
  if (search.from && !search.content) {
    const fromValues = Array.isArray(search.from) ? search.from : [search.from];
    const hasPartialName = fromValues.some(f => !f.includes('@'));
    if (hasPartialName) {
      // Convert partial names to content query for better matching
      // Gmail's from: operator works with partial matches, but content search is more flexible
      const fromQuery = fromValues.map(f => `from:${f}`).join(' OR ');
      normalizedSearch = {
        ...search,
        from: undefined,
        content: search.content ? `(${search.content}) AND (${fromQuery})` : fromQuery
      };
    }
  }

  const returnJson = params.returnJson ?? false;

  return accountManager.withTokenRenewal(email, async () => {
    try {
      const result = await gmailService.getEmails({ email, search: normalizedSearch, options, messageIds });
      
      // Return formatted text by default, JSON only when explicitly requested
      if (returnJson) {
        return result;
      }
      return formatEmailsAsText(result);
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to search emails: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

interface GetThreadParams {
  email?: string;
  threadId: string;
  maxMessages?: number;
  includeBody?: boolean;
  returnJson?: boolean;
}

// Format thread as human-readable text
function formatThreadAsText(result: { threadId: string; messagesCount: number; messages: Array<{ id: string; from: string; to: string[]; date: string; subject: string; snippet?: string; body?: { text?: string; html?: string } }> }): string {
  const { threadId, messagesCount, messages } = result;
  
  if (messages.length === 0) {
    return `Thread ${threadId} is empty.`;
  }

  // Get subject from first message
  const subject = messages[0]?.subject || '(no subject)';
  
  const lines: string[] = [];
  lines.push(`**Thread: ${subject}**`);
  lines.push(`[threadId: ${threadId}, ${messagesCount} message${messagesCount !== 1 ? 's' : ''}]\n`);

  messages.forEach((msg, i) => {
    lines.push(`--- Message ${i + 1} of ${messagesCount} ---`);
    lines.push(`From: ${msg.from}`);
    lines.push(`To: ${msg.to.join(', ')}`);
    lines.push(`Date: ${msg.date}`);
    lines.push(`[id: ${msg.id}]`);
    
    if (msg.body?.text) {
      // Truncate very long bodies
      const bodyText = msg.body.text.length > 2000 
        ? msg.body.text.substring(0, 2000) + '\n...[truncated]'
        : msg.body.text;
      lines.push(`\n${bodyText}`);
    } else if (msg.snippet) {
      lines.push(`\nPreview: "${msg.snippet}"`);
    }
    lines.push('');
  });

  return lines.join('\n');
}

export async function handleGetWorkspaceEmailThread(params: GetThreadParams) {
  await initializeServices();
  const { threadId, maxMessages = 50, includeBody = true, returnJson = false } = params;
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  if (!threadId) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Missing required parameter: "threadId" (from search results or a message). ' +
      'Example: { "email": "user@example.com", "threadId": "thread123" }'
    );
  }

  return accountManager.withTokenRenewal(email, async () => {
    try {
      const result = await gmailService.getThread(email, threadId, { maxMessages, includeBody });
      
      // Return formatted text by default, JSON only when explicitly requested
      if (returnJson) {
        return result;
      }
      return formatThreadAsText(result);
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get thread: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleSendWorkspaceEmail(params: SendEmailRequestParams & Record<string, unknown>) {
  await initializeServices();
  const { to, subject, body, cc, bcc, isHtml, attachments, replyToMessageId } = params;
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  // Catch common parameter mistakes
  const unknownParams = params as Record<string, unknown>;

  // Catch 'recipient'/'recipients' instead of 'to'
  if ('recipient' in unknownParams || 'recipients' in unknownParams) {
    const passedRecipient = unknownParams.recipient || unknownParams.recipients;
    throw new McpError(
      ErrorCode.InvalidParams,
      `Invalid parameter: '${unknownParams.recipient ? 'recipient' : 'recipients'}' is not supported. Use 'to' instead. ` +
      `Example: { "email": "sender@example.com", "to": ${JSON.stringify(Array.isArray(passedRecipient) ? passedRecipient : [passedRecipient])}, "subject": "...", "body": "..." }`
    );
  }

  // Catch 'message'/'content'/'text' instead of 'body'
  if ('message' in unknownParams || 'content' in unknownParams || 'text' in unknownParams) {
    const paramName = 'message' in unknownParams ? 'message' : ('content' in unknownParams ? 'content' : 'text');
    throw new McpError(
      ErrorCode.InvalidParams,
      `Invalid parameter: '${paramName}' is not supported. Use 'body' instead. ` +
      `Example: { "email": "sender@example.com", "to": ["recipient@example.com"], "subject": "...", "body": "Your message here" }`
    );
  }

  // Catch 'html' instead of 'isHtml'
  if ('html' in unknownParams) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Invalid parameter: 'html' is not supported. Use 'isHtml' (boolean) instead. ` +
      `Example: { "email": "...", "to": [...], "subject": "...", "body": "<html>...</html>", "isHtml": true }`
    );
  }

  // Catch 'from' instead of 'email'
  if ('from' in unknownParams) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Invalid parameter: 'from' is not supported. Use 'email' for the sender address. ` +
      `Example: { "email": "${unknownParams.from}", "to": [...], "subject": "...", "body": "..." }`
    );
  }

  if (!to || !Array.isArray(to) || to.length === 0) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Missing required parameter: "to" (array of recipient email addresses). ' +
      'Example: { "email": "sender@example.com", "to": ["recipient@example.com"], "subject": "Hello", "body": "Message content" }'
    );
  }

  if (!subject) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Missing required parameter: "subject" (email subject line). ' +
      'Example: { "email": "sender@example.com", "to": ["recipient@example.com"], "subject": "Meeting Tomorrow", "body": "..." }'
    );
  }

  if (!body) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Missing required parameter: "body" (email content). ' +
      'Example: { "email": "...", "to": [...], "subject": "...", "body": "Your message here" }. ' +
      'For HTML emails, set "isHtml": true'
    );
  }

  to.forEach(validateEmail);
  if (cc) cc.forEach(validateEmail);
  if (bcc) bcc.forEach(validateEmail);

  return accountManager.withTokenRenewal(email, async () => {
    try {
      // If replyToMessageId is provided, fetch the original message to derive threading headers
      let threadId: string | undefined;
      let inReplyTo: string | undefined;
      let references: string[] | undefined;

      if (replyToMessageId) {
        // Fetch the original message to get threading info
        const originalMessage = await gmailService.getMessage(email, replyToMessageId);
        if (originalMessage) {
          threadId = originalMessage.threadId;
          
          // Get Message-ID header (becomes In-Reply-To)
          const messageIdHeader = originalMessage.headers?.find(
            (h: { name: string; value: string }) => h.name.toLowerCase() === 'message-id'
          );
          if (messageIdHeader) {
            inReplyTo = messageIdHeader.value;
          }
          
          // Get existing References header and append Message-ID
          const referencesHeader = originalMessage.headers?.find(
            (h: { name: string; value: string }) => h.name.toLowerCase() === 'references'
          );
          const existingRefs = referencesHeader?.value?.split(/\s+/).filter(Boolean) || [];
          if (inReplyTo) {
            references = [...existingRefs, inReplyTo];
          } else if (existingRefs.length > 0) {
            references = existingRefs;
          }
        }
      }

      const emailParams: SendEmailParams = {
        email,
        to,
        subject,
        body,
        cc,
        bcc,
        isHtml,
        threadId,
        inReplyTo,
        references,
        attachments: attachments?.map(attachment => {
          if (!attachment.content) {
            throw new McpError(
              ErrorCode.InvalidParams,
              `Attachment content is required for file: ${attachment.name}`
            );
          }
          return {
            id: attachment.id,
            name: attachment.name,
            mimeType: attachment.mimeType,
            size: attachment.size,
            content: attachment.content
          } as OutgoingGmailAttachment;
        })
      };

      return await gmailService.sendEmail(emailParams);
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleGetWorkspaceGmailSettings(params: { email?: string }) {
  await initializeServices();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  return accountManager.withTokenRenewal(email, async () => {
    try {
      return await gmailService.getWorkspaceGmailSettings({ email });
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get Gmail settings: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleManageWorkspaceDraft(params: ManageDraftParams) {
  await initializeServices();
  const { action, draftId, data } = params;
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  if (!action) {
    throw new McpError(
      ErrorCode.InvalidParams,
      'Action is required'
    );
  }

  return accountManager.withTokenRenewal(email, async () => {
    try {
      switch (action) {
        case 'create':
          if (!data) {
            throw new McpError(
              ErrorCode.InvalidParams,
              'Draft data is required for create action'
            );
          }
          return await gmailService.manageDraft({
            email,
            action: 'create',
            data: {
              ...data,
              attachments: data.attachments?.map(attachment => {
                if (!attachment.content) {
                  throw new McpError(
                    ErrorCode.InvalidParams,
                    `Attachment content is required for file: ${attachment.name}`
                  );
                }
                return {
                  id: attachment.id,
                  name: attachment.name,
                  mimeType: attachment.mimeType,
                  size: attachment.size,
                  content: attachment.content
                } as OutgoingGmailAttachment;
              })
            }
          });

        case 'read':
          return await gmailService.manageDraft({
            email,
            action: 'read',
            draftId
          });

        case 'update':
          if (!draftId || !data) {
            throw new McpError(
              ErrorCode.InvalidParams,
              'Draft ID and data are required for update action'
            );
          }
          return await gmailService.manageDraft({
            email,
            action: 'update',
            draftId,
            data: {
              ...data,
              attachments: data.attachments?.map(attachment => {
                if (!attachment.content) {
                  throw new McpError(
                    ErrorCode.InvalidParams,
                    `Attachment content is required for file: ${attachment.name}`
                  );
                }
                return {
                  id: attachment.id,
                  name: attachment.name,
                  mimeType: attachment.mimeType,
                  size: attachment.size,
                  content: attachment.content
                } as OutgoingGmailAttachment;
              })
            }
          });

        case 'delete':
          if (!draftId) {
            throw new McpError(
              ErrorCode.InvalidParams,
              'Draft ID is required for delete action'
            );
          }
          return await gmailService.manageDraft({
            email,
            action: 'delete',
            draftId
          });

        case 'send':
          if (!draftId) {
            throw new McpError(
              ErrorCode.InvalidParams,
              'Draft ID is required for send action'
            );
          }
          return await gmailService.manageDraft({
            email,
            action: 'send',
            draftId
          });

        default:
          throw new McpError(
            ErrorCode.InvalidParams,
            'Invalid action. Supported actions are: create, read, update, delete, send'
          );
      }
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to manage draft: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleManageWorkspaceLabel(params: ManageLabelParams) {
  await initializeServices();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  return accountManager.withTokenRenewal(email, async () => {
    try {
      // Update params with resolved email
      return await gmailService.manageLabel({ ...params, email });
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to manage label: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleManageWorkspaceLabelAssignment(params: ManageLabelAssignmentParams) {
  await initializeServices();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  return accountManager.withTokenRenewal(email, async () => {
    try {
      await gmailService.manageLabelAssignment(params);
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({ success: true })
        }]
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to manage label assignment: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleManageWorkspaceAttachment(params: ManageAttachmentParams) {
  await initializeServices();
  const { action, source, messageId, filename, mimeType, content } = params;
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  // Validate all required parameters
  if (!action || !source || !messageId || !filename) {
    throw new McpError(
      ErrorCode.InvalidRequest,
      'Invalid attachment management parameters. Required: action, source, messageId, filename'
    );
  }

  return accountManager.withTokenRenewal(email, async () => {
    try {
      // Get shared attachment service instance
      if (!attachmentService) {
        attachmentService = AttachmentService.getInstance();
        await attachmentService.initialize(email);
      }

      // Determine parent folder based on source
      const parentFolder = source === 'email' ? 
        ATTACHMENT_FOLDERS.EMAIL : 
        ATTACHMENT_FOLDERS.CALENDAR;

      switch (action) {
        case 'download': {
          // First get the attachment data from Gmail
          const gmailAttachment = await gmailService.getAttachment(email, messageId, filename);
          
          if (!gmailAttachment || !gmailAttachment.content) {
            throw new McpError(
              ErrorCode.InvalidRequest,
              'Attachment not found or content missing'
            );
          }

          // Process and save the attachment locally
          const result = await attachmentService.processAttachment(
            email,
            {
              content: gmailAttachment.content,
              metadata: {
                name: gmailAttachment.name || `attachment_${Date.now()}`,
                mimeType: gmailAttachment.mimeType || 'application/octet-stream',
                size: gmailAttachment.size || 0
              }
            },
            parentFolder
          );

          if (!result.success) {
            throw new McpError(
              ErrorCode.InternalError,
              `Failed to save attachment: ${result.error}`
            );
          }

          return {
            success: true,
            attachment: result.attachment
          };
        }

        case 'upload': {
          if (!content) {
            throw new McpError(
              ErrorCode.InvalidParams,
              'File content is required for upload'
            );
          }

          // Process attachment using provided filename and mimeType
          const result = await attachmentService.processAttachment(
            email,
            {
              content,
              metadata: {
                name: filename,
                mimeType: mimeType || 'application/octet-stream',
              }
            },
            parentFolder
          );

          if (!result.success) {
            throw new McpError(
              ErrorCode.InternalError,
              `Failed to upload attachment: ${result.error}`
            );
          }

          return {
            success: true,
            attachment: result.attachment
          };
        }

        case 'delete': {
          // Delete attachment by scanning local storage for matching filename
          // The attachment must have been previously downloaded to local storage
          const result = await attachmentService.deleteAttachmentByFilename(
            email,
            filename,
            parentFolder
          );

          if (!result.success) {
            throw new McpError(
              ErrorCode.InvalidRequest,
              result.error || 'Failed to delete attachment'
            );
          }

          return {
            success: true,
            attachment: result.attachment
          };
        }

        default:
          throw new McpError(
            ErrorCode.InvalidParams,
            'Invalid action. Supported actions are: download, upload, delete'
          );
      }
    } catch (error) {
      if (error instanceof McpError) {
        throw error;
      }
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to manage attachment: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}

export async function handleManageWorkspaceLabelFilter(params: ManageLabelFilterParams) {
  await initializeServices();
  
  // Resolve email - uses instance account if not provided, validates if provided
  const email = await resolveEmail(params);

  return accountManager.withTokenRenewal(email, async () => {
    try {
      // Update params with resolved email
      return await gmailService.manageLabelFilter({ ...params, email });
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to manage label filter: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  });
}
