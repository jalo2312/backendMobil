/**
 * Interfaz que representa un Envío en el dominio
 */
export interface Envio {
    id: number;
    direccion: string;
    localidad?: string;
    barrio?: string;
    solicitudId: number;
}