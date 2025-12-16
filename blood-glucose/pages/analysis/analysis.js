const app = getApp()

Page({
  data: {
    measureTypes: ['空腹', '餐后', '睡前'],
    measureTypeValues: ['fasting', 'postMeal', 'bedtime'],
    
    dateRange: ['近7天', '近15天', '近30天'],
    currentRangeIndex: 1,
    currentRangeText: '近15天',
    
    summary: {
      totalRecords: 0,
      avgGlucose: 0,
      estimatedHba1c: 0,
      overallStatus: '无数据',
      overallStatusClass: 'status-no-data'
    },
    
    statusCounts: {
      low: 0,
      normal: 0,
      high: 0
    },
    
    tableData: [],
    
    statusConfig: {
      low: { text: '偏低', color: '#1677FF', class: 'status-low' },
      normal: { text: '正常', color: '#52C41A', class: 'status-normal' },
      high: { text: '偏高', color: '#FF4D4F', class: 'status-high' },
      noData: { text: '无数据', color: '#999999', class: 'status-no-data' }
    },
    
    showDetail: false,
    detailData: {
      type: '',
      records: []
    },
    
    currentUserType: ''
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
        content: '需在「我的」页面选择健康类型后，才能查看分析报告',
        confirmText: '去设置',
        success: (res) => {
          res.confirm && wx.switchTab({ url: '/pages/mine/mine' })
        }
      })
      return
    }
    
    this.setData({
      currentUserType: userType
    })
    
    this.loadAnalysisData()
  },

  loadAnalysisData() {
    const username = app.globalData.userInfo.username
    const allRecords = app.getBloodGlucoseRecords()
    
    const userRecords = allRecords.filter(record => record.username === username)
    const filteredRecords = this.filterRecordsByDate(userRecords)
    
    this.calculateSummary(filteredRecords)
    this.generateTableData(filteredRecords)
  },

  filterRecordsByDate(records) {
    const days = this.getDaysFromRange()
    const now = Date.now()
    const cutoffTime = now - (days * 24 * 60 * 60 * 1000)
    
    return records.filter(record => {
      const recordTime = new Date(record.measureTime).getTime()
      return recordTime >= cutoffTime
    })
  },

  getDaysFromRange() {
    const range = this.data.currentRangeText
    if (range === '近7天') return 7
    if (range === '近15天') return 15
    if (range === '近30天') return 30
    return 15
  },

  onDateRangeChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({
      currentRangeIndex: index,
      currentRangeText: this.data.dateRange[index]
    }, () => {
      this.loadAnalysisData()
    })
  },

  calculateSummary(records) {
    if (records.length === 0) {
      this.setData({
        summary: {
          totalRecords: 0,
          avgGlucose: 0,
          estimatedHba1c: 0,
          overallStatus: '无数据',
          overallStatusClass: 'status-no-data'
        },
        statusCounts: { low: 0, normal: 0, high: 0 }
      })
      return
    }

    const totalValue = records.reduce((sum, record) => sum + record.value, 0)
    const avgGlucose = parseFloat((totalValue / records.length).toFixed(1))
    
    const estimatedHba1c = parseFloat(((avgGlucose + 2.59) / 1.59).toFixed(2))
    
    const statusCounts = { low: 0, normal: 0, high: 0 }
    
    records.forEach(record => {
      if (record.status === 'low') statusCounts.low++
      else if (record.status === 'high') statusCounts.high++
      else statusCounts.normal++
    })
    
    let overallStatus = 'normal'
    let maxCount = 0
    
    Object.keys(statusCounts).forEach(status => {
      if (statusCounts[status] > maxCount) {
        maxCount = statusCounts[status]
        overallStatus = status
      }
    })
    
    if (records.length < 3) {
      overallStatus = 'normal'
    }
    
    const statusText = this.data.statusConfig[overallStatus].text
    
    this.setData({
      summary: {
        totalRecords: records.length,
        avgGlucose: avgGlucose,
        estimatedHba1c: estimatedHba1c,
        overallStatus: statusText,
        overallStatusClass: this.data.statusConfig[overallStatus].class
      },
      statusCounts: statusCounts
    })
  },

  generateTableData(records) {
    const tableData = []
    
    this.data.measureTypes.forEach((type, index) => {
      const typeValue = this.data.measureTypeValues[index]
      const typeRecords = records.filter(record => record.measureTypeValue === typeValue)
      
      tableData.push(this.calculateTypeStats(type, typeValue, typeRecords))
    })
    
    this.setData({ tableData })
  },

  calculateTypeStats(type, typeValue, records) {
    if (records.length === 0) {
      return {
        type: type,
        avgValue: '--',
        count: 0,
        status: '--',
        statusClass: '',
        chart: '--'
      }
    }
    
    const totalValue = records.reduce((sum, record) => sum + record.value, 0)
    const avgValue = parseFloat((totalValue / records.length).toFixed(1))
    
    const userType = this.data.currentUserType
    const userRanges = app.globalData.bloodSugarRanges[userType] || {}
    
    let range = {}
    switch (typeValue) {
      case 'fasting':
        range = userRanges.fasting || { min: 4.4, max: 7.0 }
        break
      case 'postMeal':
        range = userRanges.postMeal || { min: 4.4, max: 10.0 }
        break
      case 'bedtime':
        range = userRanges.bedtime || { min: 5.0, max: 7.8 }
        break
      default:
        range = { min: 4.4, max: 10.0 }
    }
    
    let mostStatus = 'normal'
    if (avgValue < range.min) {
      mostStatus = 'low'
    } else if (avgValue > range.max) {
      mostStatus = 'high'
    }
    
    const statusConfig = this.data.statusConfig[mostStatus]
    
    let chart = '--'
    if (records.length > 0) {
      const maxBars = 5
      const barCount = Math.min(Math.ceil(records.length / 2), maxBars)
      chart = '█'.repeat(barCount)
    }
    
    return {
      type: type,
      typeValue: typeValue,
      avgValue: avgValue,
      count: records.length,
      status: statusConfig.text,
      statusClass: statusConfig.class,
      color: statusConfig.color,
      chart: chart,
      records: records,
      normalRange: `${range.min}-${range.max}`
    }
  },

  viewTypeDetail(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.tableData[index]
    
    if (item.count === 0) {
      wx.showToast({
        title: `暂无${item.type}记录`,
        icon: 'none'
      })
      return
    }
    
    const sortedRecords = [...item.records].sort((a, b) => {
      return new Date(b.measureTime) - new Date(a.measureTime)
    })
    
    this.setData({
      showDetail: true,
      detailData: {
        type: item.type,
        records: sortedRecords.slice(0, 10)
      }
    })
  },

  closeDetail() {
    this.setData({
      showDetail: false,
      detailData: {
        type: '',
        records: []
      }
    })
  },

  getDateRangeText() {
    const days = this.getDaysFromRange()
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
    
    const formatDate = (date) => {
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      return `${date.getFullYear()}-${month}-${day}`
    }
    
    return `${formatDate(startDate)} - ${formatDate(endDate)}`
  }
})