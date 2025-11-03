import { Router } from "express";
import centers from "../routes/centers.routes.js";
import items from "../routes/items.routes.js";
import dashboard from "../routes/dashboard.routes.js";
import reports from "../routes/reports.routes.js";

const router = Router();
router.use("/centers", centers);
router.use("/items", items);
router.use("/dashboard", dashboard);
router.use("/reports", reports);

export default router;
