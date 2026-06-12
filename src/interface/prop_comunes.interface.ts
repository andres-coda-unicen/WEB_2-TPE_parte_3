import { BaseDto } from "src/base/dto/dtoBase.dto";
import { Base } from "src/base/entity/base.entity";
import { Usuario } from "src/usuario/entity/usuario.entity";
import { QueryRunner } from "typeorm";

export type SelectedProp<T> = {
   [K in keyof T]?: T[K] extends Array<infer U>
  ? true | SelectedProp<U>
  : T[K] extends object
  ? true | SelectedProp<T[K]>
  : true;
};
export type RelationKeys<T> = {
  [K in keyof T]:
    T[K] extends Base | Base[] ? K : never;
}[keyof T];

export interface GenericoProp {
  usuarioId: number;
  qR?: QueryRunner;
}

export interface GetProp<T extends Base> extends GenericoProp {
  entidadError?: string;
  orden?: keyof T & string;
  relaciones?: Array<RelationKeys<T>>;
  select?: SelectedProp<T>;
}

export interface GetIdProp<T extends Base> extends Omit<GetProp<T>, 'orden'> {
  id: string;
}

export interface CreateProp<T extends Base, P extends BaseDto> extends Omit<GetProp<T>, 'orden'> {
  usuario: Usuario;
  dto: P;
}
export interface EditarProp<T extends Base, P extends BaseDto> extends Omit<GetProp<T>, 'orden'> {
  dto: P;
  id: string;
}

export interface GetDatoProp<T extends Base> extends Omit<GetProp<T>, 'orden'> {
  dato: string;
}

type Prev<N extends number> = [never, 0, 1, 2, 3, 4, 5][N];

export interface CriterioProp<T extends Base> {
  relaciones?: Array<RelationKeys<T>>;
  selected?: SelectedProp<T>;
  orden?: keyof T & string;
  where: any;
  usuarioId?: number;
}
