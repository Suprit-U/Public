# Role-Based Authentication System

## Complete Setup & Deployment Guide

## Overview
A role-based OAuth PKCE authentication system with Zitadel integration, featuring country-based access control, role validation, and AI-powered security analysis.

---

## Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Bun runtime installed ([install guide](https://bun.sh/docs/installation))
- Zitadel instance running

### Installation & Running

```bash
# 1. Clone and navigate to project
cd /path/to/project

# 2. Start Docker services (Zitadel, Ollama, etc.)
docker compose up -d

# 3. Install dependencies
bun install

# 4. Configure your Zitadel credentials (see Configuration section)

# 5. Run the server
bun run server.ts
```

The application will be available at `http://localhost:3000`

---

## Configuration

### Zitadel OAuth Setup

Update your `server.ts` or create a `.env` file with your Zitadel credentials:

```typescript
// server.ts - OAuth Configuration
const config = {
  clientId: "YOUR_CLIENT_ID",  // From Zitadel Console
  discoveryEndpoint: "YOUR_ZITADEL_DOMAIN/.well-known/openid-configuration",
  redirectUri: "http://localhost:3000/callback",
  scope: "openid profile email urn:zitadel:iam:org:project:roles"
};
```

### Environment Variables (Alternative)

Create a `.env` file in the project root:

```env
# Zitadel Configuration
ZITADEL_CLIENT_ID=your_client_id_here
ZITADEL_DISCOVERY_URL=https://your-zitadel-domain/.well-known/openid-configuration
REDIRECT_URI=http://localhost:3000/callback

# Server Configuration
PORT=3000
NODE_ENV=development

# Ollama Configuration (Optional)
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=tinydolphin
```

### Finding Your Zitadel Credentials

1. **Client ID**: 
   - Go to Zitadel Console → Projects → Your Project → Applications
   - Select your application → Copy the Client ID

2. **Discovery Endpoint**:
   - Format: `https://{your-zitadel-instance}/.well-known/openid-configuration`
   - Example: `https://localhost:8080/.well-known/openid-configuration`

---

## Docker Setup

### docker-compose.yml

```yaml
version: '3.8'

services:
  zitadel:
    image: ghcr.io/zitadel/zitadel:latest
    command: start-from-init --masterkey "MasterkeyNeedsToHave32Characters" --tlsMode disabled
    environment:
      - ZITADEL_DATABASE_COCKROACH_HOST=crdb
      - ZITADEL_EXTERNALSECURE=false
      - ZITADEL_EXTERNALPORT=8080
      - ZITADEL_EXTERNALDOMAIN=localhost
    depends_on:
      crdb:
        condition: service_healthy
    ports:
      - "8080:8080"
    networks:
      - auth-network

  crdb:
    image: cockroachdb/cockroach:latest
    command: start-single-node --insecure
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health?ready=1"]
      interval: 10s
      timeout: 30s
      retries: 5
      start_period: 20s
    ports:
      - "26257:26257"
      - "9090:8080"
    networks:
      - auth-network

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama-data:/root/.ollama
    networks:
      - auth-network

networks:
  auth-network:
    driver: bridge

volumes:
  ollama-data:
```

### Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop services
docker compose down

# Restart specific service
docker compose restart zitadel

# Pull Ollama model (after container is running)
docker exec -it <ollama-container-id> ollama pull tinydolphin
```

---

## Features Implemented

### 1. Role-Based Application Selection
- **Initial Screen**: Users select their application type (Admin/Manager/User)
- **Visual Design**: Card-based selection with icons and descriptions
- **Data Attributes**: All buttons include `data-testid` for testing

### 2. Authentication Flow
1. User selects role-based application
2. Login with Zitadel OAuth PKCE
3. Country validation (India only)
4. Role matching validation (user's actual role must match selected app)
5. Logging of all authentication attempts
6. Display appropriate role-specific dashboard

### 3. Access Control Logic

#### Country Restriction
- Only India is allowed
- Other countries receive denial message with country name
- All attempts logged with status "denied_country"

#### Role Validation
- User's Zitadel roles must match selected application
- Mismatch results in access denial
- Logged with status "denied_role"

### 4. Role-Specific Dashboards

#### User Dashboard
- Greeting: "Hi [name], welcome"
- Access Token display
- ID Token display
- Decoded Claims
- User Roles
- Login Details (prominently displayed):
  - Login Time
  - Username
  - IP Address
  - Location

#### Manager Dashboard
- Greeting: "Hi [name], welcome"
- All User features (tokens, claims, roles, login details)
- **Additional Feature**: User List Table
  - Shows users with User/Manager roles (excludes Admins)
  - Displays: Username, User ID, Role, Last Login, Country
  - Read-only view

#### Admin Dashboard
- Greeting: "Hi Admin [name]"
- All authentication details (tokens, claims, roles, login details)
- **Stats Cards** (4 metrics):
  - Total Logins Today
  - High Risk Logins Today
  - Average Risk Score
  - Logins Outside Business Hours
- **Authentication Logs Table**:
  - All user authentication events
  - Columns: Timestamp, Username, Role, Login Time, Country, Risk Score, Status
  - Color-coded risk badges (Low/Medium/High)
  - Status badges (Success/Denied)
- **AI Security Analysis**:
  - Powered by Ollama (tinydolphin model)
  - 5-point security assessment
  - Fallback to rule-based analysis if Ollama unavailable

### 5. Risk Score System

#### Risk Calculation Logic
| Condition | Risk Points |
|-----------|-------------|
| Business Hours (8 AM - 5 PM IST) | +5 |
| Outside Business Hours | +20 |
| Unusual Hours (2-5 AM IST) | +40 |
| Admin Privileges | +15 |
| Outside India | +35 |
| No Roles Assigned | +10 |

#### Risk Display
| Risk Level | Score Range | Badge Color |
|------------|-------------|-------------|
| Low | < 30 | 🟢 Green |
| Medium | 30-59 | 🟡 Yellow |
| High | ≥ 60 | 🔴 Red |

### 6. Logging System
- **Storage**: File-based JSON (`/app/auth_logs.json`)
- **Persistence**: Survives server restarts
- **Log Entry Fields**:
  - Username
  - User ID
  - Roles (array)
  - Login Time
  - Country
  - IP Address
  - Status (success/denied_country/denied_role)
  - Timestamp
  - Risk Score (for successful logins)
  - Risk Factors (array)
  - Reason (for denials)

---

## API Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/log-auth` | Log authentication events | All |
| GET | `/admin/logs` | Retrieve all auth logs | Admin |
| GET | `/manager/users` | List non-admin users | Manager |
| GET | `/admin/stats` | Today's statistics | Admin |
| POST | `/analyze` | AI security analysis | Admin |

### Endpoint Details

#### POST /log-auth
```json
// Request
{
  "username": "john.doe",
  "userId": "user-123",
  "roles": ["user"],
  "country": "India",
  "ipAddress": "192.168.1.1"
}

// Response
{
  "success": true,
  "logEntry": {
    "username": "john.doe",
    "riskScore": 25,
    "riskFactors": ["business_hours"],
    "status": "success"
  }
}
```

#### GET /admin/stats
```json
// Response
{
  "totalLoginsToday": 45,
  "highRiskLogins": 3,
  "averageRiskScore": 28.5,
  "outsideBusinessHours": 12
}
```

---

## File Structure

```
/app/
├── server.ts              # Backend server with all endpoints
├── package.json           # Dependencies and scripts
├── bun.lockb             # Bun lock file
├── .env                  # Environment variables (create this)
├── auth_logs.json        # Authentication logs storage
├── docker-compose.yml    # Docker services configuration
├── public/
│   ├── index.html        # Main HTML with all dashboards
│   ├── app.js            # Frontend JavaScript logic
│   └── styles.css        # Modern styling
└── README.md             # This file
```

---

## package.json

```json
{
  "name": "role-based-auth-system",
  "version": "1.0.0",
  "scripts": {
    "start": "bun run server.ts",
    "dev": "bun --watch run server.ts",
    "docker:up": "docker compose up -d",
    "docker:down": "docker compose down",
    "docker:logs": "docker compose logs -f"
  },
  "dependencies": {
    "jose": "^5.2.0"
  },
  "devDependencies": {
    "@types/bun": "latest",
    "typescript": "^5.0.0"
  }
}
```

---

## Testing

### Manual Testing Checklist
- ✅ Home page rendering
- ✅ Static asset serving
- ✅ Authentication logging
- ✅ Risk score calculation (IST timezone)
- ✅ Admin logs retrieval
- ✅ Manager users list
- ✅ Admin statistics
- ✅ AI analysis (with fallback)
- ✅ Multiple risk scenarios
- ✅ UI element presence

### Data-testid Attributes
38 `data-testid` attributes are included throughout the application for automated testing.

---

## Troubleshooting

### Common Issues

**Zitadel Connection Failed**
```bash
# Check if Zitadel is running
docker compose ps
docker compose logs zitadel
```

**Ollama Model Not Found**
```bash
# Pull the model manually
docker exec -it <ollama-container> ollama pull tinydolphin
```

**Port Already in Use**
```bash
# Find and kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

**CORS Issues**
- Ensure `ZITADEL_EXTERNALDOMAIN` matches your access URL
- Check redirect URI configuration in Zitadel Console

---

## Security Features
1. ✅ Country-based access control
2. ✅ Role validation
3. ✅ Risk score calculation with time-based logic
4. ✅ Comprehensive audit logging
5. ✅ AI-powered anomaly detection
6. ✅ IP tracking and geolocation

---

## Production Deployment Checklist

- [ ] Replace file-based storage with database (MongoDB/PostgreSQL)
- [ ] Add authentication middleware for API endpoints
- [ ] Implement rate limiting
- [ ] Add log rotation/archival
- [ ] Set up Ollama in production
- [ ] Configure proper CORS policies
- [ ] Add comprehensive error logging
- [ ] Implement session management
- [ ] Add data export features for admins
- [ ] Implement log search/filtering functionality
- [ ] Set up HTTPS/TLS
- [ ] Configure proper secrets management
- [ ] Set up monitoring and alerting

---

## Support

For issues and questions:
1. Check the Troubleshooting section above
2. Review Zitadel documentation: https://zitadel.com/docs
3. Check Bun documentation: https://bun.sh/docs
