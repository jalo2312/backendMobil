import { Request, Response } from 'express';
import { EnvioApplication } from '../../application/EnvioApplication';
import { EnvioAdapter } from '../adapter/EnvioAdapter';

export class EnvioController {
    private envioApplication: EnvioApplication;

    constructor() {
        const envioAdapter = new EnvioAdapter();
        this.envioApplication = new EnvioApplication(envioAdapter);
    }

    createEnvio = async (req: Request, res: Response) => {
        try {
            const { direccion, localidad, barrio, solicitudId } = req.body;

            if (!direccion || !solicitudId) {
                return res.status(400).json({
                    status: false,
                    message: 'Faltan campos requeridos: direccion, solicitudId'
                });
            }

            const envioId = await this.envioApplication.createEnvio({
                direccion,
                localidad,
                barrio,
                solicitudId
            });

            return res.status(201).json({
                status: true,
                message: 'Envío creado exitosamente',
                data: { id: envioId }
            });
        } catch (error) {
            console.error('Error al crear envío:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al crear el envío',
                error: (error as Error).message
            });
        }
    }

    updateEnvio = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);
            const { direccion, localidad, barrio, solicitudId } = req.body;

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de envío inválido'
                });
            }

            const result = await this.envioApplication.updateEnvio(id, {
                direccion,
                localidad,
                barrio,
                solicitudId
            });

            if (result) {
                return res.status(200).json({
                    status: true,
                    message: 'Envío actualizado exitosamente'
                });
            } else {
                return res.status(404).json({
                    status: false,
                    message: 'Envío no encontrado'
                });
            }
        } catch (error) {
            console.error('Error al actualizar envío:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al actualizar el envío',
                error: (error as Error).message
            });
        }
    }

    deleteEnvio = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de envío inválido'
                });
            }

            const result = await this.envioApplication.deleteEnvio(id);

            if (result) {
                return res.status(200).json({
                    status: true,
                    message: 'Envío eliminado exitosamente'
                });
            } else {
                return res.status(404).json({
                    status: false,
                    message: 'Envío no encontrado'
                });
            }
        } catch (error) {
            console.error('Error al eliminar envío:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al eliminar el envío',
                error: (error as Error).message
            });
        }
    }

    getAllEnvios = async (req: Request, res: Response) => {
        try {
            const envios = await this.envioApplication.getAllEnvios();

            return res.status(200).json({
                status: true,
                data: envios
            });
        } catch (error) {
            console.error('Error al obtener envíos:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener los envíos',
                error: (error as Error).message
            });
        }
    }

    getEnvioById = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de envío inválido'
                });
            }

            const envio = await this.envioApplication.getEnvioById(id);

            if (envio) {
                return res.status(200).json({
                    status: true,
                    data: envio
                });
            } else {
                return res.status(404).json({
                    status: false,
                    message: 'Envío no encontrado'
                });
            }
        } catch (error) {
            console.error('Error al obtener envío:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener el envío',
                error: (error as Error).message
            });
        }
    }

    getEnvioBySolicitudId = async (req: Request, res: Response) => {
        try {
            const solicitudId = parseInt(req.params.solicitudId);

            if (isNaN(solicitudId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            const envio = await this.envioApplication.getEnvioBySolicitudId(solicitudId);

            if (envio) {
                return res.status(200).json({
                    status: true,
                    data: envio
                });
            } else {
                return res.status(404).json({
                    status: false,
                    message: 'Envío no encontrado para esta solicitud'
                });
            }
        } catch (error) {
            console.error('Error al obtener envío por solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener el envío por solicitud',
                error: (error as Error).message
            });
        }
    }
}