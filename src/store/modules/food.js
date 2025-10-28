import { defineStore } from 'pinia'
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { mockFoodData, hotFoodData, canteenList, floorList, mockApiResponse } from '@/utils/mockData'

export const useFoodStore = defineStore('food', () => {
  const foodList = ref([...mockFoodData])
  const hotFoods = ref([...hotFoodData])
  const loading = ref(false)
  const categories = ref(['早餐', '午餐', '晚餐', '小吃', '饮品', '其他'])
  const canteens = ref(canteenList)
  const floors = ref(floorList)

  const fetchFoodList = async () => {
    loading.value = true
    try {
      // 模拟API调用
      const response = await mockApiResponse(foodList.value, 300)
      foodList.value = response.data || []
    } catch (error) {
      message.error('获取食物列表失败')
    } finally {
      loading.value = false
    }
  }

  const createFood = async (foodData) => {
    try {
      const newFood = {
        ...foodData,
        id: Date.now(),
        image: foodData.image || 'https://via.placeholder.com/200',
        rating: foodData.rating || 3,
        price: Number(foodData.price) || 0
      }
      foodList.value.push(newFood)
      message.success('添加成功')
      return true
    } catch (error) {
      message.error('添加失败')
      return false
    }
  }

  const editFood = async (id, foodData) => {
    try {
      const index = foodList.value.findIndex(item => item.id === id)
      if (index > -1) {
        foodList.value[index] = { 
          ...foodList.value[index], 
          ...foodData,
          price: Number(foodData.price) || foodList.value[index].price
        }
      }
      message.success('更新成功')
      return true
    } catch (error) {
      message.error('更新失败')
      return false
    }
  }

  const removeFood = async (id) => {
    try {
      foodList.value = foodList.value.filter(item => item.id !== id)
      message.success('删除成功')
      return true
    } catch (error) {
      message.error('删除失败')
      return false
    }
  }

  const getAllFoods = () => {
    // 合并热门菜品和用户自定义食物
    return [...hotFoods.value, ...foodList.value]
  }

  const getRandomFood = (options = {}) => {
    const { category, canteen, includeHot = true } = options
    let availableFoods = includeHot ? getAllFoods() : foodList.value
    
    if (category) {
      availableFoods = availableFoods.filter(item => item.category === category)
    }
    if (canteen) {
      availableFoods = availableFoods.filter(item => item.canteen === canteen)
    }
    
    if (availableFoods.length === 0) return null
    const randomIndex = Math.floor(Math.random() * availableFoods.length)
    return availableFoods[randomIndex]
  }

  return {
    foodList,
    hotFoods,
    loading,
    categories,
    canteens,
    floors,
    fetchFoodList,
    createFood,
    editFood,
    removeFood,
    getAllFoods,
    getRandomFood
  }
})