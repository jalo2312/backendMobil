import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({name: 'estados'})
export class EstadoEntity {

    @PrimaryGeneratedColumn()
    estado_id!: number;

    @Column({type: "character varying", length: 50})
    estado_name!: string;
}