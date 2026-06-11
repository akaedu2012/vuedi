<template>
  <div class="runtime-renderer">
    <template v-for="comp in components" :key="comp.id">
      <!-- 输入框 -->
      <div v-if="comp.type === 'input'" :style="comp.style">
        <label class="runtime-label">
          {{ comp.props.label }}
          <span v-if="comp.props.required" class="required">*</span>
        </label>
        <el-input
          v-model="formData[comp.props.fieldName || comp.id]"
          :placeholder="comp.props.placeholder"
        />
      </div>

      <!-- 选择器 -->
      <div v-if="comp.type === 'select'" :style="comp.style">
        <label class="runtime-label">
          {{ comp.props.label }}
          <span v-if="comp.props.required" class="required">*</span>
        </label>
        <el-select
          v-model="formData[comp.props.fieldName || comp.id]"
          :placeholder="comp.props.placeholder"
          style="width: 100%"
        >
          <el-option
            v-for="opt in comp.props.options"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </div>

      <!-- 文本 -->
      <div
        v-if="comp.type === 'text'"
        :style="{ ...comp.style, fontSize: comp.props.fontSize, color: comp.props.color }"
      >
        {{ comp.props.content }}
      </div>

      <!-- 按钮 -->
      <div v-if="comp.type === 'button'" :style="comp.style">
        <el-button :type="comp.props.type" :size="comp.props.size">
          {{ comp.props.text }}
        </el-button>
      </div>

      <!-- 表格 -->
      <div v-if="comp.type === 'table'" :style="comp.style">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column
            v-for="col in comp.props.columns"
            :key="col.key"
            :prop="col.key"
            :label="col.title"
          />
        </el-table>
      </div>

      <!-- 表单容器 -->
      <div v-if="comp.type === 'form'" :style="comp.style">
        <el-form :label-width="comp.props.labelWidth">
          <RuntimeRenderer
            v-if="comp.children"
            :components="comp.children"
            :form-data="formData"
          />
          <el-form-item>
            <el-button type="primary">{{ comp.props.submitText }}</el-button>
          </el-form-item>
        </el-form>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { ComponentSchema } from '@/types';

const props = defineProps<{
  components: ComponentSchema[];
  formData?: Record<string, any>;
}>();

const formData = ref<Record<string, any>>(props.formData || {});
const tableData = ref<any[]>([]);

onMounted(async () => {
  // 加载表格数据
  for (const comp of props.components) {
    if (comp.type === 'table' && comp.props.dataSourceId) {
      await loadTableData(comp);
    }
    if (comp.children) {
      for (const child of comp.children) {
        if (child.type === 'table' && child.props.dataSourceId) {
          await loadTableData(child);
        }
      }
    }
  }
});

async function loadTableData(comp: ComponentSchema) {
  try {
    const dsId = comp.props.dataSourceId;
    const endpoint = comp.props.endpoint || 'list';
    const res = await fetch(`/api/proxy/${dsId}/${endpoint}`);
    const json = await res.json();
    if (json.success && json.data) {
      tableData.value = Array.isArray(json.data) ? json.data : (json.data.data || []);
    }
  } catch {
    tableData.value = [];
  }
}
</script>

<style scoped>
.runtime-renderer {
  width: 100%;
}
.runtime-label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  color: #606266;
}
.required {
  color: #f56c6c;
}
</style>
