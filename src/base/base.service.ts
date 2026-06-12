import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseDto } from './dto/dtoBase.dto';
import { Base } from './entity/base.entity';
import { DataSource, EntityTarget, FindManyOptions, FindOneOptions, Repository } from 'typeorm';
import { CreateProp, CriterioProp, EditarProp, GetDatoProp, GetIdProp, GetProp, RelationKeys, SelectedProp } from 'src/interface/prop_comunes.interface';
import { BaseDtoRetorno } from './dto/dtoBaseRetorno.dto';
import { BASE_RELACION, BASE_SELECT } from './default/base.relacion';

type criterioOption = FindOneOptions | FindManyOptions;

@Injectable()
export abstract class BaseService<
  T extends Base,
  CrearDto extends BaseDto,
  EditarDto extends BaseDto,
  RetornoDto extends BaseDtoRetorno
> {
  protected constructor(
    protected readonly baseRepository: Repository<T>,
    protected readonly dataSource: DataSource,
  ) { }

  abstract createDato({ usuario, dto, qR, entidadError, relaciones, select }: CreateProp<T, CrearDto>): Promise<T>;

  abstract updateDato({ usuarioId, dto, qR, id, entidadError, relaciones, select }: EditarProp<T, EditarDto>): Promise<T>;

  abstract remplaceToReturn(entidad: T): RetornoDto;

  protected remplaceToBase(entidad: T): BaseDtoRetorno {
    return {
      id: entidad.id,
    }
  }

  private relacionesAString<T extends Base>(
    relationsKey?: Array<RelationKeys<T>>
  ): string[] {
    if (!relationsKey) return [...BASE_RELACION];

    const result: string[] = [];

    result.push(...relationsKey as string[]);
    result.push(...BASE_RELACION as string[])
    return Array.from(new Set(result));
  }

  protected mergeSelected<T>(
    base: SelectedProp<T> | undefined,
    override: SelectedProp<T>
  ): SelectedProp<T> {
    if (!base) return override;

    const result: any = { ...base };

    for (const key in override) {
      const baseValue = base[key];
      const overrideValue = override[key];

      if (
        typeof baseValue === 'object' &&
        baseValue !== null &&
        typeof overrideValue === 'object' &&
        overrideValue !== null
      ) {
        // Ambos son objetos, hacer merge recursivo
        result[key] = this.mergeSelected(baseValue as any, overrideValue as any);
      } else {
        // Uno es true o el override prevalece
        result[key] = overrideValue;
      }
    }

    return result;
  }

  protected crearCriterio<criterioOption>(
    { relaciones, selected, orden, where, usuarioId }: CriterioProp<T>
  ): criterioOption {
    const selectedBase: SelectedProp<T> = this.mergeSelected(selected, BASE_SELECT);

    const relacionBase: string[] = this.relacionesAString(relaciones);

    if (usuarioId) {
      where.usuario = { id: usuarioId };
    }

    return {
      relations: relacionBase,
      select: selectedBase,
      where,
      ...(orden && { order: { [orden]: 'ASC' } }),
    } as criterioOption;
  }

  async getDato({ qR, relaciones = [], entidadError = undefined, usuarioId, orden = undefined, select = undefined }: GetProp<T>): Promise<T[]> {
    try {
      const criterio: FindManyOptions = this.crearCriterio<FindManyOptions>({
        relaciones,
        selected: select,
        usuarioId,
        where: { deleted: false },
        orden,
      });

      if (qR) {
        const target: EntityTarget<T> = this.baseRepository.target;
        return await qR.manager.find<T>(target, criterio);
      }

      const dato: T[] = await this.baseRepository.find(criterio);
      return dato;
    } catch (error) {
      throw new NotFoundException(error, `Error al intentar leer los datos ${entidadError && `de ${entidadError}`}`)
    }
  }

  async getDatoByIdOrFail({ id, qR, relaciones, entidadError, usuarioId, select }: GetIdProp<T>): Promise<T> {
    try {
      const dato: T | null = await this.getDatoById({ id, qR, relaciones, entidadError, usuarioId, select });
      if (!dato) throw new NotFoundException(`No se encontro el ${entidadError ? entidadError : 'dato'} en la base de datos`);
      return dato;
    } catch (error) {
      throw new NotFoundException(`No se encontro el ${entidadError ? entidadError : 'dato'} en la base de datos`);
    }
  }

  async getDatoById({ id, qR, relaciones = [], entidadError, usuarioId, select = undefined }: GetIdProp<T>): Promise<T | null> {
    try {
      const criterio: FindOneOptions<T> = this.crearCriterio<FindOneOptions>({
        relaciones,
        selected: select,
        where: { id: id },
        usuarioId,
      });

      if (qR) {
        const target: EntityTarget<T> = this.baseRepository.target;
        return await qR.manager.findOne<T>(target, criterio);
      }

      return await this.baseRepository.findOne(criterio);
    } catch (error) {
      throw new NotFoundException(error, `Error al intentar leer el dato con id ${id} ${entidadError && `de ${entidadError}`}`)
    }
  }

  async getDatoByName({ dato, usuarioId, qR, relaciones, select, entidadError }: GetDatoProp<T>): Promise<T | null> {
    try {
      const criterio: FindOneOptions<T> = this.crearCriterio<FindOneOptions>({
        relaciones,
        selected:select,
        where: { nombre: dato },
        usuarioId,
      });
      if (qR) {
        const target: EntityTarget<T> = this.baseRepository.target;
        return await qR.manager.findOne<T>(target, criterio);
      }

      return await this.baseRepository.findOne(criterio);

    } catch (error) {
      throw new NotFoundException(error, `Error al intentar leer el dato con nombre ${dato} ${entidadError && `de ${entidadError}`}`)
    }
  }

}
