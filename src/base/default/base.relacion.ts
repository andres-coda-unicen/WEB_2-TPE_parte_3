import { RelationKeys, RelationsKey, SelectedProp } from "src/interface/prop_comunes.interface";
import { Base } from "../entity/base.entity";

export const BASE_RELACION: RelationKeys<any>[] =['usuario'];

export const BASE_SELECT: SelectedProp<any> = {
  id: true,
  usuario: {
    id: true
  }
}