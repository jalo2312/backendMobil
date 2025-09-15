import { Router } from 'express';
import { SolicitudController } from '../controller/SolicitudController';
import { authenticateToken } from '../web/AuthMiddleware';

// Express router
const router = Router();

// Inicialización del controlador
const solicitudController = new SolicitudController();

// Definición de rutas o endpoints

// Crear una solicitud
router.post('/solicitudes', authenticateToken, async (request, response) => {
    await solicitudController.createSolicitud(request, response);
});

// Obtener todas las solicitudes
router.get('/solicitudes', async (request, response) => {
    await solicitudController.getAllSolicitudes(request, response);
});

// Obtener una solicitud por ID
router.get('/solicitudes/:id', async (request, response) => {
    await solicitudController.getSolicitudById(request, response);
});

// Obtener solicitudes por usuario
router.get('/solicitudes/usuario/:usuarioId', authenticateToken, async (request, response) => {
    await solicitudController.getSolicitudesByUsuarioId(request, response);
});

// Obtener solicitudes por publicación
router.get('/solicitudes/publicacion/:publicacionId', authenticateToken, async (request, response) => {
    await solicitudController.getSolicitudesByPublicacionId(request, response);
});

// Obtener solicitudes por estado
router.get('/solicitudes/estado/:estadoId', async (request, response) => {
    await solicitudController.getSolicitudesByEstadoId(request, response);
});

// Actualizar una solicitud
router.put('/solicitudes/:id', authenticateToken, async (request, response) => {
    await solicitudController.updateSolicitud(request, response);
});

// Cambiar estado de una solicitud
router.patch('/solicitudes/:id/estado', authenticateToken, async (request, response) => {
    await solicitudController.cambiarEstadoSolicitud(request, response);
});

// Responder a una solicitud (aceptar/rechazar)
router.put('/solicitudes/:id/responder', authenticateToken, async (request, response) => {
    await solicitudController.responderSolicitud(request, response);
});

// Eliminar una solicitud
router.delete('/solicitudes/:id', authenticateToken, async (request, response) => {
    await solicitudController.deleteSolicitud(request, response);
});

export default router;