import { Router } from "express";
import { authRequired } from "../middlewares/auth";
import * as ctrl from "../controllers/dashboard.controller";

const r = Router();
r.use(authRequired);

r.get("/summary", ctrl.summary);

export default r;
