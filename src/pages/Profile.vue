<template>
  <div class="profile-container">
    <div class="profile-header">
      <a-avatar :size="100" :src="userInfo.avatar || defaultAvatar">
        <template #icon><UserOutlined /></template>
      </a-avatar>
      <h2>{{ userInfo.username || '用户' }}</h2>
      <p>{{ userInfo.email || '暂无邮箱' }}</p>
    </div>

    <a-card title="个人信息" style="margin-bottom: 24px">
      <a-form
        :model="formState"
        :rules="rules"
        layout="vertical"
        @finish="handleUpdateInfo"
      >
        <a-form-item label="用户名" name="username">
          <a-input v-model:value="formState.username" />
        </a-form-item>
        
        <a-form-item label="邮箱" name="email">
          <a-input v-model:value="formState.email" />
        </a-form-item>
        
        <a-form-item label="头像链接" name="avatar">
          <a-input v-model:value="formState.avatar" placeholder="请输入头像图片链接" />
        </a-form-item>
        
        <a-form-item>
          <a-button type="primary" html-type="submit" :loading="updateLoading">
            更新信息
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <a-card title="修改密码" style="margin-bottom: 24px">
      <a-form
        :model="passwordForm"
        :rules="passwordRules"
        layout="vertical"
        @finish="handleChangePassword"
      >
        <a-form-item label="当前密码" name="oldPassword">
          <a-input-password v-model:value="passwordForm.oldPassword" />
        </a-form-item>
        
        <a-form-item label="新密码" name="newPassword">
          <a-input-password v-model:value="passwordForm.newPassword" />
        </a-form-item>
        
        <a-form-item label="确认新密码" name="confirmPassword">
          <a-input-password v-model:value="passwordForm.confirmPassword" />
        </a-form-item>
        
        <a-form-item>
          <a-button type="primary" html-type="submit" :loading="passwordLoading">
            修改密码
          </a-button>
        </a-form-item>
      </a-form>
    </a-card>

    <a-card title="统计信息">
      <a-row :gutter="16">
        <a-col :span="8">
          <a-statistic title="食物总数" :value="foodStore.foodList.length">
            <template #suffix>个</template>
          </a-statistic>
        </a-col>
        <a-col :span="8">
          <a-statistic title="分类数量" :value="foodStore.categories.length">
            <template #suffix>种</template>
          </a-statistic>
        </a-col>
        <a-col :span="8">
          <a-statistic title="今日推荐" :value="todayRecommendCount">
            <template #suffix>次</template>
          </a-statistic>
        </a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { UserOutlined } from '@ant-design/icons-vue'
import { useUserStore } from '@/store/modules/user'
import { useFoodStore } from '@/store/modules/food'
import { message } from 'ant-design-vue'

const userStore = useUserStore()
const foodStore = useFoodStore()

const userInfo = computed(() => userStore.userInfo)
const defaultAvatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'
const updateLoading = ref(false)
const passwordLoading = ref(false)
const todayRecommendCount = ref(0)

const formState = reactive({
  username: '',
  email: '',
  avatar: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名至少3个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ]
}

const validateNewPassword = async (rule, value) => {
  if (!value) {
    return Promise.reject('请输入新密码')
  }
  if (value.length < 6) {
    return Promise.reject('密码至少6个字符')
  }
  if (value === passwordForm.oldPassword) {
    return Promise.reject('新密码不能与旧密码相同')
  }
  return Promise.resolve()
}

const validateConfirmPassword = async (rule, value) => {
  if (!value) {
    return Promise.reject('请确认新密码')
  }
  if (value !== passwordForm.newPassword) {
    return Promise.reject('两次密码输入不一致')
  }
  return Promise.resolve()
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, validator: validateNewPassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleUpdateInfo = async () => {
  updateLoading.value = true
  try {
    // 模拟更新用户信息
    userStore.setUserInfo(formState)
    message.success('信息更新成功')
  } catch (error) {
    message.error('更新失败')
  } finally {
    updateLoading.value = false
  }
}

const handleChangePassword = async () => {
  passwordLoading.value = true
  try {
    // 模拟修改密码
    if (passwordForm.oldPassword && passwordForm.newPassword) {
      message.success('密码修改成功')
      // 清空表单
      passwordForm.oldPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
    }
  } catch (error) {
    message.error('密码修改失败')
  } finally {
    passwordLoading.value = false
  }
}

onMounted(() => {
  // 初始化表单数据
  formState.username = userInfo.value.username || ''
  formState.email = userInfo.value.email || ''
  formState.avatar = userInfo.value.avatar || ''
  
  // 获取食物列表
  foodStore.fetchFoodList()
})
</script>

<style scoped>
.profile-container {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.profile-header {
  text-align: center;
  padding: 40px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  margin-bottom: 24px;
  color: white;
}

.profile-header h2 {
  margin: 16px 0 8px;
  font-size: 24px;
  color: white;
}

.profile-header p {
  margin: 0;
  color: rgba(255, 255, 255, 0.9);
}

:deep(.ant-statistic-title) {
  color: #666;
}

:deep(.ant-statistic-content) {
  color: #1890ff;
}
</style>