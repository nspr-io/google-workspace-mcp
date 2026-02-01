import {
BaseToolArguments,
  ListCalendarsArgs,
  CalendarEventParams,
  SendEmailArgs,
  ManageLabelParams,
  ManageLabelAssignmentParams,
  ManageLabelFilterParams,
  ManageDraftParams,
  DriveFileListArgs,
  DriveSearchArgs,
  DriveUploadArgs,
  DriveDownloadArgs,
  DriveFolderArgs,
  DrivePermissionArgs,
  DriveDeleteArgs,
  ManageAttachmentParams
} from './types.js';
import { GetContactsParams } from '../modules/contacts/types.js';

// Base Tool Arguments
// Email is now optional - resolveEmail() will handle fallback to instance account
export function isBaseToolArguments(args: Record<string, unknown>): args is BaseToolArguments {
  return args.email === undefined || typeof args.email === 'string';
}

export function assertBaseToolArguments(args: Record<string, unknown>): asserts args is BaseToolArguments {
  if (!isBaseToolArguments(args)) {
    throw new Error('Invalid email parameter - must be a string or undefined');
  }
}

// Calendar Type Guards
export function isListCalendarsArgs(args: Record<string, unknown>): args is ListCalendarsArgs {
  return args.email === undefined || typeof args.email === 'string';
}

export function assertListCalendarsArgs(args: Record<string, unknown>): asserts args is ListCalendarsArgs {
  if (!isListCalendarsArgs(args)) {
    throw new Error('Invalid list calendars parameters - email must be a string or undefined');
  }
}
export function isCalendarEventParams(args: Record<string, unknown>): args is CalendarEventParams {
  return (args.email === undefined || typeof args.email === 'string') &&
    (args.query === undefined || typeof args.query === 'string') &&
    (args.maxResults === undefined || typeof args.maxResults === 'number') &&
    (args.timeMin === undefined || typeof args.timeMin === 'string') &&
    (args.timeMax === undefined || typeof args.timeMax === 'string') &&
    (args.calendarId === undefined || typeof args.calendarId === 'string');
}

export function assertCalendarEventParams(args: Record<string, unknown>): asserts args is CalendarEventParams {
  if (!isCalendarEventParams(args)) {
    throw new Error('Invalid calendar event parameters');
  }
}

export function isEmailEventIdArgs(args: Record<string, unknown>): args is { email: string; eventId: string; calendarId?: string } {
  return (args.email === undefined || typeof args.email === 'string') && 
    typeof args.eventId === 'string' &&
    (args.calendarId === undefined || typeof args.calendarId === 'string');
}

export function assertEmailEventIdArgs(args: Record<string, unknown>): asserts args is { email: string; eventId: string; calendarId?: string } {
  if (!isEmailEventIdArgs(args)) {
    throw new Error('Missing required email or eventId parameter');
  }
}

// Gmail Type Guards
export function isSendEmailArgs(args: Record<string, unknown>): args is SendEmailArgs {
  return (args.email === undefined || typeof args.email === 'string') &&
    Array.isArray(args.to) &&
    args.to.every(to => typeof to === 'string') &&
    typeof args.subject === 'string' &&
    typeof args.body === 'string' &&
    (args.cc === undefined || (Array.isArray(args.cc) && args.cc.every(cc => typeof cc === 'string'))) &&
    (args.bcc === undefined || (Array.isArray(args.bcc) && args.bcc.every(bcc => typeof bcc === 'string')));
}

export function assertSendEmailArgs(args: Record<string, unknown>): asserts args is SendEmailArgs {
  if (!isSendEmailArgs(args)) {
    throw new Error('Invalid email parameters. Required: email, to, subject, body');
  }
}

// Drive Type Guards
export function isDriveFileListArgs(args: unknown): args is DriveFileListArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveFileListArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.options === undefined || (() => {
      const opts = params.options as any;
      return (opts.folderId === undefined || typeof opts.folderId === 'string') &&
        (opts.query === undefined || typeof opts.query === 'string') &&
        (opts.pageSize === undefined || typeof opts.pageSize === 'number') &&
        (opts.orderBy === undefined || (Array.isArray(opts.orderBy) && opts.orderBy.every((o: unknown) => typeof o === 'string'))) &&
        (opts.fields === undefined || (Array.isArray(opts.fields) && opts.fields.every((f: unknown) => typeof f === 'string')));
    })());
}

export function assertDriveFileListArgs(args: unknown): asserts args is DriveFileListArgs {
  if (!isDriveFileListArgs(args)) {
    throw new Error('Invalid file list parameters. Required: email');
  }
}

export function isDriveSearchArgs(args: unknown): args is DriveSearchArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveSearchArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.options === 'object' && params.options !== null &&
    (params.options.fullText === undefined || typeof params.options.fullText === 'string') &&
    (params.options.mimeType === undefined || typeof params.options.mimeType === 'string') &&
    (params.options.folderId === undefined || typeof params.options.folderId === 'string') &&
    (params.options.trashed === undefined || typeof params.options.trashed === 'boolean') &&
    (params.options.query === undefined || typeof params.options.query === 'string') &&
    (params.options.pageSize === undefined || typeof params.options.pageSize === 'number');
}

export function assertDriveSearchArgs(args: unknown): asserts args is DriveSearchArgs {
  if (!isDriveSearchArgs(args)) {
    throw new Error('Invalid search parameters. Required: email, options');
  }
}

export function isDriveUploadArgs(args: unknown): args is DriveUploadArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveUploadArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.options === 'object' && params.options !== null &&
    typeof params.options.name === 'string' &&
    typeof params.options.content === 'string' &&
    (params.options.mimeType === undefined || typeof params.options.mimeType === 'string') &&
    (params.options.parents === undefined || (Array.isArray(params.options.parents) && params.options.parents.every(p => typeof p === 'string')));
}

export function assertDriveUploadArgs(args: unknown): asserts args is DriveUploadArgs {
  if (!isDriveUploadArgs(args)) {
    throw new Error('Invalid upload parameters. Required: email, options.name, options.content');
  }
}

export function isDriveDownloadArgs(args: unknown): args is DriveDownloadArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveDownloadArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string' &&
    (params.mimeType === undefined || typeof params.mimeType === 'string');
}

export function assertDriveDownloadArgs(args: unknown): asserts args is DriveDownloadArgs {
  if (!isDriveDownloadArgs(args)) {
    throw new Error('Invalid download parameters. Required: email, fileId');
  }
}

export function isDriveFolderArgs(args: unknown): args is DriveFolderArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveFolderArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.name === 'string' &&
    (params.parentId === undefined || typeof params.parentId === 'string');
}

export function assertDriveFolderArgs(args: unknown): asserts args is DriveFolderArgs {
  if (!isDriveFolderArgs(args)) {
    throw new Error('Invalid folder parameters. Required: email, name');
  }
}

export function isDrivePermissionArgs(args: unknown): args is DrivePermissionArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DrivePermissionArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.options === 'object' && params.options !== null &&
    typeof params.options.fileId === 'string' &&
    ['owner', 'organizer', 'fileOrganizer', 'writer', 'commenter', 'reader'].includes(params.options.role) &&
    ['user', 'group', 'domain', 'anyone'].includes(params.options.type) &&
    (params.options.emailAddress === undefined || typeof params.options.emailAddress === 'string') &&
    (params.options.domain === undefined || typeof params.options.domain === 'string') &&
    (params.options.allowFileDiscovery === undefined || typeof params.options.allowFileDiscovery === 'boolean');
}

export function assertDrivePermissionArgs(args: unknown): asserts args is DrivePermissionArgs {
  if (!isDrivePermissionArgs(args)) {
    throw new Error('Invalid permission parameters. Required: email, options.fileId, options.role, options.type');
  }
}

export function isDriveDeleteArgs(args: unknown): args is DriveDeleteArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveDeleteArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string';
}

export function assertDriveDeleteArgs(args: unknown): asserts args is DriveDeleteArgs {
  if (!isDriveDeleteArgs(args)) {
    throw new Error('Invalid delete parameters. Required: email, fileId');
  }
}

// Drive Copy, Move, Trash, Untrash, Revisions Type Guards
interface DriveCopyArgs {
  email?: string;
  fileId: string;
  name?: string;
  parentId?: string;
}

export function isDriveCopyArgs(args: unknown): args is DriveCopyArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveCopyArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string' &&
    (params.name === undefined || typeof params.name === 'string') &&
    (params.parentId === undefined || typeof params.parentId === 'string');
}

export function assertDriveCopyArgs(args: unknown): asserts args is DriveCopyArgs {
  if (!isDriveCopyArgs(args)) {
    throw new Error('Invalid copy parameters. Required: fileId');
  }
}

interface DriveMoveArgs {
  email?: string;
  fileId: string;
  newParentId: string;
  removeFromParents?: string;
}

export function isDriveMoveArgs(args: unknown): args is DriveMoveArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveMoveArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string' &&
    typeof params.newParentId === 'string' &&
    (params.removeFromParents === undefined || typeof params.removeFromParents === 'string');
}

export function assertDriveMoveArgs(args: unknown): asserts args is DriveMoveArgs {
  if (!isDriveMoveArgs(args)) {
    throw new Error('Invalid move parameters. Required: fileId, newParentId');
  }
}

interface DriveTrashArgs {
  email?: string;
  fileId: string;
}

export function isDriveTrashArgs(args: unknown): args is DriveTrashArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveTrashArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string';
}

export function assertDriveTrashArgs(args: unknown): asserts args is DriveTrashArgs {
  if (!isDriveTrashArgs(args)) {
    throw new Error('Invalid trash/untrash parameters. Required: fileId');
  }
}

interface DriveRevisionsArgs {
  email?: string;
  fileId: string;
}

export function isDriveRevisionsArgs(args: unknown): args is DriveRevisionsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveRevisionsArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string';
}

export function assertDriveRevisionsArgs(args: unknown): asserts args is DriveRevisionsArgs {
  if (!isDriveRevisionsArgs(args)) {
    throw new Error('Invalid revisions parameters. Required: fileId');
  }
}

interface DriveDownloadRevisionArgs {
  email?: string;
  fileId: string;
  revisionId: string;
}

export function isDriveDownloadRevisionArgs(args: unknown): args is DriveDownloadRevisionArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DriveDownloadRevisionArgs>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.fileId === 'string' &&
    typeof params.revisionId === 'string';
}

export function assertDriveDownloadRevisionArgs(args: unknown): asserts args is DriveDownloadRevisionArgs {
  if (!isDriveDownloadRevisionArgs(args)) {
    throw new Error('Invalid download revision parameters. Required: fileId, revisionId');
  }
}

// Label Management Type Guards
export function isManageLabelParams(args: unknown): args is ManageLabelParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ManageLabelParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.action === 'string' &&
    ['create', 'read', 'update', 'delete'].includes(params.action) &&
    (params.labelId === undefined || typeof params.labelId === 'string') &&
    (params.data === undefined || (() => {
      if (typeof params.data !== 'object' || params.data === null) return false;
      const data = params.data as {
        name?: string;
        messageListVisibility?: string;
        labelListVisibility?: string;
      };
      return (data.name === undefined || typeof data.name === 'string') &&
        (data.messageListVisibility === undefined || ['show', 'hide'].includes(data.messageListVisibility)) &&
        (data.labelListVisibility === undefined || ['labelShow', 'labelHide', 'labelShowIfUnread'].includes(data.labelListVisibility));
    })());
}

export function assertManageLabelParams(args: unknown): asserts args is ManageLabelParams {
  if (!isManageLabelParams(args)) {
    throw new Error('Invalid label management parameters. Required: email, action');
  }
}

export function isManageLabelAssignmentParams(args: unknown): args is ManageLabelAssignmentParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ManageLabelAssignmentParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.action === 'string' &&
    ['add', 'remove'].includes(params.action) &&
    typeof params.messageId === 'string' &&
    Array.isArray(params.labelIds) &&
    params.labelIds.every((id: unknown) => typeof id === 'string');
}

export function assertManageLabelAssignmentParams(args: unknown): asserts args is ManageLabelAssignmentParams {
  if (!isManageLabelAssignmentParams(args)) {
    throw new Error('Invalid label assignment parameters. Required: email, action, messageId, labelIds');
  }
}

export function isManageLabelFilterParams(args: unknown): args is ManageLabelFilterParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ManageLabelFilterParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.action === 'string' &&
    ['create', 'read', 'update', 'delete'].includes(params.action) &&
    (params.filterId === undefined || typeof params.filterId === 'string') &&
    (params.labelId === undefined || typeof params.labelId === 'string') &&
    (params.data === undefined || (() => {
      if (typeof params.data !== 'object' || params.data === null) return false;
      const data = params.data as {
        criteria?: { [key: string]: unknown };
        actions?: { addLabel: boolean; markImportant?: boolean; markRead?: boolean; archive?: boolean };
      };
      return (data.criteria === undefined || (typeof data.criteria === 'object' && data.criteria !== null)) &&
        (data.actions === undefined || (
          typeof data.actions === 'object' &&
          data.actions !== null &&
          typeof data.actions.addLabel === 'boolean'
        ));
    })());
}

export function assertManageLabelFilterParams(args: unknown): asserts args is ManageLabelFilterParams {
  if (!isManageLabelFilterParams(args)) {
    throw new Error('Invalid label filter parameters. Required: email, action');
  }
}

// Draft Management Type Guards
export function isManageDraftParams(args: unknown): args is ManageDraftParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ManageDraftParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.action === 'string' &&
    ['create', 'read', 'update', 'delete', 'send'].includes(params.action) &&
    (params.draftId === undefined || typeof params.draftId === 'string') &&
    (params.data === undefined || (() => {
      if (typeof params.data !== 'object' || params.data === null) return false;
      const data = params.data as {
        to?: string[];
        subject?: string;
        body?: string;
        cc?: string[];
        bcc?: string[];
        replyToMessageId?: string;
        threadId?: string;
        references?: string[];
        inReplyTo?: string;
      };
      return (data.to === undefined || (Array.isArray(data.to) && data.to.every(to => typeof to === 'string'))) &&
        (data.subject === undefined || typeof data.subject === 'string') &&
        (data.body === undefined || typeof data.body === 'string') &&
        (data.cc === undefined || (Array.isArray(data.cc) && data.cc.every(cc => typeof cc === 'string'))) &&
        (data.bcc === undefined || (Array.isArray(data.bcc) && data.bcc.every(bcc => typeof bcc === 'string'))) &&
        (data.replyToMessageId === undefined || typeof data.replyToMessageId === 'string') &&
        (data.threadId === undefined || typeof data.threadId === 'string') &&
        (data.references === undefined || (Array.isArray(data.references) && data.references.every(ref => typeof ref === 'string'))) &&
        (data.inReplyTo === undefined || typeof data.inReplyTo === 'string');
    })());
}

export function isManageAttachmentParams(args: unknown): args is ManageAttachmentParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ManageAttachmentParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.action === 'string' &&
    ['download', 'upload', 'delete'].includes(params.action) &&
    typeof params.source === 'string' &&
    ['email', 'calendar'].includes(params.source) &&
    typeof params.messageId === 'string' &&
    typeof params.filename === 'string' &&
    (params.content === undefined || typeof params.content === 'string');
}

export function assertManageAttachmentParams(args: unknown): asserts args is ManageAttachmentParams {
  if (!isManageAttachmentParams(args)) {
    throw new Error('Invalid attachment management parameters. Required: email, action, source, messageId, filename');
  }
}

export function assertManageDraftParams(args: unknown): asserts args is ManageDraftParams {
  if (!isManageDraftParams(args)) {
    throw new Error('Invalid draft management parameters. Required: email, action');
  }
}

// Contacts Type Guards
export function isGetContactsParams(args: unknown): args is GetContactsParams {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<GetContactsParams>;
  
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.personFields === 'string' &&
    (params.pageSize === undefined || typeof params.pageSize === 'number') &&
    (params.pageToken === undefined || typeof params.pageToken === 'string');
}

export function assertGetContactsParams(args: unknown): asserts args is GetContactsParams {
  if (!isGetContactsParams(args)) {
    throw new Error('Invalid contacts parameters. Required: email, personFields');
  }
}

// Docs Type Guards
interface ReadDocumentArgs {
  email: string;
  documentId: string;
  maxChars?: number;
  returnJson?: boolean;
}

interface CreateDocumentArgs {
  email: string;
  title: string;
  content?: string;
}

interface AppendDocumentArgs {
  email: string;
  documentId: string;
  text: string;
}

interface ReplaceDocumentArgs {
  email: string;
  documentId: string;
  content: string;
}

interface FindReplaceArgs {
  email: string;
  documentId: string;
  findText: string;
  replaceText: string;
  matchCase?: boolean;
}

interface ExtractIdArgs {
  input: string;
}

interface ListTabsArgs {
  email: string;
  documentId: string;
  includeWordCount?: boolean;
}

export function isReadDocumentArgs(args: unknown): args is ReadDocumentArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ReadDocumentArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.documentId === 'string' &&
    (params.maxChars === undefined || typeof params.maxChars === 'number') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertReadDocumentArgs(args: unknown): asserts args is ReadDocumentArgs {
  if (!isReadDocumentArgs(args)) {
    throw new Error('Invalid read document parameters. Required: email, documentId');
  }
}

export function isCreateDocumentArgs(args: unknown): args is CreateDocumentArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<CreateDocumentArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.title === 'string' &&
    (params.content === undefined || typeof params.content === 'string');
}

export function assertCreateDocumentArgs(args: unknown): asserts args is CreateDocumentArgs {
  if (!isCreateDocumentArgs(args)) {
    throw new Error('Invalid create document parameters. Required: email, title');
  }
}

export function isAppendDocumentArgs(args: unknown): args is AppendDocumentArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<AppendDocumentArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.documentId === 'string' &&
    typeof params.text === 'string';
}

export function assertAppendDocumentArgs(args: unknown): asserts args is AppendDocumentArgs {
  if (!isAppendDocumentArgs(args)) {
    throw new Error('Invalid append document parameters. Required: email, documentId, text');
  }
}

export function isReplaceDocumentArgs(args: unknown): args is ReplaceDocumentArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ReplaceDocumentArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.documentId === 'string' &&
    typeof params.content === 'string';
}

export function assertReplaceDocumentArgs(args: unknown): asserts args is ReplaceDocumentArgs {
  if (!isReplaceDocumentArgs(args)) {
    throw new Error('Invalid replace document parameters. Required: email, documentId, content');
  }
}

export function isFindReplaceArgs(args: unknown): args is FindReplaceArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<FindReplaceArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.documentId === 'string' &&
    typeof params.findText === 'string' &&
    typeof params.replaceText === 'string' &&
    (params.matchCase === undefined || typeof params.matchCase === 'boolean');
}

export function assertFindReplaceArgs(args: unknown): asserts args is FindReplaceArgs {
  if (!isFindReplaceArgs(args)) {
    throw new Error('Invalid find/replace parameters. Required: email, documentId, findText, replaceText');
  }
}

export function isExtractIdArgs(args: unknown): args is ExtractIdArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ExtractIdArgs>;
  return typeof params.input === 'string';
}

export function assertExtractIdArgs(args: unknown): asserts args is ExtractIdArgs {
  if (!isExtractIdArgs(args)) {
    throw new Error('Invalid extract ID parameters. Required: input');
  }
}

export function isListTabsArgs(args: unknown): args is ListTabsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListTabsArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.documentId === 'string' &&
    (params.includeWordCount === undefined || typeof params.includeWordCount === 'boolean');
}

export function assertListTabsArgs(args: unknown): asserts args is ListTabsArgs {
  if (!isListTabsArgs(args)) {
    throw new Error('Invalid list tabs parameters. Required: email, documentId');
  }
}

// Slides Type Guards
interface ReadPresentationArgs {
  email: string;
  presentationId: string;
  maxChars?: number;
  includeNotes?: boolean;
  returnJson?: boolean;
}

interface CreatePresentationArgs {
  email: string;
  title: string;
}

interface ListSlidesArgs {
  email: string;
  presentationId: string;
  includeNotes?: boolean;
}

interface GetSlideArgs {
  email: string;
  presentationId: string;
  slideIndex?: number;
  maxChars?: number;
  returnJson?: boolean;
}

interface ExtractPresentationIdArgs {
  input: string;
}

export function isReadPresentationArgs(args: unknown): args is ReadPresentationArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ReadPresentationArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.presentationId === 'string' &&
    (params.maxChars === undefined || typeof params.maxChars === 'number') &&
    (params.includeNotes === undefined || typeof params.includeNotes === 'boolean') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertReadPresentationArgs(args: unknown): asserts args is ReadPresentationArgs {
  if (!isReadPresentationArgs(args)) {
    throw new Error('Invalid read presentation parameters. Required: email, presentationId');
  }
}

export function isCreatePresentationArgs(args: unknown): args is CreatePresentationArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<CreatePresentationArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.title === 'string';
}

export function assertCreatePresentationArgs(args: unknown): asserts args is CreatePresentationArgs {
  if (!isCreatePresentationArgs(args)) {
    throw new Error('Invalid create presentation parameters. Required: email, title');
  }
}

export function isListSlidesArgs(args: unknown): args is ListSlidesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListSlidesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.presentationId === 'string' &&
    (params.includeNotes === undefined || typeof params.includeNotes === 'boolean');
}

export function assertListSlidesArgs(args: unknown): asserts args is ListSlidesArgs {
  if (!isListSlidesArgs(args)) {
    throw new Error('Invalid list slides parameters. Required: email, presentationId');
  }
}

export function isGetSlideArgs(args: unknown): args is GetSlideArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<GetSlideArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.presentationId === 'string' &&
    (params.slideIndex === undefined || typeof params.slideIndex === 'number') &&
    (params.maxChars === undefined || typeof params.maxChars === 'number') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertGetSlideArgs(args: unknown): asserts args is GetSlideArgs {
  if (!isGetSlideArgs(args)) {
    throw new Error('Invalid get slide parameters. Required: email, presentationId');
  }
}

export function isExtractPresentationIdArgs(args: unknown): args is ExtractPresentationIdArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ExtractPresentationIdArgs>;
  return typeof params.input === 'string';
}

export function assertExtractPresentationIdArgs(args: unknown): asserts args is ExtractPresentationIdArgs {
  if (!isExtractPresentationIdArgs(args)) {
    throw new Error('Invalid extract presentation ID parameters. Required: input');
  }
}

// Sheets Type Guards
interface ReadSpreadsheetArgs {
  email: string;
  spreadsheetId: string;
  range?: string;
  maxRows?: number;
  maxCols?: number;
  returnJson?: boolean;
}

interface ReadSpreadsheetValuesArgs {
  email: string;
  spreadsheetId: string;
  range: string;
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

interface CreateSpreadsheetArgs {
  email: string;
  title: string;
  sheetTitles?: string[];
}

interface AppendSpreadsheetArgs {
  email: string;
  spreadsheetId: string;
  range: string;
  values: unknown[][];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface UpdateSpreadsheetValuesArgs {
  email: string;
  spreadsheetId: string;
  range: string;
  values: unknown[][];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface ClearSpreadsheetValuesArgs {
  email: string;
  spreadsheetId: string;
  range: string;
}

interface ListSpreadsheetSheetsArgs {
  email: string;
  spreadsheetId: string;
}

interface AddSpreadsheetSheetArgs {
  email: string;
  spreadsheetId: string;
  title: string;
  rowCount?: number;
  columnCount?: number;
}

interface DeleteSpreadsheetSheetArgs {
  email: string;
  spreadsheetId: string;
  sheetId: number;
}

interface ExtractSpreadsheetIdArgs {
  input: string;
}

export function isReadSpreadsheetArgs(args: unknown): args is ReadSpreadsheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ReadSpreadsheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    (params.range === undefined || typeof params.range === 'string') &&
    (params.maxRows === undefined || typeof params.maxRows === 'number') &&
    (params.maxCols === undefined || typeof params.maxCols === 'number') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertReadSpreadsheetArgs(args: unknown): asserts args is ReadSpreadsheetArgs {
  if (!isReadSpreadsheetArgs(args)) {
    throw new Error('Invalid read spreadsheet parameters. Required: email, spreadsheetId');
  }
}

export function isReadSpreadsheetValuesArgs(args: unknown): args is ReadSpreadsheetValuesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ReadSpreadsheetValuesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.range === 'string' &&
    (params.majorDimension === undefined || params.majorDimension === 'ROWS' || params.majorDimension === 'COLUMNS') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertReadSpreadsheetValuesArgs(args: unknown): asserts args is ReadSpreadsheetValuesArgs {
  if (!isReadSpreadsheetValuesArgs(args)) {
    throw new Error('Invalid read spreadsheet values parameters. Required: email, spreadsheetId, range');
  }
}

export function isCreateSpreadsheetArgs(args: unknown): args is CreateSpreadsheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<CreateSpreadsheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.title === 'string' &&
    (params.sheetTitles === undefined || (Array.isArray(params.sheetTitles) && params.sheetTitles.every(t => typeof t === 'string')));
}

export function assertCreateSpreadsheetArgs(args: unknown): asserts args is CreateSpreadsheetArgs {
  if (!isCreateSpreadsheetArgs(args)) {
    throw new Error('Invalid create spreadsheet parameters. Required: email, title');
  }
}

export function isAppendSpreadsheetArgs(args: unknown): args is AppendSpreadsheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<AppendSpreadsheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.range === 'string' &&
    Array.isArray(params.values) &&
    params.values.every(row => Array.isArray(row)) &&
    (params.valueInputOption === undefined || params.valueInputOption === 'RAW' || params.valueInputOption === 'USER_ENTERED');
}

export function assertAppendSpreadsheetArgs(args: unknown): asserts args is AppendSpreadsheetArgs {
  if (!isAppendSpreadsheetArgs(args)) {
    throw new Error('Invalid append spreadsheet parameters. Required: email, spreadsheetId, range, values');
  }
}

export function isUpdateSpreadsheetValuesArgs(args: unknown): args is UpdateSpreadsheetValuesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<UpdateSpreadsheetValuesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.range === 'string' &&
    Array.isArray(params.values) &&
    params.values.every(row => Array.isArray(row)) &&
    (params.valueInputOption === undefined || params.valueInputOption === 'RAW' || params.valueInputOption === 'USER_ENTERED');
}

export function assertUpdateSpreadsheetValuesArgs(args: unknown): asserts args is UpdateSpreadsheetValuesArgs {
  if (!isUpdateSpreadsheetValuesArgs(args)) {
    throw new Error('Invalid update spreadsheet values parameters. Required: email, spreadsheetId, range, values');
  }
}

export function isClearSpreadsheetValuesArgs(args: unknown): args is ClearSpreadsheetValuesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ClearSpreadsheetValuesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.range === 'string';
}

export function assertClearSpreadsheetValuesArgs(args: unknown): asserts args is ClearSpreadsheetValuesArgs {
  if (!isClearSpreadsheetValuesArgs(args)) {
    throw new Error('Invalid clear spreadsheet values parameters. Required: email, spreadsheetId, range');
  }
}

export function isListSpreadsheetSheetsArgs(args: unknown): args is ListSpreadsheetSheetsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListSpreadsheetSheetsArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string';
}

export function assertListSpreadsheetSheetsArgs(args: unknown): asserts args is ListSpreadsheetSheetsArgs {
  if (!isListSpreadsheetSheetsArgs(args)) {
    throw new Error('Invalid list spreadsheet sheets parameters. Required: email, spreadsheetId');
  }
}

export function isAddSpreadsheetSheetArgs(args: unknown): args is AddSpreadsheetSheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<AddSpreadsheetSheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.title === 'string' &&
    (params.rowCount === undefined || typeof params.rowCount === 'number') &&
    (params.columnCount === undefined || typeof params.columnCount === 'number');
}

export function assertAddSpreadsheetSheetArgs(args: unknown): asserts args is AddSpreadsheetSheetArgs {
  if (!isAddSpreadsheetSheetArgs(args)) {
    throw new Error('Invalid add spreadsheet sheet parameters. Required: email, spreadsheetId, title');
  }
}

export function isDeleteSpreadsheetSheetArgs(args: unknown): args is DeleteSpreadsheetSheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DeleteSpreadsheetSheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.sheetId === 'number';
}

export function assertDeleteSpreadsheetSheetArgs(args: unknown): asserts args is DeleteSpreadsheetSheetArgs {
  if (!isDeleteSpreadsheetSheetArgs(args)) {
    throw new Error('Invalid delete spreadsheet sheet parameters. Required: email, spreadsheetId, sheetId');
  }
}

export function isExtractSpreadsheetIdArgs(args: unknown): args is ExtractSpreadsheetIdArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ExtractSpreadsheetIdArgs>;
  return typeof params.input === 'string';
}

export function assertExtractSpreadsheetIdArgs(args: unknown): asserts args is ExtractSpreadsheetIdArgs {
  if (!isExtractSpreadsheetIdArgs(args)) {
    throw new Error('Invalid extract spreadsheet ID parameters. Required: input');
  }
}

// Batch and Advanced Sheets Operations

interface BatchGetSpreadsheetValuesArgs {
  email: string;
  spreadsheetId: string;
  ranges: string[];
  majorDimension?: 'ROWS' | 'COLUMNS';
  returnJson?: boolean;
}

interface BatchUpdateSpreadsheetValuesArgs {
  email: string;
  spreadsheetId: string;
  data: { range: string; values: unknown[][] }[];
  valueInputOption?: 'RAW' | 'USER_ENTERED';
}

interface FindReplaceSpreadsheetArgs {
  email: string;
  spreadsheetId: string;
  find: string;
  replacement: string;
  sheetId?: number;
  matchCase?: boolean;
  matchEntireCell?: boolean;
  searchByRegex?: boolean;
  includeFormulas?: boolean;
}

interface CellColor {
  red?: number;
  green?: number;
  blue?: number;
  alpha?: number;
}

interface FormatSpreadsheetCellsArgs {
  email: string;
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
  borderStyle?: string;
  borderColor?: CellColor;
}

export function isBatchGetSpreadsheetValuesArgs(args: unknown): args is BatchGetSpreadsheetValuesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<BatchGetSpreadsheetValuesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    Array.isArray(params.ranges) &&
    params.ranges.every(r => typeof r === 'string') &&
    (params.majorDimension === undefined || params.majorDimension === 'ROWS' || params.majorDimension === 'COLUMNS') &&
    (params.returnJson === undefined || typeof params.returnJson === 'boolean');
}

export function assertBatchGetSpreadsheetValuesArgs(args: unknown): asserts args is BatchGetSpreadsheetValuesArgs {
  if (!isBatchGetSpreadsheetValuesArgs(args)) {
    throw new Error('Invalid batch get spreadsheet values parameters. Required: email, spreadsheetId, ranges (array of strings)');
  }
}

export function isBatchUpdateSpreadsheetValuesArgs(args: unknown): args is BatchUpdateSpreadsheetValuesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<BatchUpdateSpreadsheetValuesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    Array.isArray(params.data) &&
    params.data.every(d => {
      if (typeof d !== 'object' || d === null) return false;
      const item = d as { range: unknown; values: unknown };
      if (typeof item.range !== 'string') return false;
      if (!Array.isArray(item.values)) return false;
      // Validate that values is a 2D array (each row must be an array)
      return item.values.every(row => Array.isArray(row));
    }) &&
    (params.valueInputOption === undefined || params.valueInputOption === 'RAW' || params.valueInputOption === 'USER_ENTERED');
}

export function assertBatchUpdateSpreadsheetValuesArgs(args: unknown): asserts args is BatchUpdateSpreadsheetValuesArgs {
  if (!isBatchUpdateSpreadsheetValuesArgs(args)) {
    throw new Error('Invalid batch update spreadsheet values parameters. Required: email, spreadsheetId, data (array of {range, values})');
  }
}

export function isFindReplaceSpreadsheetArgs(args: unknown): args is FindReplaceSpreadsheetArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<FindReplaceSpreadsheetArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.find === 'string' &&
    typeof params.replacement === 'string' &&
    (params.sheetId === undefined || typeof params.sheetId === 'number') &&
    (params.matchCase === undefined || typeof params.matchCase === 'boolean') &&
    (params.matchEntireCell === undefined || typeof params.matchEntireCell === 'boolean') &&
    (params.searchByRegex === undefined || typeof params.searchByRegex === 'boolean') &&
    (params.includeFormulas === undefined || typeof params.includeFormulas === 'boolean');
}

export function assertFindReplaceSpreadsheetArgs(args: unknown): asserts args is FindReplaceSpreadsheetArgs {
  if (!isFindReplaceSpreadsheetArgs(args)) {
    throw new Error('Invalid find and replace parameters. Required: email, spreadsheetId, find, replacement');
  }
}

function isValidCellColor(color: unknown): color is CellColor {
  if (typeof color !== 'object' || color === null) return false;
  const c = color as CellColor;
  return (c.red === undefined || typeof c.red === 'number') &&
    (c.green === undefined || typeof c.green === 'number') &&
    (c.blue === undefined || typeof c.blue === 'number') &&
    (c.alpha === undefined || typeof c.alpha === 'number');
}

export function isFormatSpreadsheetCellsArgs(args: unknown): args is FormatSpreadsheetCellsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<FormatSpreadsheetCellsArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.spreadsheetId === 'string' &&
    typeof params.sheetId === 'number' &&
    typeof params.startRowIndex === 'number' &&
    typeof params.endRowIndex === 'number' &&
    typeof params.startColumnIndex === 'number' &&
    typeof params.endColumnIndex === 'number' &&
    (params.bold === undefined || typeof params.bold === 'boolean') &&
    (params.italic === undefined || typeof params.italic === 'boolean') &&
    (params.underline === undefined || typeof params.underline === 'boolean') &&
    (params.strikethrough === undefined || typeof params.strikethrough === 'boolean') &&
    (params.fontSize === undefined || typeof params.fontSize === 'number') &&
    (params.textColor === undefined || isValidCellColor(params.textColor)) &&
    (params.backgroundColor === undefined || isValidCellColor(params.backgroundColor)) &&
    (params.borderStyle === undefined || typeof params.borderStyle === 'string') &&
    (params.borderColor === undefined || isValidCellColor(params.borderColor));
}

export function assertFormatSpreadsheetCellsArgs(args: unknown): asserts args is FormatSpreadsheetCellsArgs {
  if (!isFormatSpreadsheetCellsArgs(args)) {
    throw new Error('Invalid format cells parameters. Required: email, spreadsheetId, sheetId, startRowIndex, endRowIndex, startColumnIndex, endColumnIndex');
  }
}

// Slides Batch Update and Thumbnail Type Guards

interface BatchUpdatePresentationArgs {
  email: string;
  presentationId: string;
  requests: object[];
  writeControl?: {
    requiredRevisionId?: string;
  };
  returnJson?: boolean;
}

interface GetSlideThumbnailArgs {
  email: string;
  presentationId: string;
  slideId: string;
  thumbnailSize?: 'SMALL' | 'MEDIUM' | 'LARGE';
}

export function isBatchUpdatePresentationArgs(args: unknown): args is BatchUpdatePresentationArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<BatchUpdatePresentationArgs>;
  
  // Required fields
  if (typeof params.email !== 'string') return false;
  if (typeof params.presentationId !== 'string') return false;
  
  // requests must be a non-empty array of objects
  if (!Array.isArray(params.requests) || params.requests.length === 0) return false;
  if (!params.requests.every(r => typeof r === 'object' && r !== null)) return false;
  
  // Optional writeControl validation
  if (params.writeControl !== undefined) {
    if (typeof params.writeControl !== 'object' || params.writeControl === null) return false;
    const wc = params.writeControl as { requiredRevisionId?: unknown };
    if (wc.requiredRevisionId !== undefined && typeof wc.requiredRevisionId !== 'string') return false;
  }
  
  // Optional returnJson validation
  if (params.returnJson !== undefined && typeof params.returnJson !== 'boolean') return false;
  
  return true;
}

export function assertBatchUpdatePresentationArgs(args: unknown): asserts args is BatchUpdatePresentationArgs {
  if (!isBatchUpdatePresentationArgs(args)) {
    throw new Error('Invalid batch update presentation parameters. Required: email, presentationId, requests (non-empty array of objects)');
  }
}

export function isGetSlideThumbnailArgs(args: unknown): args is GetSlideThumbnailArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<GetSlideThumbnailArgs>;
  
  // Required fields
  if (typeof params.email !== 'string') return false;
  if (typeof params.presentationId !== 'string') return false;
  if (typeof params.slideId !== 'string') return false;
  
  // Optional thumbnailSize validation
  if (params.thumbnailSize !== undefined) {
    if (!['SMALL', 'MEDIUM', 'LARGE'].includes(params.thumbnailSize)) return false;
  }
  
  return true;
}

export function assertGetSlideThumbnailArgs(args: unknown): asserts args is GetSlideThumbnailArgs {
  if (!isGetSlideThumbnailArgs(args)) {
    throw new Error('Invalid get slide thumbnail parameters. Required: email, presentationId, slideId');
  }
}

// ============================================================================
// Google Tasks Type Guards
// ============================================================================

interface ListTaskListsArgs {
  email?: string;
}

interface ListTasksArgs {
  email?: string;
  taskListId?: string;
  maxResults?: number;
  pageToken?: string;
  showCompleted?: boolean;
  showHidden?: boolean;
  dueMin?: string;
  dueMax?: string;
}

interface CreateTaskArgs {
  email?: string;
  taskListId?: string;
  title: string;
  notes?: string;
  due?: string;
}

interface UpdateTaskArgs {
  email?: string;
  taskListId?: string;
  taskId: string;
  title?: string;
  notes?: string;
  due?: string;
  status?: 'needsAction' | 'completed';
}

interface CompleteTaskArgs {
  email?: string;
  taskListId?: string;
  taskId: string;
}

interface DeleteTaskArgs {
  email?: string;
  taskListId?: string;
  taskId: string;
}

export function isListTaskListsArgs(args: unknown): args is ListTaskListsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListTaskListsArgs>;
  return params.email === undefined || typeof params.email === 'string';
}

export function assertListTaskListsArgs(args: unknown): asserts args is ListTaskListsArgs {
  if (!isListTaskListsArgs(args)) {
    throw new Error('Invalid list task lists parameters. email must be a string or undefined.');
  }
}

export function isListTasksArgs(args: unknown): args is ListTasksArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListTasksArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.taskListId === undefined || typeof params.taskListId === 'string') &&
    (params.maxResults === undefined || typeof params.maxResults === 'number') &&
    (params.pageToken === undefined || typeof params.pageToken === 'string') &&
    (params.showCompleted === undefined || typeof params.showCompleted === 'boolean') &&
    (params.showHidden === undefined || typeof params.showHidden === 'boolean') &&
    (params.dueMin === undefined || typeof params.dueMin === 'string') &&
    (params.dueMax === undefined || typeof params.dueMax === 'string');
}

export function assertListTasksArgs(args: unknown): asserts args is ListTasksArgs {
  if (!isListTasksArgs(args)) {
    throw new Error('Invalid list tasks parameters. Check parameter types.');
  }
}

export function isCreateTaskArgs(args: unknown): args is CreateTaskArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<CreateTaskArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.taskListId === undefined || typeof params.taskListId === 'string') &&
    typeof params.title === 'string' &&
    (params.notes === undefined || typeof params.notes === 'string') &&
    (params.due === undefined || typeof params.due === 'string');
}

export function assertCreateTaskArgs(args: unknown): asserts args is CreateTaskArgs {
  if (!isCreateTaskArgs(args)) {
    throw new Error('Invalid create task parameters. Required: title (string).');
  }
}

export function isUpdateTaskArgs(args: unknown): args is UpdateTaskArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<UpdateTaskArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.taskListId === undefined || typeof params.taskListId === 'string') &&
    typeof params.taskId === 'string' &&
    (params.title === undefined || typeof params.title === 'string') &&
    (params.notes === undefined || typeof params.notes === 'string') &&
    (params.due === undefined || typeof params.due === 'string') &&
    (params.status === undefined || params.status === 'needsAction' || params.status === 'completed');
}

export function assertUpdateTaskArgs(args: unknown): asserts args is UpdateTaskArgs {
  if (!isUpdateTaskArgs(args)) {
    throw new Error('Invalid update task parameters. Required: taskId (string). Optional: title, notes, due, status.');
  }
}

export function isCompleteTaskArgs(args: unknown): args is CompleteTaskArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<CompleteTaskArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.taskListId === undefined || typeof params.taskListId === 'string') &&
    typeof params.taskId === 'string';
}

export function assertCompleteTaskArgs(args: unknown): asserts args is CompleteTaskArgs {
  if (!isCompleteTaskArgs(args)) {
    throw new Error('Invalid complete task parameters. Required: taskId (string).');
  }
}

export function isDeleteTaskArgs(args: unknown): args is DeleteTaskArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<DeleteTaskArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.taskListId === undefined || typeof params.taskListId === 'string') &&
    typeof params.taskId === 'string';
}

export function assertDeleteTaskArgs(args: unknown): asserts args is DeleteTaskArgs {
  if (!isDeleteTaskArgs(args)) {
    throw new Error('Invalid delete task parameters. Required: taskId (string).');
  }
}

// ============================================================================
// Google Forms Type Guards
// ============================================================================

interface ListFormsArgs {
  email?: string;
  maxResults?: number;
  query?: string;
}

interface GetFormArgs {
  email?: string;
  formId: string;
}

interface ListFormResponsesArgs {
  email?: string;
  formId: string;
  maxResults?: number;
  pageToken?: string;
}

interface GetFormResponseArgs {
  email?: string;
  formId: string;
  responseId: string;
}

export function isListFormsArgs(args: unknown): args is ListFormsArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListFormsArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    (params.maxResults === undefined || typeof params.maxResults === 'number') &&
    (params.query === undefined || typeof params.query === 'string');
}

export function assertListFormsArgs(args: unknown): asserts args is ListFormsArgs {
  if (!isListFormsArgs(args)) {
    throw new Error('Invalid list forms parameters. Optional: email, maxResults, query.');
  }
}

export function isGetFormArgs(args: unknown): args is GetFormArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<GetFormArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.formId === 'string';
}

export function assertGetFormArgs(args: unknown): asserts args is GetFormArgs {
  if (!isGetFormArgs(args)) {
    throw new Error('Invalid get form parameters. Required: formId (string).');
  }
}

export function isListFormResponsesArgs(args: unknown): args is ListFormResponsesArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<ListFormResponsesArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.formId === 'string' &&
    (params.maxResults === undefined || typeof params.maxResults === 'number') &&
    (params.pageToken === undefined || typeof params.pageToken === 'string');
}

export function assertListFormResponsesArgs(args: unknown): asserts args is ListFormResponsesArgs {
  if (!isListFormResponsesArgs(args)) {
    throw new Error('Invalid list form responses parameters. Required: formId (string). Optional: maxResults, pageToken.');
  }
}

export function isGetFormResponseArgs(args: unknown): args is GetFormResponseArgs {
  if (typeof args !== 'object' || args === null) return false;
  const params = args as Partial<GetFormResponseArgs>;
  return (params.email === undefined || typeof params.email === 'string') &&
    typeof params.formId === 'string' &&
    typeof params.responseId === 'string';
}

export function assertGetFormResponseArgs(args: unknown): asserts args is GetFormResponseArgs {
  if (!isGetFormResponseArgs(args)) {
    throw new Error('Invalid get form response parameters. Required: formId (string), responseId (string).');
  }
}
