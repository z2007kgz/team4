import swaggerJSDoc from 'swagger-jsdoc'

export function buildOpenApiSpec() {
  return swaggerJSDoc({
    definition: {
      openapi: '3.0.3',
      info: {
        title: 'Warehouse & Procurement Management API',
        version: '1.0.0',
      },
      servers: [{ url: 'http://localhost:4000' }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    apis: ['src/routes/*.js', 'src/routes/**/*.js'],
  })
}

