<template>
  <div class="projects-page">
    <div class="page-header">
      <h1>我的项目</h1>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon>
        新建项目
      </el-button>
    </div>

    <div v-if="projects.length === 0" class="empty-state">
      <el-empty description="暂无项目，点击上方按钮创建" />
    </div>

    <div v-else class="project-grid">
      <el-card v-for="project in projects" :key="project.id" class="project-card" shadow="hover" @click="openProject(project)">
        <div class="project-info">
          <h3>{{ project.name }}</h3>
          <p>{{ project.description || '暂无描述' }}</p>
          <span class="project-time">更新于 {{ formatDate(project.updatedAt) }}</span>
        </div>
        <div class="project-actions" @click.stop>
          <el-dropdown>
            <el-button text circle>
              <el-icon><More /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="editProject(project)">编辑</el-dropdown-item>
                <el-dropdown-item @click="deleteProject(project)">删除</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-card>
    </div>

    <!-- 新建项目弹窗 -->
    <el-dialog v-model="showCreateDialog" title="新建项目" width="400px">
      <el-form :model="newProject" label-position="top">
        <el-form-item label="项目名称" required>
          <el-input v-model="newProject.name" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目描述">
          <el-input v-model="newProject.description" type="textarea" :rows="3" placeholder="请输入项目描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreateProject">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getProjects, createProject, deleteProject, updateProject } from '@/api/project';
import { getPages, createPage } from '@/api/page';
import { useAuthStore } from '@/stores/auth';
import type { Project } from '@/types';

const router = useRouter();
const authStore = useAuthStore();
const projects = ref<Project[]>([]);
const showCreateDialog = ref(false);
const newProject = ref({ name: '', description: '' });

onMounted(() => {
  loadProjects();
});

async function loadProjects() {
  try {
    const res = await getProjects();
    projects.value = res.data;
  } catch {
    ElMessage.error('加载项目列表失败');
  }
}

async function handleCreateProject() {
  if (!newProject.value.name) {
    ElMessage.warning('请输入项目名称');
    return;
  }
  try {
    await createProject(newProject.value);
    showCreateDialog.value = false;
    newProject.value = { name: '', description: '' };
    ElMessage.success('创建成功');
    loadProjects();
  } catch {
    ElMessage.error('创建失败');
  }
}

async function openProject(project: Project) {
  // 确保项目至少有一个页面
  const pagesRes = await getPages(project.id);
  let pageId: string;
  if (pagesRes.data.length === 0) {
    const newPage = await createPage(project.id, { name: '首页' });
    pageId = newPage.data.id;
  } else {
    pageId = pagesRes.data[0].id;
  }
  router.push({ path: `/editor/${project.id}`, query: { pageId } });
}

async function editProject(project: Project) {
  const { value } = await ElMessageBox.prompt('项目名称', '编辑项目', {
    inputValue: project.name,
  });
  if (value) {
    await updateProject(project.id, { name: value });
    loadProjects();
  }
}

async function deleteProject(project: Project) {
  await ElMessageBox.confirm('确定删除该项目？', '提示', { type: 'warning' });
  await deleteProject(project.id);
  ElMessage.success('删除成功');
  loadProjects();
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-CN');
}
</script>

<style scoped>
.projects-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.page-header h1 {
  font-size: 24px;
  color: #303133;
}
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}
.project-card {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.project-info h3 {
  font-size: 16px;
  margin-bottom: 8px;
}
.project-info p {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}
.project-time {
  font-size: 12px;
  color: #c0c4cc;
}
.empty-state {
  text-align: center;
  padding: 80px 0;
}
</style>
