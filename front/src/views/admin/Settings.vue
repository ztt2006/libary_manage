<template>
  <div class="settings-page">
    <el-card>
      <template #header>
        <span>系统设置</span>
      </template>
      <el-form :model="form" label-width="180px" style="max-width: 600px">
        <el-form-item label="最大借阅数量">
          <el-input-number v-model="form.MAX_BORROW_BOOKS" :min="1" :max="10" />
          <span class="tip">读者同时可借阅的图书数量上限</span>
        </el-form-item>
        <el-form-item label="默认借阅天数">
          <el-input-number v-model="form.DEFAULT_BORROW_DAYS" :min="7" :max="90" />
          <span class="tip">每次借阅的默认天数</span>
        </el-form-item>
        <el-form-item label="最大续借次数">
          <el-input-number v-model="form.MAX_RENEW_TIMES" :min="0" :max="5" />
          <span class="tip">单本图书可续借的最大次数</span>
        </el-form-item>
        <el-form-item label="逾期费用（元/天）">
          <el-input-number v-model="form.OVERDUE_FEE_PER_DAY" :min="0" :max="10" :precision="2" />
          <span class="tip">图书逾期每天的罚款金额</span>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="loading">保存设置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSettings, updateSettings } from '@/api/index'
import { ElMessage } from 'element-plus'

const loading = ref(false)

const form = ref({
  MAX_BORROW_BOOKS: 5,
  DEFAULT_BORROW_DAYS: 30,
  MAX_RENEW_TIMES: 2,
  OVERDUE_FEE_PER_DAY: 1
})

const fetchSettings = async () => {
  try {
    const data = await getSettings()
    Object.keys(form.value).forEach(key => {
      if (data[key]) {
        form.value[key] = parseFloat(data[key])
      }
    })
  } catch (error) {
    console.error('Fetch settings error:', error)
  }
}

const handleSave = async () => {
  loading.value = true
  try {
    await updateSettings(form.value)
    ElMessage.success({ message: '保存成功', duration: 1000 })
  } catch (error) {
    console.error('Save settings error:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSettings()
})
</script>

<style scoped lang="scss">
.settings-page {
  .tip {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
  }
}
</style>
