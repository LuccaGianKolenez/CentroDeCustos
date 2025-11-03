import { Router } from "express";
import { authRequired } from "../middlewares/auth";
import * as ctrl from "../controllers/items.controller";

const r = Router();
r.use(authRequired);

r.get("/", ctrl.list);
r.get("/:id", ctrl.get);
r.post("/", ctrl.create);
r.put("/:id", ctrl.update);
r.delete("/:id", ctrl.remove);

export default r;
