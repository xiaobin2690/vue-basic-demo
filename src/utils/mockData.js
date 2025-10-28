// 模拟数据，用于开发测试
// 实际生产环境应连接真实后端API

// 系统推荐的热门菜品
export const hotFoodData = [
  { id: 'hot1', name: '糖醋里脊', category: '午餐', canteen: '第一食堂', floor: '2楼', price: 18, rating: 5, description: '酸甜可口，外酥里嫩', image: 'https://via.placeholder.com/200', isHot: true },
  { id: 'hot2', name: '麻辣香锅', category: '晚餐', canteen: '第二食堂', floor: '1楼', price: 35, rating: 5, description: '麻辣鲜香，自选食材', image: 'https://via.placeholder.com/200', isHot: true },
  { id: 'hot3', name: '黄焖鸡米饭', category: '午餐', canteen: '第三食堂', floor: '1楼', price: 16, rating: 4, description: '鸡肉嫩滑，汤汁浓郁', image: 'https://via.placeholder.com/200', isHot: true },
  { id: 'hot4', name: '重庆小面', category: '早餐', canteen: '第一食堂', floor: '1楼', price: 12, rating: 5, description: '麻辣鲜香，面条劲道', image: 'https://via.placeholder.com/200', isHot: true },
  { id: 'hot5', name: '蛋包饭', category: '午餐', canteen: '第二食堂', floor: '2楼', price: 15, rating: 4, description: '鸡蛋嫩滑，米饭香糯', image: 'https://via.placeholder.com/200', isHot: true },
]

// 用户自定义的食物
export const mockFoodData = [
  { id: 1, name: '宫保鸡丁', category: '午餐', canteen: '第一食堂', floor: '2楼', price: 16, rating: 4, description: '川菜经典，麻辣鲜香', image: 'https://via.placeholder.com/200' },
  { id: 2, name: '麻婆豆腐', category: '晚餐', canteen: '第二食堂', floor: '1楼', price: 12, rating: 5, description: '四川名菜，麻辣烫嫩', image: 'https://via.placeholder.com/200' },
  { id: 3, name: '小笼包', category: '早餐', canteen: '第三食堂', floor: '1楼', price: 8, rating: 5, description: '江南特色，汤汁鲜美', image: 'https://via.placeholder.com/200' },
  { id: 4, name: '煎饼果子', category: '早餐', canteen: '第一食堂', floor: '1楼', price: 7, rating: 4, description: '天津小吃，酥脆可口', image: 'https://via.placeholder.com/200' },
  { id: 5, name: '珍珠奶茶', category: '饮品', canteen: '第二食堂', floor: '1楼', price: 12, rating: 3, description: '台湾饮品，Q弹香甜', image: 'https://via.placeholder.com/200' },
  { id: 6, name: '薯条', category: '小吃', canteen: '第三食堂', floor: '2楼', price: 10, rating: 3, description: '西式小吃，香脆可口', image: 'https://via.placeholder.com/200' },
  { id: 7, name: '糖醋排骨', category: '晚餐', canteen: '第一食堂', floor: '2楼', price: 22, rating: 5, description: '酸甜适口，老少皆宜', image: 'https://via.placeholder.com/200' },
  { id: 8, name: '蛋炒饭', category: '午餐', canteen: '第二食堂', floor: '1楼', price: 10, rating: 4, description: '家常美味，简单快捷', image: 'https://via.placeholder.com/200' },
]

// 食堂列表
export const canteenList = [
  '第一食堂',
  '第二食堂',
  '第三食堂' 
]

// 楼层列表
export const floorList = ['1楼', '2楼', '3楼']

// 模拟API响应
export const mockApiResponse = (data, delay = 500) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data })
    }, delay)
  })
}