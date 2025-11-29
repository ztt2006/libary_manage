<template>
  <div class="books-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Reading /></el-icon> 图书检索</span>
        </div>
      </template>
      
      <!-- Search Bar -->
      <el-form :inline="true" :model="searchForm" class="search-bar">
        <el-form-item>
          <el-input
            v-model="searchForm.search"
            placeholder="搜索书名、作者、ISBN"
            clearable
            style="width: 300px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="searchForm.category"
            placeholder="分类"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- Books Grid -->
      <el-row :gutter="20" v-loading="loading">
        <el-col :span="6" v-for="book in books" :key="book.id">
          <el-card class="book-item" :body-style="{ padding: '0' }" shadow="hover" @click="viewDetail(book.id)">
            <el-image
              :src="book.coverImage || '/placeholder-book.png'"
              fit="cover"
              class="book-cover"
            >
              <template #error>
                <div class="image-slot">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="book-content">
              <h4 class="book-title">{{ book.title }}</h4>
              <p class="book-author">{{ book.author }}</p>
              <div class="book-footer">
                <el-rate v-model="book.avgRating" disabled size="small" />
                <el-tag v-if="book.isBorrowedByUser" type="warning" size="small">已借阅</el-tag>
                <el-tag v-else-if="book.availableCopies > 0" type="success" size="small">可借</el-tag>
                <el-tag v-else type="danger" size="small">已借出</el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="!loading && books.length === 0" description="暂无图书" />

      <!-- Pagination -->
      <div class="pagination" v-if="total > 0">
        <el-pagination
          v-model:current-page="searchForm.page"
          v-model:page-size="searchForm.limit"
          :total="total"
          :page-sizes="[12, 24, 36, 48]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="fetchBooks"
          @size-change="fetchBooks"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getBooks } from '@/api/book'

const router = useRouter()
const loading = ref(false)
const books = ref([])
const total = ref(0)

const searchForm = ref({
  search: '',
  category: '',
  page: 1,
  limit: 12
})

const fetchBooks = async () => {
  loading.value = true
  try {
    const data = await getBooks(searchForm.value)
    books.value = data.books
    total.value = data.total
  } catch (error) {
    console.error('Fetch books error:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.value.page = 1
  fetchBooks()
}

const handleReset = () => {
  searchForm.value = {
    search: '',
    category: '',
    page: 1,
    limit: 12
  }
  fetchBooks()
}

const viewDetail = (id) => {
  router.push(`/books/${id}`)
}

onMounted(() => {
  fetchBooks()
})
</script>

<style scoped lang="scss">
.books-page {
  .search-bar {
    margin-bottom: 20px;
  }
  
  .book-item {
    margin-bottom: 20px;
    cursor: pointer;
    transition: all 0.3s;
    
    &:hover {
      transform: translateY(-5px);
    }
    
    .book-cover {
      width: 100%;
      height: 280px;
      
      .image-slot {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        background: #f5f7fa;
        color: #909399;
        font-size: 48px;
      }
    }
    
    .book-content {
      padding: 15px;
      
      .book-title {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .book-author {
        margin: 0 0 12px 0;
        color: #909399;
        font-size: 14px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      
      .book-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    }
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 30px;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
