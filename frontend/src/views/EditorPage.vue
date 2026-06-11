<template>
  <div class="editor-page">
    <!-- 顶部工具栏 -->
    <div class="editor-toolbar">
      <div class="toolbar-left">
        <el-button @click="goBack" text>
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <el-divider direction="vertical" />
        <span class="page-name">{{ editorStore.pageName }}</span>
      </div>
      <div class="toolbar-center">
        <el-button-group>
          <el-button size="small" @click="editorStore.undo()" :disabled="editorStore.historyIndex <= 0">
            <el-icon><RefreshLeft /></el-icon>
            撤销
          </el-button>
          <el-button size="small" @click="editorStore.redo()" :disabled="editorStore.historyIndex >= editorStore.history.length - 1">
            <el-icon><RefreshRight /></el-icon>
            重做
          </el-button>
        </el-button-group>
      </div>
      <div class="toolbar-right">
        <el-button @click="handleSave" type="primary" size="small" :loading="saving">
          <el-icon><Check /></el-icon>
          保存
        </el-button>
        <el-button @click="handlePreview" size="small">
          <el-icon><View /></el-icon>
          预览
        </el-button>
      </div>
    </div>

    <!-- 三栏编辑器 -->
    <div class="editor-body">
      <!-- 左侧组件面板 -->
      <div class="editor-left">
        <ComponentPanel />
      </div>

      <!-- 中间画布 -->
      <div class="editor-center">
        <div
          class="canvas"
          :style="{ backgroundColor: editorStore.pageSchema.pageConfig.backgroundColor }"
          @drop.prevent="onDrop"
          @dragover.prevent="onDragOver"
        >
          <CanvasRenderer
            :components="editorStore.pageSchema.components"
            :selected-id="editorStore.selectedComponentId"
            @select="editorStore.selectComponent"
            @remove="editorStore.removeComponent"
            @duplicate="editorStore.duplicateComponent"
          />
        </div>
      </div>

      <!-- 右侧属性面板 -->
      <div class="editor-right">
        <PropertyPanel />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useEditorStore } from '@/stores/editor';
import { getPageFull, updatePageSchema } from '@/api/page';
import ComponentPanel from '@/components/designer/ComponentPanel.vue';
import CanvasRenderer from '@/components/designer/CanvasRenderer.vue';
import PropertyPanel from '@/components/designer/PropertyPanel.vue';
import type { ComponentType } from '@/types';

const route = useRoute();
const router = useRouter();
const editorStore = useEditorStore();
const saving = ref(false);

const projectId = route.params.projectId as string;
const pageId = route.query.pageId as string;

onMounted(async () => {
  if (pageId) {
    try {
      const res = await getPageFull(projectId, pageId);
      editorStore.setPageSchema(res.data.schema);
      editorStore.pageName = res.data.name;
    } catch {
      ElMessage.error('加载页面失败');
    }
  }
  document.addEventListener('keydown', handleKeyboard);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeyboard);
});

function handleKeyboard(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
    e.preventDefault();
    editorStore.undo();
  }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
    e.preventDefault();
    editorStore.redo();
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (editorStore.selectedComponentId && document.activeElement === document.body) {
      editorStore.removeComponent(editorStore.selectedComponentId);
    }
  }
}

function onDrop(e: DragEvent) {
  const type = e.dataTransfer?.getData('componentType') as ComponentType;
  if (type) {
    editorStore.addComponent(type);
  }
}

function onDragOver(e: DragEvent) {
  e.dataTransfer!.dropEffect = 'copy';
}

async function handleSave() {
  if (!pageId) {
    ElMessage.warning('请先从项目列表进入编辑器');
    return;
  }
  saving.value = true;
  try {
    await updatePageSchema(projectId, pageId, editorStore.pageSchema);
    ElMessage.success('保存成功');
  } catch {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
}

function handlePreview() {
  if (pageId) {
    window.open(`/preview/${pageId}`, '_blank');
  }
}

function goBack() {
  router.push('/projects');
}
</script>

<style scoped>
.editor-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}
.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  height: 48px;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
  flex-shrink: 0;
}
.toolbar-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.page-name {
  font-size: 14px;
  font-weight: 500;
}
.toolbar-right {
  display: flex;
  gap: 8px;
}
.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.editor-left {
  width: 220px;
  border-right: 1px solid #e4e7ed;
  background: #fafafa;
  overflow-y: auto;
  flex-shrink: 0;
}
.editor-center {
  flex: 1;
  overflow-y: auto;
  background: #f0f2f5;
  display: flex;
  justify-content: center;
  padding: 24px;
}
.canvas {
  width: 100%;
  max-width: 800px;
  min-height: 600px;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 24px;
}
.editor-right {
  width: 280px;
  border-left: 1px solid #e4e7ed;
  background: #fafafa;
  overflow-y: auto;
  flex-shrink: 0;
}
</style>
