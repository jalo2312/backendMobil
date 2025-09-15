import { Repository } from "typeorm";
import { Solicitud } from "../../domain/Solicitud";
import { SolicitudPort } from "../../domain/SolicitudPort";
import { SolicitudEntity } from "../entities/SolicitudEntity";
import { AppDataSource } from "../config/con_data_base";

export class SolicitudAdapter implements SolicitudPort {
    private solicitudRepository: Repository<SolicitudEntity>;

    constructor() {
        this.solicitudRepository = AppDataSource.getRepository(SolicitudEntity);
    }

    private toDomain(solicitud: SolicitudEntity): Solicitud {
        return {
            id: solicitud.sol_id,
            cantidad: solicitud.sol_cantidad,
            fecha: solicitud.sol_fecha,
            usuarioId: solicitud.user_id,
            publicacionId: solicitud.pub_id,
            estadoId: solicitud.estado_id
        };
    }

    private toEntity(solicitud: Omit<Solicitud, "id">): Omit<SolicitudEntity, "sol_id" | "sol_fecha"> {
        return {
            sol_cantidad: solicitud.cantidad,
            user_id: solicitud.usuarioId,
            pub_id: solicitud.publicacionId,
            estado_id: solicitud.estadoId || 1,
            usuario: undefined as any, // Se inicializará automáticamente por TypeORM con la relación
            publicacion: undefined as any, // Se inicializará automáticamente por TypeORM con la relación
            estado: undefined as any // Se inicializará automáticamente por TypeORM con la relación
        };
    }

    async createSolicitud(solicitud: Omit<Solicitud, "id">): Promise<number> {
        const solicitudEntity = this.solicitudRepository.create(this.toEntity(solicitud));
        const result = await this.solicitudRepository.save(solicitudEntity);
        return result.sol_id;
    }

    async updateSolicitud(id: number, solicitud: Partial<Solicitud>): Promise<boolean> {
        const updateData: Partial<SolicitudEntity> = {};

        if (solicitud.cantidad !== undefined) {
            updateData.sol_cantidad = solicitud.cantidad;
        }
        if (solicitud.usuarioId !== undefined) {
            updateData.user_id = solicitud.usuarioId;
        }
        if (solicitud.publicacionId !== undefined) {
            updateData.pub_id = solicitud.publicacionId;
        }
        if (solicitud.estadoId !== undefined) {
            updateData.estado_id = solicitud.estadoId;
        }

        const result = await this.solicitudRepository.update({ sol_id: id }, updateData);
        return result.affected !== undefined && result.affected > 0;
    }

    async deleteSolicitud(id: number): Promise<boolean> {
        const result = await this.solicitudRepository.delete({ sol_id: id });
        return result.affected !== undefined && result.affected !== null && result.affected > 0;
    }

    async getAllSolicitudes(): Promise<Solicitud[]> {
        const solicitudes = await this.solicitudRepository.find();
        return solicitudes.map(solicitud => this.toDomain(solicitud));
    }

    async getSolicitudById(id: number): Promise<Solicitud | null> {
        const solicitud = await this.solicitudRepository.findOne({ where: { sol_id: id } });
        return solicitud ? this.toDomain(solicitud) : null;
    }

    async getSolicitudesByUsuarioId(usuarioId: number): Promise<Solicitud[]> {
        const solicitudes = await this.solicitudRepository.find({ where: { user_id: usuarioId } });
        return solicitudes.map(solicitud => this.toDomain(solicitud));
    }

    async getSolicitudesByPublicacionId(publicacionId: number): Promise<Solicitud[]> {
        const solicitudes = await this.solicitudRepository.find({ where: { pub_id: publicacionId } });
        return solicitudes.map(solicitud => this.toDomain(solicitud));
    }

    async getSolicitudesByEstadoId(estadoId: number): Promise<Solicitud[]> {
        const solicitudes = await this.solicitudRepository.find({ where: { estado_id: estadoId } });
        return solicitudes.map(solicitud => this.toDomain(solicitud));
    }

    async cambiarEstadoSolicitud(id: number, estadoId: number): Promise<boolean> {
        const result = await this.solicitudRepository.update({ sol_id: id }, { estado_id: estadoId });
        return result.affected !== undefined && result.affected > 0;
    }
}