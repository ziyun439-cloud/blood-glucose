
const app = getApp()

Page({
  data: {
    interventionList: [
      {
        id: 1,
        title: '饮食干预',
        content: [
          '控制总热量摄入，根据身高、体重、活动量计算每日所需热量',
          '主食选择全谷物、杂豆，替代精制米面，每餐主食量控制在一个拳头大小',
          '多吃蔬菜，尤其是绿叶蔬菜，每日摄入量不少于500g',
          '蛋白质选择优质蛋白，如鸡蛋、牛奶、瘦肉、鱼虾，每餐手掌心大小',
          '避免高糖、高油、高盐食物，少喝含糖饮料，不吃油炸食品'
        ]
      },
      {
        id: 2,
        title: '运动干预',
        content: [
          '每周至少进行150分钟中等强度有氧运动，如快走、慢跑、游泳、太极拳',
          '餐后1-2小时运动最佳，避免空腹运动导致低血糖',
          '运动强度以心率控制在（170-年龄）次/分钟为宜',
          '运动时携带糖果或饼干，预防低血糖发生',
          '合并并发症（如糖尿病足、视网膜病变）需在医生指导下运动'
        ]
      },
      {
        id: 3,
        title: '生活方式干预',
        content: [
          '保证每日7-8小时睡眠，避免熬夜',
          '戒烟限酒，吸烟会加重血管病变，饮酒需严格限量（男性每日酒精≤25g，女性≤15g）',
          '保持良好心态，避免情绪大起大落，可通过冥想、听音乐缓解压力',
          '定期监测血糖，建立规律的监测习惯',
          '定期复查，每年至少做一次全面体检，包括血糖、糖化血红蛋白、肝肾功能等'
        ]
      }
    ],
    
    personalizedAdvice: '',
    
    userSpecificAdvice: {
      adult: {
        title: '一般成人建议',
        tips: [
          '保持BMI在18.5-23.9之间',
          '每周至少5天，每天30分钟中等强度运动',
          '定期监测空腹及餐后2小时血糖',
          '每年进行一次糖化血红蛋白检测'
        ]
      },
      elder: {
        title: '老年人建议',
        tips: [
          '避免低血糖风险，血糖控制目标可适当放宽',
          '选择适合的运动方式，如太极拳、散步',
          '注意足部护理，预防糖尿病足',
          '定期检查肝肾功能及心血管状况'
        ]
      },
      pregnant: {
        title: '妊娠期建议',
        tips: [
          '严格控制血糖，预防巨大儿及新生儿低血糖',
          '定期进行产前检查及血糖监测',
          '在医生指导下制定饮食和运动计划',
          '产后6-12周进行口服葡萄糖耐量试验'
        ]
      }
    },
    
    currentUserType: '',
    userTypeName: '',
    
    recentStatus: '',
    recentAvg: 0,
    
    // 下一餐建议相关
    showNextMealAdvice: false,
    nextMealAdvice: null,
    hasUnreadAdvice: false
  },

  onShow() {
    if (!app.globalData.isLogin) {
      app.showLoginModal()
      return
    }
    
    const userType = app.globalData.userInfo.userType
    if (!userType) {
      wx.showModal({
        title: '请先设置健康类型',
        content: '需在「我的」页面选择健康类型后，才能获取个性化建议',
        confirmText: '去设置',
        success: (res) => {
          res.confirm && wx.switchTab({ url: '/pages/mine/mine' })
        }
      })
      return
    }
    
    this.loadInterventionData()
    this.checkNextMealAdvice()
    this.loadLatestBloodGlucose() // 新增方法加载最新血糖
  },
  
  // 新增方法：加载最新血糖数据
  loadLatestBloodGlucose() {
    const records = app.getBloodGlucoseRecords()
    const username = app.globalData.userInfo.username
    const userRecords = records.filter(record => record.username === username)
    
    if (userRecords.length > 0) {
      this.setData({
        latestGlucose: userRecords[0] // 最新记录在数组第一个
      })
    }
  },

  loadInterventionData() {
    const userInfo = app.globalData.userInfo
    const userType = userInfo.userType
    
    const userTypeMap = {
      adult: '一般成人',
      elder: '老年人（≥65岁）',
      pregnant: '妊娠期'
    }
    
    this.setData({
      currentUserType: userType,
      userTypeName: userTypeMap[userType] || '未设置'
    })
    
    this.generatePersonalizedAdvice()
  },

  generatePersonalizedAdvice() {
    const records = app.getBloodGlucoseRecords()
    const username = app.globalData.userInfo.username
    
    const userRecords = records.filter(record => record.username === username)
    
    if (userRecords.length === 0) {
      this.setData({
        personalizedAdvice: '暂无血糖记录，无法生成个性化建议。请先记录血糖数据。',
        recentStatus: 'noData',
        recentAvg: 0
      })
      return
    }

    const now = Date.now()
    const filterTime = now - 7 * 24 * 60 * 60 * 1000
    const recentRecords = userRecords.filter(record => 
      new Date(record.measureTime).getTime() >= filterTime
    )
    
    if (recentRecords.length === 0) {
      this.setData({
        personalizedAdvice: '最近7天无血糖记录，无法生成个性化建议。请先记录血糖数据。',
        recentStatus: 'noData',
        recentAvg: 0
      })
      return
    }

    const values = recentRecords.map(record => record.value)
    const avgValue = values.reduce((sum, val) => sum + val, 0) / values.length
    
    const statusCounts = { low: 0, normal: 0, high: 0 }
    recentRecords.forEach(record => {
      if (record.status === 'low') statusCounts.low++
      else if (record.status === 'high') statusCounts.high++
      else statusCounts.normal++
    })
    
    const advice = this.generateAdviceByStatus(avgValue, statusCounts, recentRecords.length)
    
    let recentStatus = 'normal'
    if (statusCounts.high > recentRecords.length * 0.5) recentStatus = 'high'
    if (statusCounts.low > recentRecords.length * 0.3) recentStatus = 'low'
    
    this.setData({
      personalizedAdvice: advice,
      recentStatus: recentStatus,
      recentAvg: avgValue.toFixed(1)
    })
  },

  generateAdviceByStatus(avgValue, statusCounts, totalRecords) {
    const userType = this.data.currentUserType
    const ranges = app.globalData.bloodSugarRanges[userType] || {}
    const fastingRange = ranges.fasting || { min: 4.4, max: 7.0 }
    
    let advice = ''
    
    if (avgValue < fastingRange.min * 0.9) {
      advice = `您最近7天平均血糖${avgValue.toFixed(1)}mmol/L偏低，建议：\n`
      advice += '1. 适当增加主食摄入，避免长时间空腹\n'
      advice += '2. 监测血糖频率增加，尤其是运动前后\n'
      advice += '3. 随身携带糖果，出现头晕、心慌等症状及时补充\n'
      advice += '4. 咨询医生是否需要调整用药方案'
    } 
    else if (avgValue >= fastingRange.min && avgValue <= fastingRange.max) {
      if (statusCounts.high / totalRecords > 0.3) {
        advice = '您近期血糖波动较大，虽然平均值正常，但存在偏高情况，建议：\n'
        advice += '1. 关注餐后血糖控制，减少精制碳水摄入\n'
        advice += '2. 增加餐后运动，每次不少于20分钟\n'
        advice += '3. 注意饮食规律，避免暴饮暴食'
      } else {
        advice = '您最近7天血糖控制良好，平均值在正常范围内，建议：\n'
        advice += '1. 继续保持当前的饮食和运动习惯\n'
        advice += '2. 定期监测血糖，预防波动\n'
        advice += '3. 维持健康生活方式'
      }
    } 
    else if (avgValue > fastingRange.max && avgValue <= fastingRange.max * 1.2) {
      advice = `您最近7天平均血糖${avgValue.toFixed(1)}mmol/L偏高，建议：\n`
      advice += '1. 严格控制主食摄入量，减少精制碳水\n'
      advice += '2. 增加有氧运动时间，每周不少于150分钟\n'
      advice += '3. 避免加餐和宵夜\n'
      advice += '4. 连续监测3天，如无改善建议咨询医生'
    } 
    else {
      advice = `您最近7天平均血糖${avgValue.toFixed(1)}mmol/L显著偏高，建议：\n`
      advice += '1. 立即调整饮食，严格限制高糖高油食物\n'
      advice += '2. 增加运动强度（在身体允许范围内）\n'
      advice += '3. 尽快就医，评估是否需要调整降糖方案\n'
      advice += '4. 每日监测空腹及三餐后2小时血糖'
    }
    
    return advice
  },

  // 检查下一餐建议
  checkNextMealAdvice() {
    try {
      const latestUnread = app.getLatestUnreadAdvice();
      const history = app.getMealAdviceHistory();
      
      // 1. 打印未读建议（页面要渲染的核心数据）
      console.log('【页面渲染-未读建议】：', latestUnread);
      // 2. 打印运动建议字段（确认是否传递到页面）
      console.log('【页面渲染-运动建议】：', latestUnread?.advice?.exercise);
  
      this.setData({
        hasUnreadAdvice: !!latestUnread,
        nextMealAdvice: latestUnread || (history.length > 0 ? history[0] : null)
      });
  
      // 3. 打印页面最终data（排查setData是否生效）
      console.log('【页面渲染-最终data】：', this.data);
      console.log('【页面渲染-nextMealAdvice】：', this.data.nextMealAdvice);
    } catch (err) {
      console.error('【页面渲染-获取建议失败】：', err);
    }
  },

  // 显示下一餐建议
  showNextMealAdvice() {
    this.setData({
      showNextMealAdvice: true
    })
  },

  // 关闭下一餐建议
  closeNextMealAdvice() {
    this.setData({
      showNextMealAdvice: false
    })
  },

  // 标记建议为已读
  markAdviceAsRead() {
    if (this.data.nextMealAdvice && !this.data.nextMealAdvice.isRead) {
      app.markMealAdviceAsRead(this.data.nextMealAdvice.id)
      this.checkNextMealAdvice()
    }
  },

  gotoRecord() {
    wx.switchTab({
      url: '/pages/record/record'
    })
  },

  toggleAdvice(e) {
    const index = e.currentTarget.dataset.index
    const key = `interventionList[${index}].expanded`
    const expanded = !this.data.interventionList[index].expanded
    this.setData({
      [key]: expanded
    })
  }
})
