#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const FAKE_STORE_API_BASE = 'https://fakestoreapi.com';

class FakeStoreMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'fakestore-sales-mcp-server',
        version: '0.1.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
    this.transport = new StdioServerTransport();
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'get_products',
          description: 'Get all products from the FakeStore API',
          inputSchema: {
            type: 'object',
            properties: {
              limit: {
                type: 'number',
                description: 'Limit the number of products returned',
              },
              sort: {
                type: 'string',
                description: 'Sort order: asc or desc',
                enum: ['asc', 'desc'],
              },
            },
          },
        },
        {
          name: 'get_product',
          description: 'Get a specific product by ID',
          inputSchema: {
            type: 'object',
            properties: {
              id: {
                type: 'number',
                description: 'Product ID',
              },
            },
            required: ['id'],
          },
        },
        {
          name: 'get_categories',
          description: 'Get all product categories',
          inputSchema: {
            type: 'object',
            properties: {},
          },
        },
        {
          name: 'get_products_by_category',
          description: 'Get products filtered by category',
          inputSchema: {
            type: 'object',
            properties: {
              category: {
                type: 'string',
                description: 'Product category',
              },
            },
            required: ['category'],
          },
        },
        {
          name: 'get_cart',
          description: 'Get shopping cart data',
          inputSchema: {
            type: 'object',
            properties: {
              userId: {
                type: 'number',
                description: 'User ID for the cart',
              },
            },
            required: ['userId'],
          },
        },
        {
          name: 'get_user',
          description: 'Get user information',
          inputSchema: {
            type: 'object',
            properties: {
              userId: {
                type: 'number',
                description: 'User ID',
              },
            },
            required: ['userId'],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'get_products': {
            const limit = args?.limit || '';
            const sort = args?.sort || '';
            const url = `${FAKE_STORE_API_BASE}/products${limit ? `?limit=${limit}` : ''}${sort ? `${limit ? '&' : '?'}sort=${sort}` : ''}`;
            const response = await fetch(url);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          case 'get_product': {
            const { id } = args;
            const response = await fetch(`${FAKE_STORE_API_BASE}/products/${id}`);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          case 'get_categories': {
            const response = await fetch(`${FAKE_STORE_API_BASE}/products/categories`);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          case 'get_products_by_category': {
            const { category } = args;
            const response = await fetch(`${FAKE_STORE_API_BASE}/products/category/${category}`);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          case 'get_cart': {
            const { userId } = args;
            const response = await fetch(`${FAKE_STORE_API_BASE}/carts/user/${userId}`);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          case 'get_user': {
            const { userId } = args;
            const response = await fetch(`${FAKE_STORE_API_BASE}/users/${userId}`);
            const data = await response.json();
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(data, null, 2),
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run() {
    await this.server.connect(this.transport);
    console.error('FakeStore MCP Server running on stdio');
  }
}

const server = new FakeStoreMCPServer();
server.run().catch(console.error);
