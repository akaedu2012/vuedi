<template>
  <div
    class="designer-text"
    :style="{
      ...componentStyle,
      fontSize: component.props.fontSize,
      color: component.props.color,
    }"
  >
    {{ component.props.content }}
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
