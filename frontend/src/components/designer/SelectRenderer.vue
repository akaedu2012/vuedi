<template>
  <div class="designer-select" :style="componentStyle">
    <label class="designer-label">
      {{ component.props.label }}
      <span v-if="component.props.required" class="required">*</span>
    </label>
    <el-select :placeholder="component.props.placeholder" disabled style="width: 100%" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ComponentSchema } from '@/types';

const props = defineProps<{ component: ComponentSchema }>();

const componentStyle = computed(() => ({
  ...props.component.style,
}));
</script>

<style scoped>
.designer-select {
  padding: 4px;
}
.designer-label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  color: #606266;
}
.required {
  color: #f56c6c;
}
</style>
