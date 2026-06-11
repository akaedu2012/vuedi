import type { ComponentRegistryItem, ComponentType } from '@/types';

export const componentRegistry: Record<ComponentType, ComponentRegistryItem> = {
  input: {
    name: '输入框',
    icon: 'Edit',
    category: 'form',
    defaultProps: {
      label: '输入框',
      placeholder: '请输入',
      required: false,
      fieldName: '',
    },
    defaultStyle: { width: '100%', marginBottom: '16px' },
  },
  select: {
    name: '选择器',
    icon: 'Select',
    category: 'form',
    defaultProps: {
      label: '选择器',
      placeholder: '请选择',
      required: false,
      fieldName: '',
      options: [
        { label: '选项1', value: '1' },
        { label: '选项2', value: '2' },
      ],
    },
    defaultStyle: { width: '100%', marginBottom: '16px' },
  },
  text: {
    name: '文本',
    icon: 'Document',
    category: 'display',
    defaultProps: {
      content: '这是一段文本',
      fontSize: '14px',
      color: '#333333',
    },
    defaultStyle: { marginBottom: '8px' },
  },
  button: {
    name: '按钮',
    icon: 'Operation',
    category: 'form',
    defaultProps: {
      text: '按钮',
      type: 'primary',
      size: 'default',
    },
    defaultStyle: { marginBottom: '16px' },
  },
  table: {
    name: '表格',
    icon: 'Grid',
    category: 'display',
    defaultProps: {
      columns: [
        { key: 'col1', title: '列1' },
        { key: 'col2', title: '列2' },
      ],
      dataSourceId: '',
      endpoint: 'list',
      pageSize: 10,
    },
    defaultStyle: { width: '100%' },
  },
  form: {
    name: '表单容器',
    icon: 'Tickets',
    category: 'container',
    defaultProps: {
      labelWidth: '100px',
      submitText: '提交',
    },
    defaultStyle: {
      padding: '16px',
      border: '1px dashed #dcdfe6',
      borderRadius: '4px',
      minHeight: '60px',
    },
  },
};
