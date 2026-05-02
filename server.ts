import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { google } from "googleapis";
import cookieSession from "cookie-session";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieSession({
  name: 'session',
  keys: [process.env.SESSION_SECRET || 'debales-ai-secret'],
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
  secure: true,
  sameSite: 'none'
}));

const getGoogleAuth = (redirectUri: string) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Google OAuth credentials are not configured in environment variables.");
  }
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );
};

// Gmail Auth URL
app.get("/api/auth/google/url", (req, res) => {
  const redirectUri = req.query.redirectUri as string;
  if (!redirectUri) return res.status(400).send("Missing redirectUri");

  try {
    const oauth2Client = getGoogleAuth(redirectUri);
    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile'
      ],
      prompt: 'consent'
    });
    res.json({ url });
  } catch (error) {
    console.error("Google Auth Setup Error:", error);
    res.status(500).json({ 
      error: "Google Auth Configuration Missing", 
      message: error instanceof Error ? error.message : "Required environment variables are not set."
    });
  }
});

// Gmail Callback
app.get("/api/auth/google/callback", async (req, res) => {
  const { code, state } = req.query;
  const redirectUri = state as string; // We can pass redirectUri in state if needed, or just use it from query

  try {
    const oauth2Client = getGoogleAuth(redirectUri);
    const { tokens } = await oauth2Client.getToken(code as string);
    
    // Store tokens in session
    if (req.session) {
      req.session.googleTokens = tokens;
      req.session.source = 'gmail';
    }

    res.send(`
      <html>
        <body>
          <script>
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', source: 'gmail' }, '*');
            window.close();
          </script>
          <p style="font-family: sans-serif; background: #0d0f12; color: white;">Logged in successfully. Closing...</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).send(`
      <html>
        <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #0d0f12; color: white; padding: 20px;">
          <div style="text-align: center; max-width: 400px;">
            <p style="font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">Authentication Failed</p>
            <p style="color: #8b9099; font-size: 0.875rem; line-height: 1.5;">${error instanceof Error ? error.message : "An unexpected error occurred during login."}</p>
            <button onclick="window.close()" style="margin-top: 1.5rem; background: #3b82f6; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.75rem; cursor: pointer; font-weight: 500;">Close Window</button>
          </div>
        </body>
      </html>
    `);
  }
});

// Outlook Auth URL
app.get("/api/auth/outlook/url", (req, res) => {
  if (!process.env.AZURE_CLIENT_ID) {
    return res.status(500).json({ 
      error: "Outlook Auth Configuration Missing", 
      message: "AZURE_CLIENT_ID is not set in environment variables."
    });
  }
  const redirectUri = req.query.redirectUri as string;
  const params = new URLSearchParams({
    client_id: process.env.AZURE_CLIENT_ID || '',
    response_type: 'code',
    redirect_uri: redirectUri,
    response_mode: 'query',
    scope: 'offline_access User.Read Mail.Read',
    state: redirectUri
  });
  
  const url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
  res.json({ url });
});

// Outlook Callback
app.get("/api/auth/outlook/callback", async (req, res) => {
  const { code, state } = req.query;
  const redirectUri = state as string;

  try {
    const response = await axios.post(`https://login.microsoftonline.com/common/oauth2/v2.0/token`, new URLSearchParams({
      client_id: process.env.AZURE_CLIENT_ID || '',
      client_secret: process.env.AZURE_CLIENT_SECRET || '',
      code: code as string,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code'
    }).toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    if (req.session) {
      req.session.outlookTokens = response.data;
      req.session.source = 'outlook';
    }

    res.send(`
      <html>
        <body>
          <script>
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', source: 'outlook' }, '*');
            window.close();
          </script>
          <p style="font-family: sans-serif; background: #0d0f12; color: white;">Logged in successfully. Closing...</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Outlook Auth Error:", error);
    res.status(500).send(`
      <html>
        <body style="font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; background: #0d0f12; color: white; padding: 20px;">
          <div style="text-align: center; max-width: 400px;">
            <p style="font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">Authentication Failed</p>
            <p style="color: #8b9099; font-size: 0.875rem; line-height: 1.5;">${error instanceof Error ? error.message : "An unexpected error occurred during login."}</p>
            <button onclick="window.close()" style="margin-top: 1.5rem; background: #3b82f6; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.75rem; cursor: pointer; font-weight: 500;">Close Window</button>
          </div>
        </body>
      </html>
    `);
  }
});

// Fetch Emails Proxy
app.get("/api/emails", async (req, res) => {
  if (!req.session || !req.session.source) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    if (req.session.source === 'gmail') {
      const oauth2Client = getGoogleAuth(''); // Redirect not needed for API calls
      oauth2Client.setCredentials(req.session.googleTokens);
      
      const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
      const response = await gmail.users.messages.list({ userId: 'me', maxResults: 10 });
      
      const emails = await Promise.all((response.data.messages || []).map(async (msg) => {
        const fullMsg = await gmail.users.messages.get({ userId: 'me', id: msg.id! });
        const headers = fullMsg.data.payload?.headers || [];
        const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
        const from = headers.find(h => h.name === 'From')?.value || 'Unknown';
        
        // Simple body extraction
        let body = "";
        if (fullMsg.data.snippet) body = fullMsg.data.snippet;

        return {
          id: msg.id,
          sender: from.split('<')[0].trim(),
          email: from.match(/<(.+)>/)?.[1] || from,
          subject,
          body,
          timestamp: new Date(parseInt(fullMsg.data.internalDate!)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: !fullMsg.data.labelIds?.includes('UNREAD'),
          initials: from.charAt(0).toUpperCase(),
          color: 'bg-blue-500' // Default color
        };
      }));
      
      res.json(emails);
    } else if (req.session.source === 'outlook') {
      const accessToken = req.session.outlookTokens.access_token;
      const response = await axios.get('https://graph.microsoft.com/v1.0/me/messages?$top=10', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      const emails = response.data.value.map((msg: any) => ({
        id: msg.id,
        sender: msg.from.emailAddress.name,
        email: msg.from.emailAddress.address,
        subject: msg.subject,
        body: msg.bodyPreview,
        timestamp: new Date(msg.receivedDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: msg.isRead,
        initials: msg.from.emailAddress.name.charAt(0).toUpperCase(),
        color: 'bg-indigo-500'
      }));

      res.json(emails);
    }
  } catch (error) {
    console.error("Fetch Emails Error:", error);
    res.status(500).json({ error: "Failed to fetch emails" });
  }
});

app.post("/api/logout", (req, res) => {
  req.session = null;
  res.json({ success: true });
});

// Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
