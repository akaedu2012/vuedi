import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataSource } from '../common/entities/datasource.entity';
import { Project } from '../common/entities/project.entity';
import { CreateDataSourceDto, UpdateDataSourceDto } from './datasource.dto';

@Injectable()
export class DataSourcesService {
  constructor(
    @InjectRepository(DataSource)
    private dsRepo: Repository<DataSource>,
    @InjectRepository(Project)
    private projectRepo: Repository<Project>,
  ) {}

  private async verifyProjectOwnership(projectId: string, userId: string) {
    const project = await this.projectRepo.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException('项目不存在');
    if (project.userId !== userId) throw new ForbiddenException();
    return project;
  }

  async findAll(projectId: string, userId: string) {
    await this.verifyProjectOwnership(projectId, userId);
    return this.dsRepo.find({ where: { projectId }, order: { updatedAt: 'DESC' } });
  }

  async findOne(id: string) {
    const ds = await this.dsRepo.findOne({ where: { id } });
    if (!ds) throw new NotFoundException('数据源不存在');
    return ds;
  }

  async create(projectId: string, dto: CreateDataSourceDto, userId: string) {
    await this.verifyProjectOwnership(projectId, userId);
    const ds = this.dsRepo.create({ ...dto, projectId });
    return this.dsRepo.save(ds);
  }

  async update(id: string, dto: UpdateDataSourceDto) {
    const ds = await this.findOne(id);
    if (dto.name !== undefined) ds.name = dto.name;
    if (dto.config !== undefined) ds.config = dto.config;
    return this.dsRepo.save(ds);
  }

  async remove(id: string) {
    const ds = await this.findOne(id);
    await this.dsRepo.remove(ds);
    return { message: '删除成功' };
  }

  async testConnection(id: string) {
    const ds = await this.findOne(id);
    if (ds.type === 'rest_api') {
      try {
        const baseUrl = ds.config?.baseUrl;
        if (!baseUrl) return { success: false, message: '未配置 baseUrl' };
        const response = await fetch(baseUrl, {
          headers: ds.config?.headers || {},
          signal: AbortSignal.timeout(5000),
        });
        return {
          success: response.ok,
          message: response.ok ? '连接成功' : `HTTP ${response.status}`,
        };
      } catch (e: any) {
        return { success: false, message: e.message || '连接失败' };
      }
    }
    return { success: false, message: '不支持的数据源类型' };
  }
}
