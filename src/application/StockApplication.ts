import { Stock } from "../domain/Stock";
import { StockPort } from "../domain/StockPort";

export class StockApplication {
    constructor(private stockPort: StockPort) {}

    async createStock(stock: Omit<Stock, "id">): Promise<number> {
        return await this.stockPort.createStock(stock);
    }

    async updateStock(id: number, stock: Partial<Stock>): Promise<boolean> {
        return await this.stockPort.updateStock(id, stock);
    }

    async deleteStock(id: number): Promise<boolean> {
        return await this.stockPort.deleteStock(id);
    }

    async getAllStocks(): Promise<Stock[]> {
        return await this.stockPort.getAllStocks();
    }

    async getStockById(id: number): Promise<Stock | null> {
        return await this.stockPort.getStockById(id);
    }

    async getStockByPublicacionId(publicacionId: number): Promise<Stock | null> {
        return await this.stockPort.getStockByPublicacionId(publicacionId);
    }

    async updateStockCantidades(id: number, cantidadDisponible: number, cantidadReservada: number): Promise<boolean> {
        return await this.stockPort.updateStockCantidades(id, cantidadDisponible, cantidadReservada);
    }

    async updateStockStatus(id: number, status: string): Promise<boolean> {
        return await this.stockPort.updateStockStatus(id, status);
    }
}