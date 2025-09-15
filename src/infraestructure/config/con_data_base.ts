import dotenv from "dotenv";
import { DataSource } from "typeorm";
import { UserEntity } from "../entities/UserEntity";
import { PublicacionEntity } from "../entities/PublicacionEntity";
import { EstadoEntity } from "../entities/EstadoEntity";
import { SolicitudEntity } from "../entities/SolicitudEntity";
import { StockEntity } from "../entities/StockEntity";
import { EnvioEntity } from "../entities/EnvioEntity";

import envs from '../config/environment-vars'

dotenv.config();

export const AppDataSource = new DataSource({

    type: "postgres",
    host: envs.DB_HOST,
    port: Number(envs.DB_PORT),
    username: envs.DB_USER,
    password: envs.DB_PASSWORD,
    database: envs.DB_NAME,
    schema: envs.DB_SCHEMA,
    synchronize: true,
    logging: true,
    entities: [UserEntity, PublicacionEntity, EstadoEntity, SolicitudEntity, StockEntity, EnvioEntity],
});

export const connectDB = async ()=>{
    try{
        await AppDataSource.initialize();
        console.log("Database connection established successfully.");
    }catch (error) {
        console.error("Error connecting to the database:", error);
        process.exit(1);
    }
}