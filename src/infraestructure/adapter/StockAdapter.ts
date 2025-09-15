import { Repository } from "typeorm";
import { Stock } from "../../domain/Stock";
import { StockPort } from "../../domain/StockPort";
import { StockEntity } from "../entities/StockEntity";
import { AppDataSource } from "../config/con_data_base";

export class StockAdapter implements StockPort {
    private stockRepository: Repository<StockEntity>;

    constructor() {
        this.stockRepository = AppDataSource.getRepository(StockEntity);
    }

    private toDomain(stock: StockEntity): Stock {
        return {
            id: stock.stock_id,
            cantidadTotal: stock.stock_cantidadtotal,
            cantidadDisponible: stock.stock_cantidaddisponible,
            cantidadReservada: stock.stock_cantidadreservada,
            status: stock.stock_status,
            publicacionId: stock.pub_id
        };
    }

    private toEntity(stock: Omit<Stock, "id">): Omit<StockEntity, "stock_id"> {
        return {
            stock_cantidadtotal: stock.cantidadTotal,
            stock_cantidaddisponible: stock.cantidadDisponible,
            stock_cantidadreservada: stock.cantidadReservada,
            stock_status: stock.status || "disponible",
            pub_id: stock.publicacionId,
            publicacion: undefined as any // Se inicializará automáticamente por TypeORM con la relación
        };
    }

    async createStock(stock: Omit<Stock, "id">): Promise<number> {
        const stockEntity = this.stockRepository.create(this.toEntity(stock));
        const result = await this.stockRepository.save(stockEntity);
        return result.stock_id;
    }

    async updateStock(id: number, stock: Partial<Stock>): Promise<boolean> {
        const updateData: Partial<StockEntity> = {};

        if (stock.cantidadTotal !== undefined) {
            updateData.stock_cantidadtotal = stock.cantidadTotal;
        }
        if (stock.cantidadDisponible !== undefined) {
            updateData.stock_cantidaddisponible = stock.cantidadDisponible;
        }
        if (stock.cantidadReservada !== undefined) {
            updateData.stock_cantidadreservada = stock.cantidadReservada;
        }
        if (stock.status !== undefined) {
            updateData.stock_status = stock.status;
        }
        if (stock.publicacionId !== undefined) {
            updateData.pub_id = stock.publicacionId;
        }

        const result = await this.stockRepository.update({ stock_id: id }, updateData);
        return result.affected !== undefined && result.affected > 0;
    }

    async deleteStock(id: number): Promise<boolean> {
        const result = await this.stockRepository.delete({ stock_id: id });
        return result.affected !== undefined && result.affected !== null && result.affected > 0;
    }

    async getAllStocks(): Promise<Stock[]> {
        const stocks = await this.stockRepository.find();
        return stocks.map(stock => this.toDomain(stock));
    }

    async getStockById(id: number): Promise<Stock | null> {
        const stock = await this.stockRepository.findOne({ where: { stock_id: id } });
        return stock ? this.toDomain(stock) : null;
    }

    async getStockByPublicacionId(publicacionId: number): Promise<Stock | null> {
        const stock = await this.stockRepository.findOne({ where: { pub_id: publicacionId } });
        return stock ? this.toDomain(stock) : null;
    }

    async updateStockCantidades(id: number, cantidadDisponible: number, cantidadReservada: number): Promise<boolean> {
        // Primero obtenemos el stock actual para calcular el total
        const stock = await this.stockRepository.findOne({ where: { stock_id: id } });
        if (!stock) return false;
        
        const cantidadTotal = cantidadDisponible + cantidadReservada;
        
        const result = await this.stockRepository.update(
            { stock_id: id }, 
            { 
                stock_cantidadtotal: cantidadTotal,
                stock_cantidaddisponible: cantidadDisponible, 
                stock_cantidadreservada: cantidadReservada 
            }
        );
        return result.affected !== undefined && result.affected > 0;
    }

    async updateStockStatus(id: number, status: string): Promise<boolean> {
        const result = await this.stockRepository.update({ stock_id: id }, { stock_status: status });
        return result.affected !== undefined && result.affected > 0;
    }
}