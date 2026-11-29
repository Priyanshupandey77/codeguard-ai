# CodeGuard AI / ReviewPilot — Issue Checklist

## Bugs & Broken Behavior
- [ ] **1. Use `VITE_API_URL` instead of hardcoded production URL**
  - File: `codeguard-ai-frontend/src/services/api.js` (lines 3–5)
  - Replace hardcoded `https://codeguard-ai-nh4z.onrender.com/api` with `import.meta.env.VITE_API_URL` (with fallback if needed).
- [ ] **2. Fix `ScoreCard` SVG stroke/fill colors**
  - File: `codeguard-ai-frontend/src/components/ScoreCard.jsx` (lines 5–34)
  - Return CSS color values (e.g., hex codes) instead of Tailwind class names (`"text-red-500"`, etc.) for `styles.path.stroke` and `styles.text.fill` on `<CircularProgressbar />`.
- [ ] **3. Make `GITHUB_TOKEN` header conditional**
  - File: `codeguard-ai-backend/src/services/githubService.js` (lines 3–8)
  - Only attach the `Authorization` header when `process.env.GITHUB_TOKEN` is defined (avoid sending `token undefined`), and document `GITHUB_TOKEN` in `README.md`.
- [ ] **4. Fix `Register` submit button and post-registration navigation**
  - File: `codeguard-ai-frontend/src/pages/Register.jsx` (lines 34, 76)
  - Add styling (`className`), `type="submit"`, and `disabled={loading}` to the submit button; update `AuthContext` and use `navigate("/")` instead of `window.location.href = "/"`.
- [ ] **5. Refresh dashboard stats after completing a review**
  - File: `codeguard-ai-frontend/src/pages/Dashboard.jsx` (lines 58–71)
  - Call `loadStats()` after `reviewCode(code)` succeeds so the stats cards stay up to date without a page reload.

## Security, Validation & Reliability
- [ ] **6. Handle null user in `protect` auth middleware**
  - File: `codeguard-ai-backend/src/middleware/authMiddleware.js` (lines 27–29)
  - Return `401` if `User.findById(decoded.id)` returns `null` so downstream controllers do not crash accessing `req.user._id`.
- [ ] **7. Add input validation and user-facing error handling**
  - Files: `codeguard-ai-backend/src/controllers/authController.js`, `codeguard-ai-frontend/src/pages/Login.jsx`, `codeguard-ai-frontend/src/pages/Register.jsx`, `codeguard-ai-frontend/src/pages/Dashboard.jsx`
  - Validate `name`, `email`, and `password` on the backend; add `required` attributes to auth form inputs; block empty/whitespace submissions and display error feedback on `Dashboard.jsx`.
- [ ] **8. Encode/validate GitHub API path parameters**
  - File: `codeguard-ai-backend/src/services/githubService.js` (lines 13–47)
  - Encode `username`, `owner`, `repo`, and `path` segments with `encodeURIComponent` (while preserving `/` in file paths) before constructing GitHub API URLs.
- [ ] **9. Add centralized auth header injection and 401/token-expiry handling**
  - Files: `codeguard-ai-frontend/src/services/api.js`, `codeguard-ai-frontend/src/routes/ProtectedRoute.jsx`
  - Use an Axios request interceptor for the Bearer token and a response interceptor to clear storage / redirect to `/login` on `401` responses.
- [ ] **10. Remove raw AI response logging and configure JSON payload limits**
  - Files: `codeguard-ai-backend/src/services/aiService.js` (line 140), `codeguard-ai-backend/src/app.js` (line 13)
  - Remove or guard `console.log("RAW AI RESPONSE:", text)` in production, and explicitly configure `express.json({ limit: ... })` for larger code files.

## UX, HTML & Code Quality
- [ ] **11. Fix invalid nested heading HTML in `ReviewResults`**
  - File: `codeguard-ai-frontend/src/components/ReviewResults.jsx` (lines 11–23)
  - Remove the outer `<h2>` wrapping the `<div>` grid and inner `<h2>Summary</h2>`.
- [ ] **12. Improve `GithubPanel` repo listing, folder navigation, and owner handling**
  - File: `codeguard-ai-frontend/src/components/GithubPanel.jsx` (lines 46–60, 142)
  - Remove or make explicit the `.slice(0, 3)` limit on repositories, add parent/back navigation when browsing directories, and pass `selectedRepo.owner.login` instead of `githubUsername`.
- [ ] **13. Support dynamic editor language and responsive editor height**
  - Files: `codeguard-ai-frontend/src/pages/Dashboard.jsx` (lines 95–109), `codeguard-ai-frontend/src/components/CodeComparison.jsx` (lines 50–75)
  - Infer Monaco language from the loaded file extension (or add a language selector) instead of hardcoding `"javascript"`, and replace render-time `window.innerWidth` check with responsive CSS or a resize listener.
- [ ] **14. Deduplicate frontend auth headers and sidebar navigation**
  - Files: `codeguard-ai-frontend/src/services/reviewService.js`, `codeguard-ai-frontend/src/services/historyService.js`, `codeguard-ai-frontend/src/services/githubService.js`, `codeguard-ai-frontend/src/layouts/DashboardLayout.jsx` (lines 44–155)
  - Centralize token headers in `api.js` and extract a shared navigation component for the mobile/desktop sidebars in `DashboardLayout.jsx`.

## Tooling, Documentation & Testing
- [ ] **15. Align backend npm scripts with `README.md` and production usage**
  - Files: `codeguard-ai-backend/package.json` (lines 6–8), `README.md` (line 209)
  - Add `"dev": "nodemon server.js"` and set `"start": "node server.js"`.
- [ ] **16. Standardize branding, page title, and AI model docs**
  - Files: `codeguard-ai-frontend/index.html` (line 7), `codeguard-ai-frontend/src/pages/Login.jsx` (line 51), `codeguard-ai-frontend/src/layouts/DashboardLayout.jsx` (line 32), `README.md` (line 100), `codeguard-ai-backend/src/services/aiService.js` (line 127)
  - Pick one product name (**CodeGuard AI** or **ReviewPilot**), update `<title>client</title>` in `index.html`, and align `README.md` with the actual Groq model (`openai/gpt-oss-120b`) or vice versa.
- [ ] **17. Add automated tests**
  - Files: `codeguard-ai-backend/package.json`, `codeguard-ai-frontend/package.json`
  - Set up unit/integration tests (e.g., scoring logic, auth middleware, API routes, and key React components).
