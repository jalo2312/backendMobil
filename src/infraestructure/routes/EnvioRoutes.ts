import { Router } from 'express';
import { EnvioController } from '../controller/EnvioController';

// Express router
const router = Router();

// Inicialización del controlador
const envioController = new EnvioController();

// Definición de rutas o endpoints

// Crear un envío
router.post('/envios', async (request, response) => {
    await envioController.createEnvio(request, response);
});

// Obtener todos los envíos
router.get('/envios', async (request, response) => {
    await envioController.getAllEnvios(request, response);
});

// Obtener un envío por ID
router.get('/envios/:id', async (request, response) => {
    await envioController.getEnvioById(request, response);
});

// Obtener envío por ID de solicitud
router.get('/envios/solicitud/:solicitudId', async (request, response) => {
    await envioController.getEnvioBySolicitudId(request, response);
});

// Actualizar un envío
router.put('/envios/:id', async (request, response) => {
    await envioController.updateEnvio(request, response);
});

// Eliminar un envío
router.delete('/envios/:id', async (request, response) => {
    await envioController.deleteEnvio(request, response);
});

export default router;