import { AppDataSource } from './con_data_base';
import { EstadoEntity } from '../entities/EstadoEntity';

/**
 * Inicializa los estados necesarios para el flujo de solicitudes
 * Asegura que existan los estados: pendiente (ID 1), aceptada (ID 2), rechazada (ID 3) y eliminado (ID 4)
 */
export const initEstados = async (): Promise<void> => {
  try {
    // Esperar a que la conexión esté lista
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    
    const estadoRepository = AppDataSource.getRepository(EstadoEntity);
    
    // Estados necesarios para el flujo de solicitudes
    const estadosNecesarios = [
      { id: 1, nombre: 'pendiente' },
      { id: 2, nombre: 'aceptada' },
      { id: 3, nombre: 'rechazada' },
      { id: 4, nombre: 'eliminado' }
    ];
    
    // Verificar y crear cada estado si no existe
    for (const estado of estadosNecesarios) {
      const estadoExistente = await estadoRepository.findOne({ where: { estado_id: estado.id } });
      
      if (!estadoExistente) {
        console.log(`Creando estado: ${estado.nombre} (ID: ${estado.id})`);
        await estadoRepository.save({
          estado_id: estado.id,
          estado_name: estado.nombre
        });
      } else {
        console.log(`Estado ${estado.nombre} (ID: ${estado.id}) ya existe`);
      }
    }
    
    console.log('Inicialización de estados completada');
  } catch (error) {
    console.error('Error al inicializar estados:', error);
  }
};