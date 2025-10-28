<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-header">
        <h1>财大美食</h1>
        <p>创建新账号</p>
      </div>
      <a-form
        :model="formState"
        :rules="rules"
        @finish="handleRegister"
        layout="vertical"
      >
        <a-form-item label="用户名" name="username">
          <a-input
            v-model:value="formState.username"
            placeholder="请输入用户名"
            size="large"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>


        <a-form-item label="密码" name="password">
          <a-input-password
            v-model:value="formState.password"
            placeholder="请输入密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item label="确认密码" name="confirmPassword">
          <a-input-password
            v-model:value="formState.confirmPassword"
            placeholder="请再次输入密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
          >
            注册
          </a-button>
        </a-form-item>

        <div class="register-footer">
          <span>已有账号？</span>
          <router-link to="/login">立即登录</router-link>
        </div>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, LockOutlined, } from '@ant-design/icons-vue'


const router = useRouter()
const loading = ref(false)
const formState = reactive({
  username: '',
  
  password: '',
  confirmPassword: ''
})

const validatePassword = async (rule, value) => {
  if (value === '') {
    return Promise.reject('请输入密码')
  }
  if (value.length < 6) {
    return Promise.reject('密码至少6个字符')
  }
  return Promise.resolve()
}

const validateConfirmPassword = async (rule, value) => {
  if (value === '') {
    return Promise.reject('请确认密码')
  }
  if (value !== formState.password) {
    return Promise.reject('两次密码输入不一致')
  }
  return Promise.resolve()
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名至少3个字符', trigger: 'blur' }
  ],
 
  password: [
    { required: true, validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ]
}


const handleRegister = async () => {
  loading.value = true
  try {
    // 向后端API发送注册请求
    const response = await fetch('http://localhost:8081/api/user/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: formState.username,
        password: formState.password
      })
    })
    
    const result = await response.json()
    
    if (response.ok) {
      // 注册成功，跳转到登录页面
      router.push('/login')
    } else {
      // 处理注册失败的情况
      console.error('注册失败:', result.message)
      // 可以添加错误提示
    }
  } catch (error) {
    console.error('网络错误:', error)
    // 可以添加网络错误提示
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;

  background-image: url('/src/assets/zcbj.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.register-box {
  width: 400px;
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
}

.register-header {
  text-align: center;
  margin-bottom: 40px;
}

.register-header h1 {
  font-size: 28px;
  color: #1890ff;
  margin-bottom: 8px;
}

.register-header p {
  color: #666;
  font-size: 14px;
}

.register-footer {
  text-align: center;
  color: #666;
}

.register-footer a {
  color: #1890ff;
  text-decoration: none;
}

.register-footer a:hover {
  text-decoration: underline;
}
</style>