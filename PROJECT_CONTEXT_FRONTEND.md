# ResumeKIMI — Frontend Complete Context File
# For any LLM: read this file fully before answering questions about this project.
# Also read PROJECT_CONTEXT_BACKEND.md for the backend context.

---

## FRONTEND IDENTITY
- **Framework:** React 18 (Vite)
- **Routing:** React Router v6 (BrowserRouter)
- **State Management:** React Context API (no Redux)
- **HTTP Client:** Axios (with `withCredentials: true` everywhere)
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Toasts/Notifications:** React-Toastify
- **File Drag & Drop:** react-dropzone (on Analyze page)
- **Markdown Rendering:** react-markdown (on Report page for AI-generated resume)
- **Styling:** SCSS (per-component .scss files + global index.scss)

---

## DIRECTORY STRUCTURE

```
frontend/src/
├── main.jsx                    ← App entry point, provider tree, ToastContainer
├── App.jsx                     ← Route definitions, PrivateRoute, PublicRoute guards
├── index.scss                  ← Global styles, CSS variables, utility classes
├── context/
│   ├── AuthContext.jsx         ← User auth state, login/register/logout functions
│   └── InterviewContext.jsx    ← Report state, generateReport/fetchReport functions
├── pages/
│   ├── Home.jsx / Home.scss    ← Landing page
│   ├── Login.jsx / Auth.scss   ← Login form + Google OAuth button
│   ├── Register.jsx / Auth.scss← Registration form
│   ├── Analyze.jsx / Analyze.scss ← PDF upload + JD textarea = core input page
│   ├── Dashboard.jsx / Dashboard.scss ← List of user's past reports
│   ├── Report.jsx / Report.scss   ← Tabbed report view (largest file: 574 lines)
│   └── AuthCallback.jsx        ← OAuth redirect landing page
└── components/
    ├── Navbar.jsx / Navbar.scss← Top navigation bar
```

---

## main.jsx — PROVIDER TREE & APP ENTRY

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>          {/* Enables client-side routing */}
      <AuthProvider>         {/* Provides: user, login, logout, register, loginWithGoogle */}
        <InterviewProvider>  {/* Provides: report, reports, generateReport, fetchReport, etc. */}
          <App />
          <ToastContainer    {/* Global toast notifications */}
            position="top-right"
            autoClose={4000}
            theme="dark"
          />
        </InterviewProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

**Provider nesting order matters:**
- `AuthProvider` is outermost because `InterviewProvider` doesn't depend on auth state directly (it uses the cookie automatically via axios `withCredentials`)
- Both contexts are available everywhere inside `<App />`

---

## App.jsx — ROUTING & ROUTE GUARDS

```jsx
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  return user ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  return !user ? children : <Navigate to="/dashboard" />
}
```

**Route table:**
```
/                → Home (public, always accessible)
/login           → PublicRoute → Login  (redirects to /dashboard if already logged in)
/register        → PublicRoute → Register
/auth/callback   → AuthCallback (no guard — needed for OAuth flow)
/dashboard       → PrivateRoute → Dashboard (redirects to /login if not auth'd)
/analyze         → PrivateRoute → Analyze
/report          → PrivateRoute → Report (no :id — uses report from context)
/report/:id      → PrivateRoute → Report (fetches by ID from DB)
```

**Background decorations:**
```jsx
<div className="app-background" />   {/* Animated gradient background */}
<div className="grid-overlay" />     {/* CSS grid pattern overlay */}
<Navbar />
<main>
  <Routes>...</Routes>
</main>
```

---

## AuthContext.jsx — AUTH STATE MANAGEMENT

**State:**
- `user` — `null` (not logged in) or `{ id, username, email, avatar, authProvider }`
- `loading` — `true` during initial auth check, prevents route guard flickering

**Axios instance:**
```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,        // ← CRITICAL: sends the HttpOnly JWT cookie with every request
  headers: { 'Content-Type': 'application/json' }
})
```

**On app mount (`useEffect` → `checkAuth`):**
```js
const checkAuth = async () => {
  try {
    const { data } = await api.get('/auth/me')  // Sends cookie automatically
    if (data.success) setUser(data.user)        // Restore session
  } catch {
    // 401 = not logged in, that's fine
  } finally {
    setLoading(false)   // Always stop loading, regardless of auth status
  }
}
```
This runs once on app startup. If the JWT cookie is valid, the user is restored. If not, loading becomes false and route guards show login page.

**`register(username, email, password)`:**
- POST `/auth/register`
- On success: `setUser(data.user)` + toast + return `{ success: true }`
- On error: toast + return `{ success: false, message }`

**`login(email, password)`:**
- POST `/auth/login`
- Same pattern as register

**`logout()`:**
- POST `/auth/logout` → backend clears cookie
- `setUser(null)` → clears frontend state

**`loginWithGoogle()`:**
```js
window.location.href = `${API_URL}/auth/google`
// Full page redirect — not an axios call. Browser navigates to backend which redirects to Google.
```

**Context value exposed:**
```js
{ user, loading, checkAuth, register, login, logout, loginWithGoogle }
```

**Custom hook:**
```js
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
```

---

## InterviewContext.jsx — REPORT STATE MANAGEMENT

**State:**
- `report` — current single report object (null or full InterviewReport document)
- `reports` — array of all user's reports (for dashboard)
- `generating` — boolean, true while AI is generating report
- `generatingResume` — boolean, true while AI is generating improved resume

**`generateReport(file, jobDescription)`:**
```js
const formData = new FormData()
formData.append('resume', file)              // File object from dropzone
formData.append('jobDescription', jobDescription)

const { data } = await api.post('/interview', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }  // Override default JSON header
})

if (data.success) {
  setReport(data.report)
  return { success: true, report: data.report }
}
```

**`generateImprovedResume(reportId)`:**
```js
const { data } = await api.post(`/interview/${reportId}/resume`)
if (data.success) {
  // Merge new resume data into existing report state (don't refetch)
  setReport(prev => prev ? { ...prev, generatedResume: data.summary, resumeMarkdown: data.resumeMarkdown } : null)
}
```

**`fetchReports()`:**
- GET `/interview`
- Sets `reports` state (used by Dashboard)

**`fetchReport(id)`:**
- GET `/interview/${id}`
- Sets `report` state (used by Report page when opened by ID)

**`clearReport()`:**
- `setReport(null)` — cleans up when leaving report page

**Context value exposed:**
```js
{ report, reports, generating, generatingResume, generateReport, generateImprovedResume, fetchReports, fetchReport, clearReport, setReport }
```

---

## PAGE: Analyze.jsx — CORE INPUT PAGE

**What it does:** Collects PDF resume + job description text → calls AI → navigates to report.

**Key state:**
- `file` — File object from dropzone (or null)
- `jobDescription` — string from textarea
- `{ generateReport, generating }` from `useInterview()`

**Dropzone setup:**
```js
const { getRootProps, getInputProps, isDragActive } = useDropzone({
  onDrop: (acceptedFiles) => setFile(acceptedFiles[0]),
  accept: { 'application/pdf': ['.pdf'] },
  maxFiles: 1,
  maxSize: 5 * 1024 * 1024   // 5MB — matches backend limit
})
```
`getRootProps()` spreads drag event handlers onto the dropzone div. `getInputProps()` goes on the hidden `<input>`. When a file is dragged or clicked, `onDrop` fires.

**Form submit:**
```js
const handleSubmit = async (e) => {
  e.preventDefault()
  if (!file || !jobDescription.trim()) return
  const result = await generateReport(file, jobDescription)
  if (result.success && result.report?._id) {
    navigate(`/report/${result.report._id}`)   // Navigate to the new report
  }
}
```

**UI states:**
- No file: shows dropzone with drag target
- File selected: shows file name + size + remove button
- `generating = true`: button shows spinner + "Analyzing with AI..." + shows warning "This may take 15-30 seconds"
- Submit disabled when: no file OR empty jobDescription OR generating

---

## PAGE: Dashboard.jsx — REPORTS LIST

**On mount:** `fetchReports()` → GET `/api/interview` → sets `reports` array.

**Stats section (shown when reports.length > 0):**
- Total analyses count
- Average match score: `Math.round(reports.reduce((acc, r) => acc + r.matchScore, 0) / reports.length)`
- Resumes built count: `reports.filter(r => r.generatedResume).length`

**Report card:**
Each card is a `<Link to={/report/${report._id}}>` containing:
- Report title (AI-generated job title)
- Match score (color-coded: green ≥75, yellow ≥50, red <50)
- Creation date
- Skill gaps count
- "Resume Ready" badge if `report.generatedResume` is truthy

**Empty state:** Shown when `reports.length === 0`, with a link to `/analyze`.

---

## PAGE: Report.jsx — TABBED REPORT VIEWER (574 lines)

**Most complex page. Has 6 possible tabs.**

**State:**
- `activeTab` — which tab is active: `'overview' | 'gaps' | 'technical' | 'behavioral' | 'plan' | 'resume'`
- `expandedQuestion` — index of expanded technical question (accordion), or `'b0'` style string for behavioral
- `expandedDay` — index of expanded prep plan day
- `copied` — boolean for copy button feedback
- `showResume` — boolean (used to show resume tab after generation)

**On mount:**
```js
useEffect(() => {
  if (id) {
    fetchReport(id)         // Fetch from DB if opened by URL
  }
  // If no id, report is already in context (just navigated from Analyze page)
  return () => {
    if (!id) setReport(null)  // Clean up if no ID (transient route)
  }
}, [id])
```

**Tabs:**
```
1. overview   → Score overview cards + top 4 skill gaps preview
2. gaps       → All skill gaps with severity badges
3. technical  → Accordion Q&A: question → click → reveals "why they ask" + suggested answer
4. behavioral → Same accordion pattern, uses `b${i}` keys to avoid index collision with technical
5. plan       → Accordion per day: Day N header → tasks + resources
6. resume     → Only shown if report.resumeMarkdown exists. ReactMarkdown renders the AI resume.
```

**Score ring (SVG):**
```jsx
<circle
  className="report__score-ring-fill"
  cx="60" cy="60" r="52"
  style={{
    strokeDasharray: `${2 * Math.PI * 52}`,          // Full circle circumference
    strokeDashoffset: `${2 * Math.PI * 52 * (1 - matchScore / 100)}`  // How much to hide
  }}
/>
```
This is an SVG circle stroke animation trick: `strokeDasharray` sets the dash length to full circumference, `strokeDashoffset` cuts off the portion that represents "incomplete" score.

**Generate improved resume button:**
```jsx
// Shown in score card only if resumeMarkdown doesn't exist yet
<button onClick={handleGenerateResume} disabled={generatingResume}>
  { generatingResume ? '...Generating...' : 'Generate Improved Resume' }
</button>

const handleGenerateResume = async () => {
  await generateImprovedResume(currentReport._id)   // API call
  setShowResume(true)
  setActiveTab('resume')                             // Auto-switch to resume tab
}
```

**Copy resume button:**
```js
const handleCopyResume = () => {
  navigator.clipboard.writeText(currentReport.resumeMarkdown || '')
  setCopied(true)
  setTimeout(() => setCopied(false), 2000)   // Reset after 2 seconds
}
```

**Animations:** All tab content uses `AnimatePresence mode="wait"` with `initial/animate/exit` — ensures exit animation completes before new content enters.

---

## PAGE: AuthCallback.jsx — OAUTH LANDING

```jsx
useEffect(() => {
  const params = new URLSearchParams(window.location.search)
  if (params.get('success') === 'true') {
    checkAuth().then(() => {
      navigate('/dashboard')    // checkAuth hits /api/auth/me, reads cookie, sets user
    })
  } else {
    navigate('/login')
  }
}, [navigate, checkAuth])
```

**Why this page exists:**
After Google OAuth, the backend redirects to `/auth/callback?success=true`. The JWT cookie has been set by the backend. This page calls `checkAuth()` which hits `/api/auth/me` (cookie is sent automatically) → user state is set → navigate to dashboard.

---

## COMPONENT: Navbar.jsx

**State:**
- `mobileOpen` — boolean for mobile menu
- `profileOpen` — boolean for desktop dropdown

**Auth-conditional nav links:**
```js
const navLinks = user
  ? [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/analyze', label: 'Analyze', icon: FileSearch },
    ]
  : []   // No nav links for unauthenticated users
```

**Active link detection:**
```js
const isActive = (path) => location.pathname === path
// Adds 'active' CSS class to current page link
```

**User avatar:** If `user.avatar` (Google profile photo URL) exists, shows `<img>`. Otherwise shows placeholder icon.

**Logout:** Calls `logout()` (clears cookie + state) then navigates to `/`.

**Mobile menu:** `AnimatePresence` with height animation (`height: 0` → `height: 'auto'`).

---

## DATA FLOW: Complete User Journey

### Journey 1: New User Signs Up
```
1. User visits / → Home page (public)
2. Clicks "Get Started" → /register (PublicRoute)
3. Register.jsx → form submit → AuthContext.register()
   → POST /api/auth/register
   → Backend: create user, hash password, set JWT cookie
4. AuthContext: setUser(data.user)
5. Register.jsx: navigate('/dashboard')
6. Dashboard: fetchReports() → GET /api/interview → empty array
7. Shows "No analyses yet" empty state
```

### Journey 2: Generate Interview Report
```
1. User on /dashboard clicks "New Analysis" → /analyze
2. Analyze.jsx:
   - User drags PDF onto dropzone → setFile(acceptedFiles[0])
   - User pastes job description → setJobDescription(text)
   - Clicks "Generate Interview Report"
3. InterviewContext.generateReport(file, jobDescription):
   - setGenerating(true)
   - FormData with PDF buffer + JD text
   - POST /api/interview (cookie sent automatically)
4. Backend pipeline: protect → multer → PDF parse → AI → DB save
5. Returns 201 with full report document
6. InterviewContext: setReport(data.report), setGenerating(false)
7. Analyze.jsx: navigate(`/report/${result.report._id}`)
8. Report.jsx mounts:
   - id = params.id (from URL)
   - fetchReport(id) → GET /api/interview/:id → setReport()
   - Renders tabbed UI with all AI data
```

### Journey 3: Generate Improved Resume
```
1. User on Report page, sees "Generate Improved Resume" button
2. Clicks it → handleGenerateResume()
3. InterviewContext.generateImprovedResume(report._id):
   - setGeneratingResume(true)
   - POST /api/interview/:id/resume
4. Backend: find report, call generateResume() AI service, save to DB
5. InterviewContext: merge resumeMarkdown + summary into existing report state
6. Report.jsx: setActiveTab('resume') → shows Improved Resume tab
7. Tab renders ReactMarkdown with report.resumeMarkdown
8. User can click "Copy" to copy markdown to clipboard
```

### Journey 4: Google OAuth
```
1. Login.jsx → "Continue with Google" → AuthContext.loginWithGoogle()
   → window.location.href = 'http://localhost:5000/api/auth/google'
2. Browser navigates to backend
3. Backend: passport.authenticate('google') → redirects to Google
4. User consents → Google redirects to /api/auth/google/callback?code=...
5. Backend: passport strategy fires:
   - Exchange code for profile
   - Find or create User in MongoDB
6. googleCallback controller:
   - generateToken(req.user._id)
   - setTokenCookie(res, token)
   - res.redirect('http://localhost:5173/auth/callback?success=true')
7. AuthCallback.jsx mounts:
   - params.get('success') === 'true'
   - checkAuth() → GET /api/auth/me (JWT cookie sent) → setUser()
   - navigate('/dashboard')
```

---

## REACT CONTEXT PATTERN USED

Both contexts follow the same pattern:
```jsx
// 1. Create the context
const SomeContext = createContext()

// 2. Create Provider component with state and functions
export const SomeProvider = ({ children }) => {
  const [state, setState] = useState(initialValue)
  const doSomething = async () => { ... }
  
  return (
    <SomeContext.Provider value={{ state, doSomething }}>
      {children}
    </SomeContext.Provider>
  )
}

// 3. Create custom hook with guard
export const useSome = () => {
  const context = useContext(SomeContext)
  if (!context) throw new Error('useSome must be used within SomeProvider')
  return context
}
```

The guard in the custom hook ensures you get a clear error message if you accidentally use the hook outside the provider tree.

---

## FRAMER MOTION PATTERNS USED

**Fade-in on page mount (most pages):**
```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
```

**Staggered list items (Dashboard cards):**
```jsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, delay: i * 0.08 }}  // Each item delayed by index
>
```

**Tab switching (AnimatePresence):**
```jsx
<AnimatePresence mode="wait">
  {activeTab === 'overview' && (
    <motion.div
      key="overview"      // Key must be unique per tab — triggers exit/enter when key changes
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
    >
```
`mode="wait"` means the exiting animation finishes before the entering animation starts.

**Accordion expand (question/day):**
```jsx
<motion.div
  initial={{ height: 0, opacity: 0 }}
  animate={{ height: 'auto', opacity: 1 }}
  exit={{ height: 0, opacity: 0 }}
  transition={{ duration: 0.3 }}
>
```

**Navbar slide-down on load:**
```jsx
<motion.nav
  initial={{ y: -100 }}
  animate={{ y: 0 }}
  transition={{ duration: 0.5, ease: 'easeOut' }}
>
```

---

## FRONTEND ENVIRONMENT VARIABLE
```
VITE_API_URL=http://localhost:5000/api
```
Accessed as `import.meta.env.VITE_API_URL`. Vite only exposes env vars prefixed with `VITE_` to the browser bundle.

---

## SCSS / STYLING APPROACH
- Global CSS variables defined in `index.scss` (colors, spacing, etc.)
- Each component/page has its own `.scss` file imported directly in the component
- BEM-style class naming: `.report__header`, `.report__score-ring`, `.dashboard__card-score`
- Utility classes in global: `.btn-primary`, `.btn-secondary`, `.spinner`, `.loading-screen`, `.gradient-text`
- Dark theme by default (CSS variables control colors)
- CSS custom property `--score-color` passed to SVG stroke via inline style, then referenced in SCSS

---

## HOW TO ASK ABOUT SPECIFIC FILES
If you want this LLM to explain any specific frontend file in detail, ask the user:
- "Please paste the contents of `frontend/src/pages/Report.jsx`" (574 lines, the most complex)
- "Please paste the contents of `frontend/src/context/AuthContext.jsx`"
- "Please paste the contents of `frontend/src/context/InterviewContext.jsx`"
- "Please paste the contents of `frontend/src/pages/Analyze.jsx`"
- "Please paste the contents of `frontend/src/pages/Dashboard.jsx`"
- "Please paste the contents of `frontend/src/components/Navbar.jsx`"
- "Please paste the contents of `frontend/src/App.jsx`"
