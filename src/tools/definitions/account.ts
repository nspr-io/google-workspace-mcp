import { ToolMetadata } from "../../modules/tools/registry.js";

// Account Management Tools
export const accountTools: ToolMetadata[] = [
  {
    name: 'list_workspace_accounts',
    category: 'Account Management',
    description: `List all configured Google workspace accounts and their authentication status.
    
    IMPORTANT: This tool MUST be called first before any other workspace operations to:
    1. Check for existing authenticated accounts
    2. Determine which account to use if multiple exist
    3. Verify required API scopes are authorized
    
    Common Response Patterns:
    - Valid account exists → Proceed with requested operation
    - Multiple accounts exist → Ask user which to use
    - Token expired → Proceed normally (auto-refresh occurs)
    - No accounts exist → Start authentication flow
    
    Example Usage:
    1. User asks to "check email"
    2. Call this tool first to validate account access
    3. If account valid, proceed to email operations
    4. If multiple accounts, ask user "Which account would you like to use?"
    5. Remember chosen account for subsequent operations`,
    aliases: ['list_accounts', 'get_accounts', 'show_accounts'],
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'authenticate_workspace_account',
    category: 'Account Management',
    description: `Add and authenticate a Google account for API access.
    
    IMPORTANT: Only use this tool if list_workspace_accounts shows:
    1. No existing accounts, OR
    2. When using the account it seems to lack necessary auth scopes.
    
    To prevent wasted time, DO NOT use this tool:
    - Without checking list_workspace_accounts first
    - When token is just expired (auto-refresh handles this)
    - To re-authenticate an already valid account
    
    Steps to complete authentication:
    1. You call with required email address
    2. You receive auth_url in response
    3. You share EXACT auth_url with user - in a clickable URL form! (Important!)
    4. User completes OAuth flow by clicking on the link you furnished them
    5. User provides auth_code back to you
    6. Complete authentication with auth_code`,
    aliases: ['auth_account', 'add_account', 'connect_account'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account to authenticate'
        },
        category: {
          type: 'string',
          description: 'Account category (e.g., work, personal)'
        },
        description: {
          type: 'string',
          description: 'Account description'
        },
        auth_code: {
          type: 'string',
          description: 'Authorization code from Google OAuth (for initial authentication)'
        },
        auto_complete: {
          type: 'boolean',
          description: 'Whether to use automatic authentication completion (default: true)'
        }
      },
      required: ['email']
    }
  },
  {
    name: 'complete_workspace_auth',
    category: 'Account Management',
    description: `Complete OAuth authentication automatically by waiting for callback.
    
    This tool waits for the user to complete OAuth authorization in their browser
    and automatically captures the authorization code when the callback is received.
    
    IMPORTANT: Only use this AFTER authenticate_workspace_account has returned an auth_url
    and the user has clicked on it to start the authorization process.
    
    The tool will wait up to 15 minutes for the authorization to complete.`,
    aliases: ['wait_for_auth', 'complete_auth'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the account being authenticated'
        }
      },
      required: ['email']
    }
  },
  {
    name: 'remove_workspace_account',
    category: 'Account Management',
    description: 'Remove a Google account and delete its associated authentication tokens',
    aliases: ['delete_account', 'disconnect_account', 'remove_account'],
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address of the Google account to remove'
        }
      },
      required: ['email']
    }
  }
];
