<template>
  <div class="designer-button" :style="componentStyle">
    <el-button :type="component.props.type" :size="component.props.size">
      {{ component.props.text }}
    </el-button>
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
