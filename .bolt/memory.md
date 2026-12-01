# Project memory

## Product intent & audience

- Hackathon project: "AEGIS" — Agentic AI-Powered Disaster Assessment and Emergency Response System
- Focus: Chennai, Tamil Nadu, India — flood disaster management
- Audience: emergency responders, disaster management operators, hackathon judges
- Goal: production-ready, deployable dashboard for flood assessment, priority routing, and reporting

## Brand personality & voice

- Operational, authoritative, mission-critical tone ("Command Overview", "dispatch queue")
- Honest and transparent — never fabricates AI results; states limitations plainly
- Professional government/NGO disaster-management aesthetic

## Visual design & UX direction

- Theme: dark blue and white disaster management palette
- Layout: sidebar navigation (collapsible, mobile-friendly) + main dashboard area
- Sidebar sections: Command Overview, Disaster Location, Image Upload, AI Detection, Damage Assessment, Priority Analysis, Live Map, Recommendations, Reports
- Statistics cards, image upload area (drag-and-drop), map, damage assessment table, priority indicators, emergency recommendations panel
- Leaflet map: dark-themed, color-coded severity markers, clickable popups, zone impact radii
- Responsive: works on mobile and desktop
- Severity visual language: color-coded badges and bars
- Icons: lucide-react (per `.bolt/prompt`)

## Decisions, constraints & rationale

- No client-side routing library installed; app uses internal menu navigation (decision made during build to avoid extra dependency)
- AI detection is NOT wired in by design — all detection UI shows "AI not connected" and visibly fails with clear red explanation; no fake results
- Recommendations are rule-based, derived from manual entries — labeled clearly as non-AI
- Damage logging is manual: buildings entered with damage slider, severity badges, color-coded bars
- Priority score: transparent 100-point formula = trapped people + water depth + road access; sorted into dispatch queue
- Five predefined Chennai flood zones: Velachery, Pallikaranai, Adyar, Anna Nagar, Kolathur
- Reports: one-click CSV and JSON download; session summaries archived to database with permanent history table
- Supported upload formats: JPG, PNG, WEBP, TIFF; files stay in-session only
- Deployment: Bolt free plan via Publish button → bolt.host subdomain; custom domain optional later
- Path alias `@/` → `src/`; Tailwind CSS; React hooks (per `.bolt/prompt`)

## Open questions & assumptions

- Real AI detection service may be added later; AI Detection page is the intended plug-in point
- Database is assumed connected via Bolt's built-in backend (status panel reflects real connection state)
- Zone data (coordinates, impact radii) is hardcoded/predefined, not dynamically sourced