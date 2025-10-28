<template>
  <div class="food-library">
    <div class="page-header">
      <h1>我的食物库</h1>
      <a-button type="primary" @click="showAddModal">
        <template #icon><PlusOutlined /></template>
        添加食物
      </a-button>
    </div>

    <div class="filter-bar">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-input-search
            v-model:value="searchText"
            placeholder="搜索菜品名称"
            @search="handleSearch"
            allow-clear
          />
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="selectedCategory"
            placeholder="分类"
            style="width: 100%"
            allow-clear
          >
            <a-select-option value="">全部分类</a-select-option>
            <a-select-option v-for="cat in foodStore.categories" :key="cat" :value="cat">
              {{ cat }}
            </a-select-option>
          </a-select>
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="selectedCanteen"
            placeholder="食堂"
            style="width: 100%"
            allow-clear
          >
            <a-select-option value="">全部食堂</a-select-option>
            <a-select-option v-for="canteen in foodStore.canteens" :key="canteen" :value="canteen">
              {{ canteen }}
            </a-select-option>
          </a-select>
        </a-col>
        <a-col :span="4">
          <a-select
            v-model:value="selectedRating"
            placeholder="评级"
            style="width: 100%"
            allow-clear
          >
            <a-select-option value="">全部评级</a-select-option>
            <a-select-option v-for="i in 5" :key="i" :value="i">
              {{ i }}星及以上
            </a-select-option>
          </a-select>
        </a-col>
        <a-col :span="6">
          <a-space>
            <a-button @click="resetFilters">重置</a-button>
            <a-button @click="refreshList" :loading="foodStore.loading">
              <template #icon><ReloadOutlined /></template>
              刷新
            </a-button>
          </a-space>
        </a-col>
      </a-row>
    </div>

    <a-spin :spinning="foodStore.loading">
      <div class="food-grid">
        <a-row :gutter="[16, 16]">
          <a-col v-for="food in filteredFoodList" :key="food.id" :xs="24" :sm="12" :md="8" :lg="6">
            <a-card hoverable class="food-card">
              <template #cover>
                <div class="food-image">
                  <img :src="food.image || '/default-food.png'" :alt="food.name" />
                  <div class="price-tag">¥{{ food.price }}</div>
                </div>
              </template>
              <template #actions>
                <EditOutlined @click="showEditModal(food)" />
                <a-popconfirm
                  title="确定要删除这个食物吗？"
                  @confirm="handleDelete(food.id)"
                >
                  <DeleteOutlined />
                </a-popconfirm>
              </template>
              <a-card-meta>
                <template #title>
                  <div class="food-title">
                    {{ food.name }}
                    <a-rate :value="food.rating" disabled allow-half />
                  </div>
                </template>
                <template #description>
                  <div class="food-info">
                    <a-tag color="blue">{{ food.canteen }}</a-tag>
                    <a-tag color="green">{{ food.floor }}</a-tag>
                    <a-tag :color="getCategoryColor(food.category)">{{ food.category }}</a-tag>
                  </div>
                  <div class="food-desc">{{ food.description }}</div>
                </template>
              </a-card-meta>
            </a-card>
          </a-col>
        </a-row>
        <a-empty v-if="filteredFoodList.length === 0 && !foodStore.loading" description="暂无食物数据" />
      </div>
    </a-spin>

    <a-modal
      v-model:open="modalVisible"
      :title="editingFood ? '编辑食物' : '添加食物'"
      width="600px"
      @ok="handleSubmit"
      @cancel="handleCancel"
    >
      <a-form
        ref="formRef"
        :model="formState"
        :rules="rules"
        layout="vertical"
      >
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="菜品名称" name="name">
              <a-input v-model:value="formState.name" placeholder="请输入菜品名称" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="价格" name="price">
              <a-input-number
                v-model:value="formState.price"
                :min="0"
                :max="999"
                placeholder="请输入价格"
                style="width: 100%"
              >
                <template #prefix>¥</template>
              </a-input-number>
            </a-form-item>
          </a-col>
        </a-row>
        
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="食堂" name="canteen">
              <a-select v-model:value="formState.canteen" placeholder="请选择食堂">
                <a-select-option v-for="canteen in foodStore.canteens" :key="canteen" :value="canteen">
                  {{ canteen }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="楼层" name="floor">
              <a-select v-model:value="formState.floor" placeholder="请选择楼层">
                <a-select-option v-for="floor in foodStore.floors" :key="floor" :value="floor">
                  {{ floor }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="分类" name="category">
              <a-select v-model:value="formState.category" placeholder="请选择分类">
                <a-select-option v-for="cat in foodStore.categories" :key="cat" :value="cat">
                  {{ cat }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="推荐等级" name="rating">
              <a-rate v-model:value="formState.rating" allow-half />
            </a-form-item>
          </a-col>
        </a-row>
        
        <a-form-item label="描述" name="description">
          <a-textarea
            v-model:value="formState.description"
            placeholder="请输入描述"
            :rows="3"
          />
        </a-form-item>
        
        <a-form-item label="图片链接" name="image">
          <a-input v-model:value="formState.image" placeholder="请输入图片链接（可选）" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  ReloadOutlined 
} from '@ant-design/icons-vue'
import { useFoodStore } from '@/store/modules/food'

const foodStore = useFoodStore()
const modalVisible = ref(false)
const editingFood = ref(null)
const searchText = ref('')
const selectedCategory = ref('')
const selectedCanteen = ref('')
const selectedRating = ref('')
const formRef = ref(null)

const formState = reactive({
  name: '',
  category: '',
  canteen: '',
  floor: '',
  price: 0,
  rating: 3,
  description: '',
  image: ''
})

const rules = {
  name: [
    { required: true, message: '请输入菜品名称', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  canteen: [
    { required: true, message: '请选择食堂', trigger: 'change' }
  ],
  floor: [
    { required: true, message: '请选择楼层', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' }
  ]
}

const filteredFoodList = computed(() => {
  let list = foodStore.foodList
  
  if (searchText.value) {
    list = list.filter(food => 
      food.name.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }
  
  if (selectedCategory.value) {
    list = list.filter(food => food.category === selectedCategory.value)
  }
  
  if (selectedCanteen.value) {
    list = list.filter(food => food.canteen === selectedCanteen.value)
  }
  
  if (selectedRating.value) {
    list = list.filter(food => food.rating >= selectedRating.value)
  }
  
  return list
})

const getCategoryColor = (category) => {
  const colors = {
    '早餐': 'blue',
    '午餐': 'green',
    '晚餐': 'orange',
    '小吃': 'purple',
    '饮品': 'cyan',
    '其他': 'default'
  }
  return colors[category] || 'default'
}

const showAddModal = () => {
  editingFood.value = null
  Object.assign(formState, {
    name: '',
    category: '',
    canteen: '',
    floor: '',
    price: 0,
    rating: 3,
    description: '',
    image: ''
  })
  modalVisible.value = true
}

const showEditModal = (food) => {
  editingFood.value = food
  Object.assign(formState, {
    name: food.name,
    category: food.category,
    canteen: food.canteen,
    floor: food.floor,
    price: food.price,
    rating: food.rating,
    description: food.description || '',
    image: food.image || ''
  })
  modalVisible.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validateFields()
    
    let success = false
    if (editingFood.value) {
      success = await foodStore.editFood(editingFood.value.id, formState)
    } else {
      success = await foodStore.createFood(formState)
    }
    
    if (success) {
      modalVisible.value = false
      formRef.value.resetFields()
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const handleCancel = () => {
  modalVisible.value = false
  formRef.value.resetFields()
}

const handleDelete = async (id) => {
  await foodStore.removeFood(id)
}

const handleSearch = () => {
  // 搜索逻辑已通过computed属性实现
}

const resetFilters = () => {
  searchText.value = ''
  selectedCategory.value = ''
  selectedCanteen.value = ''
  selectedRating.value = ''
}

const refreshList = () => {
  foodStore.fetchFoodList()
}

onMounted(() => {
  foodStore.fetchFoodList()
})
</script>

<style scoped>
.food-library {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.filter-bar {
  margin-bottom: 24px;
  background: white;
  padding: 16px;
  border-radius: 8px;
}

.food-grid {
  min-height: 400px;
}

.food-card {
  height: 100%;
  transition: all 0.3s;
}

.food-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.food-card .food-image {
  height: 200px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  position: relative;
}

.food-card .food-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.price-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: #ff4d4f;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 16px;
}

.food-title {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.food-info {
  margin-bottom: 8px;
}

.food-desc {
  margin-top: 8px;
  color: #666;
  font-size: 12px;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

:deep(.ant-rate) {
  font-size: 14px;
}
</style>