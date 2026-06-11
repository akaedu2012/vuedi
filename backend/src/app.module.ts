import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { PagesModule } from './pages/pages.module';
import { DataSourcesModule } from './datasources/datasources.module';
import { ProxyModule } from './proxy/proxy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqljs',
      autoSave: true,
      location: 'vuedi.db',
      autoLoadEntities: true,
      synchronize: true,
      logging: false,
    }),
    AuthModule,
    ProjectsModule,
    PagesModule,
    DataSourcesModule,
    ProxyModule,
  ],
})
export class AppModule {}
