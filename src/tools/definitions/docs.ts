import { ToolMetadata } from "../../modules/tools/registry.js";

// Google Docs Tools
export const docsTools: ToolMetadata[] = [
  {
    name: 'read_workspace_document',
    category: 'Docs/Documents',
    description: `Read content from a Google Docs document.

    Returns human-readable text by default. Use returnJson: true for the raw Google Docs API response.

    Usage examples:
    
    1. Simple read:
       { "email": "user@example.com", "documentId": "1ABC123xyz" }
    
    2. With character limit:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "maxChars": 10000 }
    
    3. Get raw JSON structure:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "returnJson": true }
    
    Response includes:
    - Document title and URL
    - Text content (default: up to 50,000 characters)
    - Truncation indicator if content exceeds limit
    
    Note: For very large documents, consider using maxChars to limit response size.`,
    aliases: ['read_doc', 'get_document', 'view_document'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        documentId: {
          type: 'string',
          description: 'Google Docs document ID (from URL or extract_workspace_document_id)'
        },
        maxChars: {
          type: 'number',
          description: 'Maximum characters to return (default: 50000)'
        },
        returnJson: {
          type: 'boolean',
          description: 'Return raw Google Docs API JSON instead of formatted text (default: false)'
        }
      },
      required: ['documentId']
    }
  },
  {
    name: 'create_workspace_document',
    category: 'Docs/Documents',
    description: `Create a new Google Docs document.

    Usage examples:
    
    1. Create empty document:
       { "email": "user@example.com", "title": "Meeting Notes" }
    
    2. Create with initial content:
       { "email": "user@example.com", "title": "Project Plan", "content": "# Overview\\n\\nThis document outlines..." }
    
    Returns the new document's ID and URL.`,
    aliases: ['create_doc', 'new_document', 'make_document'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        title: {
          type: 'string',
          description: 'Title for the new document'
        },
        content: {
          type: 'string',
          description: 'Optional initial content for the document'
        }
      },
      required: ['title']
    }
  },
  {
    name: 'append_to_workspace_document',
    category: 'Docs/Documents',
    description: `Append text to the end of a Google Docs document.

    Usage examples:
    
    1. Simple append:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "text": "\\n\\n## New Section\\n\\nAdditional content here." }
    
    The text is inserted at the end of the document body.
    Use \\n for line breaks in the appended text.`,
    aliases: ['append_doc', 'add_to_document', 'document_append'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        documentId: {
          type: 'string',
          description: 'Google Docs document ID'
        },
        text: {
          type: 'string',
          description: 'Text to append to the document'
        }
      },
      required: ['documentId', 'text']
    }
  },
  {
    name: 'replace_workspace_document',
    category: 'Docs/Documents',
    description: `Replace the entire content of a Google Docs document.

    WARNING: This completely replaces all existing content. Use with caution.

    Usage examples:
    
    1. Complete rewrite:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "content": "# New Document Content\\n\\nThis replaces everything." }
    
    For partial edits, consider using find_and_replace_workspace_document instead.`,
    aliases: ['replace_doc', 'overwrite_document', 'rewrite_document'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        documentId: {
          type: 'string',
          description: 'Google Docs document ID'
        },
        content: {
          type: 'string',
          description: 'New content to replace entire document'
        }
      },
      required: ['documentId', 'content']
    }
  },
  {
    name: 'find_and_replace_workspace_document',
    category: 'Docs/Documents',
    description: `Find and replace text throughout a Google Docs document.

    Usage examples:
    
    1. Simple replacement:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "findText": "old text", "replaceText": "new text" }
    
    2. Case-sensitive replacement:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "findText": "TODO", "replaceText": "DONE", "matchCase": true }
    
    Returns the number of occurrences replaced.
    Note: This replaces ALL occurrences of the text in the document.`,
    aliases: ['find_replace_doc', 'search_replace_document', 'document_find_replace'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        documentId: {
          type: 'string',
          description: 'Google Docs document ID'
        },
        findText: {
          type: 'string',
          description: 'Text to find'
        },
        replaceText: {
          type: 'string',
          description: 'Text to replace with'
        },
        matchCase: {
          type: 'boolean',
          description: 'Case-sensitive matching (default: false)'
        }
      },
      required: ['documentId', 'findText', 'replaceText']
    }
  },
  {
    name: 'extract_workspace_document_id',
    category: 'Docs/Documents',
    description: `Extract a Google Docs document ID from a URL or validate an existing ID.

    This is a utility tool that helps parse various Google Docs URL formats.

    Supported formats:
    - https://docs.google.com/document/d/{id}/edit
    - https://docs.google.com/document/d/{id}/edit?...
    - https://docs.google.com/document/d/{id}
    - Just the document ID itself

    Usage examples:
    
    1. Extract from URL:
       { "input": "https://docs.google.com/document/d/1ABC123xyz/edit" }
    
    2. Validate existing ID:
       { "input": "1ABC123xyz" }
    
    Returns the extracted/validated document ID.`,
    aliases: ['parse_doc_url', 'get_doc_id', 'document_id_from_url'],
    inputSchema: {
      type: 'object',
      properties: {
        input: {
          type: 'string',
          description: 'Google Docs URL or document ID to parse'
        }
      },
      required: ['input']
    }
  },
  {
    name: 'list_workspace_document_tabs',
    category: 'Docs/Documents',
    description: `List tabs in a Google Docs document.

    Note: Full tab support requires a googleapis library upgrade.
    Currently returns the main document body as a single "default" tab.

    Usage examples:
    
    1. List tabs:
       { "email": "user@example.com", "documentId": "1ABC123xyz" }
    
    2. Include word count:
       { "email": "user@example.com", "documentId": "1ABC123xyz", "includeWordCount": true }
    
    Returns tab information including title and optional word count.`,
    aliases: ['list_doc_tabs', 'get_document_tabs', 'document_tabs'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account'
        },
        documentId: {
          type: 'string',
          description: 'Google Docs document ID'
        },
        includeWordCount: {
          type: 'boolean',
          description: 'Include word count for each tab (default: false)'
        }
      },
      required: ['documentId']
    }
  }
];
