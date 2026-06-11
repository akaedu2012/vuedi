import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { nanoid } from 'nanoid';
import type { ComponentSchema, PageSchema, ComponentType } from '@/types';
import { componentRegistry } from '@/components/designer/registry';

export const useEditorStore = defineStore('editor', () => {
  const pageSchema = ref<PageSchema>({
    components: [],
    pageConfig: { title: '未命名页面', backgroundColor: '#ffffff' },
  });
  const selectedComponentId = ref<string | null>(null);
  const pageName = ref('未命名页面');

  // 撤销/重做
  const history = ref<PageSchema[]>([]);
  const historyIndex = ref(-1);
  const maxHistory = 50;

  const selectedComponent = computed(() => {
    if (!selectedComponentId.value) return null;
    return findComponentById(pageSchema.value.components, selectedComponentId.value);
  });

  function findComponentById(components: ComponentSchema[], id: string): ComponentSchema | null {
    for (const comp of components) {
      if (comp.id === id) return comp;
      if (comp.children) {
        const found = findComponentById(comp.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  function saveHistory() {
    const snapshot = JSON.parse(JSON.stringify(pageSchema.value));
    // 清除当前位置之后的历史
    history.value = history.value.slice(0, historyIndex.value + 1);
    history.value.push(snapshot);
    if (history.value.length > maxHistory) {
      history.value.shift();
    }
    historyIndex.value = history.value.length - 1;
  }

  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--;
      pageSchema.value = JSON.parse(JSON.stringify(history.value[historyIndex.value]));
    }
  }

  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++;
      pageSchema.value = JSON.parse(JSON.stringify(history.value[historyIndex.value]));
    }
  }

  function addComponent(type: ComponentType, parentId?: string) {
    saveHistory();
    const def = componentRegistry[type];
    const newComp: ComponentSchema = {
      id: nanoid(8),
      type,
      props: JSON.parse(JSON.stringify(def.defaultProps)),
      style: def.defaultStyle ? { ...def.defaultStyle } : {},
      children: type === 'form' ? [] : undefined,
    };

    if (parentId) {
      const parent = findComponentById(pageSchema.value.components, parentId);
      if (parent && parent.children) {
        parent.children.push(newComp);
      }
    } else {
      pageSchema.value.components.push(newComp);
    }

    selectedComponentId.value = newComp.id;
  }

  function removeComponent(id: string) {
    saveHistory();
    const remove = (components: ComponentSchema[]): boolean => {
      const idx = components.findIndex((c) => c.id === id);
      if (idx !== -1) {
        components.splice(idx, 1);
        return true;
      }
      for (const comp of components) {
        if (comp.children && remove(comp.children)) return true;
      }
      return false;
    };
    remove(pageSchema.value.components);
    if (selectedComponentId.value === id) {
      selectedComponentId.value = null;
    }
  }

  function duplicateComponent(id: string) {
    const comp = findComponentById(pageSchema.value.components, id);
    if (!comp) return;
    saveHistory();
    const newComp: ComponentSchema = {
      ...JSON.parse(JSON.stringify(comp)),
      id: nanoid(8),
    };
    const parent = findParentComponent(pageSchema.value.components, id);
    if (parent && parent.children) {
      const idx = parent.children.findIndex((c) => c.id === id);
      parent.children.splice(idx + 1, 0, newComp);
    } else {
      const idx = pageSchema.value.components.findIndex((c) => c.id === id);
      pageSchema.value.components.splice(idx + 1, 0, newComp);
    }
    selectedComponentId.value = newComp.id;
  }

  function findParentComponent(components: ComponentSchema[], childId: string): ComponentSchema | null {
    for (const comp of components) {
      if (comp.children) {
        if (comp.children.some((c) => c.id === childId)) return comp;
        const found = findParentComponent(comp.children, childId);
        if (found) return found;
      }
    }
    return null;
  }

  function selectComponent(id: string | null) {
    selectedComponentId.value = id;
  }

  function updateComponentProp(id: string, key: string, value: any) {
    const comp = findComponentById(pageSchema.value.components, id);
    if (comp) {
      comp.props[key] = value;
    }
  }

  function updateComponentStyle(id: string, key: string, value: string) {
    const comp = findComponentById(pageSchema.value.components, id);
    if (comp && comp.style) {
      comp.style[key] = value;
    }
  }

  function setPageSchema(schema: PageSchema) {
    pageSchema.value = schema;
    selectedComponentId.value = null;
    // 初始化历史
    history.value = [JSON.parse(JSON.stringify(schema))];
    historyIndex.value = 0;
  }

  function moveComponent(id: string, targetIndex: number, targetParentId?: string) {
    saveHistory();
    // 简单移动：先移除再插入
    const comp = findComponentById(pageSchema.value.components, id);
    if (!comp) return;
    const clone = JSON.parse(JSON.stringify(comp));
    removeComponentWithoutHistory(id);

    if (targetParentId) {
      const parent = findComponentById(pageSchema.value.components, targetParentId);
      if (parent && parent.children) {
        parent.children.splice(targetIndex, 0, clone);
      }
    } else {
      pageSchema.value.components.splice(targetIndex, 0, clone);
    }
  }

  function removeComponentWithoutHistory(id: string) {
    const remove = (components: ComponentSchema[]): boolean => {
      const idx = components.findIndex((c) => c.id === id);
      if (idx !== -1) {
        components.splice(idx, 1);
        return true;
      }
      for (const comp of components) {
        if (comp.children && remove(comp.children)) return true;
      }
      return false;
    };
    remove(pageSchema.value.components);
  }

  return {
    pageSchema,
    pageName,
    selectedComponentId,
    selectedComponent,
    history,
    historyIndex,
    addComponent,
    removeComponent,
    duplicateComponent,
    selectComponent,
    updateComponentProp,
    updateComponentStyle,
    setPageSchema,
    moveComponent,
    undo,
    redo,
    saveHistory,
  };
});
