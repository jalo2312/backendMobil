import { Request, Response } from "express";
import { StockApplication } from "../../application/StockApplication";
import { StockAdapter } from "../adapter/StockAdapter";

export class StockController {
    private stockApplication: StockApplication;

    constructor() {
        const stockAdapter = new StockAdapter();
        this.stockApplication = new StockApplication(stockAdapter);
    }

    createStock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { cantidadTotal, cantidadDisponible, cantidadReservada, status, publicacionId } = req.body;

            if (!publicacionId) {
                res.status(400).json({ message: "El ID de la publicación es requerido" });
                return;
            }

            // Verificar que las cantidades sean coherentes
            if (cantidadTotal !== cantidadDisponible + cantidadReservada) {
                res.status(400).json({ 
                    message: "La cantidad total debe ser igual a la suma de cantidad disponible y cantidad reservada" 
                });
                return;
            }

            const stockId = await this.stockApplication.createStock({
                cantidadTotal: cantidadTotal || 0,
                cantidadDisponible: cantidadDisponible || 0,
                cantidadReservada: cantidadReservada || 0,
                status: status || "disponible",
                publicacionId
            });

            res.status(201).json({ id: stockId, message: "Stock creado exitosamente" });
        } catch (error) {
            console.error("Error al crear stock:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    updateStock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { cantidadTotal, cantidadDisponible, cantidadReservada, status, publicacionId } = req.body;

            // Verificar que las cantidades sean coherentes si se proporcionan ambas
            if (cantidadDisponible !== undefined && cantidadReservada !== undefined && cantidadTotal !== undefined) {
                if (cantidadTotal !== cantidadDisponible + cantidadReservada) {
                    res.status(400).json({ 
                        message: "La cantidad total debe ser igual a la suma de cantidad disponible y cantidad reservada" 
                    });
                    return;
                }
            }

            const result = await this.stockApplication.updateStock(parseInt(id), {
                cantidadTotal,
                cantidadDisponible,
                cantidadReservada,
                status,
                publicacionId
            });

            if (result) {
                res.status(200).json({ message: "Stock actualizado exitosamente" });
            } else {
                res.status(404).json({ message: "Stock no encontrado" });
            }
        } catch (error) {
            console.error("Error al actualizar stock:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    deleteStock = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const result = await this.stockApplication.deleteStock(parseInt(id));

            if (result) {
                res.status(200).json({ message: "Stock eliminado exitosamente" });
            } else {
                res.status(404).json({ message: "Stock no encontrado" });
            }
        } catch (error) {
            console.error("Error al eliminar stock:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    getAllStocks = async (_req: Request, res: Response): Promise<void> => {
        try {
            const stocks = await this.stockApplication.getAllStocks();
            res.status(200).json(stocks);
        } catch (error) {
            console.error("Error al obtener todos los stocks:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    getStockById = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const stock = await this.stockApplication.getStockById(parseInt(id));

            if (stock) {
                res.status(200).json(stock);
            } else {
                res.status(404).json({ message: "Stock no encontrado" });
            }
        } catch (error) {
            console.error("Error al obtener stock por ID:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    getStockByPublicacionId = async (req: Request, res: Response): Promise<void> => {
        try {
            const { publicacionId } = req.params;
            const stock = await this.stockApplication.getStockByPublicacionId(parseInt(publicacionId));

            if (stock) {
                res.status(200).json(stock);
            } else {
                res.status(404).json({ message: "Stock no encontrado para esta publicación" });
            }
        } catch (error) {
            console.error("Error al obtener stock por ID de publicación:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    updateStockCantidades = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { cantidadDisponible, cantidadReservada } = req.body;

            if (cantidadDisponible === undefined || cantidadReservada === undefined) {
                res.status(400).json({ message: "Cantidades disponible y reservada son requeridas" });
                return;
            }

            const result = await this.stockApplication.updateStockCantidades(
                parseInt(id),
                cantidadDisponible,
                cantidadReservada
            );

            if (result) {
                res.status(200).json({ message: "Cantidades de stock actualizadas exitosamente" });
            } else {
                res.status(404).json({ message: "Stock no encontrado" });
            }
        } catch (error) {
            console.error("Error al actualizar cantidades de stock:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };

    updateStockStatus = async (req: Request, res: Response): Promise<void> => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            if (!status) {
                res.status(400).json({ message: "El estado es requerido" });
                return;
            }

            const result = await this.stockApplication.updateStockStatus(parseInt(id), status);

            if (result) {
                res.status(200).json({ message: "Estado de stock actualizado exitosamente" });
            } else {
                res.status(404).json({ message: "Stock no encontrado" });
            }
        } catch (error) {
            console.error("Error al actualizar estado de stock:", error);
            res.status(500).json({ message: "Error interno del servidor" });
        }
    };
}