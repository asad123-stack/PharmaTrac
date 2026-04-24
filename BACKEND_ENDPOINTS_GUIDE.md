# PharmaTrace Backend - Complete Endpoints Guide
## API Version 1.0 | Simple Language Documentation

---

## TABLE OF CONTENTS
1. [Authentication Endpoints](#authentication)
2. [Batch Management Endpoints](#batch-management)
3. [Custody Events Endpoints](#custody-events)
4. [Actor Management Endpoints](#actor-management)
5. [Anomaly Detection Endpoints](#anomaly-detection)
6. [QR Code Endpoints](#qr-code)
7. [Audit & Reporting Endpoints](#audit--reporting)
8. [Health & Status Endpoints](#health--status)

---

# AUTHENTICATION

## 1. USER LOGIN
**What it does:** User enters username/password and gets back authentication tokens  
**Endpoint:** `POST /api/v1/auth/login`  
**Who can use:** Anyone (public)

**Request Body:**
```json
{
  "email": "user@pharmacompany.com",
  "password": "secure_password_123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_xyz789...",
    "user": {
      "id": "actor_123",
      "email": "user@pharmacompany.com",
      "name": "John Doe",
      "role": "MANUFACTURER",
      "organizationId": "org_456"
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

## 2. USER LOGOUT
**What it does:** Ends the user session and revokes all tokens  
**Endpoint:** `POST /api/v1/auth/logout`  
**Who can use:** Authenticated users only  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 3. REFRESH TOKEN
**What it does:** When access token expires, use refresh token to get new tokens  
**Endpoint:** `POST /api/v1/auth/refresh`  
**Who can use:** Anyone with valid refresh token  
**Cookies Required:** `refreshToken` (sent automatically by browser)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "new_eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "new_refresh_token_abc123..."
  }
}
```

---

## 4. REGISTER NEW USER
**What it does:** Creates a new user account (admin approval may be required)  
**Endpoint:** `POST /api/v1/auth/register`  
**Who can use:** New users or admins creating accounts

**Request Body:**
```json
{
  "email": "newuser@pharma.com",
  "password": "secure_password_123",
  "name": "Jane Smith",
  "organizationId": "org_789",
  "role": "PHARMACY"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "userId": "user_new_001",
    "email": "newuser@pharma.com",
    "status": "PENDING_APPROVAL"
  }
}
```

---

## 5. GET CURRENT USER INFO
**What it does:** Returns information about the logged-in user  
**Endpoint:** `GET /api/v1/auth/me`  
**Who can use:** Authenticated users only  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@pharma.com",
    "name": "John Doe",
    "role": "MANUFACTURER",
    "organizationId": "org_456",
    "permissions": ["batch:create", "batch:read", "custody:write"],
    "createdAt": "2025-01-15T10:30:00Z"
  }
}
```

---

# BATCH MANAGEMENT

## 6. CREATE NEW BATCH
**What it does:** Manufacturer creates a new drug batch  
**Endpoint:** `POST /api/v1/batches`  
**Who can use:** Manufacturers  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "productName": "Aspirin 500mg",
  "productCode": "ASP-500-001",
  "manufacturerId": "mfg_123",
  "manufacturingDate": "2025-01-10",
  "expiryDate": "2027-01-10",
  "batchNumber": "BATCH-2025-001",
  "quantity": 50000,
  "unitType": "tablets",
  "storageTemperature": "15-25°C",
  "storageHumidity": "40-60%"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "batchNumber": "BATCH-2025-001",
    "productName": "Aspirin 500mg",
    "status": "CREATED",
    "createdAt": "2025-01-20T14:22:00Z",
    "qrCodeUrl": "https://api.pharmatrace.com/qr/batch_uuid_789.svg"
  }
}
```

---

## 7. GET BATCH DETAILS
**What it does:** Retrieve all information about a specific batch  
**Endpoint:** `GET /api/v1/batches/:batchId`  
**Who can use:** Authorized users (with permission to view batch)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "batchNumber": "BATCH-2025-001",
    "productName": "Aspirin 500mg",
    "manufacturer": {
      "id": "mfg_123",
      "name": "Pharma Corp Limited",
      "location": "Mumbai, India"
    },
    "manufacturingDate": "2025-01-10",
    "expiryDate": "2027-01-10",
    "quantity": 50000,
    "currentLocation": "Distributor Warehouse, Delhi",
    "status": "IN_TRANSIT",
    "custodyChain": [
      {
        "from": "Pharma Corp Limited",
        "to": "National Distributors Inc",
        "timestamp": "2025-01-15T08:00:00Z"
      }
    ],
    "anomalyFlags": [],
    "lastUpdated": "2025-01-20T14:22:00Z"
  }
}
```

---

## 8. LIST ALL BATCHES (WITH FILTERS)
**What it does:** Get list of batches user has access to  
**Endpoint:** `GET /api/v1/batches?status=IN_TRANSIT&manufacturerId=mfg_123&page=1&limit=20`  
**Who can use:** Authenticated users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Query Parameters:**
- `status` - Filter by status (CREATED, IN_TRANSIT, DELIVERED, FLAGGED)
- `manufacturerId` - Filter by manufacturer
- `productCode` - Search by product code
- `batchNumber` - Search by batch number
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "batchId": "batch_uuid_789",
        "batchNumber": "BATCH-2025-001",
        "productName": "Aspirin 500mg",
        "manufacturingDate": "2025-01-10",
        "status": "IN_TRANSIT",
        "currentLocation": "Delhi"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

---

## 9. GET BATCH LINEAGE TIMELINE
**What it does:** Show complete history of where batch has been and who handled it  
**Endpoint:** `GET /api/v1/batches/:batchId/lineage`  
**Who can use:** Authorized users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "timeline": [
      {
        "eventId": "event_001",
        "eventType": "CREATED",
        "actor": {
          "id": "mfg_123",
          "name": "Pharma Corp Limited",
          "role": "MANUFACTURER"
        },
        "timestamp": "2025-01-10T10:00:00Z",
        "location": "Mumbai, India",
        "details": "Batch manufactured"
      },
      {
        "eventId": "event_002",
        "eventType": "TRANSFERRED",
        "from": "Pharma Corp Limited",
        "to": "National Distributors Inc",
        "timestamp": "2025-01-15T08:00:00Z",
        "location": "Delhi, India",
        "details": "Ownership transferred"
      }
    ]
  }
}
```

---

## 10. UPDATE BATCH STATUS
**What it does:** Update batch status (e.g., mark as delivered)  
**Endpoint:** `PATCH /api/v1/batches/:batchId`  
**Who can use:** Authorized users (typically current batch owner)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "status": "DELIVERED",
  "notes": "Batch received in good condition"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "status": "DELIVERED",
    "updatedAt": "2025-01-20T14:22:00Z"
  }
}
```

---

# CUSTODY EVENTS

## 11. RECORD CUSTODY EVENT (BATCH TRANSFER)
**What it does:** Record when batch moves from one actor to another (e.g., manufacturer to distributor)  
**Endpoint:** `POST /api/v1/custody-events`  
**Who can use:** Current batch owner or logistics provider  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "batchId": "batch_uuid_789",
  "eventType": "TRANSFER",
  "fromActorId": "mfg_123",
  "toActorId": "dist_456",
  "transferredQuantity": 50000,
  "notes": "Transferred to distributor warehouse",
  "location": "Delhi, India",
  "coordinates": {
    "latitude": 28.7041,
    "longitude": 77.1025
  },
  "temperature": 22.5,
  "humidity": 55
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "eventId": "event_uuid_456",
    "batchId": "batch_uuid_789",
    "eventType": "TRANSFER",
    "timestamp": "2025-01-15T08:00:00Z",
    "status": "RECORDED",
    "verificationRequired": false
  }
}
```

---

## 12. RECORD RECEIPT (BATCH RECEIVED)
**What it does:** Receiving actor confirms they received the batch  
**Endpoint:** `POST /api/v1/custody-events/receipt`  
**Who can use:** Receiving actor (distributor, pharmacy, etc.)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "batchId": "batch_uuid_789",
  "receivedQuantity": 50000,
  "receivedCondition": "GOOD",
  "receivedDateTime": "2025-01-15T09:30:00Z",
  "notes": "All units received in original sealed packaging",
  "inspection": {
    "packageageIntegrity": "PASS",
    "temperatureDeviation": "NONE",
    "labelAuthenticity": "VERIFIED"
  }
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "eventId": "event_receipt_789",
    "batchId": "batch_uuid_789",
    "status": "CUSTODY_CONFIRMED",
    "receivedAt": "2025-01-15T09:30:00Z"
  }
}
```

---

## 13. GET CUSTODY EVENT HISTORY
**What it does:** See all transfers and events for a batch  
**Endpoint:** `GET /api/v1/custody-events?batchId=batch_uuid_789&limit=50`  
**Who can use:** Authorized users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "eventId": "event_001",
        "batchId": "batch_uuid_789",
        "eventType": "CREATED",
        "timestamp": "2025-01-10T10:00:00Z",
        "actor": "Pharma Corp Limited",
        "location": "Mumbai, India"
      },
      {
        "eventId": "event_002",
        "eventType": "TRANSFER",
        "timestamp": "2025-01-15T08:00:00Z",
        "from": "Pharma Corp Limited",
        "to": "National Distributors Inc"
      }
    ],
    "totalEvents": 5
  }
}
```

---

## 14. VERIFY CUSTODY CHAIN INTEGRITY
**What it does:** Check if custody chain is continuous with no gaps  
**Endpoint:** `GET /api/v1/custody-events/:batchId/verify`  
**Who can use:** Authorized users, especially regulators  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "isChainIntact": true,
    "gaps": [],
    "chainStatus": "VERIFIED",
    "lastVerifiedAt": "2025-01-20T14:22:00Z",
    "anomalies": []
  }
}
```

---

# ACTOR MANAGEMENT

## 15. REGISTER NEW ACTOR (Organization/Company)
**What it does:** Register a new manufacturer, distributor, pharmacy, or regulator in system  
**Endpoint:** `POST /api/v1/actors`  
**Who can use:** System admins or authorized registration users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "organizationName": "National Distributors Inc",
  "actorType": "DISTRIBUTOR",
  "licenseNumber": "DIST-2024-00123",
  "licenseExpiryDate": "2026-12-31",
  "gstNumber": "18AABCT1234H1Z0",
  "address": "Warehouse Road, Delhi, India",
  "coordinates": {
    "latitude": 28.7041,
    "longitude": 77.1025
  },
  "contactEmail": "contact@distributors.com",
  "contactPhone": "+91-11-1234-5678",
  "primaryContactName": "Rajesh Kumar"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "actorId": "actor_dist_456",
    "organizationName": "National Distributors Inc",
    "actorType": "DISTRIBUTOR",
    "status": "ACTIVE",
    "createdAt": "2025-01-20T14:22:00Z",
    "apiKey": "pk_live_abc123xyz789..."
  }
}
```

---

## 16. GET ACTOR DETAILS
**What it does:** Get information about a company/organization  
**Endpoint:** `GET /api/v1/actors/:actorId`  
**Who can use:** Authorized users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "actorId": "actor_dist_456",
    "organizationName": "National Distributors Inc",
    "actorType": "DISTRIBUTOR",
    "licenseNumber": "DIST-2024-00123",
    "licenseExpiryDate": "2026-12-31",
    "licenseStatus": "ACTIVE",
    "address": "Warehouse Road, Delhi, India",
    "totalBatchesHandled": 234,
    "anomalyRate": 0.85,
    "complianceScore": 98.5,
    "lastActivityAt": "2025-01-20T12:00:00Z"
  }
}
```

---

## 17. LIST ALL ACTORS
**What it does:** Get list of all companies/organizations in system  
**Endpoint:** `GET /api/v1/actors?actorType=DISTRIBUTOR&licenseStatus=ACTIVE`  
**Who can use:** Authorized users (regulators, admins)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Query Parameters:**
- `actorType` - Filter by type (MANUFACTURER, DISTRIBUTOR, PHARMACY, REGULATOR)
- `licenseStatus` - Filter by status (ACTIVE, EXPIRED, SUSPENDED)
- `page` - Page number
- `limit` - Items per page

**Response (200):**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "actorId": "actor_dist_456",
        "organizationName": "National Distributors Inc",
        "actorType": "DISTRIBUTOR",
        "licenseStatus": "ACTIVE"
      }
    ],
    "pagination": {
      "page": 1,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

---

## 18. UPDATE ACTOR INFORMATION
**What it does:** Update actor/organization details  
**Endpoint:** `PATCH /api/v1/actors/:actorId`  
**Who can use:** Actor admin or system admin  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "contactEmail": "newemail@distributors.com",
  "primaryContactName": "Priya Sharma",
  "address": "New Warehouse, Gurgaon, India"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "actorId": "actor_dist_456",
    "updatedAt": "2025-01-20T14:22:00Z"
  }
}
```

---

## 19. VERIFY ACTOR LICENSE
**What it does:** Check if actor's license is valid and not expired  
**Endpoint:** `GET /api/v1/actors/:actorId/verify-license`  
**Who can use:** System (called automatically during transfers)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "actorId": "actor_dist_456",
    "licenseNumber": "DIST-2024-00123",
    "isValid": true,
    "expiryDate": "2026-12-31",
    "daysUntilExpiry": 309
  }
}
```

---

# ANOMALY DETECTION

## 20. GET ANOMALIES FOR BATCH
**What it does:** View all suspicious patterns/issues detected for a batch  
**Endpoint:** `GET /api/v1/anomalies?batchId=batch_uuid_789`  
**Who can use:** Authorized users (especially quality/compliance teams)  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "anomalies": [
      {
        "anomalyId": "anom_001",
        "batchId": "batch_uuid_789",
        "anomalyType": "GEOGRAPHIC_IMPOSSIBILITY",
        "severity": "HIGH",
        "confidenceScore": 0.95,
        "description": "Batch moved 500km in 30 minutes (physically impossible)",
        "detectedAt": "2025-01-15T10:05:00Z",
        "flaggedBy": "SYSTEM",
        "status": "OPEN"
      },
      {
        "anomalyId": "anom_002",
        "anomalyType": "CUSTODY_GAP",
        "severity": "MEDIUM",
        "confidenceScore": 0.78,
        "description": "No custody event recorded for 8 hours between transfer",
        "status": "OPEN"
      }
    ],
    "totalAnomalies": 2,
    "highSeverityCount": 1
  }
}
```

---

## 21. CREATE MANUAL ANOMALY FLAG
**What it does:** Quality/compliance team manually flags suspicious batch  
**Endpoint:** `POST /api/v1/anomalies`  
**Who can use:** Quality control team, regulators  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "batchId": "batch_uuid_789",
  "anomalyType": "SUSPECTED_COUNTERFEIT",
  "severity": "CRITICAL",
  "description": "Physical inspection revealed non-matching hologram security features",
  "evidence": ["photo_001.jpg", "photo_002.jpg"],
  "recommendedAction": "QUARANTINE_BATCH"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "anomalyId": "anom_manual_003",
    "batchId": "batch_uuid_789",
    "status": "FLAGGED",
    "createdAt": "2025-01-20T14:22:00Z",
    "notificationsTriggered": 5
  }
}
```

---

## 22. RESOLVE ANOMALY
**What it does:** Mark an anomaly as investigated and resolved/dismissed  
**Endpoint:** `PATCH /api/v1/anomalies/:anomalyId`  
**Who can use:** Quality control team, regulators  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "status": "RESOLVED",
  "resolution": "FALSE_ALARM",
  "notes": "Re-inspection confirmed authentic packaging. Hologram verified.",
  "resolvedBy": "user_123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "anomalyId": "anom_001",
    "status": "RESOLVED",
    "resolvedAt": "2025-01-20T15:00:00Z"
  }
}
```

---

## 23. GET ANOMALY STATISTICS & TRENDS
**What it does:** Dashboard data showing anomaly trends over time  
**Endpoint:** `GET /api/v1/anomalies/statistics?timeframe=30_DAYS`  
**Who can use:** Regulators, system admins  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Query Parameters:**
- `timeframe` - 7_DAYS, 30_DAYS, 90_DAYS, 1_YEAR
- `anomalyType` - Filter by type
- `severity` - Filter by severity level

**Response (200):**
```json
{
  "success": true,
  "data": {
    "timeframe": "30_DAYS",
    "totalAnomalies": 156,
    "severityBreakdown": {
      "CRITICAL": 5,
      "HIGH": 28,
      "MEDIUM": 89,
      "LOW": 34
    },
    "anomalyTypeBreakdown": {
      "GEOGRAPHIC_IMPOSSIBILITY": 45,
      "CUSTODY_GAP": 32,
      "DUPLICATE_BATCH_ID": 8,
      "EXPIRED_LICENSE": 12,
      "TRANSIT_TIME_ANOMALY": 59
    },
    "topAffectedManufacturers": [
      {
        "manufacturerId": "mfg_123",
        "name": "Pharma Corp",
        "anomalyCount": 15
      }
    ]
  }
}
```

---

# QR CODE

## 24. GENERATE QR CODES FOR BATCH
**What it does:** Create QR codes that can be printed on batch units  
**Endpoint:** `POST /api/v1/qr-codes/generate`  
**Who can use:** Manufacturers  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "batchId": "batch_uuid_789",
  "quantity": 1000,
  "format": "SVG"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "qrGenerationId": "qrgen_001",
    "batchId": "batch_uuid_789",
    "quantity": 1000,
    "status": "GENERATING",
    "downloadUrl": "https://api.pharmatrace.com/downloads/qr_batch_uuid_789.zip",
    "estimatedCompletionTime": "2025-01-20T14:35:00Z"
  }
}
```

---

## 25. GET QR CODE FOR BATCH
**What it does:** Get a single QR code image for a batch  
**Endpoint:** `GET /api/v1/qr-codes/batch/:batchId`  
**Who can use:** Authorized users  
**No authentication required for basic QR (can cache publicly)**

**Response (200):**
```
Returns SVG image with embedded JWT containing:
{
  "batchId": "batch_uuid_789",
  "batchNumber": "BATCH-2025-001",
  "manufacturerId": "mfg_123",
  "timestamp": "2025-01-20T14:22:00Z"
}
(Signed with manufacturer's private key)
```

---

## 26. SCAN & VERIFY QR CODE
**What it does:** Mobile app scans QR code, verifies authenticity  
**Endpoint:** `POST /api/v1/qr-codes/verify`  
**Who can use:** Anyone (public verification - pharmacists, consumers)  
**Rate limited:** 10 requests/minute for unauthenticated users

**Request Body:**
```json
{
  "qrData": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "timestamp": "2025-01-20T14:25:00Z"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "batchNumber": "BATCH-2025-001",
    "productName": "Aspirin 500mg",
    "manufacturer": "Pharma Corp Limited",
    "manufacturingDate": "2025-01-10",
    "expiryDate": "2027-01-10",
    "isAuthentic": true,
    "status": "SAFE_TO_DISPENSE",
    "anomalies": [],
    "verificationTimestamp": "2025-01-20T14:25:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "error": "QR code invalid or forged",
  "data": {
    "status": "COUNTERFEIT_SUSPECTED",
    "recommendedAction": "DO_NOT_DISPENSE"
  }
}
```

---

# AUDIT & REPORTING

## 27. GET AUDIT LOG
**What it does:** See complete history of all actions taken in system  
**Endpoint:** `GET /api/v1/audit-logs?userId=user_123&action=BATCH_CREATED&page=1`  
**Who can use:** Regulators, system admins  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Query Parameters:**
- `userId` - Filter by user who performed action
- `action` - Filter by action type
- `resourceId` - Filter by batch/actor being modified
- `startDate` - Start date for log range
- `endDate` - End date for log range

**Response (200):**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "logId": "log_001",
        "timestamp": "2025-01-20T14:22:00Z",
        "userId": "user_123",
        "userName": "John Doe",
        "action": "BATCH_CREATED",
        "resourceType": "BATCH",
        "resourceId": "batch_uuid_789",
        "changes": {
          "batchNumber": "BATCH-2025-001",
          "quantity": 50000
        },
        "ipAddress": "192.168.1.100"
      }
    ],
    "pagination": {
      "page": 1,
      "total": 5000
    }
  }
}
```

---

## 28. EXPORT COMPLIANCE REPORT
**What it does:** Generate regulatory compliance report (DSCSA, FMD, etc.)  
**Endpoint:** `POST /api/v1/reports/compliance-export`  
**Who can use:** Manufacturers, regulators  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Request Body:**
```json
{
  "reportType": "DSCSA_TRANSACTION_STATEMENT",
  "startDate": "2025-01-01",
  "endDate": "2025-01-31",
  "format": "PDF"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "reportId": "report_001",
    "reportType": "DSCSA_TRANSACTION_STATEMENT",
    "downloadUrl": "https://api.pharmatrace.com/downloads/report_001.pdf",
    "generatedAt": "2025-01-20T14:22:00Z",
    "expiresAt": "2025-01-27T14:22:00Z"
  }
}
```

---

## 29. GET BLOCKCHAIN ANCHOR PROOF
**What it does:** Get cryptographic proof that batch data is recorded on blockchain  
**Endpoint:** `GET /api/v1/audit-anchors/:batchId`  
**Who can use:** Authorized users  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "batchId": "batch_uuid_789",
    "merkleRoot": "0xabc123def456...",
    "blockNumber": 12345678,
    "transactionHash": "0x789def012abc...",
    "chainId": "polygon-mainnet",
    "anchoredAt": "2025-01-20T06:00:00Z",
    "merkleProof": ["0x...", "0x...", "0x..."],
    "verificationUrl": "https://polygonscan.com/tx/0x789def012abc..."
  }
}
```

---

# HEALTH & STATUS

## 30. HEALTH CHECK
**What it does:** Check if API is running and responsive  
**Endpoint:** `GET /api/v1/health`  
**Who can use:** Anyone (public)  
**No authentication required**

**Response (200):**
```json
{
  "success": true,
  "status": "HEALTHY",
  "timestamp": "2025-01-20T14:22:00Z",
  "version": "1.0.0",
  "uptime": 86400,
  "services": {
    "database": "CONNECTED",
    "redis": "CONNECTED",
    "messageQueue": "CONNECTED"
  }
}
```

---

## 31. API STATUS & METRICS
**What it does:** Get system performance metrics  
**Endpoint:** `GET /api/v1/status`  
**Who can use:** System admins  
**Headers Required:** `Authorization: Bearer <accessToken>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestsPerMinute": 1250,
    "averageResponseTime": 145,
    "errorRate": 0.15,
    "activeConnections": 342,
    "databaseQueryTime": 12,
    "cacheHitRate": 85.5
  }
}
```

---

## 32. GET API DOCUMENTATION
**What it does:** Retrieve OpenAPI/Swagger documentation for all endpoints  
**Endpoint:** `GET /api/v1/docs`  
**Who can use:** Anyone  
**No authentication required**

**Response (200):**
Returns OpenAPI 3.1 specification in JSON format

---

---

# REQUEST/RESPONSE STANDARDS

## Standard Success Response
```json
{
  "success": true,
  "data": { /* endpoint-specific data */ },
  "timestamp": "2025-01-20T14:22:00Z"
}
```

## Standard Error Response
```json
{
  "success": false,
  "error": "Human-readable error message",
  "errorCode": "ERROR_CODE_NAME",
  "timestamp": "2025-01-20T14:22:00Z"
}
```

## Common HTTP Status Codes
- `200 OK` - Request succeeded
- `201 CREATED` - New resource created
- `400 BAD_REQUEST` - Invalid request data
- `401 UNAUTHORIZED` - Missing or invalid authentication
- `403 FORBIDDEN` - User lacks permission
- `404 NOT_FOUND` - Resource not found
- `429 TOO_MANY_REQUESTS` - Rate limit exceeded
- `500 INTERNAL_SERVER_ERROR` - Server error

---

# AUTHENTICATION HEADERS

All protected endpoints require:
```
Authorization: Bearer <accessToken>
```

Example:
```
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsInJvbGUiOiJNQU5VRkFDVFVSRVIifQ.signature
```

---

# RATE LIMITING

- **Authenticated requests:** 100 requests/minute per user
- **QR verification (unauthenticated):** 10 requests/minute per IP
- **General unauthenticated:** 5 requests/minute per IP

Limit info returned in headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1642685400
```

---

# ERROR CODES

| Code | Meaning |
|------|---------|
| `INVALID_CREDENTIALS` | Login failed |
| `TOKEN_EXPIRED` | JWT expired |
| `BATCH_NOT_FOUND` | Batch ID doesn't exist |
| `INSUFFICIENT_PERMISSIONS` | User lacks required role |
| `DUPLICATE_BATCH_ID` | Batch number already exists |
| `CUSTODY_CHAIN_BROKEN` | Transfer sequence invalid |
| `ACTOR_LICENSE_EXPIRED` | Actor's license not valid |
| `QR_CODE_INVALID` | QR verification failed |
| `RATE_LIMIT_EXCEEDED` | Too many requests |

---

# ENVIRONMENT SETUP

Base URL for Production: `https://api.pharmatrace.com`  
Base URL for Staging: `https://staging-api.pharmatrace.com`  
Base URL for Local Development: `http://localhost:3000`

---

This documentation covers all 32 backend endpoints needed to run PharmaTrace.
For detailed Postman collection, see: `PHARMATRACE_API.postman_collection.json`
For GraphQL schema, see: `schema.graphql`

