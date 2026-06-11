import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Page } from '../common/entities/page.entity';
import { Project } from '../common/entities/project.entity';
import { PagesController, RuntimePagesController } from './pages.controller';
import { PagesService } from './pages.service';

@Module({
  imports: [TypeOrmModule.forFeature([Page, Project])],
  controllers: [PagesController, RuntimePagesController],
  providers: [PagesService],
  exports: [PagesService],
})
export class PagesModule {}
