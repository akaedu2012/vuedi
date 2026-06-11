import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Page } from '../common/entities/page.entity';
import { Project } from '../common/entities/project.entity';
import { CreatePageDto, UpdatePageDto } from './page.dto';

@Injectable()
export class PagesService {
  constructor(
    @InjectRepository(Page)
    private pageRepo: Repository<Page>,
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
    return this.pageRepo.find({
      where: { projectId },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const page = await this.pageRepo.findOne({ where: { id }, relations: ['project'] });
    if (!page) throw new NotFoundException('页面不存在');
    return page;
  }

  async create(projectId: string, dto: CreatePageDto, userId: string) {
    await this.verifyProjectOwnership(projectId, userId);
    const page = this.pageRepo.create({
      ...dto,
      projectId,
      schema: { components: [], pageConfig: {} },
    });
    return this.pageRepo.save(page);
  }

  async update(id: string, dto: UpdatePageDto) {
    const page = await this.findOne(id);
    if (dto.name !== undefined) page.name = dto.name;
    if (dto.schema !== undefined) page.schema = dto.schema;
    return this.pageRepo.save(page);
  }

  async updateSchema(id: string, schema: Record<string, any>) {
    const page = await this.findOne(id);
    page.schema = schema;
    return this.pageRepo.save(page);
  }

  async publish(id: string) {
    const page = await this.findOne(id);
    page.status = 'published';
    page.publishedAt = new Date();
    return this.pageRepo.save(page);
  }

  async remove(id: string) {
    const page = await this.findOne(id);
    await this.pageRepo.remove(page);
    return { message: '删除成功' };
  }

  async getRuntimePage(id: string) {
    const page = await this.pageRepo.findOne({ where: { id } });
    if (!page) throw new NotFoundException('页面不存在');
    return page;
  }
}
