<template>
  <div class="property-panel">
    <div v-if="!component" class="empty-state">
      <el-icon :size="40" color="#c0c4cc"><InfoFilled /></el-icon>
      <p>请选择一个组件</p>
    </div>

    <template v-else>
      <h3 class="panel-title">{{ componentRegistry[component.type]?.name }} 属性</h3>

      <!-- 输入框属性 -->
      <template v-if="component.type === 'input'">
        <el-form label-position="top" size="small">
          <el-form-item label="标签">
            <el-input v-model="component.props.label" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="占位符">
            <el-input v-model="component.props.placeholder" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="字段名">
            <el-input v-model="component.props.fieldName" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="必填">
            <el-switch v-model="component.props.required" @change="onPropChange" />
          </el-form-item>
        </el-form>
      </template>

      <!-- 选择器属性 -->
      <template v-if="component.type === 'select'">
        <el-form label-position="top" size="small">
          <el-form-item label="标签">
            <el-input v-model="component.props.label" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="占位符">
            <el-input v-model="component.props.placeholder" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="字段名">
            <el-input v-model="component.props.fieldName" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="必填">
            <el-switch v-model="component.props.required" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="选项">
            <div v-for="(opt, idx) in component.props.options" :key="idx" class="option-row">
              <el-input v-model="opt.label" size="small" placeholder="标签" style="width: 45%" @change="onPropChange" />
              <el-input v-model="opt.value" size="small" placeholder="值" style="width: 45%" @change="onPropChange" />
              <el-button size="small" type="danger" circle @click="removeOption(idx)">
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
            <el-button size="small" @click="addOption">添加选项</el-button>
          </el-form-item>
        </el-form>
      </template>

      <!-- 文本属性 -->
      <template v-if="component.type === 'text'">
        <el-form label-position="top" size="small">
          <el-form-item label="内容">
            <el-input v-model="component.props.content" type="textarea" :rows="3" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="字号">
            <el-select v-model="component.props.fontSize" @change="onPropChange">
              <el-option label="12px" value="12px" />
              <el-option label="14px" value="14px" />
              <el-option label="16px" value="16px" />
              <el-option label="18px" value="18px" />
              <el-option label="24px" value="24px" />
            </el-select>
          </el-form-item>
          <el-form-item label="颜色">
            <el-color-picker v-model="component.props.color" @change="onPropChange" />
          </el-form-item>
        </el-form>
      </template>

      <!-- 按钮属性 -->
      <template v-if="component.type === 'button'">
        <el-form label-position="top" size="small">
          <el-form-item label="文本">
            <el-input v-model="component.props.text" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="component.props.type" @change="onPropChange">
              <el-option label="主要" value="primary" />
              <el-option label="成功" value="success" />
              <el-option label="警告" value="warning" />
              <el-option label="危险" value="danger" />
              <el-option label="默认" value="default" />
            </el-select>
          </el-form-item>
          <el-form-item label="尺寸">
            <el-select v-model="component.props.size" @change="onPropChange">
              <el-option label="大" value="large" />
              <el-option label="默认" value="default" />
              <el-option label="小" value="small" />
            </el-select>
          </el-form-item>
        </el-form>
      </template>

      <!-- 表格属性 -->
      <template v-if="component.type === 'table'">
        <el-form label-position="top" size="small">
          <el-form-item label="列配置">
            <div v-for="(col, idx) in component.props.columns" :key="idx" class="option-row">
              <el-input v-model="col.title" size="small" placeholder="列标题" style="width: 45%" @change="onPropChange" />
              <el-input v-model="col.key" size="small" placeholder="字段key" style="width: 45%" @change="onPropChange" />
              <el-button size="small" type="danger" circle @click="removeColumn(idx)">
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
            <el-button size="small" @click="addColumn">添加列</el-button>
          </el-form-item>
          <el-form-item label="每页条数">
            <el-input-number v-model="component.props.pageSize" :min="5" :max="100" @change="onPropChange" />
          </el-form-item>
        </el-form>
      </template>

      <!-- 表单容器属性 -->
      <template v-if="component.type === 'form'">
        <el-form label-position="top" size="small">
          <el-form-item label="标签宽度">
            <el-input v-model="component.props.labelWidth" @change="onPropChange" />
          </el-form-item>
          <el-form-item label="提交按钮文本">
            <el-input v-model="component.props.submitText" @change="onPropChange" />
          </el-form-item>
        </el-form>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useEditorStore } from '@/stores/editor';
import { componentRegistry } from './registry';

const editorStore = useEditorStore();

const component = computed(() => editorStore.selectedComponent);

function onPropChange() {
  // 触发保存历史记录
  editorStore.saveHistory();
}

function addOption() {
  if (component.value && component.value.type === 'select') {
    component.value.props.options.push({ label: '新选项', value: '' });
    onPropChange();
  }
}

function removeOption(idx: number) {
  if (component.value && component.value.type === 'select') {
    component.value.props.options.splice(idx, 1);
    onPropChange();
  }
}

function addColumn() {
  if (component.value && component.value.type === 'table') {
    const len = component.value.props.columns.length;
    component.value.props.columns.push({ key: `col${len + 1}`, title: `列${len + 1}` });
    onPropChange();
  }
}

function removeColumn(idx: number) {
  if (component.value && component.value.type === 'table') {
    component.value.props.columns.splice(idx, 1);
    onPropChange();
  }
}

import { computed } from 'vue';
</script>

<style scoped>
.property-panel {
  padding: 12px;
  height: 100%;
  overflow-y: auto;
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #c0c4cc;
}
.panel-title {
  font-size: 15px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
}
.option-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
}
</style>
