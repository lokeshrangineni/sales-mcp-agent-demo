'use client'

import { useChat } from 'ai/react'
import { useState, useMemo } from 'react'
import { ProductChart } from './ProductChart'
import { CategorySelector } from './CategorySelector'
import { ProductList } from './ProductList'

export function Chat() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
  })
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Extract tool results from messages
  const toolResults = useMemo(() => {
    const results: any = {}
    messages.forEach((message) => {
      if (message.toolInvocations) {
        message.toolInvocations.forEach((invocation: any) => {
          if (invocation.state === 'result' && invocation.result) {
            try {
              const result = typeof invocation.result === 'string' 
                ? JSON.parse(invocation.result) 
                : invocation.result
              Object.assign(results, result)
            } catch (e) {
              // If result is not JSON, keep as is
              results[invocation.toolName] = invocation.result
            }
          }
        })
      }
    })
    return results
  }, [messages])

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] max-w-5xl w-full">
      <div className="flex-1 overflow-y-auto mb-4 p-4 border rounded-lg bg-white dark:bg-gray-800">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <p className="text-lg mb-2">Welcome to Sales MCP Agent Demo</p>
              <p className="text-sm">
                Ask me about products, categories, or sales data from FakeStore API.
                <br />
                Try: &quot;Show me all products&quot; or &quot;Get products in electronics category&quot;
              </p>
            </div>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
                {message.role === 'assistant' && (
                  <div className="mt-4">
                    {/* Check tool results from current message or accumulated results */}
                    {(() => {
                      let displayData: any = {}
                      
                      // Check if message has tool invocations
                      if (message.toolInvocations) {
                        message.toolInvocations.forEach((invocation: any) => {
                          if (invocation.state === 'result' && invocation.result) {
                            try {
                              const result = typeof invocation.result === 'string' 
                                ? JSON.parse(invocation.result) 
                                : invocation.result
                              if (result.products) displayData.products = result.products
                              if (result.chartData) displayData.chartData = result.chartData
                              if (result.categories) displayData.categories = result.categories
                            } catch (e) {
                              // Ignore parse errors
                            }
                          }
                        })
                      }
                      
                      // Fallback to accumulated tool results
                      if (!displayData.products && toolResults.products) displayData.products = toolResults.products
                      if (!displayData.chartData && toolResults.chartData) displayData.chartData = toolResults.chartData
                      if (!displayData.categories && toolResults.categories) displayData.categories = toolResults.categories
                      
                      return (
                        <>
                          {displayData.chartData && (
                            <ProductChart data={displayData.chartData} />
                          )}
                          {displayData.products && (
                            <ProductList products={displayData.products} />
                          )}
                          {displayData.categories && (
                            <CategorySelector
                              categories={displayData.categories}
                              onSelect={setSelectedCategory}
                            />
                          )}
                        </>
                      )
                    })()}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-200 dark:bg-gray-700 rounded-lg p-3">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask about products, categories, or sales data..."
          className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  )
}
