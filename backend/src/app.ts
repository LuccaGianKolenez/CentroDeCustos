import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import centersRoutes from "./routes/centers.routes.js";
import itemsRoutes from "./routes/items.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import { notFound, errorHandler } from "./middlewares/errors.js";
import { authRequired } from "./middlewares/auth.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api/docs.json", (_req, res) => res.json(swaggerSpec));

app.use("/api/auth", authRoutes);
app.use("/api/users", authRequired, usersRoutes);
app.use("/api/centers", authRequired, centersRoutes);
app.use("/api/items", authRequired, itemsRoutes);
app.use("/api/dashboard", authRequired, dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
