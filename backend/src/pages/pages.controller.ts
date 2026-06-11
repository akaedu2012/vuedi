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
import { PagesService } from './pages.service';
import { CreatePageDto, UpdatePageDto } from './page.dto';

@Controller('api/projects/:projectId/pages')
@UseGuards(JwtAuthGuard)
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get()
  findAll(@Param('projectId') projectId: string, @Request() req: any) {
    return this.pagesService.findAll(projectId, req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pagesService.findOne(id);
  }

  @Post()
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreatePageDto,
    @Request() req: any,
  ) {
    return this.pagesService.create(projectId, dto, req.user.userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePageDto) {
    return this.pagesService.update(id, dto);
  }

  @Put(':id/schema')
  updateSchema(@Param('id') id: string, @Body() schema: Record<string, any>) {
    return this.pagesService.updateSchema(id, schema);
  }

  @Post(':id/publish')
  publish(@Param('id') id: string) {
    return this.pagesService.publish(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pagesService.remove(id);
  }
}

// Public runtime controller
@Controller('api/runtime/pages')
export class RuntimePagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get(':id')
  getPage(@Param('id') id: string) {
    return this.pagesService.getRuntimePage(id);
  }
}
