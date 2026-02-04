# Environment Setup

## Local Development

Create a `.env.local` file in the root directory with the following content:

```env
# LLM Service Configuration
# Note: Use base URL up to /v1 (the OpenAI SDK will append /chat/completions automatically)
# If your full URL is: https://your-service.com/v1/chat/completions
# Use only: https://your-service.com/v1
LLM_SERVICE_URL=https://your-llm-service-url.openshift.example.com/v1
LLM_SERVICE_TOKEN=your-llm-service-token-here

# Optional: Model name (defaults to 'gpt-4' if not specified)
# LLM_MODEL_NAME=llama-3-70b-instruct

# Node Environment
NODE_ENV=development
```

## OpenShift Deployment

The secret template in `openshift/secret-template.yaml` needs to be configured with your LLM service credentials.

To create the secret in OpenShift:

**Option 1: Edit and apply the template**

1. Edit `openshift/secret-template.yaml` and replace the placeholder values
2. Apply it:
```bash
oc create -f openshift/secret-template.yaml
```

**Option 2: Create directly from command line**

```bash
oc create secret generic llm-service-secret \
  --from-literal=url='https://your-llm-service-url.openshift.example.com/v1' \
  --from-literal=token='your-token-here'
```

## Important Notes

1. **URL Format**: The OpenAI SDK expects the base URL up to `/v1`. It will automatically append `/chat/completions` when making requests. So if your full URL is:
   ```
   https://...openshift.com/v1/chat/completions
   ```
   Use only:
   ```
   https://...openshift.com/v1
   ```

2. **Model Name**: The default model name is `gpt-4`. If your LLM service uses a different model name (like `llama-3-70b-instruct`), you can set `LLM_MODEL_NAME` environment variable or update the deployment YAML.
