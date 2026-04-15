const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'PrimeTrade API',
            version: '1.0.0',
            description: `
## PrimeTrade REST API

A scalable REST API with JWT authentication, role-based access control, and full CRUD operations.

### Authentication
This API uses JWT (JSON Web Token) bearer authentication. 
After login, include the token in the Authorization header:
\`\`\`
Authorization: Bearer <your_token>
\`\`\`

### Roles
- **user** – Standard user, can manage their own tasks
- **admin** – Full access, can manage all users and tasks
      `,
            contact: {
                name: 'PrimeTrade API Support',
                email: 'support@primetrade.ai',
            },
        },
        servers: [
            { url: 'http://localhost:5000/api/v1', description: 'Development server' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '60d0fe4f5311236168a109ca' },
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', example: 'john@example.com' },
                        role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                Task: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string', example: '60d0fe4f5311236168a109cb' },
                        title: { type: 'string', example: 'Build REST API' },
                        description: { type: 'string', example: 'Design and implement scalable REST API' },
                        status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'todo' },
                        priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
                        dueDate: { type: 'string', format: 'date-time' },
                        owner: { type: 'string', example: '60d0fe4f5311236168a109ca' },
                        createdAt: { type: 'string', format: 'date-time' },
                    },
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Error message' },
                        errors: { type: 'array', items: { type: 'object' } },
                    },
                },
                AuthResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string', example: 'Login successful' },
                        data: {
                            type: 'object',
                            properties: {
                                user: { $ref: '#/components/schemas/User' },
                                token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
                                refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
                            },
                        },
                    },
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./src/routes/**/*.js'],
};

module.exports = swaggerJsdoc(options);
