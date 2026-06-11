// 组件类型
export type ComponentType = 'input' | 'select' | 'text' | 'button' | 'table' | 'form';

// 组件属性
export interface ComponentProps {
  [key: string]: any;
}

// 组件 Schema
export interface ComponentSchema {
  id: string;
  type: ComponentType;
  props: ComponentProps;
  style?: Record<string, string>;
  children?: ComponentSchema[];
}

// 页面配置
export interface PageConfig {
  title?: string;
  width?: string;
  backgroundColor?: string;
}

// 页面 Schema
export interface PageSchema {
  components: ComponentSchema[];
  pageConfig: PageConfig;
}

// 组件注册项
export interface ComponentRegistryItem {
  name: string;
  icon: string;
  category: 'form' | 'display' | 'container';
  defaultProps: ComponentProps;
  defaultStyle?: Record<string, string>;
}

// 项目
export interface Project {
  id: string;
  name: string;
  description: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// 页面
export interface Page {
  id: string;
  name: string;
  projectId: string;
  schema: PageSchema;
  status: 'draft' | 'published';
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// 数据源
export interface DataSource {
  id: string;
  name: string;
  type: 'rest_api' | 'database';
  config: Record<string, any>;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

// 用户
export interface User {
  id: string;
  username: string;
  email: string;
}
