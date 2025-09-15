import { Repository } from "typeorm";
import { Envio } from "../../domain/Envio";
import { EnvioPort } from "../../domain/EnvioPort";
import { EnvioEntity } from "../entities/EnvioEntity";
import { AppDataSource } from "../config/con_data_base";

export class EnvioAdapter implements EnvioPort {
    private envioRepository: Repository<EnvioEntity>;

    constructor() {
        this.envioRepository = AppDataSource.getRepository(EnvioEntity);
    }

    private toDomain(envio: EnvioEntity): Envio {
        return {
            id: envio.envio_id,
            direccion: envio.envio_direccion,
            localidad: envio.envio_localidad,
            barrio: envio.envio_barrio,
            solicitudId: envio.sol_id
        };
    }

    private toEntity(envio: Omit<Envio, "id">): Omit<EnvioEntity, "envio_id"> {
        return {
            envio_direccion: envio.direccion,
            envio_localidad: envio.localidad || "",
            envio_barrio: envio.barrio || "",
            sol_id: envio.solicitudId,
            solicitud: undefined as any // Se inicializará automáticamente por TypeORM con la relación
        };
    }

    async createEnvio(envio: Omit<Envio, "id">): Promise<number> {
        const envioEntity = this.envioRepository.create(this.toEntity(envio));
        const result = await this.envioRepository.save(envioEntity);
        return result.envio_id;
    }

    async updateEnvio(id: number, envio: Partial<Envio>): Promise<boolean> {
        const updateData: Partial<EnvioEntity> = {};

        if (envio.direccion !== undefined) {
            updateData.envio_direccion = envio.direccion;
        }
        if (envio.localidad !== undefined) {
            updateData.envio_localidad = envio.localidad;
        }
        if (envio.barrio !== undefined) {
            updateData.envio_barrio = envio.barrio;
        }
        if (envio.solicitudId !== undefined) {
            updateData.sol_id = envio.solicitudId;
        }

        const result = await this.envioRepository.update(id, updateData);
        return result.affected !== undefined && result.affected > 0;
    }

    async deleteEnvio(id: number): Promise<boolean> {
        const result = await this.envioRepository.delete(id);
        return result.affected !== undefined && result.affected !== null && result.affected > 0;
    }

    async getAllEnvios(): Promise<Envio[]> {
        const envios = await this.envioRepository.find();
        return envios.map(envio => this.toDomain(envio));
    }

    async getEnvioById(id: number): Promise<Envio | null> {
        const envio = await this.envioRepository.findOne({ where: { envio_id: id } });
        return envio ? this.toDomain(envio) : null;
    }

    async getEnvioBySolicitudId(solicitudId: number): Promise<Envio | null> {
        const envio = await this.envioRepository.findOne({ where: { sol_id: solicitudId } });
        return envio ? this.toDomain(envio) : null;
    }
}