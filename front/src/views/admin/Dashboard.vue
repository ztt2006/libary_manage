<template>
  <div class="dashboard-page">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#409eff"><Reading /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalBooks }}</div>
              <div class="stat-label">图书总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#67c23a"><User /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalUsers }}</div>
              <div class="stat-label">注册用户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#e6a23c"><Collection /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.activeBorrows }}</div>
              <div class="stat-label">在借图书</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#f56c6c"><Warning /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ stats.overdueBooks }}</div>
              <div class="stat-label">逾期图书</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>借阅趋势</span>
          </template>
          <div ref="chartRef" style="width: 100%; height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>热门图书 Top 10</span>
          </template>
          <el-table :data="popularBooks" stripe max-height="400">
            <el-table-column prop="title" label="书名" show-overflow-tooltip />
            <el-table-column prop="borrowCount" label="借阅次数" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { getOverview, getPopularBooks, getBorrowTrends } from '@/api/index'
import * as echarts from 'echarts'

const stats = ref({
  totalBooks: 0,
  totalUsers: 0,
  activeBorrows: 0,
  overdueBooks: 0
})

const popularBooks = ref([])
const chartRef = ref()
let chartInstance = null

const fetchStats = async () => {
  try {
    const data = await getOverview()
    stats.value = data
  } catch (error) {
    console.error('Fetch stats error:', error)
  }
}

const fetchPopularBooks = async () => {
  try {
    const data = await getPopularBooks({ limit: 10 })
    popularBooks.value = data
  } catch (error) {
    console.error('Fetch popular books error:', error)
  }
}

const fetchTrends = async () => {
  try {
    const data = await getBorrowTrends({ days: 30 })
    
    await nextTick()
    
    if (chartRef.value) {
      chartInstance = echarts.init(chartRef.value)
      
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['借出', '归还']
        },
        xAxis: {
          type: 'category',
          data: data.map(item => item.date)
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '借出',
            type: 'line',
            data: data.map(item => item.borrows),
            smooth: true
          },
          {
            name: '归还',
            type: 'line',
            data: data.map(item => item.returns),
            smooth: true
          }
        ]
      }
      
      chartInstance.setOption(option)
    }
  } catch (error) {
    console.error('Fetch trends error:', error)
  }
}

onMounted(() => {
  fetchStats()
  fetchPopularBooks()
  fetchTrends()
})
</script>

<style scoped lang="scss">
.dashboard-page {
  .stats-row {
    margin-bottom: 20px;
    
    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;
        gap: 20px;
        
        .stat-icon {
          font-size: 48px;
        }
        
        .stat-info {
          .stat-value {
            font-size: 32px;
            font-weight: bold;
            color: #303133;
          }
          
          .stat-label {
            color: #909399;
            margin-top: 5px;
          }
        }
      }
    }
  }
}
</style>
