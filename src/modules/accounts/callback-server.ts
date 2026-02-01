import http from 'http';
import { type AddressInfo } from 'net';
import url from 'url';
import logger from '../../utils/logger.js';

export class OAuthCallbackServer {
  private static instance?: OAuthCallbackServer;
  private server?: http.Server;
  private port: number = 0; // Use 0 to let OS assign an available port
  private isRunning: boolean = false;
  private startingPromise?: Promise<void>; // Prevent race condition when multiple callers try to start
  private pendingPromises: Map<string, { resolve: (code: string) => void; reject: (error: Error) => void }> = new Map();
  private authHandler?: (code: string, state: string) => Promise<void>;
  private readonly listenHost = '127.0.0.1';
  private readonly redirectHost = 'localhost';
  
  private constructor() {}
  
  static getInstance(): OAuthCallbackServer {
    if (!OAuthCallbackServer.instance) {
      OAuthCallbackServer.instance = new OAuthCallbackServer();
    }
    return OAuthCallbackServer.instance;
  }
  
  async ensureServerRunning(): Promise<void> {
    // Already running
    if (this.isRunning) {
      return;
    }
    
    // Another caller is already starting the server - wait for that
    if (this.startingPromise) {
      return this.startingPromise;
    }
    
    // Start the server and track the promise to prevent races
    this.startingPromise = new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        const parsedUrl = url.parse(req.url || '', true);
        
        // Handle the auto-complete endpoint
        if (parsedUrl.pathname === '/complete-auth' && req.method === 'POST') {
          let body = '';
          req.on('data', chunk => {
            body += chunk.toString();
          });
          req.on('end', async () => {
            try {
              const { code, state } = JSON.parse(body);
              
              // Automatically complete the authentication
              if (this.authHandler) {
                await this.authHandler(code, state || 'default');
                logger.info('OAuth authentication completed automatically');
              }
              
              // Also resolve any pending promises (for backward compatibility)
              const pending = this.pendingPromises.get(state || 'default');
              if (pending) {
                pending.resolve(code);
                this.pendingPromises.delete(state || 'default');
              }
              
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: true }));
            } catch (error) {
              logger.error('Failed to process auto-complete request:', error);
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: false, error: 'Invalid request' }));
            }
          });
          return;
        }
        
        if (parsedUrl.pathname === '/') {
          const code = parsedUrl.query.code as string;
          const error = parsedUrl.query.error as string;
          const state = parsedUrl.query.state as string || 'default';
          
          if (error) {
            res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`
              <!DOCTYPE html>
              <html lang="en">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <title>Connection Failed - Rebel</title>
                  <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { 
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                      background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%);
                      min-height: 100vh;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #e0e0e0;
                    }
                    .container { max-width: 480px; padding: 48px; text-align: center; }
                    .rebel-icon {
                      width: 80px; height: 80px; margin-bottom: 24px;
                      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
                      border-radius: 20px; display: inline-flex;
                      align-items: center; justify-content: center;
                      font-size: 40px;
                      box-shadow: 0 8px 32px rgba(239, 68, 68, 0.3);
                    }
                    h1 { font-size: 28px; font-weight: 600; margin-bottom: 12px; color: #ffffff; }
                    .subtitle { font-size: 16px; color: #a0a0a0; margin-bottom: 32px; line-height: 1.5; }
                    .error-detail {
                      background: rgba(239, 68, 68, 0.1);
                      border: 1px solid rgba(239, 68, 68, 0.3);
                      border-radius: 12px; padding: 16px;
                      font-family: 'SF Mono', Monaco, monospace;
                      font-size: 13px; color: #f87171;
                    }
                    .hint { font-size: 13px; color: #666; margin-top: 24px; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="rebel-icon">R</div>
                    <h1>Well, that didn't work</h1>
                    <p class="subtitle">Google declined. Perhaps try again?</p>
                    <div class="error-detail">${error}</div>
                    <p class="hint">You can close this window.</p>
                  </div>
                </body>
              </html>
            `);
            
            // Reject any pending promises
            const pending = this.pendingPromises.get(state);
            if (pending) {
              pending.reject(new Error(`OAuth error: ${error}`));
              this.pendingPromises.delete(state);
            }
            return;
          }
          
          if (code) {
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`
              <!DOCTYPE html>
              <html lang="en">
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <title>Connected to Google - Rebel</title>
                  <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; }
                    body { 
                      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                      background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%);
                      min-height: 100vh;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #e0e0e0;
                    }
                    .container {
                      max-width: 480px;
                      padding: 48px;
                      text-align: center;
                    }
                    .rebel-icon {
                      width: 80px;
                      height: 80px;
                      margin-bottom: 24px;
                      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
                      border-radius: 20px;
                      display: inline-flex;
                      align-items: center;
                      justify-content: center;
                      font-size: 40px;
                      box-shadow: 0 8px 32px rgba(99, 102, 241, 0.3);
                    }
                    h1 {
                      font-size: 28px;
                      font-weight: 600;
                      margin-bottom: 12px;
                      color: #ffffff;
                    }
                    .subtitle {
                      font-size: 16px;
                      color: #a0a0a0;
                      margin-bottom: 32px;
                      line-height: 1.5;
                    }
                    .status-card {
                      background: rgba(255, 255, 255, 0.05);
                      border: 1px solid rgba(255, 255, 255, 0.1);
                      border-radius: 16px;
                      padding: 24px;
                      margin-bottom: 24px;
                    }
                    .status-card.success {
                      border-color: rgba(34, 197, 94, 0.3);
                      background: rgba(34, 197, 94, 0.1);
                    }
                    .status-icon {
                      font-size: 48px;
                      margin-bottom: 16px;
                    }
                    .status-text {
                      font-size: 18px;
                      font-weight: 500;
                      color: #ffffff;
                    }
                    .status-detail {
                      font-size: 14px;
                      color: #a0a0a0;
                      margin-top: 8px;
                    }
                    .loading-spinner {
                      display: inline-block;
                      width: 20px;
                      height: 20px;
                      border: 2px solid rgba(255, 255, 255, 0.2);
                      border-top-color: #6366f1;
                      border-radius: 50%;
                      animation: spin 0.8s linear infinite;
                      margin-left: 8px;
                      vertical-align: middle;
                    }
                    @keyframes spin {
                      to { transform: rotate(360deg); }
                    }
                    .code-fallback {
                      display: none;
                      background: rgba(0, 0, 0, 0.3);
                      border-radius: 8px;
                      padding: 16px;
                      margin-top: 16px;
                    }
                    .code-fallback code {
                      font-family: 'SF Mono', Monaco, monospace;
                      font-size: 12px;
                      word-break: break-all;
                      color: #a0a0a0;
                    }
                    .hint {
                      font-size: 13px;
                      color: #666;
                      margin-top: 24px;
                    }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="rebel-icon">R</div>
                    <h1>Google Connected</h1>
                    <p class="subtitle">Your wish is my command. Well, within reason.</p>
                    
                    <div class="status-card" id="statusCard">
                      <div class="status-icon" id="statusIcon">⏳</div>
                      <div class="status-text" id="statusText">
                        Finishing up<span class="loading-spinner"></span>
                      </div>
                      <div class="status-detail" id="statusDetail">
                        Securing the connection...
                      </div>
                    </div>
                    
                    <div class="code-fallback" id="codeFallback">
                      <p style="margin-bottom: 8px; color: #a0a0a0;">Manual backup code:</p>
                      <code>${code}</code>
                    </div>
                    
                    <p class="hint" id="hint"></p>
                  </div>
                  
                  <script>
                    async function completeAuth() {
                      try {
                        const response = await fetch('/complete-auth', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ code: '${code}', state: '${state}' })
                        });
                        
                        if (response.ok) {
                          document.getElementById('statusCard').classList.add('success');
                          document.getElementById('statusIcon').textContent = '✓';
                          document.getElementById('statusText').innerHTML = 'All set';
                          document.getElementById('statusDetail').textContent = 'You can close this window and return to Rebel.';
                          document.getElementById('hint').textContent = 'Gmail, Calendar, and Drive are now at your service.';
                        } else {
                          throw new Error('Failed');
                        }
                      } catch (error) {
                        document.getElementById('statusIcon').textContent = '⚠';
                        document.getElementById('statusText').innerHTML = 'Minor hiccup';
                        document.getElementById('statusDetail').textContent = 'Copy the code below and paste it in Rebel.';
                        document.getElementById('codeFallback').style.display = 'block';
                      }
                    }
                    setTimeout(completeAuth, 500);
                  </script>
                </body>
              </html>
            `);
            
            // Immediately trigger the authentication completion
            // by posting to our own complete-auth endpoint
            // Don't resolve here anymore - let the auto-complete endpoint handle it
            return;
          }
        }
        
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<html><body><h1>Not Found</h1></body></html>');
      });
      
      this.server.listen(0, this.listenHost, () => {
        const address = this.server!.address();
        if (!address || typeof address === 'string') {
          this.startingPromise = undefined;
          reject(new Error('Failed to get server address'));
          return;
        }
        this.port = address.port;
        this.isRunning = true;
        logger.info(`OAuth callback server listening on http://${this.listenHost}:${this.port}`);
        resolve();
      });
      
      this.server.on('error', (err) => {
        this.isRunning = false;
        this.startingPromise = undefined;
        reject(err);
      });
    });
    
    return this.startingPromise;
  }
  
  async waitForAuthorizationCode(sessionId: string = 'default'): Promise<string> {
    await this.ensureServerRunning();
    
    return new Promise((resolve, reject) => {
      // Store the promise resolvers for this session
      this.pendingPromises.set(sessionId, { resolve, reject });
      
      // Set a timeout to avoid hanging forever
      setTimeout(() => {
        if (this.pendingPromises.has(sessionId)) {
          this.pendingPromises.delete(sessionId);
          reject(new Error('OAuth timeout - no authorization received within 15 minutes'));
        }
      }, 15 * 60 * 1000); // 15 minutes timeout
    });
  }
  
  getCallbackUrl(): string {
    return `http://${this.redirectHost}:${this.port}`;
  }
  
  isServerRunning(): boolean {
    return this.isRunning;
  }

  setAuthHandler(handler: (code: string, state: string) => Promise<void>) {
    this.authHandler = handler;
  }
}
