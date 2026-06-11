<template>
  <div class="preview-page">
    <div class="preview-toolbar">
      <el-radio-group v-model="device" size="small">
        <el-radio-button value="pc">PC</el-radio-button>
        <el-radio-button value="tablet">平板</el-radio-button>
        <el-radio-button value="mobile">手机</el-radio-button>
      </el-radio-group>
    </div>
    <div class="preview-body">
      <div class="preview-frame" :class="device">
        <div class="preview-content">
          <RuntimeRenderer :components="components" />
        </div>
      </div>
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
const device = ref('pc');

onMounted(async () => {
  const pageId = route.params.pageId as string;
  try {
    const res = await getPage(pageId);
    components.value = res.data.schema?.components || [];
  } catch {
    components.value = [];
  }
});
</script>

<style scoped>
.preview-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}
.preview-toolbar {
  display: flex;
  justify-content: center;
  padding: 12px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}
.preview-body {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
}
.preview-frame {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  transition: width 0.3s;
}
.preview-frame.pc {
  width: 100%;
  max-width: 960px;
}
.preview-frame.tablet {
  width: 768px;
}
.preview-frame.mobile {
  width: 375px;
}
.preview-content {
  padding: 24px;
}
</style>
