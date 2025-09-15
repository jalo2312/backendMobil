import app from "./infraestructure/web/app";
import { ServerBoostrap } from "./infraestructure/bootstrap/server-booststrap";
import { connectDB } from "./infraestructure/config/con_data_base";
import { initEstados } from "./infraestructure/config/init-estados";

const server = new ServerBoostrap(app);

(async () => {
  try {
    await connectDB();
    // Inicializar los estados necesarios para el flujo de solicitudes
    await initEstados();
    const instances = [server.init()];
    await Promise.all(instances);
    console.log("Servidor iniciado y estados inicializados correctamente");
  } catch (error) {
    console.error("Error starting the server:", error);
  }
})();
