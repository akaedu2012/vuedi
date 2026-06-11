import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from '../common/entities/datasource.entity';
import { ProxyController } from './proxy.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DataSource])],
  controllers: [ProxyController],
})
export class ProxyModule {}
