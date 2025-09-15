import { EstadoApplication } from "../../application/EstadoApplication";
import { Estado } from "../../domain/Estado";
import { Request, Response } from "express";
import { EstadoAdapter } from "../adapter/EstadoAdapter";

const respuesta = (response: Response, estado: number, message: string, data?: any) =>
    response.status(estado).json(data ? { message, data } : { message });

export class EstadoController {
    private application: EstadoApplication;

    constructor() {
        const adapter = new EstadoAdapter();
        this.application = new EstadoApplication(adapter);
    }

    createEstado = async (req: Request, res: Response): Promise<void> => {
        try {
            const { nombre } = req.body;

            if (!nombre || typeof nombre !== 'string') {
                respuesta(res, 400, "El nombre del estado es requerido y debe ser un texto");
                return;
            }

            const estadoId = await this.application.createEstado({ nombre });
            respuesta(res, 201, "Estado creado exitosamente", { id: estadoId });
        } catch (error: any) {
            console.error("Error en createEstado:", error);
            respuesta(res, 500, `Error al crear estado: ${error.message}`);
        }
    };

    updateEstado = async (req: Request, res: Response): Promise<void> => {
        try {
            const id = parseInt(req.params.id);
            const { nombre } = req.body;

            if (isNaN(id)) {
                respuesta(res, 400, "ID de estado inválido");
                return;
            }

            if (!nombre || typeof nombre !== 'string') {
                respuesta(res, 400, "El nombre del estado es requerido y debe ser un texto");
                return;
            }

            const updated = await this.application.updateEstado(id, { nombre });
            respuesta(res, 200, "Estado actualizado exitosamente");
        } catch (error: any) {
            console.error("Error en updateEstado:", error);
            if (error.message === 'Estado not found') {
                respuesta(res, 404, "Estado no encontrado");
            } else {
                respuesta(res, 500, `Error al actualizar estado: ${error.message}`);
            }
        }
    };

    deleteEstado = async (req: Request, res: Response): Promise<void> => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                respuesta(res, 400, "ID de estado inválido");
                return;
            }

            const deleted = await this.application.deleteEstado(id);
            respuesta(res, 200, "Estado eliminado exitosamente");
        } catch (error: any) {
            console.error("Error en deleteEstado:", error);
            if (error.message === 'Estado not found') {
                respuesta(res, 404, "Estado no encontrado");
            } else {
                respuesta(res, 500, `Error al eliminar estado: ${error.message}`);
            }
        }
    };

    getAllEstados = async (req: Request, res: Response): Promise<void> => {
        try {
            const estados = await this.application.getAllEstados();
            respuesta(res, 200, "Estados obtenidos exitosamente", estados);
        } catch (error: any) {
            console.error("Error en getAllEstados:", error);
            respuesta(res, 500, `Error al obtener estados: ${error.message}`);
        }
    };

    getEstadoById = async (req: Request, res: Response): Promise<void> => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                respuesta(res, 400, "ID de estado inválido");
                return;
            }

            const estado = await this.application.getEstadoById(id);
            respuesta(res, 200, "Estado obtenido exitosamente", estado);
        } catch (error: any) {
            console.error("Error en getEstadoById:", error);
            if (error.message === 'Estado not found') {
                respuesta(res, 404, "Estado no encontrado");
            } else {
                respuesta(res, 500, `Error al obtener estado: ${error.message}`);
            }
        }
    };
}