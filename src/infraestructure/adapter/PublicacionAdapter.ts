import { Repository, Not } from "typeorm";
import { Publicacion } from "../../domain/Publicacion";
import { PublicacionPort } from "../../domain/PublicacionPort";
import { PublicacionEntity } from "../entities/PublicacionEntity";
import { AppDataSource } from "../config/con_data_base";

export class PublicacionAdapter implements PublicacionPort {
    private publicacionRepository: Repository<PublicacionEntity>;

    constructor() {
        this.publicacionRepository = AppDataSource.getRepository(PublicacionEntity);
    }

    private toDomain(publicacion: PublicacionEntity): Publicacion {
        return {
            id: publicacion.pub_id,
            titulo: publicacion.pub_titulo,
            descripcion: publicacion.pub_descripcion,
            imagen: publicacion.pub_imagen,
            presentacion: publicacion.pub_presentacion,
            fechaVencimiento: publicacion.pub_fechavencimiento,
            fecha: publicacion.pub_fecha,
            status: publicacion.pub_status,
            usuarioId: publicacion.id_usuario
        };
    }

    private toEntity(publicacion: Omit<Publicacion, "id">): Omit<PublicacionEntity, "pub_id" | "pub_fecha"> {
        return {
            pub_titulo: publicacion.titulo,
            pub_descripcion: publicacion.descripcion || "",
            pub_imagen: publicacion.imagen || "",
            pub_presentacion: publicacion.presentacion || "",
            pub_fechavencimiento: publicacion.fechaVencimiento,
            pub_status: publicacion.status || "activo",
            id_usuario: publicacion.usuarioId,
            usuario: undefined as any // Se inicializará automáticamente por TypeORM con la relación
        };
    }

    async createPublicacion(publicacion: Omit<Publicacion, "id">): Promise<number> {
        try {
            const publicacionToCreate = this.toEntity(publicacion);
            const result = await this.publicacionRepository.save(publicacionToCreate);
            return (result as PublicacionEntity).pub_id;
        } catch (error) {
            console.error("Error creating publicacion:", error);
            throw new Error("Failed to create publicacion");
        }
    }

    async updatePublicacion(id: number, publicacion: Partial<Publicacion>): Promise<boolean> {
        try {
            const existingPublicacion = await this.publicacionRepository.findOne({ where: { pub_id: id } });
            if (!existingPublicacion) {
                return false;
            }

            if (publicacion.titulo !== undefined) {
                existingPublicacion.pub_titulo = publicacion.titulo;
            }
            if (publicacion.descripcion !== undefined) {
                existingPublicacion.pub_descripcion = publicacion.descripcion;
            }
            if (publicacion.imagen !== undefined) {
                existingPublicacion.pub_imagen = publicacion.imagen;
            }
            if (publicacion.presentacion !== undefined) {
                existingPublicacion.pub_presentacion = publicacion.presentacion;
            }
            if (publicacion.fechaVencimiento !== undefined) {
                existingPublicacion.pub_fechavencimiento = publicacion.fechaVencimiento;
            }
            if (publicacion.status !== undefined) {
                existingPublicacion.pub_status = publicacion.status;
            }
            if (publicacion.usuarioId !== undefined) {
                existingPublicacion.id_usuario = publicacion.usuarioId;
            }

            await this.publicacionRepository.save(existingPublicacion);
            return true;
        } catch (error) {
            console.error("Error updating publicacion:", error);
            throw new Error("Failed to update publicacion");
        }
    }

    async deletePublicacion(id: number): Promise<boolean> {
        try {
            // Buscar la publicación existente
            const existingPublicacion = await this.publicacionRepository.findOne({ where: { pub_id: id } });
            if (!existingPublicacion) {
                return false;
            }
            
            // Actualizar el estado a 'eliminado' en lugar de eliminar físicamente
            existingPublicacion.pub_status = 'eliminado';
            
            // Guardar los cambios
            await this.publicacionRepository.save(existingPublicacion);
            return true;
        } catch (error) {
            console.error("Error deleting publicacion:", error);
            throw new Error("Failed to delete publicacion");
        }
    }

    async getAllPublicaciones(includeDeleted: boolean = false): Promise<Publicacion[]> {
        try {
            let options = {};
            
            // Si no se incluyen las eliminadas, filtrar por estado diferente a 'eliminado'
            if (!includeDeleted) {
                options = { where: { pub_status: Not('eliminado') } };
            }
            
            const publicaciones = await this.publicacionRepository.find(options);
            return publicaciones.map(publicacion => this.toDomain(publicacion));
        } catch (error) {
            console.error("Error getting all publicaciones:", error);
            throw new Error("Failed to get all publicaciones");
        }
    }

    async getPublicacionById(id: number): Promise<Publicacion | null> {
        try {
            const publicacion = await this.publicacionRepository.findOne({ where: { pub_id: id } });
            return publicacion ? this.toDomain(publicacion) : null;
        } catch (error) {
            console.error("Error getting publicacion by id:", error);
            throw new Error("Failed to get publicacion by id");
        }
    }

    async getPublicacionesByUsuarioId(usuarioId: number, includeDeleted: boolean = false): Promise<Publicacion[]> {
        try {
            let whereCondition: any = { id_usuario: usuarioId };
            
            // Si no se incluyen las eliminadas, añadir condición para filtrarlas
            if (!includeDeleted) {
                whereCondition.pub_status = Not('eliminado');
            }
            
            const publicaciones = await this.publicacionRepository.find({ where: whereCondition });
            return publicaciones.map(publicacion => this.toDomain(publicacion));
        } catch (error) {
            console.error("Error getting publicaciones by usuario id:", error);
            throw new Error("Failed to get publicaciones by usuario id");
        }
    }

    async getPublicacionesByStatus(status: string, includeDeleted: boolean = false): Promise<Publicacion[]> {
        try {
            // Si el status solicitado es 'eliminado', entonces incluimos las eliminadas
            if (status === 'eliminado') {
                includeDeleted = true;
            }
            
            let whereCondition: any = { pub_status: status };
            
            // Si no se incluyen las eliminadas y no estamos buscando específicamente las eliminadas,
            // aseguramos que no se incluyan publicaciones con status 'eliminado'
            if (!includeDeleted && status !== 'eliminado') {
                // Aquí no podemos usar Not directamente porque ya estamos filtrando por un status específico
                // En este caso, simplemente devolvemos las publicaciones con el status solicitado
            }
            
            const publicaciones = await this.publicacionRepository.find({ where: whereCondition });
            return publicaciones.map(publicacion => this.toDomain(publicacion));
        } catch (error) {
            console.error("Error getting publicaciones by status:", error);
            throw new Error("Failed to get publicaciones by status");
        }
    }
}