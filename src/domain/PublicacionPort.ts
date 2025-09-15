import { Publicacion } from './Publicacion';

export interface PublicacionPort {
    createPublicacion(publicacion: Omit<Publicacion, "id">): Promise<number>;
    updatePublicacion(id: number, publicacion: Partial<Publicacion>): Promise<boolean>;
    deletePublicacion(id: number): Promise<boolean>;
    getAllPublicaciones(includeDeleted?: boolean): Promise<Publicacion[]>;
    getPublicacionById(id: number): Promise<Publicacion | null>;
    getPublicacionesByUsuarioId(usuarioId: number, includeDeleted?: boolean): Promise<Publicacion[]>;
    getPublicacionesByStatus(status: string, includeDeleted?: boolean): Promise<Publicacion[]>;
}