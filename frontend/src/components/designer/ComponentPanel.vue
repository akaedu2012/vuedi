<template>
  <div class="component-panel">
    <h3 class="panel-title">组件库</h3>

    <div class="category">
      <h4 class="category-title">表单组件</h4>
      <div class="component-list">
        <div
          v-for="item in formComponents"
          :key="item.key"
          class="component-item"
          draggable="true"
          @dragstart="onDragStart($event, item.key)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.name }}</span>
        </div>
      </div>
    </div>

    <div class="category">
      <h4 class="category-title">展示组件</h4>
      <div class="component-list">
        <div
          v-for="item in displayComponents"
          :key="item.key"
          class="component-item"
          draggable="true"
          @dragstart="onDragStart($event, item.key)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.name }}</span>
        </div>
      </div>
    </div>

    <div class="category">
      <h4 class="category-title">容器组件</h4>
      <div class="component-list">
        <div
          v-for="item in containerComponents"
          :key="item.key"
          class="component-item"
          draggable="true"
          @dragstart="onDragStart($event, item.key)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { componentRegistry } from './registry';
import type { ComponentType } from '@/types';

const allComponents = computed(() =>
  Object.entries(componentRegistry).map(([key, val]) => ({
    key: key as ComponentType,
    ...val,
  })),
);

const formComponents = computed(() => allComponents.value.filter((c) => c.category === 'form'));
const displayComponents = computed(() => allComponents.value.filter((c) => c.category === 'display'));
const containerComponents = computed(() => allComponents.value.filter((c) => c.category === 'container'));

function onDragStart(e: DragEvent, type: ComponentType) {
  e.dataTransfer!.effectAllowed = 'copy';
  e.dataTransfer!.setData('componentType', type);
}
</script>

<style scoped>
.component-panel {
  padding: 12px;
  height: 100%;
  overflow-y: auto;
}
.panel-title {
  font-size: 15px;
  margin-bottom: 12px;
}
.category-title {
  font-size: 13px;
  color: #909399;
  margin: 12px 0 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #ebeef5;
}
.component-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.component-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 4px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: grab;
  font-size: 12px;
  color: #606266;
  transition: all 0.2s;
  user-select: none;
}
.component-item:hover {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}
.component-item:active {
  cursor: grabbing;
}
.component-item .el-icon {
  font-size: 20px;
  margin-bottom: 4px;
}
</style>
