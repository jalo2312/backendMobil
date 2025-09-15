import express, { Request, Response } from "express";
import UserRoutes from "../routes/UserRoutes";
import PublicacionRoutes from "../routes/PublicacionRoutes";
import SolicitudRoutes from "../routes/SolicitudRoutes";
import StockRoutes from "../routes/StockRoutes";
import EnvioRoutes from "../routes/EnvioRoutes";
import { EstadoRoutes } from "../routes/EstadoRoutes";
import cors from "cors";

class App {
  private app: express.Application;

  constructor() {
    this.app = express();
    this.middleware();
    this.routes();
  }

  private middleware():void{
    this.app.use(cors());
    this.app.use(express.json());
  }

  private routes(): void {
    this.app.use("/api", UserRoutes);
    this.app.use("/api", PublicacionRoutes);
    this.app.use("/api", SolicitudRoutes);
    this.app.use("/api", EnvioRoutes);
    this.app.use("/api/stock", StockRoutes);
    this.app.use("/api/estados", EstadoRoutes.setup());
  }
  getApp(){
    return this.app;
  }
}

export default new App().getApp();
