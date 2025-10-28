<template>
  <div class="food-wheel-container">
    <div class="page-header">
      <h1>吃啥大转盘</h1>
      <p>让转盘帮你决定今天吃什么！</p>
    </div>

    <div class="wheel-section">
      <a-row :gutter="32">
        <a-col :xs="24" :lg="14">
          <div class="wheel-wrapper">
            <div class="wheel-container" ref="wheelContainer">
              <canvas ref="wheelCanvas" :width="wheelSize" :height="wheelSize"></canvas>
              <div class="wheel-pointer"></div>
              <button class="spin-button" @click="spinWheel" :disabled="isSpinning">
                {{ isSpinning ? '转动中...' : '开始' }}
              </button>
            </div>
          </div>
        </a-col>
        
        <a-col :xs="24" :lg="10">
          <div class="controls-panel">
            <h3>筛选条件</h3>
            <a-form layout="vertical">
              <a-form-item label="食物来源">
                <a-radio-group v-model:value="dataSource" @change="updateWheel">
                  <a-radio value="all">全部（热门 + 我的）</a-radio>
                  <a-radio value="hot">系统热门推荐</a-radio>
                  <a-radio value="custom">我的食物库</a-radio>
                </a-radio-group>
              </a-form-item>
              
              <a-form-item label="分类筛选">
                <a-select
                  v-model:value="selectedCategory"
                  placeholder="选择分类"
                  style="width: 100%"
                  @change="updateWheel"
                  allow-clear
                >
                  <a-select-option value="">全部食物</a-select-option>
                  <a-select-option v-for="cat in foodStore.categories" :key="cat" :value="cat">
                    {{ cat }}
                  </a-select-option>
                </a-select>
              </a-form-item>
              
              <a-form-item label="食堂筛选">
                <a-select
                  v-model:value="selectedCanteen"
                  placeholder="选择食堂"
                  style="width: 100%"
                  @change="updateWheel"
                  allow-clear
                >
                  <a-select-option value="">全部食堂</a-select-option>
                  <a-select-option v-for="canteen in foodStore.canteens" :key="canteen" :value="canteen">
                    {{ canteen }}
                  </a-select-option>
                </a-select>
              </a-form-item>
              
              <a-form-item>
                <a-button type="primary" block @click="resetFilters">重置条件</a-button>
              </a-form-item>
            </a-form>
            
            <div class="food-count">
              <a-alert :message="`当前转盘上有 ${wheelFoods.length} 个选项`" type="info" show-icon />
            </div>
          </div>
        </a-col>
      </a-row>
    </div>

    <div v-if="selectedFood" class="result-container">
      <a-card class="result-card">
        <h2>🎉 就吃这个！</h2>
        <div class="food-result">
          <h3>{{ selectedFood.name }}</h3>
          <div class="result-info">
            <a-space wrap>
              <span><FireFilled style="color: #ff4d4f" /> {{ selectedFood.isHot ? '热门推荐' : '我的收藏' }}</span>
              <span>📍 {{ selectedFood.canteen }} {{ selectedFood.floor }}</span>
              <span>💰 ¥{{ selectedFood.price }}</span>
              <span>
                <a-rate :value="selectedFood.rating" disabled style="font-size: 14px" />
              </span>
            </a-space>
          </div>
          <a-tag :color="getCategoryColor(selectedFood.category)" style="margin-top: 12px">
            {{ selectedFood.category }}
          </a-tag>
          <p v-if="selectedFood.description" style="margin-top: 12px">{{ selectedFood.description }}</p>
        </div>
        <a-space style="margin-top: 16px">
          <a-button type="primary" @click="addToHistory">记录今日选择</a-button>
          <a-button @click="spinWheel">再转一次</a-button>
        </a-space>
      </a-card>
    </div>

    <div class="hot-foods-section">
      <h3>🔥 热门推荐</h3>
      <a-row :gutter="[16, 16]">
        <a-col v-for="food in foodStore.hotFoods" :key="food.id" :span="6">
          <a-card hoverable size="small" @click="selectHotFood(food)">
            <div class="hot-food-item">
              <div class="hot-food-name">{{ food.name }}</div>
              <div class="hot-food-info">
                <span class="price">¥{{ food.price }}</span>
                <a-rate :value="food.rating" disabled style="font-size: 12px" />
              </div>
              <div class="hot-food-location">{{ food.canteen }} {{ food.floor }}</div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </div>

    <div class="history-container">
      <h3>📝 最近的选择</h3>
      <a-list
        :data-source="recentHistory"
        :pagination="false"
      >
        <template #renderItem="{ item }">
          <a-list-item>
            <a-list-item-meta>
              <template #title>
                <a-space>
                  {{ item.name }}
                  <a-tag size="small" color="blue">¥{{ item.price }}</a-tag>
                </a-space>
              </template>
              <template #description>
                <a-space>
                  <span>{{ item.canteen }} {{ item.floor }}</span>
                  <a-tag size="small" :color="getCategoryColor(item.category)">
                    {{ item.category }}
                  </a-tag>
                  <span style="color: #999;">
                    {{ formatTime(item.time) }}
                  </span>
                </a-space>
              </template>
            </a-list-item-meta>
          </a-list-item>
        </template>
      </a-list>
      <a-empty v-if="recentHistory.length === 0" description="暂无记录" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import { useFoodStore } from '@/store/modules/food'
import { message } from 'ant-design-vue'
import { FireFilled } from '@ant-design/icons-vue'

const foodStore = useFoodStore()
const wheelCanvas = ref(null)
const wheelContainer = ref(null)
const isSpinning = ref(false)
const selectedCategory = ref('')
const selectedCanteen = ref('')
const selectedFood = ref(null)
const recentHistory = ref([])
const wheelSize = 400
const rotation = ref(0)
const dataSource = ref('all') // 'all', 'hot', 'custom'

const wheelFoods = computed(() => {
  let foods = []
  
  // 根据数据源选择食物
  if (dataSource.value === 'all') {
    foods = foodStore.getAllFoods()
  } else if (dataSource.value === 'hot') {
    foods = foodStore.hotFoods
  } else {
    foods = foodStore.foodList
  }
  
  // 应用筛选条件
  if (selectedCategory.value) {
    foods = foods.filter(f => f.category === selectedCategory.value)
  }
  if (selectedCanteen.value) {
    foods = foods.filter(f => f.canteen === selectedCanteen.value)
  }
  
  // 限制转盘上的食物数量
  return foods.slice(0, 12)
})

const colors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
  '#FECA57', '#48C9B0', '#5DADE2', '#F4A460',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#85C1E2'
]

const getCategoryColor = (category) => {
  const categoryColors = {
    '早餐': 'blue',
    '午餐': 'green', 
    '晚餐': 'orange',
    '小吃': 'purple',
    '饮品': 'cyan',
    '其他': 'default'
  }
  return categoryColors[category] || 'default'
}

const drawWheel = () => {
  if (!wheelCanvas.value) return
  
  const canvas = wheelCanvas.value
  const ctx = canvas.getContext('2d')
  const centerX = wheelSize / 2
  const centerY = wheelSize / 2
  const radius = wheelSize / 2 - 20
  
  ctx.clearRect(0, 0, wheelSize, wheelSize)
  
  const foods = wheelFoods.value
  if (foods.length === 0) {
    ctx.fillStyle = '#f0f0f0'
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.fill()
    
    ctx.fillStyle = '#999'
    ctx.font = '20px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('暂无食物', centerX, centerY)
    return
  }
  
  const anglePerSlice = (2 * Math.PI) / foods.length
  
  foods.forEach((food, index) => {
    const startAngle = index * anglePerSlice - Math.PI / 2
    const endAngle = startAngle + anglePerSlice
    
    // 绘制扇形
    ctx.beginPath()
    ctx.moveTo(centerX, centerY)
    ctx.arc(centerX, centerY, radius, startAngle, endAngle)
    ctx.closePath()
    ctx.fillStyle = colors[index % colors.length]
    ctx.fill()
    
    // 绘制边框
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()
    
    // 绘制文字
    ctx.save()
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 14px Arial'
    ctx.translate(centerX, centerY)
    ctx.rotate(startAngle + anglePerSlice / 2)
    ctx.textAlign = 'center'
    
    // 显示名称和价格
    ctx.fillText(food.name, radius * 0.65, -5)
    ctx.font = '12px Arial'
    ctx.fillText(`¥${food.price}`, radius * 0.65, 10)
    
    ctx.restore()
  })
  
  // 绘制中心圆
  ctx.beginPath()
  ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.strokeStyle = '#333'
  ctx.lineWidth = 2
  ctx.stroke()
}

const spinWheel = () => {
  if (wheelFoods.value.length === 0) {
    message.warning('请先添加一些食物到食物库或选择系统推荐')
    return
  }
  
  if (isSpinning.value) return
  
  isSpinning.value = true
  selectedFood.value = null
  
  const foods = wheelFoods.value
  const randomIndex = Math.floor(Math.random() * foods.length)
  const anglePerSlice = 360 / foods.length
  const targetAngle = randomIndex * anglePerSlice
  const spins = 5 + Math.floor(Math.random() * 3)
  const finalRotation = spins * 360 + targetAngle
  
  const canvas = wheelCanvas.value
  if (!canvas) return
  
  let currentRotation = rotation.value
  const targetRotation = currentRotation + finalRotation
  const duration = 3000
  const startTime = performance.now()
  
  const animate = (currentTime) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    
    // 使用缓动函数
    const easeOut = 1 - Math.pow(1 - progress, 3)
    const newRotation = currentRotation + (targetRotation - currentRotation) * easeOut
    
    canvas.style.transform = `rotate(${newRotation}deg)`
    rotation.value = newRotation
    
    if (progress < 1) {
      requestAnimationFrame(animate)
    } else {
      isSpinning.value = false
      selectedFood.value = foods[randomIndex]
    }
  }
  
  requestAnimationFrame(animate)
}

const selectHotFood = (food) => {
  selectedFood.value = food
  message.success(`已选择：${food.name}`)
}

const addToHistory = () => {
  if (!selectedFood.value) return
  
  const record = {
    ...selectedFood.value,
    time: new Date()
  }
  
  recentHistory.value.unshift(record)
  if (recentHistory.value.length > 10) {
    recentHistory.value.pop()
  }
  
  message.success('已添加到今日记录')
}

const formatTime = (time) => {
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const updateWheel = () => {
  nextTick(() => {
    drawWheel()
  })
}

const resetFilters = () => {
  selectedCategory.value = ''
  selectedCanteen.value = ''
  dataSource.value = 'all'
  updateWheel()
}

onMounted(() => {
  foodStore.fetchFoodList().then(() => {
    drawWheel()
  })
})
</script>

<style scoped>
.food-wheel-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  color: #1890ff;
  margin-bottom: 8px;
}

.page-header p {
  color: #666;
  font-size: 16px;
}

.wheel-section {
  margin-bottom: 40px;
}

.wheel-wrapper {
  display: flex;
  justify-content: center;
}

.wheel-container {
  position: relative;
  width: 400px;
  height: 400px;
}

.wheel-container canvas {
  transition: transform 0.1s linear;
  border-radius: 50%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.wheel-pointer {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 20px solid transparent;
  border-right: 20px solid transparent;
  border-top: 40px solid #ff4757;
  z-index: 10;
}

.spin-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: 3px solid white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
  z-index: 11;
}

.spin-button:hover:not(:disabled) {
  transform: translate(-50%, -50%) scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.spin-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.controls-panel {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.controls-panel h3 {
  margin-bottom: 16px;
  color: #333;
}

.food-count {
  margin-top: 16px;
}

.result-container {
  margin-bottom: 40px;
  animation: fadeIn 0.5s;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-card {
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.result-card h2 {
  color: white;
  font-size: 24px;
  margin-bottom: 20px;
}

.food-result h3 {
  font-size: 28px;
  margin-bottom: 12px;
  color: white;
}

.result-info {
  margin: 16px 0;
  color: rgba(255, 255, 255, 0.95);
}

.food-result p {
  margin-top: 12px;
  color: rgba(255, 255, 255, 0.9);
}

.hot-foods-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  margin-bottom: 40px;
}

.hot-foods-section h3 {
  margin-bottom: 16px;
  color: #333;
}

.hot-food-item {
  text-align: center;
}

.hot-food-name {
  font-weight: bold;
  margin-bottom: 8px;
}

.hot-food-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.hot-food-info .price {
  color: #ff4d4f;
  font-weight: bold;
}

.hot-food-location {
  font-size: 12px;
  color: #666;
}

.history-container {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.history-container h3 {
  margin-bottom: 16px;
  color: #333;
}
</style>