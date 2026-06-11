import { Controller, Get, Post, Param, Query, Body } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataSource } from '../common/entities/datasource.entity';

@Controller('api/proxy')
export class ProxyController {
  constructor(
    @InjectRepository(DataSource)
    private dsRepo: Repository<DataSource>,
  ) {}

  @Get(':dataSourceId/:endpoint')
  async proxyGet(
    @Param('dataSourceId') dataSourceId: string,
    @Param('endpoint') endpoint: string,
    @Query() query: Record<string, string>,
  ) {
    return this.executeProxy(dataSourceId, endpoint, 'GET', query);
  }

  @Post(':dataSourceId/:endpoint')
  async proxyPost(
    @Param('dataSourceId') dataSourceId: string,
    @Param('endpoint') endpoint: string,
    @Body() body: any,
  ) {
    return this.executeProxy(dataSourceId, endpoint, 'POST', undefined, body);
  }

  private async executeProxy(
    dataSourceId: string,
    endpoint: string,
    method: string,
    query?: Record<string, string>,
    body?: any,
  ) {
    const ds = await this.dsRepo.findOne({ where: { id: dataSourceId } });
    if (!ds || ds.type !== 'rest_api') {
      return { error: '数据源无效' };
    }

    const config = ds.config as any;
    const endpointConfig = config?.endpoints?.[endpoint];
    if (!endpointConfig) {
      return { error: `未找到端点: ${endpoint}` };
    }

    const baseUrl = config.baseUrl || '';
    const path = endpointConfig.path || '';
    const url = new URL(path, baseUrl);

    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    try {
      const response = await fetch(url.toString(), {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(config.headers || {}),
        },
        body: method === 'POST' && body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10000),
      });

      const data = await response.json();
      return { success: true, data };
    } catch (e: any) {
      return { success: false, error: e.message || '代理请求失败' };
    }
  }
}
