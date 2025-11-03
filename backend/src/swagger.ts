import swaggerJSDoc from "swagger-jsdoc";

const schemaCenter = {
  type: "object",
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    type: { type: "string", enum: ["FIXO","VARIAVEL"] },
    monthlyBudget: { type: "number" },
    color: { type: "string" }
  }
};

const schemaItem = {
  type: "object",
  properties: {
    id: { type: "integer" },
    description: { type: "string" },
    value: { type: "number" },
    date: { type: "string", format: "date-time" },
    type: { type: "string", enum: ["DESPESA","RECEITA"] },
    centerId: { type: "integer" }
  }
};

const schemaCenterSummary = {
  type: "object",
  properties: {
    centerId: { type: "integer" },
    name: { type: "string" },
    color: { type: "string" },
    type: { type: "string" },
    monthlyBudget: { type: "number" },
    receitas: { type: "number" },
    despesas: { type: "number" },
    saldo: { type: "number" },
    budgetPercent: { type: "number" },
    restante: { type: "number" },
    status: { type: "string", enum: ["DENTRO_DO_ORCAMENTO","PERTO_DO_LIMITE","ESTOUROU_ORCAMENTO"] },
    alerta90: { type: "boolean" }
  }
};

const schemaDashboard = {
  type: "object",
  properties: {
    month: { type: "string" },
    totals: {
      type: "object",
      properties: {
        receitas: { type: "number" },
        despesas: { type: "number" },
        saldo: { type: "number" }
      }
    },
    health: {
      type: "object",
      properties: {
        value: { type: "number" },
        class: { type: "string", enum: ["SAUDAVEL","ATENCAO","CRITICO"] }
      }
    },
    projection: {
      type: "object",
      properties: {
        mediaSemanal: { type: "number" },
        projecaoDespesas: { type: "number" }
      }
    },
    centers: { type: "array", items: schemaCenterSummary },
    weekly: {
      type: "array",
      items: {
        type: "object",
        properties: {
          weekStart: { type: "string" },
          totalDespesas: { type: "number" }
        }
      }
    }
  }
};

const spec = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Centro de Custos API",
      version: "1.0.0",
      description: "API para gestão de centros de custo, itens financeiros e dashboard."
    },
    servers: [{ url: "http://localhost:3000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      },
      schemas: {
        Center: schemaCenter,
        Item: schemaItem,
        CenterSummary: schemaCenterSummary,
        DashboardSummary: schemaDashboard
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/api/auth/login": {
        post: {
          summary: "Login",
          requestBody: {
            required: true,
            content: { "application/json": { schema: { type: "object", properties: { email:{type:"string"}, password:{type:"string"} }, required:["email","password"] } } }
          },
          responses: {
            "200": { description: "OK - token", content: { "application/json": { schema: { type:"object", properties:{ token:{type:"string"}, user:{ type:"object" } } } } } },
            "401": { description: "Credenciais inválidas" }
          },
          security: []
        }
      },
      "/api/centers": {
        get: { summary: "Listar centros", responses: { "200": { description: "OK", content: { "application/json": { schema: { type:"array", items: { $ref:"#/components/schemas/Center" } } } } } } },
        post: {
          summary: "Criar centro",
          requestBody: { required: true, content: { "application/json": { schema: { $ref:"#/components/schemas/Center" } } } },
          responses: { "201": { description: "Criado" } }
        }
      },
      "/api/centers/{id}": {
        put: {
          summary: "Atualizar centro",
          parameters: [{ name:"id", in:"path", required:true, schema:{type:"integer"} }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref:"#/components/schemas/Center" } } } },
          responses: { "200": { description: "OK" } }
        },
        delete: {
          summary: "Remover centro",
          parameters: [{ name:"id", in:"path", required:true, schema:{type:"integer"} }],
          responses: { "204": { description: "No Content" } }
        }
      },
      "/api/items": {
        get: {
          summary: "Listar itens (filtra por mês e centro)",
          parameters: [
            { name:"month", in:"query", schema:{type:"string"}, description:"YYYY-MM" },
            { name:"centerId", in:"query", schema:{type:"integer"} }
          ],
          responses: { "200": { description: "OK", content: { "application/json": { schema: { type:"array", items: { $ref:"#/components/schemas/Item" } } } } } }
        },
        post: {
          summary: "Criar item",
          requestBody: { required: true, content: { "application/json": { schema: { $ref:"#/components/schemas/Item" } } } },
          responses: { "201": { description: "Criado" } }
        }
      },
      "/api/items/{id}": {
        put: {
          summary: "Atualizar item",
          parameters: [{ name:"id", in:"path", required:true, schema:{type:"integer"} }],
          requestBody: { required: true, content: { "application/json": { schema: { $ref:"#/components/schemas/Item" } } } },
          responses: { "200": { description: "OK" } }
        },
        delete: {
          summary: "Remover item",
          parameters: [{ name:"id", in:"path", required:true, schema:{type:"integer"} }],
          responses: { "204": { description: "No Content" } }
        }
      },
      "/api/dashboard/summary": {
        get: {
          summary: "Resumo do dashboard",
          parameters: [
            { name:"month", in:"query", schema:{type:"string"}, description:"YYYY-MM" },
            { name:"centerId", in:"query", schema:{type:"integer"} }
          ],
          responses: { "200": { description:"OK", content: { "application/json": { schema: { $ref:"#/components/schemas/DashboardSummary" } } } } }
        }
      }
    }
  },
  apis: []
};

const swaggerSpec = swaggerJSDoc(spec as any);
export default swaggerSpec;
