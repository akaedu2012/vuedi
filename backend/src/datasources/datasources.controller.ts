import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DataSourcesService } from './datasources.service';
import { CreateDataSourceDto, UpdateDataSourceDto } from './datasource.dto';

@Controller('api/projects/:projectId/datasources')
@UseGuards(JwtAuthGuard)
export class DataSourcesController {
  constructor(private readonly dsService: DataSourcesService) {}

  @Get()
  findAll(@Param('projectId') projectId: string, @Request() req: any) {
    return this.dsService.findAll(projectId, req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.dsService.findOne(id);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateDataSourceDto,
    @Request() req: any,
  ) {
    return this.dsService.create(projectId, dto, req.user.userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDataSourceDto) {
    return this.dsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.dsService.remove(id);
  }

  @Post(':id/test')
  testConnection(@Param('id') id: string) {
    return this.dsService.testConnection(id);
  }
}
