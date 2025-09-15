import { Column, Entity, PrimaryGeneratedColumn, JoinColumn, OneToOne, Check } from 'typeorm';
import { PublicacionEntity } from './PublicacionEntity';

@Entity({name: 'stock'})
@Check("stock_cantidadtotal = stock_cantidaddisponible + stock_cantidadreservada")
export class StockEntity {

    @PrimaryGeneratedColumn()
    stock_id!: number;

    @Column({type: "integer", default: 0})
    stock_cantidadtotal!: number;

    @Column({type: "integer", default: 0})
    stock_cantidaddisponible!: number;

    @Column({type: "integer", default: 0})
    stock_cantidadreservada!: number;

    @Column({type: "character varying", length: 50, default: "disponible"})
    stock_status!: string;

    @Column({type: "integer", unique: true})
    pub_id!: number;

    @OneToOne(() => PublicacionEntity)
    @JoinColumn({ name: "pub_id" })
    publicacion!: PublicacionEntity;
}