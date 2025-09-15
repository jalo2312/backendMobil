import { Repository } from "typeorm";
import { Estado } from "../../domain/Estado";
import { EstadoPort } from "../../domain/EstadoPort";
import { EstadoEntity } from "../entities/EstadoEntity";
import { AppDataSource } from "../config/con_data_base";

export class EstadoAdapter implements EstadoPort {
    private estadoRepository: Repository<EstadoEntity>;

    constructor() {
        this.estadoRepository = AppDataSource.getRepository(EstadoEntity);
    }

    private toDomain(estado: EstadoEntity): Estado {
        return {
            id: estado.estado_id,
            nombre: estado.estado_name
        };
    }

    private toEntity(estado: Omit<Estado, "id">): Omit<EstadoEntity, "estado_id"> {
        return {
            estado_name: estado.nombre
        };
    }

    async createEstado(estado: Omit<Estado, "id">): Promise<number> {
        try {
            const estadoToCreate = this.toEntity(estado);
            const result = await this.estadoRepository.save(estadoToCreate);
            return (result as EstadoEntity).estado_id;
        } catch (error) {
            console.error("Error creating estado:", error);
            throw new Error("Failed to create estado");
        }
    }

    async updateEstado(id: number, estado: Partial<Estado>): Promise<boolean> {
        try {
            const existingEstado = await this.estadoRepository.findOne({ where: { estado_id: id } });
            if (!existingEstado) {
                return false;
            }

            if (estado.nombre !== undefined) {
                existingEstado.estado_name = estado.nombre;
            }

            await this.estadoRepository.save(existingEstado);
            return true;
        } catch (error) {
            console.error("Error updating estado:", error);
            throw new Error("Failed to update estado");
        }
    }

    async deleteEstado(id: number): Promise<boolean> {
        try {
            const result = await this.estadoRepository.delete({ estado_id: id });
            return result.affected !== undefined && result.affected !== null && result.affected > 0;
        } catch (error) {
            console.error("Error deleting estado:", error);
            throw new Error("Failed to delete estado");
        }
    }

    async getAllEstados(): Promise<Estado[]> {
        try {
            const estados = await this.estadoRepository.find();
            return estados.map(estado => this.toDomain(estado));
        } catch (error) {
            console.error("Error getting all estados:", error);
            throw new Error("Failed to get all estados");
        }
    }

    async getEstadoById(id: number): Promise<Estado | null> {
        try {
            const estado = await this.estadoRepository.findOne({ where: { estado_id: id } });
            return estado ? this.toDomain(estado) : null;
        } catch (error) {
            console.error("Error getting estado by id:", error);
            throw new Error("Failed to get estado by id");
        }
    }
}