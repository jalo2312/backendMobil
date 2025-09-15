import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { UserEntity } from './UserEntity';

@Entity({name: 'publicacion'})
export class PublicacionEntity {

    @PrimaryGeneratedColumn()
    pub_id!: number;

    @Column({type: "character varying", length: 255})
    pub_titulo!: string;

    @Column({type: "text", nullable: true})
    pub_descripcion!: string;

    @Column({type: "character varying", length: 500, nullable: true})
    pub_imagen!: string;

    @Column({type: "character varying", length: 100, nullable: true})
    pub_presentacion!: string;

    @Column({type: "date"})
    pub_fechavencimiento!: Date;

    @CreateDateColumn({type: "timestamp", default: () => "CURRENT_TIMESTAMP"})
    pub_fecha!: Date;

    @Column({type: "character varying", length: 50, default: "activo"})
    pub_status!: string;

    @Column({name: "id_usuario"})
    id_usuario!: number;

    @ManyToOne(() => UserEntity)
    @JoinColumn({name: "id_usuario", referencedColumnName: "id_user"})
    usuario!: UserEntity;
}