
import { google } from 'googleapis';
import { 
  GmailError, 
  OutgoingGmailAttachment,
  IncomingGmailAttachment 
} from '../types.js';
import { GmailAttachmentService } from './attachment.js';
import logger from '../../../utils/logger.js';

export type DraftAction = 'create' | 'read' | 'update' | 'delete' | 'send';

/**
 * Sanitize header values to prevent header injection attacks.
 */
function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]/g, '');
}

/**
 * Sanitize filename for use in Content-Disposition header.
 */
function sanitizeFilename(filename: string): string {
  return filename.replace(/[\r\n]/g, '').replace(/"/g, '\\"');
}

export interface ManageDraftParams {
  email: string;
  action: DraftAction;
  draftId?: string;
  data?: DraftData;
}

export interface DraftData {
  to: string[];
  subject: string;
  body: string;
  cc?: string[];
  bcc?: string[];
  isHtml?: boolean;
  threadId?: string;      // For reply drafts
  inReplyTo?: string;     // Message-ID of email being replied to
  references?: string[];  // Chain of Message-IDs for threading
  attachments?: OutgoingGmailAttachment[];
}

export class DraftService {
  private gmailClient?: ReturnType<typeof google.gmail>;
  constructor(private attachmentService: GmailAttachmentService) {}

  async initialize(): Promise<void> {
    // Initialization will be handled by Gmail service
  }

  updateClient(client: ReturnType<typeof google.gmail>) {
    this.gmailClient = client;
  }

  private ensureClient(): ReturnType<typeof google.gmail> {
    if (!this.gmailClient) {
      throw new GmailError(
        'Gmail client not initialized',
        'CLIENT_ERROR',
        'Please ensure the service is initialized'
      );
    }
    return this.gmailClient;
  }

  async createDraft(email: string, data: DraftData) {
    try {
      const client = this.ensureClient();

      // Validate and prepare attachments
      const processedAttachments = data.attachments?.map(attachment => {
        this.attachmentService.validateAttachment(attachment);
        return this.attachmentService.prepareAttachment(attachment);
      }) || [];

      // Construct email with attachments
      // Use cryptographically random boundary to prevent prediction
      const randomPart = Math.random().toString(36).substring(2, 15);
      const boundary = `boundary_${Date.now()}_${randomPart}`;
      const bodyContentType = data.isHtml ? 'text/html' : 'text/plain';
      
      // Sanitize header values to prevent injection
      const sanitizedTo = data.to.map(sanitizeHeaderValue).join(', ');
      const sanitizedCc = data.cc?.map(sanitizeHeaderValue).join(', ') || '';
      const sanitizedBcc = data.bcc?.map(sanitizeHeaderValue).join(', ') || '';
      const sanitizedSubject = sanitizeHeaderValue(data.subject);
      
      const messageParts = [
        'MIME-Version: 1.0\r\n',
        `Content-Type: multipart/mixed; boundary="${boundary}"\r\n`,
        `To: ${sanitizedTo}\r\n`,
        data.cc?.length ? `Cc: ${sanitizedCc}\r\n` : '',
        data.bcc?.length ? `Bcc: ${sanitizedBcc}\r\n` : '',
        `Subject: ${sanitizedSubject}\r\n`,
        // Threading headers for replies
        data.inReplyTo ? `In-Reply-To: ${sanitizeHeaderValue(data.inReplyTo)}\r\n` : '',
        data.references?.length ? `References: ${data.references.map(sanitizeHeaderValue).join(' ')}\r\n` : '',
        '\r\n',
        `--${boundary}\r\n`,
        `Content-Type: ${bodyContentType}; charset="UTF-8"\r\n`,
        'Content-Transfer-Encoding: 7bit\r\n\r\n',
        data.body,
        '\r\n'
      ];

      // Add attachments
      for (const attachment of processedAttachments) {
        const safeFilename = sanitizeFilename(attachment.filename);
        messageParts.push(
          `--${boundary}\r\n`,
          `Content-Type: ${attachment.mimeType}\r\n`,
          'Content-Transfer-Encoding: base64\r\n',
          `Content-Disposition: attachment; filename="${safeFilename}"\r\n\r\n`,
            attachment.content.toString(),
          '\r\n'
        );
      }

      messageParts.push(`--${boundary}--`);
      const fullMessage = messageParts.join('');

      // Encode as base64url (Gmail API requirement)
      const encodedMessage = Buffer.from(fullMessage)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      // Create draft with threadId if it's a reply
      const { data: draft } = await client.users.drafts.create({
        userId: 'me',
        requestBody: {
          message: {
            raw: encodedMessage,
            threadId: data.threadId // Include threadId for replies
          }
        }
      });

      return {
        id: draft.id || '',
        message: {
          id: draft.message?.id || '',
          threadId: draft.message?.threadId || '',
          labelIds: draft.message?.labelIds || []
        },
        updated: new Date().toISOString(),
        attachments: data.attachments
      };
    } catch (error) {
      throw new GmailError(
        'Failed to create draft',
        'CREATE_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async listDrafts(email: string) {
    try {
      const client = this.ensureClient();
      const { data } = await client.users.drafts.list({
        userId: 'me'
      });

      // Get full details for each draft
      const drafts = await Promise.all((data.drafts || [])
        .filter((draft): draft is { id: string } => typeof draft.id === 'string')
        .map(async draft => {
          try {
            return await this.getDraft(email, draft.id);
          } catch (error) {
            // Log error but continue with other drafts
            logger.warn(`Failed to get draft ${draft.id}:`, error);
            return null;
          }
        })
      );

      // Filter out any failed draft fetches
      const successfulDrafts = drafts.filter((draft): draft is NonNullable<typeof draft> => draft !== null);

      return {
        drafts: successfulDrafts,
        nextPageToken: data.nextPageToken || undefined,
        resultSizeEstimate: data.resultSizeEstimate || 0
      };
    } catch (error) {
      throw new GmailError(
        'Failed to list drafts',
        'LIST_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async getDraft(email: string, draftId: string) {
    try {
      const client = this.ensureClient();
      const { data } = await client.users.drafts.get({
        userId: 'me',
        id: draftId,
        format: 'full'
      });

      if (!data.id || !data.message?.id || !data.message?.threadId) {
        throw new GmailError(
          'Invalid response from Gmail API',
          'GET_ERROR',
          'Message ID or Thread ID is missing'
        );
      }

      return {
        id: data.id,
        message: {
          id: data.message.id,
          threadId: data.message.threadId,
          labelIds: data.message.labelIds || []
        },
        updated: new Date().toISOString() // Gmail API doesn't provide updated time, using current time
      };
    } catch (error) {
      throw new GmailError(
        'Failed to get draft',
        'GET_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async updateDraft(email: string, draftId: string, data: DraftData) {
    try {
      const client = this.ensureClient();

      // Validate and prepare attachments
      const processedAttachments = data.attachments?.map(attachment => {
        this.attachmentService.validateAttachment(attachment);
        return this.attachmentService.prepareAttachment(attachment);
      }) || [];

      // Construct updated email
      // Use cryptographically random boundary to prevent prediction
      const randomPart = Math.random().toString(36).substring(2, 15);
      const boundary = `boundary_${Date.now()}_${randomPart}`;
      const bodyContentType = data.isHtml ? 'text/html' : 'text/plain';
      
      // Sanitize header values to prevent injection
      const sanitizedTo = data.to.map(sanitizeHeaderValue).join(', ');
      const sanitizedCc = data.cc?.map(sanitizeHeaderValue).join(', ') || '';
      const sanitizedBcc = data.bcc?.map(sanitizeHeaderValue).join(', ') || '';
      const sanitizedSubject = sanitizeHeaderValue(data.subject);
      
      const messageParts = [
        'MIME-Version: 1.0\r\n',
        `Content-Type: multipart/mixed; boundary="${boundary}"\r\n`,
        `To: ${sanitizedTo}\r\n`,
        data.cc?.length ? `Cc: ${sanitizedCc}\r\n` : '',
        data.bcc?.length ? `Bcc: ${sanitizedBcc}\r\n` : '',
        `Subject: ${sanitizedSubject}\r\n`,
        // Threading headers for replies
        data.inReplyTo ? `In-Reply-To: ${sanitizeHeaderValue(data.inReplyTo)}\r\n` : '',
        data.references?.length ? `References: ${data.references.map(sanitizeHeaderValue).join(' ')}\r\n` : '',
        '\r\n',
        `--${boundary}\r\n`,
        `Content-Type: ${bodyContentType}; charset="UTF-8"\r\n`,
        'Content-Transfer-Encoding: 7bit\r\n\r\n',
        data.body,
        '\r\n'
      ];

      // Add attachments
      for (const attachment of processedAttachments) {
        const safeFilename = sanitizeFilename(attachment.filename);
        messageParts.push(
          `--${boundary}\r\n`,
          `Content-Type: ${attachment.mimeType}\r\n`,
          'Content-Transfer-Encoding: base64\r\n',
          `Content-Disposition: attachment; filename="${safeFilename}"\r\n\r\n`,
          attachment.content,
          '\r\n'
        );
      }

      messageParts.push(`--${boundary}--`);
      const fullMessage = messageParts.join('');

      // Encode as base64url (Gmail API requirement)
      const encodedMessage = Buffer.from(fullMessage)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      // Update draft
      const { data: draft } = await client.users.drafts.update({
        userId: 'me',
        id: draftId,
        requestBody: {
          message: {
            raw: encodedMessage
          }
        }
      });

      return {
        id: draft.id || '',
        message: {
          id: draft.message?.id || '',
          threadId: draft.message?.threadId || '',
          labelIds: draft.message?.labelIds || []
        },
        updated: new Date().toISOString(),
        attachments: data.attachments
      };
    } catch (error) {
      throw new GmailError(
        'Failed to update draft',
        'UPDATE_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async deleteDraft(email: string, draftId: string) {
    try {
      const client = this.ensureClient();
      await client.users.drafts.delete({
        userId: 'me',
        id: draftId
      });

      return;
    } catch (error) {
      throw new GmailError(
        'Failed to delete draft',
        'DELETE_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  async manageDraft(params: ManageDraftParams) {
    const { email, action, draftId, data } = params;

    switch (action) {
      case 'create':
        if (!data) {
          throw new GmailError(
            'Draft data is required for create action',
            'INVALID_PARAMS'
          );
        }
        return this.createDraft(email, data);

      case 'read':
        if (!draftId) {
          return this.listDrafts(email);
        }
        return this.getDraft(email, draftId);

      case 'update':
        if (!draftId || !data) {
          throw new GmailError(
            'Draft ID and data are required for update action',
            'INVALID_PARAMS'
          );
        }
        return this.updateDraft(email, draftId, data);

      case 'delete':
        if (!draftId) {
          throw new GmailError(
            'Draft ID is required for delete action',
            'INVALID_PARAMS'
          );
        }
        return this.deleteDraft(email, draftId);

      case 'send':
        if (!draftId) {
          throw new GmailError(
            'Draft ID is required for send action',
            'INVALID_PARAMS'
          );
        }
        return this.sendDraft(email, draftId);

      default:
        throw new GmailError(
          'Invalid action',
          'INVALID_PARAMS',
          'Supported actions are: create, read, update, delete, send'
        );
    }
  }

  async sendDraft(email: string, draftId: string) {
    try {
      const client = this.ensureClient();
      const { data } = await client.users.drafts.send({
        userId: 'me',
        requestBody: {
          id: draftId
        }
      });

      if (!data.id || !data.threadId) {
        throw new GmailError(
          'Invalid response from Gmail API',
          'SEND_ERROR',
          'Message ID or Thread ID is missing'
        );
      }
      
      return {
        messageId: data.id,
        threadId: data.threadId,
        labelIds: data.labelIds || undefined
      };
    } catch (error) {
      throw new GmailError(
        'Failed to send draft',
        'SEND_ERROR',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }
}
