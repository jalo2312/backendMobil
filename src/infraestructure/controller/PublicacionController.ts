import { Request, Response } from 'express';
import { PublicacionApplication } from '../../application/PublicacionApplication';
import { PublicacionAdapter } from '../adapter/PublicacionAdapter';
import { StockApplication } from '../../application/StockApplication';
import { StockAdapter } from '../adapter/StockAdapter';

export class PublicacionController {
    private publicacionApplication: PublicacionApplication;
    private stockApplication: StockApplication;

    constructor() {
        const publicacionAdapter = new PublicacionAdapter();
        this.publicacionApplication = new PublicacionApplication(publicacionAdapter);
        
        const stockAdapter = new StockAdapter();
        this.stockApplication = new StockApplication(stockAdapter);
    }

    createPublicacion = async (req: Request, res: Response) => {
        try {
            const { 
                titulo, 
                descripcion, 
                imagen, 
                presentacion, 
                fechaVencimiento, 
                status, 
                usuarioId,
                stock // Nuevo campo para recibir datos de stock
            } = req.body;

            if (!titulo || !fechaVencimiento || !usuarioId) {
                return res.status(400).json({
                    status: false,
                    message: 'Faltan campos requeridos: titulo, fechaVencimiento, usuarioId'
                });
            }

            const publicacionId = await this.publicacionApplication.createPublicacion({
                titulo,
                descripcion,
                imagen,
                presentacion,
                fechaVencimiento: new Date(fechaVencimiento),
                status: status || 'activo',
                usuarioId
            });
            
            // Crear stock para la nueva publicación con los datos proporcionados o valores por defecto
            try {
                // Verificar si se proporcionaron datos de stock
                const stockData = stock || {};
                
                // Obtener la cantidad disponible del formulario (esto representa el STOCK TOTAL)
                const cantidadDisponibleFormulario = stockData.cantidadDisponible !== undefined ? stockData.cantidadDisponible : 0;
                
                // Establecer valores según la lógica del negocio
                const cantidadTotal = cantidadDisponibleFormulario; // El total es lo que el usuario ingresó
                const cantidadDisponible = cantidadDisponibleFormulario; // Inicialmente todo está disponible
                const cantidadReservada = 0; // Inicialmente nada está reservado
                const stockStatus = stockData.status || 'disponible';
                
                // La validación de cantidades ya no es necesaria aquí porque estamos estableciendo
                // los valores de forma controlada donde cantidadTotal = cantidadDisponible y cantidadReservada = 0
                // El CHECK constraint en la base de datos validará que cantidadTotal = cantidadDisponible + cantidadReservada
                
                // Crear el stock con los datos proporcionados o por defecto
                await this.stockApplication.createStock({
                    cantidadTotal,
                    cantidadDisponible,
                    cantidadReservada,
                    status: stockStatus,
                    publicacionId
                });
                
                console.log(`Stock creado para la publicación ID: ${publicacionId}`);
            } catch (stockError) {
                console.error('Error al crear stock para la publicación:', stockError);
                // No devolvemos error al cliente ya que la publicación se creó correctamente
                // Solo registramos el error en el servidor
            }

            return res.status(201).json({
                status: true,
                message: 'Publicación creada exitosamente',
                data: { id: publicacionId }
            });
        } catch (error) {
            console.error('Error en createPublicacion:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al crear la publicación'
            });
        }
    };

    updatePublicacion = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const { titulo, descripcion, imagen, presentacion, fechaVencimiento, status, usuarioId } = req.body;

            if (!id) {
                return res.status(400).json({
                    status: false,
                    message: 'Se requiere el ID de la publicación'
                });
            }

            const publicacionId = parseInt(id);
            if (isNaN(publicacionId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de publicación inválido'
                });
            }

            const updateData: any = {};
            if (titulo !== undefined) updateData.titulo = titulo;
            if (descripcion !== undefined) updateData.descripcion = descripcion;
            if (imagen !== undefined) updateData.imagen = imagen;
            if (presentacion !== undefined) updateData.presentacion = presentacion;
            if (fechaVencimiento !== undefined) updateData.fechaVencimiento = new Date(fechaVencimiento);
            if (status !== undefined) updateData.status = status;
            if (usuarioId !== undefined) updateData.usuarioId = usuarioId;

            const updated = await this.publicacionApplication.updatePublicacion(publicacionId, updateData);

            if (!updated) {
                return res.status(404).json({
                    status: false,
                    message: 'Publicación no encontrada'
                });
            }

            return res.status(200).json({
                status: true,
                message: 'Publicación actualizada exitosamente'
            });
        } catch (error) {
            console.error('Error en updatePublicacion:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al actualizar la publicación'
            });
        }
    };

    deletePublicacion = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json({
                    status: false,
                    message: 'Se requiere el ID de la publicación'
                });
            }

            const publicacionId = parseInt(id);
            if (isNaN(publicacionId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de publicación inválido'
                });
            }

            // Ahora este método cambia el estado a 'eliminado' en lugar de eliminar físicamente
            const statusChanged = await this.publicacionApplication.deletePublicacion(publicacionId);

            if (!statusChanged) {
                return res.status(404).json({
                    status: false,
                    message: 'Publicación no encontrada'
                });
            }

            return res.status(200).json({
                status: true,
                message: 'Publicación marcada como eliminada exitosamente'
            });
        } catch (error) {
            console.error('Error en deletePublicacion:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al marcar la publicación como eliminada'
            });
        }
    };

    getAllPublicaciones = async (req: Request, res: Response) => {
        try {
            // Obtener el parámetro de consulta para incluir eliminados
            const includeDeleted = req.query.includeDeleted === 'true';
            
            const publicaciones = await this.publicacionApplication.getAllPublicaciones(includeDeleted);

            return res.status(200).json({
                status: true,
                data: publicaciones
            });
        } catch (error) {
            console.error('Error en getAllPublicaciones:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las publicaciones'
            });
        }
    };

    getPublicacionById = async (req: Request, res: Response) => {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json({
                    status: false,
                    message: 'Se requiere el ID de la publicación'
                });
            }

            const publicacionId = parseInt(id);
            if (isNaN(publicacionId)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de publicación inválido'
                });
            }

            const publicacion = await this.publicacionApplication.getPublicacionById(publicacionId);

            if (!publicacion) {
                return res.status(404).json({
                    status: false,
                    message: 'Publicación no encontrada'
                });
            }

            return res.status(200).json({
                status: true,
                data: publicacion
            });
        } catch (error) {
            console.error('Error en getPublicacionById:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener la publicación'
            });
        }
    };

    getPublicacionesByUsuarioId = async (req: Request, res: Response) => {
        try {
            const { usuarioId } = req.params;
            // Obtener el parámetro de consulta para incluir eliminados
            const includeDeleted = req.query.includeDeleted === 'true';

            if (!usuarioId) {
                return res.status(400).json({
                    status: false,
                    message: 'Se requiere el ID del usuario'
                });
            }

            const id = parseInt(usuarioId);
            if (isNaN(id)) {
                return res.status(400).json({
                    status: false,
                    message: 'ID de usuario inválido'
                });
            }

            const publicaciones = await this.publicacionApplication.getPublicacionesByUsuarioId(id, includeDeleted);

            return res.status(200).json({
                status: true,
                data: publicaciones
            });
        } catch (error) {
            console.error('Error en getPublicacionesByUsuarioId:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las publicaciones del usuario'
            });
        }
    };

    getPublicacionesByStatus = async (req: Request, res: Response) => {
        try {
            const { status } = req.params;
            // Obtener el parámetro de consulta para incluir eliminados
            const includeDeleted = req.query.includeDeleted === 'true';

            if (!status) {
                return res.status(400).json({
                    status: false,
                    message: 'Se requiere el estado de la publicación'
                });
            }

            const publicaciones = await this.publicacionApplication.getPublicacionesByStatus(status, includeDeleted);

            return res.status(200).json({
                status: true,
                data: publicaciones
            });
        } catch (error) {
            console.error('Error en getPublicacionesByStatus:', error);
            return res.status(500).json({
                status: false,
                message: 'Error al obtener las publicaciones por estado'
            });
        }
    };
}