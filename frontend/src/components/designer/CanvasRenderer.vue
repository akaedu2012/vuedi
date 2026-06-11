<template>
  <div class="canvas-renderer">
    <template v-for="comp in components" :key="comp.id">
      <div
        class="canvas-component-wrapper"
        :class="{ selected: selectedId === comp.id }"
        @click.stop="$emit('select', comp.id)"
        @contextmenu.prevent="$emit('contextmenu', { event: $event, id: comp.id })"
      >
        <div v-if="selectedId === comp.id" class="component-actions">
          <el-button size="small" circle @click.stop="$emit('duplicate', comp.id)">
            <el-icon><CopyDocument /></el-icon>
          </el-button>
          <el-button size="small" circle type="danger" @click.stop="$emit('remove', comp.id)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
        <component :is="rendererMap[comp.type]" :component="comp" :selected-id="selectedId" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ComponentSchema, ComponentType } from '@/types';
import InputRenderer from './InputRenderer.vue';
import SelectRenderer from './SelectRenderer.vue';
import TextRenderer from './TextRenderer.vue';
import ButtonRenderer from './ButtonRenderer.vue';
import TableRenderer from './TableRenderer.vue';
import FormRenderer from './FormRenderer.vue';

defineProps<{
  components: ComponentSchema[];
  selectedId: string | null;
}>();

defineEmits<{
  select: [id: string];
  remove: [id: string];
  duplicate: [id: string];
  contextmenu: [payload: { event: MouseEvent; id: string }];
}>();

const rendererMap: Record<ComponentType, any> = {
  input: InputRenderer,
  select: SelectRenderer,
  text: TextRenderer,
  button: ButtonRenderer,
  table: TableRenderer,
  form: FormRenderer,
};
</script>

<style scoped>
.canvas-renderer {
  min-height: 400px;
}
.canvas-component-wrapper {
  position: relative;
  border: 2px solid transparent;
  cursor: pointer;
  transition: border-color 0.2s;
}
.canvas-component-wrapper:hover {
  border-color: #c6e2ff;
}
.canvas-component-wrapper.selected {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.04);
}
.component-actions {
  position: absolute;
  top: -12px;
  right: 4px;
  z-index: 10;
  display: flex;
  gap: 4px;
}
</style>
