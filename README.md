# Sales MCP Agent Demo

A Next.js chat application with Vercel AI SDK that integrates with an MCP server for FakeStore API sales data. The application includes embedded UI components for graphical input and visualization.

## Features

- 🤖 Chat interface powered by Vercel AI SDK
- 📊 Embedded UI components (charts, product lists, category selectors)
- 🔌 MCP server integration with FakeStore API
- 🚀 OpenShift deployment ready
- 🎨 Modern, responsive UI

## Prerequisites

- Node.js 20+
- npm or yarn
- OpenShift cluster access (for deployment)
- LLM service URL and token (for chat functionality)

## Local Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Environment Variables

Create a `.env.local` file in the root directory:

```env
LLM_SERVICE_URL=https://your-llm-service-url.openshift.example.com/v1
LLM_SERVICE_TOKEN=your-llm-service-token
LLM_MODEL_NAME=gpt-4  # Optional, defaults to 'gpt-4'
```

**Note:** The `LLM_SERVICE_URL` should point to an OpenAI-compatible API endpoint (typically includes `/v1`).

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 4. Run MCP Server (Optional - for testing)

```bash
npm run mcp-server
```

## Available Tools

The chat interface supports the following tools for interacting with FakeStore API:

- `get_products` - Get all products (with optional limit and sort)
- `get_product` - Get a specific product by ID
- `get_categories` - Get all product categories
- `get_products_by_category` - Get products filtered by category
- `get_cart` - Get shopping cart data for a user
- `get_user` - Get user information

## OpenShift Deployment

### 1. Build Docker Image

```bash
docker build -t sales-mcp-agent-demo:latest .
```

### 2. Tag and Push to OpenShift Registry

```bash
# Login to OpenShift
oc login https://your-openshift-cluster.com

# Create a new project (if needed)
oc new-project sales-mcp-demo

# Tag the image
docker tag sales-mcp-agent-demo:latest <registry-url>/sales-mcp-agent-demo:latest

# Push to registry
docker push <registry-url>/sales-mcp-agent-demo:latest
```

### 3. Create Secret for LLM Service

```bash
# Edit the secret template
cp openshift/secret-template.yaml openshift/secret.yaml
# Edit openshift/secret.yaml with your actual values

# Create the secret
oc create -f openshift/secret.yaml
```

Or create directly:

```bash
oc create secret generic llm-service-secret \
  --from-literal=url='YOUR_LLM_SERVICE_URL' \
  --from-literal=token='YOUR_LLM_SERVICE_TOKEN'
```

### 4. Deploy Application

```bash
# Update the image reference in deployment.yaml if needed
oc apply -f openshift/deployment.yaml
```

### 5. Access the Application

After deployment, get the route URL:

```bash
oc get route sales-mcp-agent-demo
```

## Project Structure

```
sales-mcp-agent-demo/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts          # Chat API route with LLM integration
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Main page
│   └── globals.css                # Global styles
├── components/
│   ├── Chat.tsx                   # Main chat component
│   ├── ProductChart.tsx           # Chart visualization component
│   ├── ProductList.tsx            # Product list component
│   └── CategorySelector.tsx       # Category selector component
├── mcp-server/
│   └── index.js                   # MCP server implementation
├── openshift/
│   ├── deployment.yaml            # OpenShift deployment config
│   └── secret-template.yaml       # Secret template
├── Dockerfile                     # Docker build file
├── package.json                   # Dependencies
└── README.md                      # This file
```

## Environment Variables

- `LLM_SERVICE_URL` - URL of the LLM service on OpenShift cluster (should include `/v1` endpoint)
- `LLM_SERVICE_TOKEN` - Authentication token for the LLM service
- `LLM_MODEL_NAME` - Model name to use (optional, defaults to 'gpt-4')
- `NODE_ENV` - Node environment (production/development)

## Troubleshooting

### MCP Server Issues

If the MCP server fails, the API route will fall back to direct FakeStore API calls.

### LLM Service Connection

Ensure that:
- The LLM service URL is accessible from the OpenShift cluster
- The token is valid and has proper permissions
- Network policies allow communication between pods

### Build Issues

If you encounter build issues:
- Ensure Node.js 20+ is installed
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check that all environment variables are set correctly

## License

MIT
