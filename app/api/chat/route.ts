import { openai } from '@ai-sdk/openai'
import { streamText, tool } from 'ai'
import { z } from 'zod'

// Direct API calls to FakeStore API
async function fetchFakeStoreData(endpoint: string): Promise<any> {
  const response = await fetch(`https://fakestoreapi.com${endpoint}`)
  if (!response.ok) {
    throw new Error(`FakeStore API error: ${response.statusText}`)
  }
  return response.json()
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    // Get LLM service URL and token from environment
    const llmServiceUrl = process.env.LLM_SERVICE_URL
    const llmServiceToken = process.env.LLM_SERVICE_TOKEN

    if (!llmServiceUrl || !llmServiceToken) {
      throw new Error('LLM_SERVICE_URL and LLM_SERVICE_TOKEN must be set')
    }

    // Create OpenAI-compatible client pointing to your OpenShift LLM service
    const customOpenAI = openai({
      baseURL: llmServiceUrl,
      apiKey: llmServiceToken,
    })

    // Get model name from environment or use default
    const modelName = process.env.LLM_MODEL_NAME || 'gpt-4'

    const result = await streamText({
      model: customOpenAI(modelName),
      messages,
      tools: {
        get_products: tool({
          description: 'Get all products from FakeStore API',
          parameters: z.object({
            limit: z.number().optional(),
            sort: z.enum(['asc', 'desc']).optional(),
          }),
          execute: async ({ limit, sort }) => {
            try {
              let endpoint = '/products'
              const params = new URLSearchParams()
              if (limit) params.append('limit', limit.toString())
              if (sort) params.append('sort', sort)
              if (params.toString()) endpoint += `?${params.toString()}`

              const products = await fetchFakeStoreData(endpoint)
              
              // Prepare chart data
              const chartData = products.slice(0, 10).map((p: any) => ({
                name: p.title.substring(0, 20) + '...',
                price: p.price,
              }))

              return {
                products,
                chartData,
                message: `Retrieved ${products.length} products`,
              }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
        get_product: tool({
          description: 'Get a specific product by ID',
          parameters: z.object({
            id: z.number(),
          }),
          execute: async ({ id }) => {
            try {
              const product = await fetchFakeStoreData(`/products/${id}`)
              return { product, message: `Retrieved product ${id}` }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
        get_categories: tool({
          description: 'Get all product categories',
          parameters: z.object({}),
          execute: async () => {
            try {
              const categories = await fetchFakeStoreData('/products/categories')
              return { categories, message: `Retrieved ${categories.length} categories` }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
        get_products_by_category: tool({
          description: 'Get products filtered by category',
          parameters: z.object({
            category: z.string(),
          }),
          execute: async ({ category }) => {
            try {
              const products = await fetchFakeStoreData(`/products/category/${category}`)
              const chartData = products.slice(0, 10).map((p: any) => ({
                name: p.title.substring(0, 20) + '...',
                price: p.price,
              }))
              return {
                products,
                chartData,
                message: `Retrieved ${products.length} products in ${category} category`,
              }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
        get_cart: tool({
          description: 'Get shopping cart data for a user',
          parameters: z.object({
            userId: z.number(),
          }),
          execute: async ({ userId }) => {
            try {
              const cart = await fetchFakeStoreData(`/carts/user/${userId}`)
              return { cart, message: `Retrieved cart for user ${userId}` }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
        get_user: tool({
          description: 'Get user information',
          parameters: z.object({
            userId: z.number(),
          }),
          execute: async ({ userId }) => {
            try {
              const user = await fetchFakeStoreData(`/users/${userId}`)
              return { user, message: `Retrieved user ${userId}` }
            } catch (error: any) {
              return { error: error.message }
            }
          },
        }),
      },
      maxSteps: 5,
    })

    return result.toDataStreamResponse()
  } catch (error: any) {
    console.error('Chat API error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
