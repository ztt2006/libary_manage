<template>
  <div class="home-page">
    <!-- Announcements -->
    <el-card class="announcement-card">
      <template #header>
        <div class="card-header">
          <span><el-icon><Bell /></el-icon> 公告栏</span>
        </div>
      </template>
      <el-carousel height="120px" v-if="announcements.length > 0">
        <el-carousel-item v-for="item in announcements" :key="item.id">
          <div class="announcement-item">
            <h3>{{ item.title }}</h3>
            <p>{{ item.content }}</p>
            <span class="date">{{ formatDate(item.createdAt) }}</span>
          </div>
        </el-carousel-item>
      </el-carousel>
      <el-empty v-else description="暂无公告" :image-size="80" />
    </el-card>

    <!-- Quick Stats -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#409eff"><Reading /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ myStats.currentBorrows }}</div>
              <div class="stat-label">当前借阅</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#67c23a"><Collection /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ myStats.totalBorrows }}</div>
              <div class="stat-label">累计借阅</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-content">
            <el-icon class="stat-icon" color="#e6a23c"><Star /></el-icon>
            <div class="stat-info">
              <div class="stat-value">{{ myStats.reservations }}</div>
              <div class="stat-label">我的预约</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recommended Books -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Star /></el-icon> 热门图书</span>
          <el-button type="text" @click="$router.push('/books')">查看更多 →</el-button>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="6" v-for="book in popularBooks" :key="book.id">
          <div class="book-card" @click="$router.push(`/books/${book.id}`)">
            <el-image
              :src="book.coverImage || '/placeholder-book.png'"
              fit="cover"
              class="book-cover"
            />
            <div class="book-info">
              <h4>{{ book.title }}</h4>
              <p>{{ book.author }}</p>
              <div class="book-meta">
                <el-rate v-model="book.avgRating" disabled show-score text-color="#ff9900" size="small" />
                <el-tag size="small" v-if="book.availableCopies > 0" type="success">可借</el-tag>
                <el-tag size="small" v-else type="danger">已借出</el-tag>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAnnouncements, getPopularBooks } from '@/api/index'
import { getMyBorrows, getMyHistory } from '@/api/borrow'
import { getMyReservations } from '@/api/index'
import dayjs from 'dayjs'

const announcements = ref([])
const popularBooks = ref([])
const myStats = ref({
  currentBorrows: 0,
  totalBorrows: 0,
  reservations: 0
})

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const fetchData = async () => {
  try {
    // Fetch announcements
    const announcementData = await getAnnouncements({ isActive: true, limit: 5 })
    announcements.value = announcementData.announcements

    // Fetch popular books
    const booksData = await getPopularBooks({ limit: 4 })
    popularBooks.value = booksData

    // Fetch user stats
    const [borrows, history, reservations] = await Promise.all([
      getMyBorrows(),
      getMyHistory({ page: 1, limit: 1 }),
      getMyReservations()
    ])
    
    myStats.value = {
      currentBorrows: borrows.length,
      totalBorrows: history.total || 0,
      reservations: reservations.length
    }
  } catch (error) {
    console.error('Fetch data error:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped lang="scss">
.home-page {
  .announcement-card {
    margin-bottom: 20px;
    
    .announcement-item {
      padding: 20px;
      
      h3 {
        margin: 0 0 10px 0;
        font-size: 18px;
      }
      
      p {
        margin: 0 0 10px 0;
        color: #606266;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .date {
        color: #909399;
        font-size: 12px;
      }
    }
  }
  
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
  
  .book-card {
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover {
      transform: translateY(-5px);
    }
    
    .book-cover {
      width: 100%;
      height: 250px;
      border-radius: 8px;
      margin-bottom: 10px;
    }
    
    .book-info {
      h4 {
        margin: 0 0 5px 0;
        font-size: 16px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      p {
        margin: 0 0 10px 0;
        color: #909399;
        font-size: 14px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .book-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
