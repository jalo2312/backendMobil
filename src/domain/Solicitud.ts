/**
 * Interfaz que representa una Solicitud en el dominio
 */
export interface Solicitud {
    id: number;
    cantidad: number;
    fecha?: Date;
    usuarioId: number;
    publicacionId: number;
    estadoId: number;
}