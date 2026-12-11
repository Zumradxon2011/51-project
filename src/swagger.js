const path = require("path");
const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "CineBook API",
      version: "1.0.0",
      description: "Kinoteatr joylarini band qilish API hujjatlari"
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  // Absolute path so the spec builds from any working directory (e.g. the MCP
  // server). Glob needs forward slashes, so normalize Windows backslashes.
  apis: [path.join(__dirname, "routes", "*.js").replace(/\\/g, "/")]
};

module.exports = swaggerJSDoc(options);