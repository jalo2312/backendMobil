import { Estado } from "./Estado";

/**
 * Puerto para la gestión de Estados
 */
export interface EstadoPort {
    /**
     * Crea un nuevo estado
     * @param estado Estado a crear
     * @returns ID del estado creado
     */
    createEstado(estado: Omit<Estado, "id">): Promise<number>;

    /**
     * Actualiza un estado existente
     * @param id ID del estado a actualizar
     * @param estado Datos del estado a actualizar
     * @returns true si se actualizó correctamente, false si no existe
     */
    updateEstado(id: number, estado: Partial<Estado>): Promise<boolean>;

    /**
     * Elimina un estado por su ID
     * @param id ID del estado a eliminar
     * @returns true si se eliminó correctamente, false si no existe
     */
    deleteEstado(id: number): Promise<boolean>;

    /**
     * Obtiene todos los estados
     * @returns Lista de estados
     */
    getAllEstados(): Promise<Estado[]>;

    /**
     * Obtiene un estado por su ID
     * @param id ID del estado a buscar
     * @returns Estado encontrado o null si no existe
     */
    getEstadoById(id: number): Promise<Estado | null>;
}