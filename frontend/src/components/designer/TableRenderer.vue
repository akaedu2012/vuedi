<template>
  <div class="designer-table" :style="componentStyle">
    <el-table :data="mockData" border style="width: 100%">
      <el-table-column
        v-for="col in component.props.columns"
        :key="col.key"
        :prop="col.key"
        :label="col.title"
      />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ComponentSchema } from '@/types';

const props = defineProps<{ component: ComponentSchema }>();

const componentStyle = computed(() => ({
  ...props.component.style,
}));

const mockData = [
  { col1: '示例数据', col2: '示例数据' },
  { col1: '示例数据', col2: '示例数据' },
];
</script>
