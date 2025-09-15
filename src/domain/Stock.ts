export interface Stock {
    id: number;
    cantidadTotal: number;
    cantidadDisponible: number;
    cantidadReservada: number;
    status: string;
    publicacionId: number;
}