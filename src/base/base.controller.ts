import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import { Base } from './entity/base.entity';
import { BaseDto } from './dto/dtoBase.dto';
import { BaseService } from './base.service';
import { BaseDtoRetorno } from './dto/dtoBaseRetorno.dto';
import { CreateProp, DeletProp, EditarElementoControllerProp, RelationKeys, SelectedProp } from 'src/interface/prop_comunes.interface';
import { Usuario } from 'src/usuario/entity/usuario.entity';

@Controller('base')
export abstract class BaseController<T extends Base, CrearDto extends BaseDto, EditarDto extends BaseDto, RetornoDto extends BaseDtoRetorno, Servicio extends BaseService<T, CrearDto, EditarDto, RetornoDto>> {
  protected constructor(
    protected readonly baseService: Servicio,
    protected readonly entidadError: string,
    protected readonly relaciones?: RelationKeys<T>[],
    protected readonly orden?: keyof T & string,
    protected readonly select?: SelectedProp<T>,
  ) { }

  @Get()
  @HttpCode(200)
  @UseGuards(UsuarioGuard, AdminGuard)
  async findAll(
    @UsuarioActual() user: AuthParcialDto,
  ): Promise<RetornoDto[]> {
    return await this.baseService.getDatoCx({
      usuarioId: user.sub,
      entidadError: this.entidadError,
      relaciones: this.relaciones,
      select: this.select,
      orden: this.orden
    });
  }

  @Get(':id')
  @HttpCode(200)
  @UseGuards(UsuarioGuard, AdminGuard)
  async findOne(
    @Param('id') id: number,
    @UsuarioActual() user: AuthParcialDto,
  ): Promise<RetornoDto> {
    const item = await this.baseService.getDatoByIdCx({
      id,
      usuarioId: user.sub,
      entidadError: this.entidadError,
      relaciones: this.relaciones,
      select: this.select,
    });
    return item;
  }

  @Delete(':id')
  @UseGuards(UsuarioGuard, AdminGuard)
  async softDeleteConstante(
    @UsuarioActual() user: AuthParcialDto,
    @Param('id') id: number
  ): Promise<Boolean> {
    const dto: DeletProp = {
      usuarioId: user.sub,
      id,
      entidadError: this.entidadError
    }
    return await this.baseService.delete(dto);
  }

  @Post()
  @UseGuards(UsuarioGuard, AdminGuard)
  async createDato(
    @UsuarioCompleto() user: Usuario,
    @Body() datos: CrearDto
  ): Promise<RetornoDto> {
    console.log('Metodo POST, BaseController')
    const dto: CreateProp<T, CrearDto> = {
      dto: datos,
      usuario: user,
      entidadError: this.entidadError
    }
    const retorno: RetornoDto = await this.baseService.createDatoCx(dto);
    return retorno;
  }

  @Put(':id')
  @UseGuards(UsuarioGuard, AdminGuard)
  async updateDato(
    @UsuarioCompleto() user: Usuario,
    @Param('id') id: number,
    @Body() datos: EditarDto
  ): Promise<RetornoDto> {
    const dto: EditarElementoControllerProp<EditarDto> = {
      dto: datos,
      id,
      usuario: user,
      entidadError: this.entidadError
    }
    const retorno: RetornoDto = await this.baseService.updateElementoController(dto);
    return retorno;
  }
}
