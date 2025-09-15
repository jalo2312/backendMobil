import { Column, Entity, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm';
import { SolicitudEntity } from './SolicitudEntity';

@Entity({name: 'envios'})
export class EnvioEntity {

    @PrimaryGeneratedColumn()
    envio_id!: number;

    @Column({type: "varchar", length: 500})
    envio_direccion!: string;

    @Column({type: "varchar", length: 100, nullable: true})
    envio_localidad!: string;

    @Column({type: "varchar", length: 100, nullable: true})
    envio_barrio!: string;

    @Column({type: "integer", unique: true})
    sol_id!: number;

    @OneToOne(() => SolicitudEntity)
    @JoinColumn({ name: "sol_id" })
    solicitud!: SolicitudEntity;
}