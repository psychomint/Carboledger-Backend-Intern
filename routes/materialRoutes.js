import { Router } from "express";
import tenantMiddleware from "../middleware/tenantMiddleware.js";
import { createMaterial, createTransaction, getMaterialById, getMaterials } from "../controllers/materialController.js";

const router = Router();

router.post('/', tenantMiddleware, createMaterial);
router.get('/', tenantMiddleware, getMaterials);
router.post('/:id/transactions', tenantMiddleware,createTransaction);
router.get('/:id', tenantMiddleware, getMaterialById)

export default router;