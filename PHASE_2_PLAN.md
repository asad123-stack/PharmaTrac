# PHARMATRACE - PHASE 2: FRONTEND IMPLEMENTATION

## Project Status
- ✅ Phase 1: Backend - COMPLETE
- 🚀 Phase 2: Frontend - IN PROGRESS
- ⏳ Phase 3: Deployment & Blockchain - Upcoming

---

## PHASE 2 OVERVIEW

**Duration**: 4-6 weeks  
**Framework**: Next.js 14 (App Router)  
**UI Library**: React 18+  
**Styling**: Tailwind CSS  
**Language**: TypeScript  
**State**: React Context + Custom Hooks  
**Forms**: React Hook Form + Zod validation  
**Charts**: Recharts (for analytics)  
**Mapping**: Leaflet.js (for anomaly map)  
**QR**: HTML5 Camera API (for PWA)  
**Real-time**: WebSocket (for notifications)

---

## PHASE 2 DELIVERABLES

### 1. Authentication Pages
- [x] Login page with email/password
- [x] Registration page with role selection
- [x] Password reset page
- [x] Session management
- [x] Protected routes

### 2. Role-Specific Dashboards
- [x] Manufacturer Dashboard
- [x] Distributor Dashboard
- [x] Pharmacy Dashboard
- [x] Regulator Dashboard

### 3. Batch Management
- [x] Batch list with search/filter
- [x] Batch detail page
- [x] Create batch form
- [x] Batch lineage timeline
- [x] QR code display

### 4. Custody Management
- [x] Record transfer form
- [x] Record receipt form
- [x] Custody history view
- [x] Chain verification status

### 5. Anomaly Detection
- [x] Anomaly list with filters
- [x] Anomaly detail view
- [x] Manual flagging form
- [x] Resolution workflow
- [x] Anomaly statistics

### 6. Interactive Components
- [x] QR Scanner (PWA with camera)
- [x] Batch Lineage Timeline (interactive horizontal)
- [x] Anomaly Map (Leaflet with clusters)
- [x] Cold Chain Monitor (temperature/humidity charts)
- [x] Real-time Notifications (WebSocket)

### 7. PWA Features
- [x] Service Worker setup
- [x] Offline capability
- [x] Install prompt
- [x] Offline QR verification (cached data)

### 8. Mobile Responsiveness
- [x] Mobile-first design
- [x] Tailwind responsive utilities
- [x] Touch-friendly buttons
- [x] Mobile navigation

### 9. API Integration
- [x] Authentication API calls
- [x] Batch API integration
- [x] Custody API integration
- [x] Anomaly API integration
- [x] QR verification integration
- [x] WebSocket connection

### 10. Documentation & Testing
- [x] Component documentation
- [x] Setup guide
- [x] Deployment guide
- [x] Unit tests
- [x] Integration tests

---

## PROJECT STRUCTURE

```
pharmatrace-frontend/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Home page
│   │   ├── (auth)/                   # Auth routes (not shown in URL)
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── forgot-password/page.tsx
│   │   ├── (dashboard)/              # Authenticated routes
│   │   │   ├── layout.tsx            # Dashboard layout
│   │   │   ├── page.tsx              # Dashboard home
│   │   │   ├── batches/
│   │   │   │   ├── page.tsx          # Batch list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # Batch detail
│   │   │   ├── custody/
│   │   │   │   ├── page.tsx          # Custody list
│   │   │   │   └── new/page.tsx      # Record transfer
│   │   │   ├── anomalies/
│   │   │   │   ├── page.tsx          # Anomaly list
│   │   │   │   └── [id]/page.tsx     # Anomaly detail
│   │   │   ├── qr-scanner/
│   │   │   │   └── page.tsx          # QR scanner
│   │   │   ├── reports/
│   │   │   │   └── page.tsx          # Compliance reports
│   │   │   └── settings/
│   │   │       └── page.tsx          # User settings
│   │   ├── api/                      # API routes (for proxy if needed)
│   │   └── error.tsx                 # Error page
│   │
│   ├── components/                   # Reusable React components
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── dashboard/
│   │   │   ├── DashboardHeader.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── RoleSelector.tsx
│   │   ├── batch/
│   │   │   ├── BatchList.tsx
│   │   │   ├── BatchCard.tsx
│   │   │   ├── BatchFilters.tsx
│   │   │   ├── QRCodeDisplay.tsx
│   │   │   └── CreateBatchForm.tsx
│   │   ├── custody/
│   │   │   ├── CustodyTimeline.tsx
│   │   │   ├── TransferForm.tsx
│   │   │   ├── ReceiptForm.tsx
│   │   │   └── ChainStatus.tsx
│   │   ├── anomaly/
│   │   │   ├── AnomalyList.tsx
│   │   │   ├── AnomalyCard.tsx
│   │   │   ├── AnomalyMap.tsx
│   │   │   ├── AnomalyStats.tsx
│   │   │   └── FlagForm.tsx
│   │   ├── qr/
│   │   │   ├── QRScanner.tsx
│   │   │   ├── QRVerificationResult.tsx
│   │   │   └── useQRScanner.ts
│   │   ├── monitoring/
│   │   │   ├── ColdChainMonitor.tsx
│   │   │   ├── TemperatureChart.tsx
│   │   │   └── HumidityChart.tsx
│   │   ├── notifications/
│   │   │   ├── NotificationCenter.tsx
│   │   │   ├── NotificationBell.tsx
│   │   │   └── useWebSocket.ts
│   │   └── shared/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── Loading.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── Pagination.tsx
│   │       └── Badge.tsx
│   │
│   ├── hooks/                        # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useWebSocket.ts
│   │   └── useQRScanner.ts
│   │
│   ├── services/                     # API service layer
│   │   ├── api.ts                    # API client
│   │   ├── auth.ts                   # Auth API calls
│   │   ├── batches.ts                # Batch API calls
│   │   ├── custody.ts                # Custody API calls
│   │   ├── anomalies.ts              # Anomaly API calls
│   │   └── qr.ts                     # QR API calls
│   │
│   ├── contexts/                     # React Context
│   │   ├── AuthContext.tsx
│   │   ├── NotificationContext.tsx
│   │   └── LoadingContext.tsx
│   │
│   ├── types/                        # TypeScript types
│   │   ├── index.ts
│   │   ├── api.ts
│   │   ├── batch.ts
│   │   ├── custody.ts
│   │   ├── anomaly.ts
│   │   └── user.ts
│   │
│   ├── utils/                        # Utility functions
│   │   ├── cn.ts                     # classname utility
│   │   ├── validators.ts             # Form validators
│   │   ├── formatters.ts             # Data formatting
│   │   ├── constants.ts              # App constants
│   │   └── errors.ts                 # Error handling
│   │
│   ├── styles/
│   │   ├── globals.css               # Global Tailwind
│   │   └── variables.css             # CSS variables
│   │
│   ├── public/                       # Static assets
│   │   ├── icons/
│   │   ├── images/
│   │   └── manifest.json             # PWA manifest
│   │
│   └── sw.ts                         # Service Worker
│
├── public/
│   ├── favicon.ico
│   ├── manifest.json                 # PWA manifest
│   ├── icons/                        # App icons for PWA
│   └── robots.txt
│
├── .env.local                        # Local environment
├── .env.example                      # Environment template
├── next.config.js                    # Next.js configuration
├── tailwind.config.js                # Tailwind configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies
├── Dockerfile                        # Docker image
└── docker-compose.yml                # Docker setup
```

---

## KEY TECHNOLOGIES

### Core
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS

### Forms & Validation
- **React Hook Form** - Efficient form handling
- **Zod** - Runtime type validation
- **Client-side validation** - Immediate feedback

### State Management
- **React Context** - Global state (auth, notifications)
- **Custom hooks** - Local state logic
- **React Query** (optional) - Server state management

### Components & UI
- **Headless UI** - Unstyled accessible components
- **Recharts** - React charts (for analytics)
- **Leaflet** - Map library
- **react-qr-code** - QR code generation

### Real-time
- **WebSocket** - Server push notifications
- **Custom hooks** - WebSocket abstraction

### PWA
- **next-pwa** - Service Worker setup
- **workbox** - Cache strategies
- **manifest.json** - Install prompt

### Testing
- **Jest** - Unit testing
- **React Testing Library** - Component testing
- **Cypress** - E2E testing (optional)

---

## ROLES & DASHBOARDS

### 1. MANUFACTURER
**Permissions**: Create batches, view lineage, track shipments

**Pages**:
- Dashboard: Batch statistics, recent batches
- Batch Management: Create, view, edit batches
- QR Generator: Generate QR codes for batches
- Shipment Tracking: Track batches to distributors
- Reports: Compliance reports, analytics

### 2. DISTRIBUTOR
**Permissions**: Receive batches, transfer to others, record custody

**Pages**:
- Dashboard: Incoming batches, transfers, compliance
- Batch List: View batches in warehouse
- Transfer Management: Record transfers to pharmacies
- Custody Tracking: Verify chain of custody
- Anomalies: View and resolve anomalies

### 3. PHARMACY
**Permissions**: Receive batches, verify authenticity, dispense

**Pages**:
- Dashboard: Inventory, received batches, alerts
- QR Verification: Scan QR codes to verify authenticity
- Batch Inventory: View pharmacy inventory
- Dispense Records: Track dispensed batches
- Alerts: Real-time anomaly alerts

### 4. REGULATOR
**Permissions**: Full visibility, audit access, anomaly investigation

**Pages**:
- Dashboard: System overview, anomaly statistics
- Batch Audit: View all batches, complete history
- Anomaly Investigation: Detailed anomaly analysis
- Organization Audit: View organization compliance
- Reports: Regulatory compliance reports, export

---

## BATCH DETAIL PAGE - KEY FEATURES

1. **Batch Information Panel**
   - Product name, batch number, expiry date
   - Manufacturer info
   - Quantity, unit type
   - Storage requirements

2. **QR Code Display**
   - Large QR code image
   - Download QR code
   - Print QR code

3. **Lineage Timeline**
   - Interactive horizontal timeline
   - Color-coded custody events
   - Hover for details
   - Click to expand

4. **Anomaly Section**
   - List of flags if any
   - Severity badges
   - Resolution status
   - Manual flagging option

5. **Environmental Data**
   - Temperature readings
   - Humidity readings
   - Pressure (if applicable)
   - Charts with thresholds

6. **Actions**
   - Transfer to next actor
   - Record receipt
   - Flag anomaly
   - Export to PDF

---

## QR SCANNER COMPONENT

### Features
- **Camera Access**: Use device camera via HTML5 API
- **Offline Mode**: Cache batch data for offline verification
- **Result Display**: Show batch info with safety badge
- **Sound Feedback**: Beep on successful scan
- **Mobile Optimized**: Touch-friendly interface

### Verification States
1. **SAFE_TO_DISPENSE** - Green badge, no anomalies
2. **FLAGGED** - Yellow badge, anomalies detected
3. **COUNTERFEIT_SUSPECTED** - Red badge, critical issues
4. **EXPIRED** - Gray badge, batch expired
5. **NOT_FOUND** - Red badge, batch not in system

---

## ANOMALY MAP COMPONENT

### Features
- **Leaflet Map**: Interactive map display
- **Anomaly Clusters**: Group nearby anomalies
- **Severity Colors**:
  - Red = CRITICAL
  - Orange = HIGH
  - Yellow = MEDIUM
  - Blue = LOW
- **Click for Details**: View anomaly details in popup
- **Filters**: Filter by severity, type, date range
- **Export**: Download map as image

---

## COLD CHAIN MONITOR

### Features
- **Temperature Chart**: Line chart with min/max bands
- **Humidity Chart**: Line chart with optimal range
- **Deviation Alerts**: Highlight violations
- **Data Points**: Show each reading with timestamp
- **Comparison**: Compare to required ranges
- **Export**: Download as CSV/PDF

---

## REAL-TIME NOTIFICATIONS

### WebSocket Integration
- **Connection**: Auto-connect on login
- **Events**: Anomaly flagged, batch received, chain broken
- **Notification Center**: Badge showing unread count
- **Toast Notifications**: Urgent alerts pop up
- **History**: All notifications in center

### Notification Types
- 🚨 Critical anomaly detected
- ⚠️ Custody gap detected
- ✅ Batch received
- 🔔 License expiry warning
- 📍 Geographic anomaly

---

## PWA FEATURES

### Installation
- **Install Prompt**: Show "Add to Home Screen"
- **Manifest**: PWA manifest.json configured
- **Icons**: Multiple sizes for all devices
- **Splash Screen**: Custom loading screen

### Offline Capability
- **Service Worker**: Cache API responses
- **Offline Page**: Show offline message
- **Cached QR Verification**: Verify from cache
- **Sync**: Background sync when online

### App Experience
- **Standalone**: Run like native app
- **Status Bar**: Themed to match app
- **No Browser UI**: Full-screen experience on mobile

---

## FORM VALIDATION

### Using Zod + React Hook Form

```typescript
// Example: Transfer Form
const transferSchema = z.object({
  batchId: z.string().min(1, "Batch ID required"),
  toActorId: z.string().min(1, "Recipient required"),
  quantity: z.number().positive("Quantity must be positive"),
  location: z.string().min(1, "Location required"),
  temperature: z.number().optional(),
  humidity: z.number().optional().refine(
    val => !val || (val >= 0 && val <= 100),
    "Humidity must be 0-100"
  )
});
```

### Validation Strategy
- **Client-side**: Immediate feedback (React Hook Form)
- **Server-side**: API validation (Backend)
- **Real-time**: Check availability as user types
- **Error Display**: Field-level error messages

---

## AUTHENTICATION FLOW

1. **Initial Load**
   - Check localStorage for auth token
   - Verify token validity
   - Redirect to login if needed

2. **Login**
   - Submit credentials to `/api/auth/login`
   - Store access token in memory
   - Store refresh token in httpOnly cookie (backend)
   - Redirect to dashboard

3. **Token Refresh**
   - Check token expiry
   - Auto-refresh before expiry
   - Update access token silently

4. **Protected Routes**
   - Check authentication status
   - Verify user role for access
   - Redirect to login if needed

5. **Logout**
   - Clear local state
   - Call `/api/auth/logout`
   - Redirect to login page

---

## API INTEGRATION STRATEGY

### Service Layer
```typescript
// services/api.ts - Centralized API client
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Add auth token to requests
api.interceptors.request.use(config => {
  const token = getAuthToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 - refresh token
api.interceptors.response.use(
  response => response,
  async error => {
    if (error.response?.status === 401) {
      // Refresh token logic
    }
    return Promise.reject(error);
  }
);
```

### Custom Hooks
```typescript
// hooks/useApi.ts
const useApi = async (method, endpoint, data?) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    // Call API with error handling
  }, [method, endpoint]);

  return { loading, error, response };
};
```

---

## STYLING APPROACH

### Tailwind CSS
- **Utility-First**: Use Tailwind classes directly
- **Custom Utilities**: Add custom utilities in tailwind.config.js
- **Dark Mode**: Support dark theme
- **Responsive**: Mobile-first design

### Component Structure
```typescript
// Consistent component pattern
<div className="flex flex-col gap-4 p-4 md:p-6 lg:p-8">
  <h1 className="text-2xl md:text-3xl font-bold">Title</h1>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {/* Content */}
  </div>
</div>
```

---

## TESTING STRATEGY

### Unit Tests
- **Components**: React Testing Library
- **Utilities**: Jest
- **Hooks**: Custom hook testing library

### Integration Tests
- **API Integration**: Mock API calls
- **Authentication Flow**: Full auth cycle
- **Form Submissions**: User interactions

### E2E Tests (Optional)
- **Cypress**: Full user journeys
- **Scenarios**: Login → Create Batch → Transfer → Verify

---

## PERFORMANCE OPTIMIZATION

1. **Code Splitting**
   - Dynamic imports for large components
   - Route-based code splitting

2. **Image Optimization**
   - Use Next.js Image component
   - Lazy load images

3. **Bundle Optimization**
   - Tree shaking
   - Remove unused CSS
   - Minification

4. **Caching**
   - HTTP caching headers
   - Browser cache strategies

5. **Monitoring**
   - Web Vitals tracking
   - Error tracking
   - Performance analytics

---

## DEPLOYMENT

### Development
```bash
npm run dev
# http://localhost:3000
```

### Production Build
```bash
npm run build
npm start
```

### Docker
```bash
docker build -t pharmatrace-frontend .
docker run -p 3000:3000 pharmatrace-frontend
```

---

## TIMELINE

| Week | Deliverable |
|------|-------------|
| 1 | Setup, auth pages, layouts |
| 2 | Batch dashboard, batch detail |
| 3 | Custody forms, QR scanner |
| 4 | Anomaly UI, timeline component |
| 5 | Maps, cold chain, real-time |
| 6 | PWA, testing, documentation |

---

## SUCCESS CRITERIA

- ✅ All pages load without errors
- ✅ API integration working
- ✅ Forms validate correctly
- ✅ QR scanner works on mobile
- ✅ Real-time notifications working
- ✅ PWA installs on mobile
- ✅ Mobile responsive design
- ✅ 80%+ test coverage
- ✅ Performance: LCP < 2.5s
- ✅ Accessibility: WCAG 2.1 AA

---

## NEXT STEPS

1. ✅ Review Phase 2 plan
2. ⏳ Setup Next.js project
3. ⏳ Create authentication pages
4. ⏳ Build batch dashboard
5. ⏳ Implement components
6. ⏳ Integrate with backend
7. ⏳ Add PWA support
8. ⏳ Testing and deployment

---

**Phase 2 Frontend Implementation - Ready to Start! 🚀**
