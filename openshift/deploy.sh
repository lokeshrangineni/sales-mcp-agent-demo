#!/bin/bash

# OpenShift Deployment Script for Sales MCP Agent Demo
# Usage: ./deploy.sh [project-name]

set -e

PROJECT_NAME=${1:-sales-mcp-demo}
APP_NAME="sales-mcp-agent-demo"
IMAGE_TAG="latest"

echo "🚀 Deploying Sales MCP Agent Demo to OpenShift"
echo "Project: $PROJECT_NAME"
echo "App: $APP_NAME"

# Check if oc is installed
if ! command -v oc &> /dev/null; then
    echo "❌ Error: oc (OpenShift CLI) is not installed"
    exit 1
fi

# Login check
if ! oc whoami &> /dev/null; then
    echo "⚠️  Not logged in to OpenShift. Please run: oc login"
    exit 1
fi

# Create or switch to project
echo "📦 Creating/selecting project: $PROJECT_NAME"
oc new-project $PROJECT_NAME 2>/dev/null || oc project $PROJECT_NAME

# Check if secret exists
if ! oc get secret llm-service-secret &> /dev/null; then
    echo "⚠️  Secret 'llm-service-secret' not found!"
    echo "Please create it using:"
    echo "  oc create secret generic llm-service-secret \\"
    echo "    --from-literal=url='YOUR_LLM_SERVICE_URL' \\"
    echo "    --from-literal=token='YOUR_LLM_SERVICE_TOKEN'"
    exit 1
fi

# Build Docker image (if Docker is available)
if command -v docker &> /dev/null; then
    echo "🐳 Building Docker image..."
    docker build -t $APP_NAME:$IMAGE_TAG .
    
    # Get OpenShift registry
    REGISTRY=$(oc registry info)
    IMAGE_NAME="$REGISTRY/$PROJECT_NAME/$APP_NAME:$IMAGE_TAG"
    
    echo "📤 Tagging and pushing image to OpenShift registry..."
    docker tag $APP_NAME:$IMAGE_TAG $IMAGE_NAME
    docker push $IMAGE_NAME
    
    # Update deployment.yaml with the correct image
    sed -i.bak "s|image:.*|image: $IMAGE_NAME|" deployment.yaml
else
    echo "⚠️  Docker not found. Using BuildConfig instead..."
    oc new-build --name=$APP_NAME --strategy=docker --binary=true
    oc start-build $APP_NAME --from-dir=. --follow
    IMAGE_NAME="$APP_NAME:latest"
fi

# Apply deployment
echo "📋 Applying deployment configuration..."
oc apply -f deployment.yaml

# Wait for deployment
echo "⏳ Waiting for deployment to be ready..."
oc rollout status deployment/$APP_NAME --timeout=5m

# Get route
echo "✅ Deployment complete!"
echo ""
echo "📍 Application URL:"
oc get route $APP_NAME -o jsonpath='{.spec.host}' && echo ""
