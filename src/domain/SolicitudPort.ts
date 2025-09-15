import { Solicitud } from './Solicitud';

export interface SolicitudPort {
    createSolicitud(solicitud: Omit<Solicitud, "id">): Promise<number>;
    updateSolicitud(id: number, solicitud: Partial<Solicitud>): Promise<boolean>;
    deleteSolicitud(id: number): Promise<boolean>;
    getAllSolicitudes(): Promise<Solicitud[]>;
    getSolicitudById(id: number): Promise<Solicitud | null>;
    getSolicitudesByUsuarioId(usuarioId: number): Promise<Solicitud[]>;
    getSolicitudesByPublicacionId(publicacionId: number): Promise<Solicitud[]>;
    getSolicitudesByEstadoId(estadoId: number): Promise<Solicitud[]>;
    cambiarEstadoSolicitud(id: number, estadoId: number): Promise<boolean>;
}