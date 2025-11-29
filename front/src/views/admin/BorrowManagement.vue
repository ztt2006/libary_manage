<template>
  <div class="borrow-management-page">
    <el-card>
      <template #header>
        <span>借阅管理</span>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="search-bar">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="借阅中" value="BORROWED" />
            <el-option label="已归还" value="RETURNED" />
            <el-option label="逾期" value="OVERDUE" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="records" v-loading="loading" stripe>
        <el-table-column prop="user.name" label="读者" width="120" />
        <el-table-column prop="user.email" label="邮箱" width="180" show-overflow-tooltip />
        <el-table-column prop="book.title" label="图书" min-width="200" show-overflow-tooltip />
        <el-table-column label="借阅日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.borrowDate) }}
          </template>
        </el-table-column>
        <el-table-column label="应还日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
        </el-table-column>
        <el-table-column label="归还日期" width="120">
          <template #default="{ row }">
            {{ row.returnDate ? formatDate(row.returnDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'BORROWED'" type="warning">借阅中</el-tag>
            <el-tag v-else-if="row.status === 'RETURNED'" type="success">已归还</el-tag>
            <el-tag v-else type="danger">逾期</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="overdueFee" label="逾期费用" width="100">
          <template #default="{ row }">
            <span v-if="row.overdueFee > 0" style="color: #f56c6c">¥{{ row.overdueFee }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination" v-if="total > 0">
        <el-pagination
          v-model:current-page="searchForm.page"
          v-model:page-size="searchForm.limit"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchRecords"
          @size-change="fetchRecords"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAllBorrows } from '@/api/borrow'
import dayjs from 'dayjs'

const loading = ref(false)
const records = ref([])
const total = ref(0)

const searchForm = ref({
  status: '',
  page: 1,
  limit: 10
})

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD')

const fetchRecords = async () => {
  loading.value = true
  try {
    const data = await getAllBorrows(searchForm.value)
    records.value = data.records
    total.value = data.total
  } catch (error) {
    console.error('Fetch records error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.value.page = 1
  fetchRecords()
}

const handleReset = () => {
  searchForm.value = { status: '', page: 1, limit: 10 }
  fetchRecords()
}

onMounted(() => {
  fetchRecords()
})
</script>

<style scoped lang="scss">
.borrow-management-page {
  .search-bar {
    margin-bottom: 20px;
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }
}
</style>
