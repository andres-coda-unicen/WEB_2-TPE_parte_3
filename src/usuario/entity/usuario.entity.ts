import { Exclude } from "class-transformer";
import { Column, Entity, PrimaryGeneratedColumn, Unique } from "typeorm";

@Entity('usuario')
@Unique(['email'])
export class Usuario {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Exclude()
  @Column({ type: 'varchar', length: 100 })
  nombre!: string;

  @Exclude()
  @Column({ type: 'varchar' })
  password!: string;

  @Exclude()
  @Column({ type: 'varchar', length: 255 })
  email!: string;

  constructor() { };
}