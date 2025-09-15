import express from "express";
import { EstadoController } from "../controller/EstadoController";

export class EstadoRoutes {
    static setup(): express.Router {
        const router = express.Router();
        const controller = new EstadoController();

        // Rutas para estados
        router.post("/", controller.createEstado);
        router.put("/:id", controller.updateEstado);
        router.delete("/:id", controller.deleteEstado);
        router.get("/", controller.getAllEstados);
        router.get("/:id", controller.getEstadoById);

        return router;
    }
}