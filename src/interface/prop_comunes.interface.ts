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
  entidadError?: string;
}

export interface GetProp<T extends Base> extends GenericoProp {
  orden?: keyof T & string;
  relaciones?: Array<RelationKeys<T>>;
  select?: SelectedProp<T>;
}

export interface GetIdProp<T extends Base> extends Omit<GetProp<T>, 'orden'> {
  id: number;
}

export interface CreateProp<T extends Base, P extends BaseDto> extends Omit<GetProp<T>, 'orden' |'usuarioId'> {
  usuario: Usuario;
  dto: P;
}
export interface EditarProp<T extends Base, P extends BaseDto> extends Omit<GetProp<T>, 'orden'> {
  dto: P;
  id: number;
}

export interface DeletProp extends GenericoProp {
  id: number;

}

export interface GetDatoProp<T extends Base> extends Omit<GetProp<T>, 'orden'> {
  dato: string;
}

export interface CriterioProp<T extends Base> {
  relaciones?: Array<RelationKeys<T>>;
  selected?: SelectedProp<T>;
  orden?: keyof T & string;
  where: any;
  usuarioId?: number;
}

export interface CreateElementoControllerProp<T extends BaseDto> {
  usuario:Usuario;
  dto: T;
  entidadError: string;
}

export interface EditarElementoControllerProp<T extends BaseDto> extends CreateElementoControllerProp<T>{
  id:number;
}