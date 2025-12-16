const app = getApp();

Page({
  data: {
    measureTime: '',
    measureTypes: ['空腹', '餐后', '睡前'],
    measureTypeValues: ['fasting', 'postMeal', 'bedtime'],
    measureTypeIndex: 0,
    bloodGlucoseValue: '',
    remark: '',
    records: [],
    normalRanges: {},
    hasUserType: false,
    currentUserType: '',
    currentUserTypeName: ''
  },

  onShow() {
    if (!app.globalData.isLogin) {
      app.showLoginModal();
      return;
    }

    const userType = app.globalData.userInfo.userType;
    if (!userType) {
      wx.showModal({
        title: '请先设置健康类型',
        content: '需在「我的」页面选择成人/老人/妊娠类型后，才能记录血糖',
        confirmText: '去设置',
        success: (res) => {
          res.confirm && wx.switchTab({ url: '/pages/mine/mine' });
        }
      });
      this.setData({ 
        hasUserType: false,
        currentUserType: '',
        currentUserTypeName: ''
      });
      return;
    }

    this.setData({ 
      hasUserType: true,
      currentUserType: userType,
      currentUserTypeName: this.getUserTypeName(userType)
    });
    
    this.initPageData();
  },

  getUserTypeName(userType) {
    const typeMap = {
      adult: '一般成人',
      elder: '老年人（≥65岁）',
      pregnant: '妊娠期'
    };
    return typeMap[userType] || '未设置';
  },

  initPageData() {
    const now = new Date();
    const measureTime = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const userType = this.data.currentUserType || app.globalData.userInfo.userType;
    
    const normalRanges = userType ? app.globalData.bloodSugarRanges[userType] : {};
    
    this.setData({
      measureTime,
      normalRanges: normalRanges,
      records: app.getBloodGlucoseRecords().slice(0, 5)
    });
    
    if (this.data.measureTypeIndex >= 0 && this.data.measureTypeIndex < this.data.measureTypes.length) {
      this.showCurrentRange();
    }
  },

  onTimeChange(e) {
    this.setData({ measureTime: e.detail.value });
  },

  onTypeChange(e) {
    const index = e.detail.value;
    this.setData({ measureTypeIndex: index });
    this.showCurrentRange();
  },
  
  showCurrentRange() {
    const { measureTypes, measureTypeValues, measureTypeIndex, normalRanges, currentUserTypeName } = this.data;
    const measureType = measureTypes[measureTypeIndex];
    const measureTypeValue = measureTypeValues[measureTypeIndex];
    
    const range = normalRanges[measureTypeValue] || {};
    const min = range.min || 0;
    const max = range.max || 0;
    
    if (min > 0 || max > 0) {
      wx.showToast({
        title: `${currentUserTypeName} ${measureType}正常范围：${min}-${max} mmol/L`,
        icon: 'none',
        duration: 2000
      });
    }
  },

  onValueInput(e) {
    this.setData({
      bloodGlucoseValue: e.detail.value.trim().replace(/[^0-9.]/g, '')
    });
  },

  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value.trim().slice(0, 50)
    });
  },

  submitRecord() {
    const { 
      measureTime, 
      measureTypes, 
      measureTypeValues, 
      measureTypeIndex, 
      bloodGlucoseValue, 
      remark,
      currentUserType
    } = this.data;
    
    const userType = currentUserType || app.globalData.userInfo.userType;
    if (!userType) {
      wx.showToast({ 
        title: '请先设置健康类型', 
        icon: 'none' 
      });
      return;
    }
    
    const userRanges = app.globalData.bloodSugarRanges[userType] || {};
    const measureTypeValue = measureTypeValues[measureTypeIndex];
    
    let range = {};
    switch (measureTypeValue) {
      case 'fasting':
        range = userRanges.fasting || { min: 4.4, max: 7.0 };
        break;
      case 'postMeal':
        range = userRanges.postMeal || { min: 4.4, max: 10.0 };
        break;
      case 'bedtime':
        range = userRanges.bedtime || { min: 5.0, max: 7.8 };
        break;
      default:
        range = { min: 4.4, max: 10.0 };
    }
    
    const value = parseFloat(bloodGlucoseValue);
  
    if (!measureTime) {
      wx.showToast({ title: '请选择测量时间', icon: 'none' });
      return;
    }
    
    if (isNaN(value)) {
      wx.showToast({ title: '请输入有效血糖值', icon: 'none' });
      return;
    }
    
    if (value <= 0 || value > 30) {
      wx.showToast({ title: '血糖值需在0-30 mmol/L之间', icon: 'none' });
      return;
    }
  
    let status = 'normal';
    if (value < range.min) status = 'low';
    if (value > range.max) status = 'high';
  
    const record = {
      id: 'record_' + Date.now(),
      username: app.globalData.userInfo.username,
      userType: userType,
      measureTime,
      measureType: measureTypes[measureTypeIndex],
      measureTypeValue: measureTypeValue,
      value,
      remark,
      createTime: Date.now(),
      normalRange: `${range.min}-${range.max} mmol/L`,
      status: status
    };
  
    // 保存记录（app.js中的saveBloodGlucoseRecord会自动检测异常并通知家属）
    app.saveBloodGlucoseRecord(record);
    this.setData({ 
      bloodGlucoseValue: '', 
      remark: '', 
      records: app.getBloodGlucoseRecords().slice(0, 5) 
    });
  
    let msg = '记录提交成功！';
    if (record.status === 'high') msg += '｜建议清淡饮食';
    if (record.status === 'low') msg += '｜及时补充糖分';
    
    wx.showToast({ 
      title: msg, 
      icon: 'success', 
      duration: 2000
    });
  }
});