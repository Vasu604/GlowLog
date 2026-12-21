export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'GlowLog API',
    version: '0.1.0',
    description:
      'GlowLog wellness API. This service does not provide medical diagnosis or treatment advice.',
  },
  servers: [{ url: '/api/v1' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: {},
              requestId: { type: 'string' },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        responses: { '200': { description: 'Service is healthy' } },
      },
    },
    '/auth/register': {
      post: {
        summary: 'Register a new account',
        responses: {
          '201': { description: 'Account created' },
          '400': { description: 'Validation error' },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Login',
        responses: {
          '200': { description: 'Authenticated' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        summary: 'Rotate refresh token and issue a new access token',
        responses: {
          '200': { description: 'Tokens rotated' },
          '401': { description: 'Invalid refresh token' },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Revoke a refresh token',
        responses: { '200': { description: 'Logged out' } },
      },
    },
    '/consent': { post: { summary: 'Store photo consent and disclaimer' } },
    '/concerns': { post: { summary: 'Save skin concerns' } },
    '/ingredients/analyze': { post: { summary: 'Analyze an ingredient list' } },
    '/breakouts': { post: { summary: 'Log a breakout and possible triggers' } },
    '/habits': { post: { summary: 'Upsert a daily habit log' } },
    '/shelf': { post: { summary: 'Add a scanned product to the user shelf' } },
  },
} as const;
