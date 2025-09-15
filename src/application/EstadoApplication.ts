import { EstadoPort } from '../domain/EstadoPort';
import { Estado } from '../domain/Estado';

export class EstadoApplication {
    private port: EstadoPort;

    constructor(port: EstadoPort) {
        this.port = port;
    }

    async createEstado(estado: Omit<Estado, "id">): Promise<number> {
        try {
            return await this.port.createEstado(estado);
        } catch (error) {
            console.error("Error in EstadoApplication.createEstado:", error);
            throw error;
        }
    }

    async updateEstado(id: number, estado: Partial<Estado>): Promise<boolean> {
        try {
            const existingEstado = await this.port.getEstadoById(id);
            if (!existingEstado) {
                throw new Error('Estado not found');
            }
            return await this.port.updateEstado(id, estado);
        } catch (error) {
            console.error("Error in EstadoApplication.updateEstado:", error);
            throw error;
        }
    }

    async deleteEstado(id: number): Promise<boolean> {
        try {
            const existingEstado = await this.port.getEstadoById(id);
            if (!existingEstado) {
                throw new Error('Estado not found');
            }
            return await this.port.deleteEstado(id);
        } catch (error) {
            console.error("Error in EstadoApplication.deleteEstado:", error);
            throw error;
        }
    }

    async getAllEstados(): Promise<Estado[]> {
        try {
            return await this.port.getAllEstados();
        } catch (error) {
            console.error("Error in EstadoApplication.getAllEstados:", error);
            throw error;
        }
    }

    async getEstadoById(id: number): Promise<Estado> {
        try {
            const estado = await this.port.getEstadoById(id);
            if (!estado) {
                throw new Error('Estado not found');
            }
            return estado;
        } catch (error) {
            console.error("Error in EstadoApplication.getEstadoById:", error);
            throw error;
        }
    }
}