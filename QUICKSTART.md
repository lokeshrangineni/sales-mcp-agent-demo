# Quick Start Guide

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env.local` file:

```env
LLM_SERVICE_URL=https://your-llm-service.openshift.example.com/v1
LLM_SERVICE_TOKEN=your-token-here
```

**Note:** The LLM service should be OpenAI-compatible API endpoint. The URL should point to the `/v1` endpoint (e.g., `https://your-service.com/v1`).

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing the Chat Interface

Try these example queries:

- "Show me all products"
- "Get products in the electronics category"
- "What categories are available?"
- "Show me product with ID 1"
- "Get cart for user 1"

The chat will automatically:
- Call the appropriate FakeStore API endpoints
- Display products in a visual grid
- Show charts for price comparisons
- Display category selectors for easy navigation

## OpenShift Deployment

### Prerequisites

- OpenShift CLI (`oc`) installed
- Access to OpenShift cluster
- Docker installed (optional, for local builds)

### Step 1: Create Secret

```bash
oc create secret generic llm-service-secret \
  --from-literal=url='https://your-llm-service.openshift.example.com/v1' \
  --from-literal=token='your-token-here'
```

### Step 2: Build and Deploy

**Option A: Using Docker (if available)**

```bash
cd openshift
./deploy.sh your-project-name
```

**Option B: Using OpenShift BuildConfig**

```bash
# Create project
oc new-project sales-mcp-demo

# Create build config
oc new-build --name=sales-mcp-agent-demo --strategy=docker --binary=true

# Start build
oc start-build sales-mcp-agent-demo --from-dir=.. --follow

# Apply deployment
oc apply -f deployment.yaml

# Wait for rollout
oc rollout status deployment/sales-mcp-agent-demo
```

### Step 3: Access Application

```bash
oc get route sales-mcp-agent-demo
```

## Troubleshooting

### LLM Service Connection Issues

- Verify the URL includes `/v1` endpoint
- Check that the token is valid
- Ensure network connectivity from OpenShift cluster to LLM service
- Check service logs: `oc logs -f deployment/sales-mcp-agent-demo`

### Build Issues

- Ensure Node.js 20+ is available in build environment
- Check Dockerfile syntax
- Verify all dependencies are listed in package.json

### Runtime Issues

- Check pod logs: `oc logs -f deployment/sales-mcp-agent-demo`
- Verify environment variables: `oc get deployment sales-mcp-agent-demo -o yaml`
- Check resource limits if pods are being killed

## Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Next.js App    │
│  (Chat UI)      │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  /api/chat      │
│  (Vercel AI SDK)│
└──────┬──────────┘
       │
       ├──► LLM Service (OpenShift)
       │
       └──► FakeStore API
            (via tools)
```

## Features

- ✅ Chat interface with streaming responses
- ✅ Embedded UI components (charts, product lists, selectors)
- ✅ Tool-based API integration with FakeStore
- ✅ OpenShift deployment ready
- ✅ Docker containerization
- ✅ Environment-based configuration
