import { Router } from "express";
import { createTenate } from "../controllers/tenantController.js";

const tenateRouter = Router();

tenateRouter.post('/tenants', createTenate);

export default tenateRouter;