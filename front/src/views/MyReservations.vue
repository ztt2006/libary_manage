<template>
  <div class="my-reservations-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Star /></el-icon> 我的预约</span>
        </div>
      </template>
      
      <el-table :data="reservations" v-loading="loading" stripe>
        <el-table-column prop="book.title" label="书名" min-width="200" />
        <el-table-column prop="book.author" label="作者" width="150" />
        <el-table-column label="预约时间" width="150">
          <template #default="{ row }">
            {{ formatDate(row.reservedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'PENDING'" type="warning">等待中</el-tag>
            <el-tag v-else-if="row.status === 'AVAILABLE'" type="success">可借阅</el-tag>
            <el-tag v-else type="info">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'AVAILABLE'"
              type="primary"
              size="small"
              @click="$router.push(`/books/${row.bookId}`)"
            >
              去借阅
            </el-button>
            <el-button
              v-else
              type="danger"
              size="small"
              @click="handleCancel(row)"
            >
              取消预约
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="!loading && reservations.length === 0" description="暂无预约记录" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyReservations, cancelReservation } from '@/api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const loading = ref(false)
const reservations = ref([])

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD HH:mm')

const fetchReservations = async () => {
  loading.value = true
  try {
    const data = await getMyReservations()
    reservations.value = data
  } catch (error) {
    console.error('Fetch reservations error:', error)
  } finally {
    loading.value = false
  }
}

const handleCancel = async (row) => {
  try {
    await ElMessageBox.confirm('确认取消这个预约吗？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelReservation(row.id)
    ElMessage.success({ message: '取消成功', duration: 1000 })
    fetchReservations()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('Cancel error:', error)
    }
  }
}

onMounted(() => {
  fetchReservations()
})
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
