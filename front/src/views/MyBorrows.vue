<template>
  <div class="my-borrows-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Reading /></el-icon> 当前借阅</span>
        </div>
      </template>
      
      <el-table :data="borrows" v-loading="loading" stripe>
        <el-table-column prop="book.title" label="书名" min-width="200" />
        <el-table-column prop="book.author" label="作者" width="150" />
        <el-table-column label="借阅日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.borrowDate) }}
          </template>
        </el-table-column>
        <el-table-column label="应还日期" width="120">
          <template #default="{ row }">
            <span :class="{ 'overdue': isOverdue(row.dueDate) }">
              {{ formatDate(row.dueDate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="剩余天数" width="100">
          <template #default="{ row }">
            <el-tag :type="getDaysLeftType(row.dueDate)">
              {{ getDaysLeft(row.dueDate) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="续借次数" width="100">
          <template #default="{ row }">
            {{ row.renewCount }}/{{ maxRenewTimes }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleRenew(row)" :disabled="row.renewCount >= maxRenewTimes">
              续借
            </el-button>
            <el-button type="success" size="small" @click="handleReturn(row)">
              归还
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="!loading && borrows.length === 0" description="暂无借阅记录" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyBorrows, returnBook, renewBook } from '@/api/borrow'
import { getSettings } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const loading = ref(false)
const borrows = ref([])
const maxRenewTimes = ref(2) // 默认值为2

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD')

const isOverdue = (dueDate) => {
  return dayjs().isAfter(dayjs(dueDate))
}

const getDaysLeft = (dueDate) => {
  const days = dayjs(dueDate).diff(dayjs(), 'day')
  if (days < 0) return `逾期${Math.abs(days)}天`
  return `${days}天`
}

const getDaysLeftType = (dueDate) => {
  const days = dayjs(dueDate).diff(dayjs(), 'day')
  if (days < 0) return 'danger'
  if (days <= 3) return 'warning'
  return 'success'
}

const fetchSettings = async () => {
  try {
    const settings = await getSettings()
    maxRenewTimes.value = parseInt(settings.MAX_RENEW_TIMES) || 2
  } catch (error) {
    console.error('Fetch settings error:', error)
  }
}

const fetchBorrows = async () => {
  loading.value = true
  try {
    const data = await getMyBorrows()
    borrows.value = data
  } catch (error) {
    console.error('Fetch borrows error:', error)
  } finally {
    loading.value = false
  }
}

const handleReturn = async (row) => {
  try {
    await ElMessageBox.confirm('确认归还这本图书吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await returnBook(row.id)
    if (result.overdueFee > 0) {
      ElMessage.warning(result.message)
    } else {
      ElMessage.success({ message: '归还成功', duration: 1000 })
    }
    fetchBorrows()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Return error:', error)
    }
  }
}

const handleRenew = async (row) => {
  try {
    await renewBook(row.id)
    ElMessage.success({ message: '续借成功', duration: 1000 })
    fetchBorrows()
  } catch (error) {
    console.error('Renew error:', error)
  }
}

onMounted(() => {
  fetchSettings()
  fetchBorrows()
})
</script>

<style scoped lang="scss">
.my-borrows-page {
  .overdue {
    color: #f56c6c;
    font-weight: bold;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
