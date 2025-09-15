import { PublicacionPort } from '../domain/PublicacionPort';
import { Publicacion } from '../domain/Publicacion';

export class PublicacionApplication {
    private port: PublicacionPort;

    constructor(port: PublicacionPort) {
        this.port = port;
    }

    async createPublicacion(publicacion: Omit<Publicacion, "id">): Promise<number> {
        return await this.port.createPublicacion(publicacion);
    }

    async updatePublicacion(id: number, publicacion: Partial<Publicacion>): Promise<boolean> {
        const existingPublicacion = await this.port.getPublicacionById(id);
        if (!existingPublicacion) {
            throw new Error('Publicacion does not exist');
        }
        return await this.port.updatePublicacion(id, publicacion);
    }

    async deletePublicacion(id: number): Promise<boolean> {
        const existingPublicacion = await this.port.getPublicacionById(id);
        if (!existingPublicacion) {
            throw new Error('Publicacion does not exist');
        }
        return await this.port.deletePublicacion(id);
    }

    async getAllPublicaciones(includeDeleted: boolean = false): Promise<Publicacion[]> {
        return await this.port.getAllPublicaciones(includeDeleted);
    }

    async getPublicacionById(id: number): Promise<Publicacion | null> {
        return await this.port.getPublicacionById(id);
    }

    async getPublicacionesByUsuarioId(usuarioId: number, includeDeleted: boolean = false): Promise<Publicacion[]> {
        return await this.port.getPublicacionesByUsuarioId(usuarioId, includeDeleted);
    }

    async getPublicacionesByStatus(status: string, includeDeleted: boolean = false): Promise<Publicacion[]> {
        return await this.port.getPublicacionesByStatus(status, includeDeleted);
    }
}