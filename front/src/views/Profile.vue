<template>
  <div class="profile-page">
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span><el-icon><User /></el-icon> 个人信息</span>
          </template>
          <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
            <el-form-item label="头像">
              <div class="avatar-upload">
                <el-avatar :size="100" :src="form.avatar || undefined">
                  {{ form.name?.charAt(0) }}
                </el-avatar>
                <el-upload
                  class="avatar-uploader"
                  :show-file-list="false"
                  :before-upload="beforeAvatarUpload"
                  :http-request="handleAvatarUpload"
                  accept="image/*"
                >
                  <el-button type="primary" size="small" :loading="avatarLoading">
                    <el-icon><Upload /></el-icon> 更换头像
                  </el-button>
                </el-upload>
              </div>
            </el-form-item>
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="form.email" disabled />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" />
            </el-form-item>
            <el-form-item label="角色">
              <el-tag v-if="form.role === 'ADMIN'" type="danger">管理员</el-tag>
              <el-tag v-else-if="form.role === 'LIBRARIAN'" type="warning">图书管理员</el-tag>
              <el-tag v-else type="success">读者</el-tag>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleUpdate" :loading="loading">保存</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <template #header>
            <span><el-icon><Lock /></el-icon> 修改密码</span>
          </template>
          <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="passwordForm.oldPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="passwordForm.newPassword" type="password" show-password />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleChangePassword" :loading="passwordLoading">
                修改密码
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getProfile, updateProfile, changePassword, uploadAvatar } from '@/api/auth'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const formRef = ref()
const passwordFormRef = ref()
const loading = ref(false)
const passwordLoading = ref(false)
const avatarLoading = ref(false)

const form = ref({
  name: '',
  email: '',
  phone: '',
  role: '',
  avatar: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ pattern: /^1\d{10}$/, message: '请输入有效的手机号', trigger: 'blur' }]
}

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.value.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const fetchProfile = async () => {
  try {
    const data = await getProfile()
    form.value = data
  } catch (error) {
    console.error('Fetch profile error:', error)
  }
}

const handleUpdate = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await updateProfile(form.value)
        await userStore.fetchUserInfo()
        ElMessage.success({ message: '更新成功', duration: 1000 })
      } catch (error) {
        console.error('Update error:', error)
      } finally {
        loading.value = false
      }
    }
  })
}

const handleChangePassword = async () => {
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      passwordLoading.value = true
      try {
        await changePassword({
          oldPassword: passwordForm.value.oldPassword,
          newPassword: passwordForm.value.newPassword
        })
        ElMessage.success({ message: '密码修改成功', duration: 1000 })
        passwordFormRef.value.resetFields()
      } catch (error) {
        console.error('Change password error:', error)
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleAvatarUpload = async (options) => {
  avatarLoading.value = true
  try {
    const formData = new FormData()
    formData.append('avatar', options.file)
    
    const data = await uploadAvatar(formData)
    form.value.avatar = data.avatar
    await userStore.fetchUserInfo()
    ElMessage.success({ message: '头像上传成功', duration: 1000 })
  } catch (error) {
    console.error('Upload avatar error:', error)
  } finally {
    avatarLoading.value = false
  }
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped lang="scss">
.profile-page {
  .avatar-upload {
    display: flex;
    align-items: center;
    gap: 20px;
    
    .avatar-uploader {
      .el-button {
        display: flex;
        align-items: center;
        gap: 5px;
      }
    }
  }
}
</style>
