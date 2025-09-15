import { Router } from "express";
import { StockController } from "../controller/StockController";

const router = Router();
const stockController = new StockController();

// Rutas para el stock
router.post("/", stockController.createStock);
router.get("/", stockController.getAllStocks);
router.get("/:id", stockController.getStockById);
router.get("/publicacion/:publicacionId", stockController.getStockByPublicacionId);
router.put("/:id", stockController.updateStock);
router.patch("/:id/cantidades", stockController.updateStockCantidades);
router.patch("/:id/status", stockController.updateStockStatus);
router.delete("/:id", stockController.deleteStock);

export default router;