import { OAuth2Client } from 'google-auth-library';
import { AccountError } from './types.js';
import { OAuthCallbackServer } from './callback-server.js';
import logger from '../../utils/logger.js';

export class GoogleOAuthClient {
  private oauth2Client?: OAuth2Client;
  private callbackServer: OAuthCallbackServer;
  private clientId: string;
  private clientSecret: string;
  private initialized: boolean = false;

  constructor() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      throw new AccountError(
        'Missing OAuth credentials',
        'AUTH_CONFIG_ERROR',
        'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be provided'
      );
    }

    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.callbackServer = OAuthCallbackServer.getInstance();
    logger.info('Initializing OAuth client...');
  }

  /**
   * Ensures the OAuth client is initialized with the correct redirect URI.
   * Must be called before any OAuth operations since we need the dynamic port.
   */
  private async ensureInitialized(): Promise<void> {
    if (this.initialized && this.oauth2Client) {
      return;
    }

    // Start the callback server first to get the actual port
    await this.callbackServer.ensureServerRunning();
    
    // Now create the OAuth2Client with the actual callback URL (including dynamic port)
    this.oauth2Client = new OAuth2Client(
      this.clientId,
      this.clientSecret,
      this.callbackServer.getCallbackUrl()
    );
    this.initialized = true;
    logger.info(`OAuth client initialized with callback URL: ${this.callbackServer.getCallbackUrl()}`);
  }

  /**
   * Gets the OAuth2Client, ensuring it's initialized first.
   * For synchronous access (e.g., setting credentials), use getAuthClientSync()
   * but only after ensureInitialized() has been called.
   */
  async getAuthClient(): Promise<OAuth2Client> {
    await this.ensureInitialized();
    return this.oauth2Client!;
  }

  /**
   * Synchronous access to OAuth2Client - only use after initialization is confirmed.
   * @throws Error if called before initialization
   */
  getAuthClientSync(): OAuth2Client {
    if (!this.oauth2Client) {
      throw new AccountError(
        'OAuth client not initialized',
        'AUTH_NOT_READY',
        'Call an async method first to ensure initialization'
      );
    }
    return this.oauth2Client;
  }

  /**
   * Generates the OAuth authorization URL
   * IMPORTANT: When using the generated URL, always use it exactly as returned.
   * Do not attempt to modify, reformat, or reconstruct the URL as this can break
   * the authentication flow. The URL contains carefully encoded parameters that
   * must be preserved exactly as provided.
   */
  async generateAuthUrl(scopes: string[]): Promise<string> {
    await this.ensureInitialized();
    logger.info('Generating OAuth authorization URL');
    const url = this.oauth2Client!.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent'
    });
    logger.debug('Authorization URL generated successfully');
    return url;
  }

  async waitForAuthorizationCode(): Promise<string> {
    await this.ensureInitialized();
    logger.info('Starting OAuth callback server and waiting for authorization...');
    return await this.callbackServer.waitForAuthorizationCode();
  }

  async getTokenFromCode(code: string): Promise<any> {
    await this.ensureInitialized();
    logger.info('Exchanging authorization code for tokens');
    try {
      const { tokens } = await this.oauth2Client!.getToken(code);
      logger.info('Successfully obtained tokens from auth code');
      return tokens;
    } catch (error) {
      throw new AccountError(
        'Failed to exchange authorization code for tokens',
        'AUTH_CODE_ERROR',
        'Please ensure the authorization code is valid and not expired'
      );
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    await this.ensureInitialized();
    logger.info('Refreshing access token');
    try {
      this.oauth2Client!.setCredentials({
        refresh_token: refreshToken
      });
      const { credentials } = await this.oauth2Client!.refreshAccessToken();
      logger.info('Successfully refreshed access token');
      return credentials;
    } catch (error) {
      throw new AccountError(
        'Failed to refresh token',
        'TOKEN_REFRESH_ERROR',
        'Please re-authenticate the account'
      );
    }
  }
}
