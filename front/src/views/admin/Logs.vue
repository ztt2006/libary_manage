<template>
  <div class="logs-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="操作日志" name="operation">
        <el-table :data="operationLogs" v-loading="operationLoading" stripe>
          <el-table-column prop="userId" label="用户ID" width="80" />
          <el-table-column prop="action" label="操作" width="120" />
          <el-table-column prop="target" label="目标" width="120" />
          <el-table-column prop="details" label="详情" min-width="200" show-overflow-tooltip />
          <el-table-column prop="ipAddress" label="IP地址" width="140" />
          <el-table-column label="时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination" v-if="operationTotal > 0">
          <el-pagination
            v-model:current-page="operationPage"
            v-model:page-size="operationLimit"
            :total="operationTotal"
            :page-sizes="[20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchOperationLogs"
            @size-change="fetchOperationLogs"
          />
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="登录日志" name="login">
        <el-table :data="loginLogs" v-loading="loginLoading" stripe>
          <el-table-column prop="user.name" label="用户" width="120" />
          <el-table-column prop="user.email" label="邮箱" width="200" />
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.success" type="success">成功</el-tag>
              <el-tag v-else type="danger">失败</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ipAddress" label="IP地址" width="140" />
          <el-table-column prop="userAgent" label="User Agent" min-width="300" show-overflow-tooltip />
          <el-table-column label="时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination" v-if="loginTotal > 0">
          <el-pagination
            v-model:current-page="loginPage"
            v-model:page-size="loginLimit"
            :total="loginTotal"
            :page-sizes="[20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchLoginLogs"
            @size-change="fetchLoginLogs"
          />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { getOperationLogs, getLoginLogs } from '@/api/index'
import dayjs from 'dayjs'

const activeTab = ref('operation')
const operationLogs = ref([])
const loginLogs = ref([])
const operationLoading = ref(false)
const loginLoading = ref(false)
const operationTotal = ref(0)
const loginTotal = ref(0)
const operationPage = ref(1)
const operationLimit = ref(20)
const loginPage = ref(1)
const loginLimit = ref(20)

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD HH:mm:ss')

const fetchOperationLogs = async () => {
  operationLoading.value = true
  try {
    const data = await getOperationLogs({
      page: operationPage.value,
      limit: operationLimit.value
    })
    operationLogs.value = data.logs
    operationTotal.value = data.total
  } catch (error) {
    console.error('Fetch operation logs error:', error)
  } finally {
    operationLoading.value = false
  }
}

const fetchLoginLogs = async () => {
  loginLoading.value = true
  try {
    const data = await getLoginLogs({
      page: loginPage.value,
      limit: loginLimit.value
    })
    loginLogs.value = data.logs
    loginTotal.value = data.total
  } catch (error) {
    console.error('Fetch login logs error:', error)
  } finally {
    loginLoading.value = false
  }
}

watch(activeTab, (newVal) => {
  if (newVal === 'operation') {
    fetchOperationLogs()
  } else if (newVal === 'login') {
    fetchLoginLogs()
  }
})

onMounted(() => {
  fetchOperationLogs()
})
</script>

<style scoped lang="scss">
.logs-page {
  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
