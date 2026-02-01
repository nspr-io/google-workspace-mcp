import { ToolMetadata } from "../../modules/tools/registry.js";

// Label Management Tools
export const labelTools: ToolMetadata[] = [
  {
    name: 'manage_workspace_label',
    category: 'Gmail/Labels',
    description: `Manage Gmail labels with CRUD operations.
    
    IMPORTANT: Before any operation:
    1. Verify account access with list_workspace_accounts
    2. Confirm account if multiple exist
    
    Operations:
    - create: Create a new label
    - read: Get a specific label or list all labels
    - update: Modify an existing label
    - delete: Remove a label
    
    Features:
    - Nested labels: Use "/" (e.g., "Work/Projects")
    - Custom colors: Hex codes (e.g., "#000000")
    - Visibility options: Show/hide in lists
    
    Limitations:
    - Cannot create/modify system labels (INBOX, SENT, SPAM)
    - Label names must be unique
    
    Example Flow:
    1. Check account access
    2. Perform desired operation
    3. Confirm success`,
    aliases: ['manage_label', 'label_operation', 'handle_label'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        },
        action: {
          type: 'string',
          enum: ['create', 'read', 'update', 'delete'],
          description: 'Operation to perform'
        },
        labelId: {
          type: 'string',
          description: 'Label ID (required for read/update/delete)'
        },
        data: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Label name (required for create)'
            },
            messageListVisibility: {
              type: 'string',
              enum: ['show', 'hide'],
              description: 'Label visibility in message list'
            },
            labelListVisibility: {
              type: 'string',
              enum: ['labelShow', 'labelHide', 'labelShowIfUnread'],
              description: 'Label visibility in label list'
            },
            color: {
              type: 'object',
              properties: {
                textColor: {
                  type: 'string',
                  description: 'Text color in hex format'
                },
                backgroundColor: {
                  type: 'string',
                  description: 'Background color in hex format'
                }
              }
            }
          }
        }
      },
      required: ['action']
    }
  },
  {
    name: 'manage_workspace_label_assignment',
    category: 'Gmail/Labels',
    description: `Manage label assignments for Gmail messages.
    
    IMPORTANT: Before assigning:
    1. Verify account access with list_workspace_accounts
    2. Confirm account if multiple exist
    3. Verify message exists
    4. Check label validity
    
    Operations:
    - add: Apply labels to a message
    - remove: Remove labels from a message
    
    Common Use Cases:
    - Apply single label
    - Remove single label
    - Batch modify multiple labels
    - Update system labels (e.g., mark as read)
    
    Example Flow:
    1. Check account access
    2. Verify message and labels exist
    3. Apply requested changes
    4. Confirm modifications`,
    aliases: ['assign_label', 'modify_message_labels', 'change_message_labels'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        },
        action: {
          type: 'string',
          enum: ['add', 'remove'],
          description: 'Whether to add or remove labels'
        },
        messageId: {
          type: 'string',
          description: 'ID of the message to modify'
        },
        labelIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of label IDs to add or remove'
        }
      },
      required: ['action', 'messageId', 'labelIds']
    }
  },
  {
    name: 'manage_workspace_label_filter',
    category: 'Gmail/Labels',
    description: `Manage Gmail label filters with CRUD operations.
    
    IMPORTANT: Before any operation:
    1. Verify account access with list_workspace_accounts
    2. Confirm account if multiple exist
    3. Verify label exists for create/update
    4. Validate filter criteria
    
    Operations:
    - create: Create a new filter
    - read: Get filters (all or by label)
    - update: Modify existing filter
    - delete: Remove filter
    
    Filter Capabilities:
    - Match sender(s) and recipient(s)
    - Search subject and content
    - Filter by attachments
    - Size-based filtering
    
    Actions Available:
    - Apply label automatically
    - Mark as important
    - Mark as read
    - Archive message
    
    Criteria Format:
    1. Simple filters:
       - from: Array of email addresses
       - to: Array of email addresses
       - subject: String for exact match
       - hasAttachment: Boolean
    
    2. Complex queries:
       - hasWords: Array of query strings
       - doesNotHaveWords: Array of exclusion strings
    
    Example Flow:
    1. Check account access
    2. Validate criteria
    3. Perform operation
    4. Verify result`,
    aliases: ['manage_filter', 'handle_filter', 'filter_operation'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Gmail account'
        },
        action: {
          type: 'string',
          enum: ['create', 'read', 'update', 'delete'],
          description: 'Operation to perform'
        },
        filterId: {
          type: 'string',
          description: 'Filter ID (required for update/delete)'
        },
        labelId: {
          type: 'string',
          description: 'Label ID (required for create/update)'
        },
        data: {
          type: 'object',
          properties: {
            criteria: {
              type: 'object',
              properties: {
                from: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Match sender email addresses'
                },
                to: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Match recipient email addresses'
                },
                subject: {
                  type: 'string',
                  description: 'Match text in subject'
                },
                hasWords: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Match words in message body'
                },
                doesNotHaveWords: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Exclude messages with these words'
                },
                hasAttachment: {
                  type: 'boolean',
                  description: 'Match messages with attachments'
                },
                size: {
                  type: 'object',
                  properties: {
                    operator: {
                      type: 'string',
                      enum: ['larger', 'smaller'],
                      description: 'Size comparison operator'
                    },
                    size: {
                      type: 'number',
                      description: 'Size in bytes'
                    }
                  }
                }
              }
            },
            actions: {
              type: 'object',
              properties: {
                addLabel: {
                  type: 'boolean',
                  description: 'Apply the label'
                },
                markImportant: {
                  type: 'boolean',
                  description: 'Mark as important'
                },
                markRead: {
                  type: 'boolean',
                  description: 'Mark as read'
                },
                archive: {
                  type: 'boolean',
                  description: 'Archive the message'
                }
              },
              required: ['addLabel']
            }
          }
        }
      },
      required: ['action']
    }
  }
];
