<template>
  <div class="book-detail-page">
    <el-card v-loading="loading">
      <el-row :gutter="30">
        <el-col :span="8">
          <el-image
            :src="book.coverImage || '/placeholder-book.png'"
            fit="cover"
            class="book-cover-large"
          />
        </el-col>
        <el-col :span="16">
          <h1>{{ book.title }}</h1>
          <div class="book-meta">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="作者">{{ book.author }}</el-descriptions-item>
              <el-descriptions-item label="出版社">{{ book.publisher }}</el-descriptions-item>
              <el-descriptions-item label="ISBN">{{ book.isbn }}</el-descriptions-item>
              <el-descriptions-item label="分类">{{ book.category }}</el-descriptions-item>
              <el-descriptions-item label="价格">¥{{ book.price }}</el-descriptions-item>
              <el-descriptions-item label="可借数量">
                <el-tag v-if="book.isBorrowedByUser" type="warning">已借阅</el-tag>
                <el-tag v-else-if="book.availableCopies > 0" type="success">{{ book.availableCopies }}/{{ book.totalCopies }}</el-tag>
                <el-tag v-else type="danger">已借出</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="评分">
                <el-rate v-model="book.avgRating" disabled show-score />
              </el-descriptions-item>
              <el-descriptions-item label="借阅次数">{{ book.borrowCount || 0 }} 次</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="actions">
            <el-button 
              type="primary" 
              size="large" 
              @click="handleBorrow" 
              :disabled="book.availableCopies === 0 || book.isBorrowedByUser"
            >
              <el-icon><Reading /></el-icon> {{ book.isBorrowedByUser ? '已借阅此书' : '借阅图书' }}
            </el-button>
            <el-button size="large" @click="handleReserve" v-if="book.availableCopies === 0 && !book.isBorrowedByUser">
              <el-icon><Star /></el-icon> 预约图书
            </el-button>
          </div>
          <div class="description" v-if="book.description">
            <h3>图书简介</h3>
            <p>{{ book.description }}</p>
          </div>
        </el-col>
      </el-row>
    </el-card>
    
    <!-- Reviews Section -->
    <el-card class="reviews-section">
      <template #header>
        <div class="card-header">
          <span>读者评论 ({{ book.reviews?.length || 0 }})</span>
          <el-button 
            v-if="book.canReview && !book.hasReviewed" 
            type="primary" 
            @click="showReviewDialog = true"
          >
            写评论
          </el-button>
          <el-tag v-else-if="book.hasReviewed" type="success">已评论</el-tag>
          <el-tooltip v-else-if="!book.canReview" content="借阅后才能评论" placement="top">
            <el-button type="primary" disabled>写评论</el-button>
          </el-tooltip>
        </div>
      </template>
      
      <div v-for="review in book.reviews" :key="review.id" class="review-item">
        <div class="review-header">
          <el-avatar :src="review.user.avatar">{{ review.user.name?.charAt(0) }}</el-avatar>
          <div class="review-info">
            <strong>{{ review.user.name }}</strong>
            <el-rate v-model="review.rating" disabled size="small" />
          </div>
          <span class="review-date">{{ formatDate(review.createdAt) }}</span>
        </div>
        <p class="review-comment">{{ review.comment }}</p>
      </div>
      
      <el-empty v-if="!book.reviews || book.reviews.length === 0" description="暂无评论" />
    </el-card>
    
    <!-- Review Dialog -->
    <el-dialog v-model="showReviewDialog" title="写评论" width="500px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.rating" />
        </el-form-item>
        <el-form-item label="评论">
          <el-input v-model="reviewForm.comment" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showReviewDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReview">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getBookById } from '@/api/book'
import { borrowBook } from '@/api/borrow'
import { createReservation, createReview } from '@/api/index'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const route = useRoute()
const loading = ref(false)
const book = ref({})
const showReviewDialog = ref(false)
const reviewForm = ref({
  rating: 5,
  comment: ''
})

const formatDate = (date) => dayjs(date).format('YYYY-MM-DD HH:mm')

const fetchBookDetail = async () => {
  loading.value = true
  try {
    const data = await getBookById(route.params.id)
    book.value = data
  } catch (error) {
    console.error('Fetch book error:', error)
  } finally {
    loading.value = false
  }
}

const handleBorrow = async () => {
  try {
    await borrowBook({ bookId: book.value.id })
    ElMessage.success({ message: '借阅成功', duration: 1000 })
    fetchBookDetail()
  } catch (error) {
    console.error('Borrow error:', error)
  }
}

const handleReserve = async () => {
  try {
    await createReservation({ bookId: book.value.id })
    ElMessage.success({ message: '预约成功，图书归还时将通知您', duration: 1000 })
  } catch (error) {
    console.error('Reserve error:', error)
  }
}

const submitReview = async () => {
  try {
    await createReview({
      bookId: book.value.id,
      ...reviewForm.value
    })
    ElMessage.success({ message: '评论成功', duration: 1000 })
    showReviewDialog.value = false
    fetchBookDetail()
  } catch (error) {
    console.error('Review error:', error)
  }
}

onMounted(() => {
  fetchBookDetail()
})
</script>

<style scoped lang="scss">
.book-detail-page {
  .book-cover-large {
    width: 100%;
    height: 400px;
    border-radius: 8px;
  }
  
  h1 {
    margin: 0 0 20px 0;
  }
  
  .book-meta {
    margin-bottom: 20px;
  }
  
  .actions {
    margin: 20px 0;
    
    .el-button {
      margin-right: 10px;
    }
  }
  
  .description {
    margin-top: 20px;
    
    h3 {
      margin-bottom: 10px;
    }
    
    p {
      color: #606266;
      line-height: 1.6;
    }
  }
  
  .reviews-section {
    margin-top: 20px;
    
    .review-item {
      padding: 15px 0;
      border-bottom: 1px solid #ebeef5;
      
      &:last-child {
        border-bottom: none;
      }
      
      .review-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 10px;
        
        .review-info {
          flex: 1;
          
          strong {
            display: block;
            margin-bottom: 5px;
          }
        }
        
        .review-date {
          color: #909399;
          font-size: 12px;
        }
      }
      
      .review-comment {
        color: #606266;
        line-height: 1.6;
        margin: 0;
        padding-left: 42px;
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
