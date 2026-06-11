import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from '../common/entities/datasource.entity';
import { Project } from '../common/entities/project.entity';
import { DataSourcesController } from './datasources.controller';
import { DataSourcesService } from './datasources.service';

@Module({
  imports: [TypeOrmModule.forFeature([DataSource, Project])],
  controllers: [DataSourcesController],
  providers: [DataSourcesService],
  exports: [DataSourcesService],
})
export class DataSourcesModule {}
