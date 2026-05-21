# ResumeKIMI — Backend Complete Context File
# For any LLM: read this file fully before answering questions about this project.
# If you need a specific file's code, ask the user to paste: "please paste [filename]"

---

## PROJECT IDENTITY
- **Name:** ResumeKIMI (also called ResumeCoder in some UI text)
- **Type:** Full-stack AI-powered interview preparation platform
- **Purpose:** User uploads a PDF resume + pastes a job description → AI analyzes both and returns a structured interview prep report (match score, skill gaps, technical Q&A, behavioral Q&A, 7-day prep plan). User can also generate an AI-improved resume.
- **Runtime:** Node.js with ES Modules (`"type": "module"` in package.json)
- **Framework:** Express v5
- **Database:** MongoDB via Mongoose v9
- **AI Provider:** Groq API — model: `llama-3.3-70b-versatile`
- **Auth:** JWT stored in HttpOnly cookies + Google OAuth 2.0 via Passport.js
- **File handling:** Multer (memory storage, never touches disk)
- **PDF parsing:** pdf-parse v2 (CommonJS package, bridged via createRequire)
- **Password hashing:** bcryptjs (salt rounds: 10)

---

## DIRECTORY STRUCTURE

```
ResumeKIMI/
├── backend/
│   ├── server.js                  ← Entry point: connects DB, starts HTTP server
│   ├── package.json               ← "type":"module", all deps listed below
│   ├── .env / .env.example        ← Environment variables
│   └── src/
│       ├── app.js                 ← Express app: middleware stack + route mounting
│       ├── config/
│       │   ├── db.js              ← mongoose.connect() wrapper
│       │   └── passport.js        ← Google OAuth strategy setup
│       ├── models/
│       │   ├── User.js            ← User schema + pre-save bcrypt hook
│       │   └── InterviewReport.js ← Report schema with nested arrays
│       ├── controllers/
│       │   ├── authController.js  ← register, login, logout, getMe, googleCallback
│       │   └── interviewController.js ← generateReport, getReports, getReport, generateImprovedResume
│       ├── routes/
│       │   ├── authRoutes.js      ← /api/auth/* routes
│       │   └── interviewRoutes.js ← /api/interview/* routes + multer config
│       ├── middlewares/
│       │   └── authMiddleware.js  ← protect(), generateToken(), setTokenCookie()
│       └── services/
│           └── aiService.js       ← Groq API calls: generateInterviewReport(), generateResume()
└── frontend/
    └── (see PROJECT_CONTEXT_FRONTEND.md)
```

---

## ENVIRONMENT VARIABLES (.env)

```
PORT=5000
MONGO_URI=mongodb+srv://...          ← MongoDB Atlas connection string
JWT_SECRET=<long hex string>         ← Used to sign/verify JWTs
JWT_EXPIRE=30d                       ← JWT expiry duration
GROQ_API_KEY=gsk_...                 ← Groq API key for LLaMA inference
GOOGLE_CLIENT_ID=...                 ← Google OAuth app client ID
GOOGLE_CLIENT_SECRET=...             ← Google OAuth app client secret
FRONTEND_URL=http://localhost:5173   ← Used for CORS origin + OAuth redirect
NODE_ENV=development
```

---

## server.js — ENTRY POINT

```js
import 'dotenv/config.js';           // Load .env first
import express from 'express';
import { createServer } from 'http';
import connectDB from './src/config/db.js';
import app from './src/app.js';

const PORT = process.env.PORT || 5000;

connectDB();                          // Connect to MongoDB Atlas

const httpServer = createServer(app); // Wrap Express in Node HTTP server

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on('unhandledRejection', (err) => {
  httpServer.close(() => process.exit(1)); // Graceful shutdown on crash
});
```

**Why createServer(app) instead of app.listen()?**
Wrapping Express in Node's http.createServer() allows future addition of WebSockets (socket.io) on the same port without changing the server setup.

---

## src/app.js — MIDDLEWARE STACK

Order of middleware matters in Express. Here's the full stack:

```
1. cors()           → Allow requests from FRONTEND_URL, with credentials
2. express.json()   → Parse JSON bodies (limit 10mb)
3. express.urlencoded() → Parse form data
4. cookieParser()   → Parse cookies on incoming requests
5. session()        → Express session (required for Passport OAuth flow)
6. passport.initialize() → Initialize Passport
7. passport.session()    → Restore auth state from session (for OAuth)
8. GET /api/health  → Health check endpoint
9. /api/auth        → authRoutes
10. /api/interview  → interviewRoutes
11. Error handler (4-arg middleware) → (err, req, res, next)
12. 404 handler
```

**CORS config:**
```js
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,          // Allow cookies to be sent cross-origin
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

**Session config (for OAuth only):**
```js
app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000   // 24 hours
  }
}));
```
Note: This session is only used for the Passport OAuth handshake. All authenticated API calls use JWT cookies, not sessions.

**Global error handler pattern:**
```js
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});
```
All controllers call `next(error)` in their catch blocks — this routes to this handler.

---

## MODELS

### User.js — Schema

```js
{
  username:     String  { required, unique, trim, minlength:3, maxlength:30 }
  email:        String  { required, unique, lowercase, trim, regex validated }
  password:     String  { required, minlength:6, select: false }
  avatar:       String  { default: '' }
  authProvider: String  { enum: ['local', 'google'], default: 'local' }
  googleId:     String  { default: null }
  timestamps:   true    // createdAt, updatedAt auto-added by Mongoose
}
```

**`select: false` on password:**
When you do `User.findOne({ email })`, the password field is NEVER returned in the result by default. To get it, you must explicitly write `.select('+password')`. This prevents accidental password exposure in API responses.

**Pre-save hook (password hashing):**
```js
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;     // Skip if password unchanged
  if (this.password && this.password.startsWith('oauth_')) return; // Skip OAuth dummy passwords
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```

**Why `oauth_` prefix?**
Google OAuth users need a password field (schema requires it) but don't have a real one. A random `oauth_abc123` string is set. The pre-save hook skips hashing it so it remains as-is. Since it's never a real password and bcrypt compare would fail anyway, there's no security risk.

**Instance method:**
```js
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

---

### InterviewReport.js — Schema

```js
{
  user:                ObjectId  { ref: 'User', required }   ← Foreign key to User
  jobDescription:      String    { required }
  resume:              String    { required }                 ← Extracted PDF text
  title:               String    { required }                 ← AI-generated job title
  matchScore:          Number    { required, min:0, max:100 }
  skillGaps:           Array of { skill, severity: enum['High','Medium','Low'], description }
  technicalQuestions:  Array of { question, intention, answer, difficulty: enum['Easy','Medium','Hard'] }
  behavioralQuestions: Array of { question, intention, answer }
  preparationPlan:     Array of { day:Number, focus:String, tasks:[String], resources:[String] }
  generatedResume:     String    { default: null }            ← Set only after second AI call
  resumeMarkdown:      String    { default: null }            ← Markdown version of improved resume
  timestamps:          true
}
```

**Compound index:**
```js
interviewReportSchema.index({ user: 1, createdAt: -1 });
```
- `user: 1` → ascending on user field (equality match in WHERE clause)
- `createdAt: -1` → descending (newest first — matches `.sort({ createdAt: -1 })`)
- Without this index: MongoDB does a full collection scan for every dashboard load
- With this index: B-tree lookup, O(log n)

**Why store resume text in DB?**
The improved resume generation (second AI call) needs the original resume text without re-uploading. By persisting it in the InterviewReport document, the user can generate an improved resume any time after the initial analysis.

**Why `generatedResume`/`resumeMarkdown` are nullable (default null)?**
Two-step feature: step 1 creates the report, step 2 generates the improved resume. Step 2 is optional and triggered separately. Lazy generation — don't make the user wait for resume generation during the initial analysis.

---

## AUTHENTICATION SYSTEM

### authMiddleware.js — Three Exports

**1. `protect` middleware:**
```js
export const protect = async (req, res, next) => {
  let token;
  // Check cookie first, then Authorization header as fallback
  if (req.cookies?.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) return res.status(401).json({ success: false, message: 'Not authorized, no token' });

  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid/expired
  req.user = await User.findById(decoded.id).select('-password');
  if (!req.user) return res.status(401).json({ success: false, message: 'User not found' });

  next();
};
```

**2. `generateToken(id)`:**
```js
return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
// Token payload: { id: '<mongo_user_id>', iat: timestamp, exp: timestamp }
```

**3. `setTokenCookie(res, token)`:**
```js
res.cookie('token', token, {
  httpOnly: true,           // JS cannot access this cookie (XSS protection)
  secure: isProduction,     // HTTPS only in production
  sameSite: isProduction ? 'none' : 'strict',  // CSRF protection
  maxAge: 30 * 24 * 60 * 60 * 1000,  // 30 days in ms
  path: '/'
});
```

**Why HttpOnly cookie instead of localStorage?**
- localStorage is accessible by JavaScript → vulnerable to XSS attacks
- HttpOnly cookie: JS cannot read it, only the browser sends it automatically
- Trade-off: HttpOnly cookies are vulnerable to CSRF → mitigated by `sameSite` setting

---

### authController.js — All Handlers

**`register` — POST /api/auth/register:**
1. Validate username, email, password exist
2. `User.findOne({ $or: [{ email }, { username }] })` — check both fields at once
3. `User.create({...})` → pre-save hook hashes password
4. `generateToken(user._id)` → `setTokenCookie(res, token)`
5. Return 201 with user object (no password)

**`login` — POST /api/auth/login:**
1. `User.findOne({ email }).select('+password')` — must explicitly request password
2. `user.matchPassword(password)` → bcrypt.compare()
3. Generate token, set cookie, return 200

**`logout` — POST /api/auth/logout:**
```js
res.cookie('token', '', { httpOnly: true, expires: new Date(0), path: '/' });
// Sets cookie to empty string with past expiry date → browser deletes it
```

**`getMe` — GET /api/auth/me (protected):**
`req.user` already populated by `protect` middleware. Fetch fresh from DB, return user object.

**`googleCallback` — GET /api/auth/google/callback:**
Passport has already verified the Google token and found/created the user (stored in `req.user`). Just generate JWT, set cookie, redirect to `${FRONTEND_URL}/auth/callback?success=true`.

---

### passport.js — Google OAuth Strategy

```js
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback',
  },
  async (accessToken, refreshToken, profile, done) => {
    // 1. Try to find user by email
    let user = await User.findOne({ email: profile.emails[0].value });

    // 2. If not found, create new user
    if (!user) {
      user = await User.create({
        username: profile.displayName.replace(/\s+/g, '').toLowerCase() + Math.floor(Math.random() * 1000),
        email: profile.emails[0].value,
        password: 'oauth_' + Math.random().toString(36).substring(2, 15),
        avatar: profile.photos[0]?.value || '',
        authProvider: 'google',
        googleId: profile.id
      });
    }
    done(null, user);
  }
));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});
```

**Full OAuth flow:**
1. User clicks "Sign in with Google" → frontend hits `${API_URL}/auth/google`
2. Passport redirects to Google consent screen
3. User approves → Google redirects to `/api/auth/google/callback?code=...`
4. Passport exchanges code for tokens, fetches profile
5. Strategy callback: find or create user in MongoDB
6. `googleCallback` controller: generate JWT, set cookie, redirect to `/auth/callback?success=true`
7. Frontend `AuthCallback` page reads `?success=true`, calls `checkAuth()` → hits `/api/auth/me` → gets user → navigates to dashboard

---

## ROUTES

### authRoutes.js
```
POST   /api/auth/register          → register
POST   /api/auth/login             → login
POST   /api/auth/logout            → logout
GET    /api/auth/me                → protect → getMe
GET    /api/auth/google            → passport.authenticate('google', { scope: ['profile','email'] })
GET    /api/auth/google/callback   → passport.authenticate('google', failureRedirect:'/login') → googleCallback
```

### interviewRoutes.js
```
POST   /api/interview              → protect → upload.single('resume') → generateReport
GET    /api/interview              → protect → getReports
GET    /api/interview/:id          → protect → getReport
POST   /api/interview/:id/resume   → protect → generateImprovedResume
```

**Multer config (in interviewRoutes.js):**
```js
const upload = multer({
  storage: multer.memoryStorage(),      // Buffer in RAM, never written to disk
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'), false);
  }
});
```
After multer runs: `req.file.buffer` = raw PDF bytes, `req.file.originalname`, `req.file.size`, etc.

---

## CONTROLLERS

### interviewController.js — generateReport

Full flow step-by-step:
```
1. Validate: jobDescription exists in req.body
2. Validate: req.file exists (multer put it there)
3. PDF PARSING:
   - const parser = new pdfParse.PDFParse({ data: req.file.buffer })
   - const textResult = await parser.getText()
   - resumeText = textResult.text
   - Validate: resumeText.trim().length > 50 (enough content)
4. AI CALL:
   - aiReport = await generateInterviewReport(resumeText, jobDescription)
5. DB SAVE:
   - InterviewReport.create({ user: req.user.id, jobDescription, resume: resumeText, ...aiReport })
6. Return 201 with full report
```

**ESM/CJS bridge for pdf-parse:**
```js
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
```
This is needed because the project uses `"type":"module"` (ESM) but pdf-parse is CommonJS. `createRequire` creates a `require` function scoped to the current file's URL, allowing CJS modules to be loaded in ESM context.

### interviewController.js — generateImprovedResume

```
1. Find report: InterviewReport.findOne({ _id: req.params.id, user: req.user.id })
   - SECURITY: always filter by BOTH _id AND user to prevent cross-user access
2. If not found → 404
3. aiResume = await generateResume(report.resume, report.skillGaps, report.jobDescription)
4. report.generatedResume = aiResume.summary
5. report.resumeMarkdown = aiResume.resumeMarkdown
6. await report.save()  ← Pre-save hook runs, but isModified('password') = false, so no re-hash
7. Return 200 with resumeMarkdown, summary, keyAdditions
```

### interviewController.js — getReports (Dashboard query)

```js
InterviewReport.find({ user: req.user.id })
  .sort({ createdAt: -1 })           // Newest first — uses compound index
  .select('-resume -jobDescription') // Exclude large text fields to reduce payload
```

---

## AI SERVICE (aiService.js)

### generateInterviewReport(resumeText, jobDescription)

```js
const completion = await groq.chat.completions.create({
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: fullPrompt }   // Contains resume + JD
  ],
  model: 'llama-3.3-70b-versatile',
  temperature: 0.7,
  max_tokens: 4000,
  response_format: { type: 'json_object' }   // Forces valid JSON output
});
```

**`response_format: { type: 'json_object' }`** — This tells the model to only return valid JSON. Without this, LLMs sometimes wrap JSON in ```json ``` markdown or add explanatory text before/after the JSON, which breaks JSON.parse().

**Prompt instructs the AI to return:**
```json
{
  "title": "AI-generated job title",
  "matchScore": 0-100,
  "skillGaps": [{ "skill", "severity": "High|Medium|Low", "description" }],
  "technicalQuestions": [{ "question", "intention", "answer", "difficulty": "Easy|Medium|Hard" }],
  "behavioralQuestions": [{ "question", "intention", "answer" }],
  "preparationPlan": [{ "day", "focus", "tasks": [], "resources": [] }]
}
```

**Post-parse validation:**
```js
if (!report.title || typeof report.matchScore !== 'number') {
  throw new Error('Invalid report structure from AI');
}
```

### generateResume(originalResume, skillGaps, jobDescription)

Second, separate AI call. Converts skillGaps array to readable text:
```js
const gapsText = skillGaps.map(g => `- ${g.skill} (${g.severity}): ${g.description}`).join('\n');
```
Prompts AI to create an ATS-friendly resume in Markdown addressing the skill gaps.
Returns: `{ resumeMarkdown, summary, keyAdditions }`.

---

## DATA FLOW DIAGRAMS

### Registration Flow
```
Client POST /api/auth/register { username, email, password }
  → CORS middleware validates origin
  → express.json() parses body
  → cookieParser() (no cookie yet)
  → authRoutes → register controller
    → User.findOne({ $or: [{ email }, { username }] })
    → User.create({ username, email, password })
      → Mongoose pre-save: bcrypt.genSalt(10) → bcrypt.hash()
      → Save to MongoDB Atlas
    → generateToken(user._id) → jwt.sign({ id }, secret, { expiresIn:'30d' })
    → setTokenCookie(res, token) → res.cookie('token', token, { httpOnly:true, ... })
  ← 201 { success:true, user:{ id, username, email, avatar } }
  ← Set-Cookie: token=<jwt>; HttpOnly; Path=/; Max-Age=2592000
```

### Core Feature — Generate Report Flow
```
Client POST /api/interview
  Headers: Cookie: token=<jwt>
  Body: multipart/form-data
    - resume: <PDF file bytes>
    - jobDescription: <text>
  
  → protect middleware:
      token = req.cookies.token
      decoded = jwt.verify(token, JWT_SECRET) → { id: 'userId' }
      req.user = User.findById(decoded.id).select('-password')
  
  → multer upload.single('resume'):
      Validates mimetype === 'application/pdf'
      Validates fileSize <= 5MB
      Stores buffer in req.file.buffer (RAM only)
  
  → generateReport controller:
      parser = new pdfParse.PDFParse({ data: req.file.buffer })
      textResult = await parser.getText()
      resumeText = textResult.text
      
      aiReport = await generateInterviewReport(resumeText, jobDescription)
        → groq.chat.completions.create({ model:'llama-3.3-70b-versatile', response_format:{type:'json_object'} })
        → JSON.parse(completion.choices[0].message.content)
        → validate fields
      
      report = await InterviewReport.create({
        user: req.user.id,
        jobDescription, resume: resumeText,
        title, matchScore, skillGaps,
        technicalQuestions, behavioralQuestions, preparationPlan
      })
  
  ← 201 { success:true, report: { ...fullReportDocument } }
```

---

## KEY DESIGN DECISIONS & CHALLENGES

### 1. ESM + CommonJS conflict (pdf-parse)
- **Problem:** Project uses `"type":"module"` → all files are ES Modules. pdf-parse is CommonJS (`module.exports`). You cannot `import pdfParse from 'pdf-parse'` in an ESM project (or more accurately, named imports from CJS modules can be unpredictable).
- **Fix:** `createRequire(import.meta.url)` creates a `require` function inside an ESM file, which can load CJS packages correctly.
- **Files involved:** `interviewController.js` lines 1-3

### 2. Mongoose pre-save double-hash bug
- **Problem:** `pre('save')` fires every time `.save()` is called on a document — not just on creation. When we `report.save()` to add `generatedResume`, if the User document's save was somehow triggered, the already-hashed password string would be hashed again, making login impossible.
- **Fix:** `if (!this.isModified('password')) return;` — Mongoose tracks which fields changed. Only hash when password field is actually new/changed.

### 3. OAuth users needing a password field
- **Problem:** User schema requires `password`. Google OAuth users don't have one.
- **Fix:** Store `'oauth_' + random` as password. Pre-save hook skips it (startsWith check). No security issue because: (a) login route uses `matchPassword()` which does bcrypt.compare — comparing against `oauth_abc` would fail since it's not a bcrypt hash, (b) the field is never exposed (`select: false`).

### 4. Cross-origin cookies
- **Problem:** Frontend at `localhost:5173`, backend at `localhost:5000` = different origins. By default, browsers don't send cookies cross-origin.
- **Fix:** Backend CORS `credentials: true` + cookie `sameSite: 'lax'` (dev) / `'none'; secure` (prod). Frontend must use `withCredentials: true` on every axios request.

### 5. Memory vs disk storage for PDF uploads
- **Decision:** `multer.memoryStorage()` — PDF buffer lives in RAM during the request lifecycle.
- **Why:** We only need the text extracted once. No reason to write to disk, create temp files, or implement cleanup. Works in any cloud environment (Heroku, Railway) without a writable filesystem.
- **Trade-off:** Large files consume RAM during processing. Mitigated by 5MB limit.

### 6. Data isolation in report queries
- **Pattern:** `InterviewReport.findOne({ _id: req.params.id, user: req.user.id })`
- **Why both conditions:** If you only filter by `_id`, any logged-in user who guesses another user's report ObjectId can access it. The `user` filter ensures only the owner gets a result.

### 7. Compound index design
- **Query being optimized:** `find({ user: id }).sort({ createdAt: -1 })`
- **Index:** `{ user: 1, createdAt: -1 }` — matches both the filter AND the sort direction, so MongoDB can satisfy the entire query from the index without an additional in-memory sort.

---

## DEPENDENCIES EXPLAINED

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web framework |
| mongoose | ^9.5.0 | MongoDB ODM |
| bcryptjs | ^3.0.3 | Password hashing |
| jsonwebtoken | ^9.0.3 | JWT sign/verify |
| cookie-parser | ^1.4.7 | Parse Cookie header into req.cookies |
| cors | ^2.8.6 | Cross-Origin Resource Sharing headers |
| dotenv | ^17.4.2 | Load .env into process.env |
| express-session | ^1.18.1 | Session store (for Passport OAuth) |
| passport | ^0.7.0 | Auth middleware framework |
| passport-google-oauth20 | ^2.0.0 | Google OAuth 2.0 strategy |
| groq-sdk | ^1.1.2 | Groq API client (LLaMA inference) |
| multer | ^2.1.1 | Multipart/form-data file upload handling |
| pdf-parse | ^2.4.5 | Extract text from PDF buffers |
| uuid | ^11.1.0 | UUID generation (available but not currently used in main flow) |
| nodemon | ^3.1.9 | Dev dependency: auto-restart on file changes |

---

## COMPLETE API REFERENCE

| Method | Route | Auth | Middleware | Handler | Response |
|--------|-------|------|-----------|---------|----------|
| GET | /api/health | None | — | inline | `{ status:'OK', timestamp }` |
| POST | /api/auth/register | Public | — | register | 201 `{ success, user }` + Set-Cookie |
| POST | /api/auth/login | Public | — | login | 200 `{ success, user }` + Set-Cookie |
| POST | /api/auth/logout | Public | — | logout | 200 `{ success }` + Clear-Cookie |
| GET | /api/auth/me | Protected | protect | getMe | 200 `{ success, user }` |
| GET | /api/auth/google | Public | passport | — | Redirect to Google |
| GET | /api/auth/google/callback | Public | passport | googleCallback | Redirect to frontend |
| POST | /api/interview | Protected | protect, multer | generateReport | 201 `{ success, report }` |
| GET | /api/interview | Protected | protect | getReports | 200 `{ success, count, reports }` |
| GET | /api/interview/:id | Protected | protect | getReport | 200 `{ success, report }` |
| POST | /api/interview/:id/resume | Protected | protect | generateImprovedResume | 200 `{ success, resumeMarkdown, summary, keyAdditions }` |

---

## HOW TO ASK ABOUT SPECIFIC FILES
If you want this LLM to explain any specific file in detail, ask the user:
- "Please paste the contents of `backend/src/controllers/interviewController.js`"
- "Please paste the contents of `backend/src/services/aiService.js`"
- "Please paste the contents of `backend/src/models/InterviewReport.js`"
- "Please paste the contents of `backend/src/middlewares/authMiddleware.js`"
- "Please paste the contents of `backend/src/config/passport.js`"
