import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create.order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.auth.guard';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista todos os pedidos' })
  @ApiResponse({ status: 200, description: 'Lista de pedidos retornada com sucesso.' })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um pedido por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID do pedido' })
  @ApiResponse({ status: 200, description: 'Pedido encontrado.' })
  @ApiResponse({ status: 400, description: 'ID deve ser numerico.' })
  @ApiResponse({ status: 404, description: 'Pedido nao encontrado.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Cria um novo pedido',
    description:
      'Cria um pedido com status **pending**.\n\n' +
      '**Regras de estoque:**\n' +
      '- O estoque de cada produto é **validado** no momento da criação — pedidos com quantidade maior do que o estoque disponível são rejeitados.\n' +
      '- O estoque **não é debitado** na criação; a baixa ocorre apenas ao concluir o pedido (`PATCH /orders/:id/complete`).',
  })
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({ status: 201, description: 'Pedido criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados invalidos ou estoque insuficiente.' })
  @ApiResponse({ status: 404, description: 'Produto do pedido nao encontrado.' })
  create(@Body() dto: CreateOrderDto) {
    return this.ordersService.create(dto);
  }

  @Patch(':id/complete')
  @ApiOperation({
    summary: 'Conclui um pedido pendente',
    description:
      'Altera o status do pedido de **pending** para **completed** e debita o estoque de cada produto.\n\n' +
      '**Transições permitidas:** `pending → completed`\n\n' +
      '**Regras de estoque:**\n' +
      '- O estoque é verificado novamente no momento da conclusão.\n' +
      '- Se o estoque de qualquer produto for insuficiente, o pedido não é concluído.\n\n' +
      '**Regras de produto ativo:**\n' +
      '- Todos os produtos do pedido precisam estar ativos no momento da conclusão.\n' +
      '- Se algum produto estiver inativo, a conclusão é bloqueada.\n\n' +
      'Pedidos com status `completed` ou `cancelled` não podem ser concluídos.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'ID do pedido' })
  @ApiResponse({ status: 200, description: 'Pedido concluido com sucesso.' })
  @ApiResponse({ status: 400, description: 'Transicao de status invalida, estoque insuficiente ou ID invalido.' })
  @ApiResponse({ status: 404, description: 'Pedido nao encontrado.' })
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.complete(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({
    summary: 'Cancela um pedido pendente',
    description:
      'Altera o status do pedido de **pending** para **cancelled**.\n\n' +
      '**Transições permitidas:** `pending → cancelled`\n\n' +
      'O cancelamento não altera o estoque (a baixa nunca foi realizada para pedidos `pending`).\n\n' +
      'Pedidos com status `completed` ou `cancelled` não podem ser cancelados.',
  })
  @ApiParam({ name: 'id', type: Number, description: 'ID do pedido' })
  @ApiResponse({ status: 200, description: 'Pedido cancelado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Transicao de status invalida ou ID invalido.' })
  @ApiResponse({ status: 404, description: 'Pedido nao encontrado.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.cancel(id);
  }
}