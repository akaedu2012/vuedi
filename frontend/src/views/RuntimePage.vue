<template>
  <div class="runtime-page">
    <div class="runtime-container">
      <RuntimeRenderer :components="components" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { getPage } from '@/api/page';
import RuntimeRenderer from '@/components/designer/RuntimeRenderer.vue';
import type { ComponentSchema } from '@/types';

const route = useRoute();
const components = ref<ComponentSchema[]>([]);

onMounted(async () => {
  const pageId = route.params.pageId as string;
  try {
    const res = await getPage(pageId);
    components.value = res.data.schema?.components || [];
    document.title = res.data.schema?.pageConfig?.title || res.data.name;
  } catch {
    components.value = [];
  }
});
</script>

<style scoped>
.runtime-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 40px 0;
}
.runtime-container {
  max-width: 800px;
  margin: 0 auto;
  background: #fff;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}
</style>
