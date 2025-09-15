import { SolicitudPort } from '../domain/SolicitudPort';
import { Solicitud } from '../domain/Solicitud';
import { EnvioPort } from '../domain/EnvioPort';
import { Envio } from '../domain/Envio';
import { StockPort } from '../domain/StockPort';

export class SolicitudApplication {
    private port: SolicitudPort;
    private envioPort?: EnvioPort;
    private stockPort?: StockPort;

    constructor(port: SolicitudPort, envioPort?: EnvioPort, stockPort?: StockPort) {
        this.port = port;
        this.envioPort = envioPort;
        this.stockPort = stockPort;
    }

    async createSolicitud(solicitud: Omit<Solicitud, "id">): Promise<number> {
        return await this.port.createSolicitud(solicitud);
    }

    async createSolicitudConEnvio(
        solicitud: Omit<Solicitud, "id">, 
        envio?: Omit<Envio, "id" | "solicitudId">,
        actualizarStock: boolean = true
    ): Promise<{solicitudId: number, envioId?: number}> {
        // Crear la solicitud
        const solicitudId = await this.port.createSolicitud(solicitud);
        let envioId: number | undefined;

        // Si hay datos de envío y el puerto de envío está disponible, crear el envío
        if (envio && this.envioPort) {
            envioId = await this.envioPort.createEnvio({
                ...envio,
                solicitudId
            });
        }

        // Si se debe actualizar el stock y el puerto de stock está disponible
        if (actualizarStock && this.stockPort && solicitud.publicacionId) {
            // Obtener el stock actual
            const stockActual = await this.stockPort.getStockByPublicacionId(solicitud.publicacionId);
            
            if (stockActual) {
                // Calcular nuevas cantidades
                const cantidadDisponible = stockActual.cantidadDisponible - solicitud.cantidad;
                const cantidadReservada = stockActual.cantidadReservada + solicitud.cantidad;
                
                // Verificar que haya suficiente stock disponible
                if (cantidadDisponible < 0) {
                    throw new Error('No hay suficiente stock disponible');
                }
                
                // Actualizar el stock
                await this.stockPort.updateStockCantidades(
                    stockActual.id,
                    cantidadDisponible,
                    cantidadReservada
                );
            }
        }

        return { solicitudId, envioId };
    }

    async updateSolicitud(id: number, solicitud: Partial<Solicitud>): Promise<boolean> {
        const existingSolicitud = await this.port.getSolicitudById(id);
        if (!existingSolicitud) {
            throw new Error('Solicitud does not exist');
        }
        return await this.port.updateSolicitud(id, solicitud);
    }

    async deleteSolicitud(id: number): Promise<boolean> {
        const existingSolicitud = await this.port.getSolicitudById(id);
        if (!existingSolicitud) {
            throw new Error('Solicitud does not exist');
        }
        return await this.port.deleteSolicitud(id);
    }

    async getAllSolicitudes(): Promise<Solicitud[]> {
        return await this.port.getAllSolicitudes();
    }

    async getSolicitudById(id: number): Promise<Solicitud | null> {
        return await this.port.getSolicitudById(id);
    }

    async getSolicitudesByUsuarioId(usuarioId: number): Promise<Solicitud[]> {
        return await this.port.getSolicitudesByUsuarioId(usuarioId);
    }

    async getSolicitudesByPublicacionId(publicacionId: number): Promise<Solicitud[]> {
        return await this.port.getSolicitudesByPublicacionId(publicacionId);
    }

    async getSolicitudesByEstadoId(estadoId: number): Promise<Solicitud[]> {
        return await this.port.getSolicitudesByEstadoId(estadoId);
    }

    async cambiarEstadoSolicitud(id: number, estadoId: number): Promise<boolean> {
        const existingSolicitud = await this.port.getSolicitudById(id);
        if (!existingSolicitud) {
            throw new Error('Solicitud does not exist');
        }
        return await this.port.cambiarEstadoSolicitud(id, estadoId);
    }

    /**
     * Procesa la respuesta a una solicitud (aceptar o rechazar) y actualiza el stock según corresponda
     * @param id ID de la solicitud
     * @param estadoId ID del nuevo estado (2=aceptada, 3=rechazada)
     * @param publicacionId ID de la publicación asociada
     * @param cantidad Cantidad de la solicitud
     * @returns true si se procesó correctamente, false en caso contrario
     */
    async responderSolicitud(id: number, estadoId: number, publicacionId: number, cantidad: number): Promise<boolean> {
        // Verificar que la solicitud existe
        const existingSolicitud = await this.port.getSolicitudById(id);
        if (!existingSolicitud) {
            throw new Error('Solicitud no existe');
        }

        // Verificar que el stockPort está disponible
        if (!this.stockPort) {
            throw new Error('StockPort no está disponible');
        }

        // Obtener el stock actual
        const stockActual = await this.stockPort.getStockByPublicacionId(publicacionId);
        if (!stockActual) {
            throw new Error('Stock no encontrado para la publicación');
        }

        // Actualizar el estado de la solicitud
        const estadoActualizado = await this.port.cambiarEstadoSolicitud(id, estadoId);
        if (!estadoActualizado) {
            throw new Error('No se pudo actualizar el estado de la solicitud');
        }

        // Actualizar el stock según la decisión
        if (estadoId === 2) { // Aceptada
            // Confirmar venta: restar de cantidadTotal y cantidadReservada
            const nuevaCantidadTotal = stockActual.cantidadTotal - cantidad;
            const nuevaCantidadReservada = stockActual.cantidadReservada - cantidad;
            
            // Verificar que las cantidades sean válidas
            if (nuevaCantidadTotal < 0 || nuevaCantidadReservada < 0) {
                throw new Error('Cantidades de stock inválidas');
            }
            
            // Actualizar el stock
            await this.stockPort.updateStock(stockActual.id, {
                cantidadTotal: nuevaCantidadTotal,
                cantidadReservada: nuevaCantidadReservada
            });
        } else if (estadoId === 3) { // Rechazada
            // Liberar stock reservado: aumentar cantidadDisponible y disminuir cantidadReservada
            const nuevaCantidadDisponible = stockActual.cantidadDisponible + cantidad;
            const nuevaCantidadReservada = stockActual.cantidadReservada - cantidad;
            
            // Verificar que las cantidades sean válidas
            if (nuevaCantidadReservada < 0) {
                throw new Error('Cantidades de stock inválidas');
            }
            
            // Actualizar el stock
            await this.stockPort.updateStockCantidades(
                stockActual.id,
                nuevaCantidadDisponible,
                nuevaCantidadReservada
            );
        }

        return true;
    }
}