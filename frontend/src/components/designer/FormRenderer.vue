<template>
  <div class="designer-form" :style="componentStyle">
    <div v-if="!component.children || component.children.length === 0" class="form-placeholder">
      拖入组件到表单容器
    </div>
    <template v-else>
      <CanvasRenderer
        :components="component.children"
        :selected-id="selectedId"
        @select="(id: string) => $emit('select', id)"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ComponentSchema } from '@/types';
import CanvasRenderer from './CanvasRenderer.vue';

const props = defineProps<{
  component: ComponentSchema;
  selectedId: string | null;
}>();

defineEmits<{
  select: [id: string];
}>();

const componentStyle = computed(() => ({
  ...props.component.style,
}));
</script>

<style scoped>
.designer-form {
  min-height: 60px;
}
.form-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  color: #c0c4cc;
  font-size: 14px;
}
</style>
