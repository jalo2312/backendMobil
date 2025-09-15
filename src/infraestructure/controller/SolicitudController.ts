import { Request, Response } from 'express';
import { SolicitudApplication } from '../../application/SolicitudApplication';
import { SolicitudAdapter } from '../adapter/SolicitudAdapter';
import { EnvioAdapter } from '../adapter/EnvioAdapter';
import { EnvioApplication } from '../../application/EnvioApplication';
import { StockAdapter } from '../adapter/StockAdapter';
import { StockApplication } from '../../application/StockApplication';

export class SolicitudController {
    private solicitudApplication: SolicitudApplication;

    constructor() {
        const solicitudAdapter = new SolicitudAdapter();
        const envioAdapter = new EnvioAdapter();
        const stockAdapter = new StockAdapter();
        this.solicitudApplication = new SolicitudApplication(solicitudAdapter, envioAdapter, stockAdapter);
    }

    createSolicitud = async (req: Request, res: Response) => {
        try {
            const { cantidad, usuarioId, publicacionId, estadoId, envio } = req.body;

            if (!cantidad || !usuarioId || !publicacionId) {
                return res.status(400).json({
                    status: false,
                    message: 'Faltan campos requeridos: cantidad, usuarioId, publicacionId'
                });
            }

            // Verificar si se proporcionaron datos de envío
            if (envio && (!envio.direccion)) {
                return res.status(400).json({
                    status: false,
                    message: 'Si se incluye envío, la dirección es obligatoria'
                });
            }

            try {
                // Usar el nuevo método que maneja solicitud, envío y stock en una sola operación
                const result = await this.solicitudApplication.createSolicitudConEnvio(
                    {
                        cantidad,
                        usuarioId,
                        publicacionId,
                        estadoId: estadoId || 1 // Estado pendiente por defecto
                    },
                    envio ? {
                        direccion: envio.direccion,
                        localidad: envio.localidad || '',
                        barrio: envio.barrio || ''
                    } : undefined,
                    true // Actualizar stock
                );

                return res.status(201).json({
                    status: true,
                    message: 'Solicitud creada exitosamente',
                    data: { 
                        solicitudId: result.solicitudId,
                        envioId: result.envioId
                    }
                });
            } catch (error) {
                if ((error as Error).message === 'No hay suficiente stock disponible') {
                    return res.status(400).json({
                        status: false,
                        message: 'No hay suficiente stock disponible'
                    });
                }
                throw error;
            }
        } catch (error) {
            console.error('Error al crear solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al crear la solicitud',
                error: (error as Error).message
            });
        }
    }

    updateSolicitud = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);
            const { cantidad, usuarioId, publicacionId, estadoId } = req.body;

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            const result = await this.solicitudApplication.updateSolicitud(id, {
                cantidad,
                usuarioId,
                publicacionId,
                estadoId
            });

            return res.status(200).json({
                status: result,
                message: result ? 'Solicitud actualizada exitosamente' : 'No se pudo actualizar la solicitud'
            });
        } catch (error) {
            console.error('Error al actualizar solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al actualizar la solicitud',
                error: (error as Error).message
            });
        }
    }

    deleteSolicitud = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            const result = await this.solicitudApplication.deleteSolicitud(id);

            return res.status(200).json({
                status: result,
                message: result ? 'Solicitud eliminada exitosamente' : 'No se pudo eliminar la solicitud'
            });
        } catch (error) {
            console.error('Error al eliminar solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al eliminar la solicitud',
                error: (error as Error).message
            });
        }
    }

    getAllSolicitudes = async (req: Request, res: Response) => {
        try {
            const solicitudes = await this.solicitudApplication.getAllSolicitudes();

            return res.status(200).json({
                status: true,
                data: solicitudes
            });
        } catch (error) {
            console.error('Error al obtener solicitudes:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las solicitudes',
                error: (error as Error).message
            });
        }
    }

    getSolicitudById = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            const solicitud = await this.solicitudApplication.getSolicitudById(id);

            if (!solicitud) {
                return res.status(404).json({
                    status: false,
                    message: 'Solicitud no encontrada'
                });
            }

            return res.status(200).json({
                status: true,
                data: solicitud
            });
        } catch (error) {
            console.error('Error al obtener solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener la solicitud',
                error: (error as Error).message
            });
        }
    }

    getSolicitudesByUsuarioId = async (req: Request, res: Response) => {
        try {
            const usuarioId = parseInt(req.params.usuarioId);

            if (isNaN(usuarioId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de usuario inválido'
                });
            }

            const solicitudes = await this.solicitudApplication.getSolicitudesByUsuarioId(usuarioId);

            return res.status(200).json({
                status: true,
                data: solicitudes
            });
        } catch (error) {
            console.error('Error al obtener solicitudes por usuario:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las solicitudes por usuario',
                error: (error as Error).message
            });
        }
    }

    getSolicitudesByPublicacionId = async (req: Request, res: Response) => {
        try {
            const publicacionId = parseInt(req.params.publicacionId);

            if (isNaN(publicacionId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de publicación inválido'
                });
            }

            const solicitudes = await this.solicitudApplication.getSolicitudesByPublicacionId(publicacionId);

            return res.status(200).json({
                status: true,
                data: solicitudes
            });
        } catch (error) {
            console.error('Error al obtener solicitudes por publicación:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las solicitudes por publicación',
                error: (error as Error).message
            });
        }
    }

    getSolicitudesByEstadoId = async (req: Request, res: Response) => {
        try {
            const estadoId = parseInt(req.params.estadoId);

            if (isNaN(estadoId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de estado inválido'
                });
            }

            const solicitudes = await this.solicitudApplication.getSolicitudesByEstadoId(estadoId);

            return res.status(200).json({
                status: true,
                data: solicitudes
            });
        } catch (error) {
            console.error('Error al obtener solicitudes por estado:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las solicitudes por estado',
                error: (error as Error).message
            });
        }
    }

    cambiarEstadoSolicitud = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);
            const { estadoId } = req.body;

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            if (!estadoId) {
                return res.status(400).json({
                    status: false,
                    message: 'Falta el ID del estado'
                });
            }

            const result = await this.solicitudApplication.cambiarEstadoSolicitud(id, estadoId);

            return res.status(200).json({
                status: result,
                message: result ? 'Estado de solicitud actualizado exitosamente' : 'No se pudo actualizar el estado de la solicitud'
            });
        } catch (error) {
            console.error('Error al cambiar estado de solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al cambiar el estado de la solicitud',
                error: (error as Error).message
            });
        }
    }

    responderSolicitud = async (req: Request, res: Response) => {
        try {
            const id = parseInt(req.params.id);
            const { decision } = req.body;

            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de solicitud inválido'
                });
            }

            if (!decision || (decision !== 'aceptada' && decision !== 'rechazada')) {
                return res.status(400).json({
                    status: false,
                    message: 'La decisión debe ser "aceptada" o "rechazada"'
                });
            }

            // Obtener la solicitud para verificar que existe y obtener datos necesarios
            const solicitud = await this.solicitudApplication.getSolicitudById(id);
            if (!solicitud) {
                return res.status(404).json({
                    status: false,
                    message: 'Solicitud no encontrada'
                });
            }

            // Determinar el estadoId según la decisión
            const estadoId = decision === 'aceptada' ? 2 : 3; // 2 = aceptada, 3 = rechazada

            // Procesar la respuesta a la solicitud (actualiza estado y stock)
            const result = await this.solicitudApplication.responderSolicitud(id, estadoId, solicitud.publicacionId, solicitud.cantidad);

            return res.status(200).json({
                status: true,
                message: `Solicitud ${decision} exitosamente`,
                data: {
                    solicitudId: id,
                    estadoId: estadoId,
                    decision: decision
                }
            });
        } catch (error) {
            console.error('Error al responder solicitud:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al responder la solicitud',
                error: (error as Error).message
            });
        }
    }
}