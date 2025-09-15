export interface Publicacion {
    id: number;
    titulo: string;
    descripcion?: string;
    imagen?: string;
    presentacion?: string;
    fechaVencimiento: Date;
    fecha?: Date;
    status?: string;
    usuarioId: number;
}