<template>
  <el-container class="main-layout">
    <el-header class="header">
      <div class="header-left">
        <h2>📚 图书馆管理系统</h2>
      </div>
      <div class="header-center">
        <el-menu
          :default-active="activeMenu"
          mode="horizontal"
          @select="handleMenuSelect"
          :ellipsis="false"
        >
          <el-menu-item index="/home">首页</el-menu-item>
          <el-menu-item index="/books">图书检索</el-menu-item>
          <el-sub-menu index="my">
            <template #title>我的</template>
            <el-menu-item index="/my-borrows">当前借阅</el-menu-item>
            <el-menu-item index="/my-history">借阅历史</el-menu-item>
            <el-menu-item index="/my-reservations">我的预约</el-menu-item>
          </el-sub-menu>
          <el-sub-menu v-if="userStore.isLibrarian" index="admin">
            <template #title>管理</template>
            <el-menu-item index="/admin/dashboard">数据概览</el-menu-item>
            <el-menu-item index="/admin/books">图书管理</el-menu-item>
            <el-menu-item index="/admin/borrows">借阅管理</el-menu-item>
            <el-menu-item v-if="userStore.isAdmin" index="/admin/users">用户管理</el-menu-item>
            <el-menu-item index="/admin/announcements">公告管理</el-menu-item>
            <el-menu-item v-if="userStore.isAdmin" index="/admin/settings">系统设置</el-menu-item>
            <el-menu-item v-if="userStore.isAdmin" index="/admin/logs">日志管理</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </div>
      <div class="header-right">
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="32" :src="userStore.user?.avatar">
              {{ userStore.user?.name?.charAt(0) }}
            </el-avatar>
            <span class="user-name">{{ userStore.user?.name }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人信息</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-main class="main-content">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleMenuSelect = (index) => {
  router.push(index)
}

const handleCommand = (command) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
    })
  } else if (command === 'profile') {
    router.push('/profile')
  }
}
</script>

<style scoped lang="scss">
.main-layout {
  min-height: 100vh;
  
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;
    padding: 0 20px;
    
    .header-left {
      h2 {
        margin: 0;
        color: #409eff;
      }
    }
    
    .header-center {
      flex: 1;
      display: flex;
      justify-content: center;
      
      .el-menu {
        border-bottom: none;
      }
    }
    
    .header-right {
      .user-info {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        
        .user-name {
          color: #606266;
        }
      }
    }
  }
  
  .main-content {
    background: #f0f2f5;
    padding: 20px;
  }
}
</style>
