import { Router } from 'express';
import { PublicacionController } from '../controller/PublicacionController';
import { authenticateToken } from '../web/AuthMiddleware';

// Express router
const router = Router();

// Inicialización del controlador
const publicacionController = new PublicacionController();

// Definición de rutas o endpoints

// Crear una publicación
router.post('/publicaciones', authenticateToken, async (request, response) => {
    await publicacionController.createPublicacion(request, response);
});

// Obtener todas las publicaciones
router.get('/publicaciones', async (request, response) => {
    await publicacionController.getAllPublicaciones(request, response);
});

// Obtener publicaciones por usuario
router.get('/publicaciones/usuario/:usuarioId', authenticateToken, async (request, response) => {
    await publicacionController.getPublicacionesByUsuarioId(request, response);
});

// Obtener publicaciones por estado
router.get('/publicaciones/status/:status', async (request, response) => {
    await publicacionController.getPublicacionesByStatus(request, response);
});

// Obtener una publicación por ID
router.get('/publicaciones/:id', async (request, response) => {
    await publicacionController.getPublicacionById(request, response);
});

// Actualizar una publicación
router.put('/publicaciones/:id', authenticateToken, async (request, response) => {
    await publicacionController.updatePublicacion(request, response);
});

// Eliminar una publicación
router.delete('/publicaciones/:id', authenticateToken, async (request, response) => {
    await publicacionController.deletePublicacion(request, response);
});

export default router;