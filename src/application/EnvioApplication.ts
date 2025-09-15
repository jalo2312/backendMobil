import { EnvioPort } from '../domain/EnvioPort';
import { Envio } from '../domain/Envio';

export class EnvioApplication {
    private port: EnvioPort;

    constructor(port: EnvioPort) {
        this.port = port;
    }

    async createEnvio(envio: Omit<Envio, "id">): Promise<number> {
        return await this.port.createEnvio(envio);
    }

    async updateEnvio(id: number, envio: Partial<Envio>): Promise<boolean> {
        const existingEnvio = await this.port.getEnvioById(id);
        if (!existingEnvio) {
            throw new Error('Envío does not exist');
        }
        return await this.port.updateEnvio(id, envio);
    }

    async deleteEnvio(id: number): Promise<boolean> {
        const existingEnvio = await this.port.getEnvioById(id);
        if (!existingEnvio) {
            throw new Error('Envío does not exist');
        }
        return await this.port.deleteEnvio(id);
    }

    async getAllEnvios(): Promise<Envio[]> {
        return await this.port.getAllEnvios();
    }

    async getEnvioById(id: number): Promise<Envio | null> {
        return await this.port.getEnvioById(id);
    }

    async getEnvioBySolicitudId(solicitudId: number): Promise<Envio | null> {
        return await this.port.getEnvioBySolicitudId(solicitudId);
    }
}