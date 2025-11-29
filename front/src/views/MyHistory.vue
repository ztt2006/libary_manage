<template>
  <div class="my-history-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Collection /></el-icon> 借阅历史</span>
        </div>
      </template>
      
      <el-table :data="records" v-loading="loading" stripe>
        <el-table-column prop="book.title" label="书名" min-width="200" />
        <el-table-column prop="book.author" label="作者" width="150" />
        <el-table-column label="借阅日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.borrowDate) }}
          </template>
        </el-table-column>
        <el-table-column label="归还日期" width="120">
          <template #default="{ row }">
            {{ row.returnDate ? formatDate(row.returnDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'RETURNED'" type="success">已归还</el-tag>
            <el-tag v-else-if="row.status === 'OVERDUE'" type="danger">逾期归还</el-tag>
            <el-tag v-else type="info">借阅中</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="逾期费用" width="100">
          <template #default="{ row }">
            <span v-if="row.overdueFee > 0" style="color: #f56c6c">
              ¥{{ row.overdueFee }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="!loading && records.length === 0" description="暂无借阅历史" />
      
      <div class="pagination" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="limit"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchHistory"
          @size-change="fetchHistory"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyHistory } from '@/api/borrow'
import dayjs from 'dayjs'

const loading = ref(false)
const records = ref([])
const total = ref(0)
const page = ref(1)
const limit = ref(10)

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD')

const fetchHistory = async () => {
  loading.value = true
  try {
    const data = await getMyHistory({ page: page.value, limit: limit.value })
    records.value = data.records
    total.value = data.total
  } catch (error) {
    console.error('Fetch history error:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchHistory()
})
</script>

<style scoped lang="scss">
.my-history-page {
  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
