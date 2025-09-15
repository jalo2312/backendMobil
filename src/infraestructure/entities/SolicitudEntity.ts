import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { UserEntity } from './UserEntity';
import { PublicacionEntity } from './PublicacionEntity';
import { EstadoEntity } from './EstadoEntity';

@Entity({name: 'solicitudes'})
export class SolicitudEntity {

    @PrimaryGeneratedColumn()
    sol_id!: number;

    @Column({type: "integer"})
    sol_cantidad!: number;

    @CreateDateColumn({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    sol_fecha!: Date;

    @Column({type: "integer"})
    user_id!: number;

    @Column({type: "integer"})
    pub_id!: number;

    @Column({type: "integer", default: 1})
    estado_id!: number;

    @ManyToOne(() => UserEntity)
    @JoinColumn({ name: "user_id" })
    usuario!: UserEntity;

    @ManyToOne(() => PublicacionEntity)
    @JoinColumn({ name: "pub_id" })
    publicacion!: PublicacionEntity;

    @ManyToOne(() => EstadoEntity)
    @JoinColumn({ name: "estado_id" })
    estado!: EstadoEntity;
}