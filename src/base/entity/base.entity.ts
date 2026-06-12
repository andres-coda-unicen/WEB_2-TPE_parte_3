import { Transform } from "class-transformer";
import { Usuario } from "src/usuario/entity/usuario.entity";
import { Column, JoinColumn, ManyToOne } from "typeorm";
import { PrimaryGeneratedColumn } from "typeorm/browser";

export abstract class Base {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column({ type: 'varchar', length:100 })
  nombre!: string;

  @Column({ type: 'varchar', length:500 })
  imagen_url!: string;
  

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  @Transform(({ value }) => ({ id: value?.id }), { toPlainOnly: true })
  usuario!: Usuario;

  constructor(){};
}