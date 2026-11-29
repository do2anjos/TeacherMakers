const path = require('path');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TeacherMakers API',
      version: '1.0.0',
      description: 'Documentação interativa da API da plataforma TeacherMakers',
    },
    servers: [
      {
        url: 'http://localhost:5000/api',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Relativo ao cwd mas derivado de __dirname: as anotações @openapi são
  // encontradas tanto em `cd Back && npm start` quanto em testes/scripts
  // iniciados na raiz do repositório. Barras '/' são obrigatórias no Windows
  // (o glob usado pelo swagger-jsdoc não resolve caminhos absolutos com unidade).
  apis: [path.relative(process.cwd(), path.join(__dirname, '..', 'routes', '*.js')).replace(/\\/g, '/')],
};

const specs = swaggerJsDoc(options);

module.exports = {
  swaggerUi,
  specs,
};
