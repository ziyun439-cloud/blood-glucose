
const app = getApp();

Page({
  data: {
    userInfo: {},
    userTypeName: '',
    avatarUrl: '/images/avatar-default.png',
    normalRanges: {},
    recordCount: 0,
    measureTypeMap: {},
    
    userTypeOptions: [
      { label: '成人', value: 'adult' },
      { label: '老年人', value: 'elder' },
      { label: '妊娠期', value: 'pregnant' }
    ],
    selectedTypeIndex: 0,
    
    // 紧急联系人相关
    emergencyContacts: [],
    showContactModal: false,
    isEditingContact: false,
    currentContact: {
      id: '',
      name: '',
      phone: '',
      relation: '家人'
    },
    
    // 关系选项
    relationOptions: ['家人', '子女', '配偶', '父母', '亲友', '医生', '其他'],
    
    // 通知历史
    notificationLogs: [],
    showNotificationLogs: false,
    
    // 下一餐建议相关
    mealAdviceHistory: [],
    showMealAdviceHistory: false,
    showMealAdviceDetail: false,
    currentAdvice: null,
    unreadAdviceCount: 0
  },

  onLoad() {
    this.initUserInfo();
    this.loadEmergencyContacts();
    this.loadNotificationLogs();
    this.loadMealAdviceHistory();
  },

  onShow() {
    this.initUserInfo();
    this.loadEmergencyContacts();
    this.loadNotificationLogs();
    this.loadMealAdviceHistory();
    
    // 检查是否有新的建议
    this.checkNewAdvice();
  },

  initUserInfo() {
    const userInfo = app.globalData.userInfo;
    const userType = userInfo.userType;
    
    const avatarMap = {
      adult: '/images/avatar-adult.png',
      elder: '/images/avatar-elder.png',
      pregnant: '/images/avatar-pregnant.png',
      '': '/images/avatar-default.png'
    };
    
    const normalRanges = userType ? app.globalData.bloodSugarRanges[userType] : {};
    
    const allRecords = app.getBloodGlucoseRecords();
    const userRecords = allRecords.filter(record => record.username === userInfo.username);
    const recordCount = userRecords.length;
    
    const measureTypeMap = app.globalData.measureTypeMap;

    let selectedTypeIndex = 0;
    if (userType === 'elder') selectedTypeIndex = 1;
    else if (userType === 'pregnant') selectedTypeIndex = 2;

    this.setData({
      userInfo: userInfo,
      userTypeName: this.getUserTypeName(userType),
      avatarUrl: avatarMap[userType] || '/images/avatar-default.png',
      normalRanges: normalRanges,
      recordCount: recordCount,
      measureTypeMap: measureTypeMap,
      selectedTypeIndex: selectedTypeIndex
    });
  },

  getUserTypeName(userType) {
    const typeMap = {
      adult: '一般成人',
      elder: '老年人（≥65岁）',
      pregnant: '妊娠期',
      '': '未设置'
    };
    return typeMap[userType] || '未设置';
  },

  editUsername() {
    const { username } = this.data.userInfo;
    wx.showModal({
      title: '编辑用户名',
      editable: true,
      placeholderText: '请输入新用户名',
      defaultValue: username,
      success: (res) => {
        if (res.confirm && res.content.trim()) {
          const newUsername = res.content.trim();
  
          const newUserInfo = {
            ...this.data.userInfo,
            username: newUsername
          };
  
          app.globalData.userInfo = newUserInfo;
          wx.setStorageSync('userInfo', newUserInfo);
  
          this.setData({ userInfo: newUserInfo });
  
          wx.showToast({
            title: '用户名修改成功',
            icon: 'success'
          });
        }
      }
    });
  },

  onTypeChange(e) {
    const index = parseInt(e.detail.value);
    const selectedType = this.data.userTypeOptions[index].value;
    
    const avatarMap = {
      adult: '/images/avatar-adult.png',
      elder: '/images/avatar-elder.png',
      pregnant: '/images/avatar-pregnant.png'
    };
    
    const normalRanges = app.globalData.bloodSugarRanges[selectedType];
    const measureTypeMap = app.globalData.measureTypeMap;

    this.setData({
      userInfo: { ...this.data.userInfo, userType: selectedType },
      selectedTypeIndex: index,
      userTypeName: this.getUserTypeName(selectedType),
      avatarUrl: avatarMap[selectedType],
      normalRanges: normalRanges,
      measureTypeMap: measureTypeMap
    });
  },

  saveUserType() {
    const { userType } = this.data.userInfo;
    if (!userType) {
      wx.showToast({ title: '请选择健康类型', icon: 'none' });
      return;
    }

    wx.showLoading({
      title: '更新中...',
      mask: true
    });

    app.saveUserType(userType);
    const updatedRecords = app.recalculateAllRecordsStatus(userType);

    const userTypeName = this.getUserTypeName(userType);
    const recordCount = updatedRecords.filter(record => 
      record.username === app.globalData.userInfo.username
    ).length;

    this.setData({
      userTypeName: userTypeName,
      recordCount: recordCount,
      userInfo: app.globalData.userInfo
    });

    wx.hideLoading();

    wx.showModal({
      title: '更新成功',
      content: `已切换为${userTypeName}，并重新计算了所有历史数据的状态。`,
      showCancel: false,
      confirmText: '我知道了',
      success: () => {
        const pages = getCurrentPages();
        const analysisPage = pages.find(page => page.route === 'pages/analysis/analysis');
        if (analysisPage) {
          analysisPage.onShow();
        }
        
        const recordPage = pages.find(page => page.route === 'pages/record/record');
        if (recordPage) {
          recordPage.onShow();
        }
      }
    });
  },

  gotoRecordPage() {
    wx.switchTab({ url: '/pages/record/record' });
  },

  // 紧急联系人相关方法
  loadEmergencyContacts() {
    const contacts = app.getEmergencyContacts();
    this.setData({ emergencyContacts: contacts });
  },

  loadNotificationLogs() {
    const logs = app.getNotificationLogs();
    this.setData({ notificationLogs: logs });
  },

  // 添加紧急联系人
  addEmergencyContact() {
    if (this.data.emergencyContacts.length >= 3) {
      wx.showToast({
        title: '最多只能添加3位紧急联系人',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showContactModal: true,
      isEditingContact: false,
      currentContact: {
        id: '',
        name: '',
        phone: '',
        relation: '家人'
      }
    });
  },

  // 编辑紧急联系人
  editEmergencyContact(e) {
    const index = e.currentTarget.dataset.index;
    const contact = this.data.emergencyContacts[index];
    
    this.setData({
      showContactModal: true,
      isEditingContact: true,
      currentContact: { ...contact }
    });
  },

  // 删除紧急联系人
  deleteEmergencyContact(e) {
    const index = e.currentTarget.dataset.index;
    const contact = this.data.emergencyContacts[index];
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除紧急联系人"${contact.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          const result = app.deleteEmergencyContact(contact.id);
          if (result.success) {
            this.loadEmergencyContacts();
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
          }
        }
      }
    });
  },

  // 测试拨打联系人电话
  testCallContact(e) {
    const index = e.currentTarget.dataset.index;
    const contact = this.data.emergencyContacts[index];
    
    wx.makePhoneCall({
      phoneNumber: contact.phone,
      success: () => {
        wx.showToast({
          title: `正在呼叫${contact.name}`,
          icon: 'success'
        });
      },
      fail: () => {
        wx.showToast({
          title: '拨打失败，请检查号码',
          icon: 'none'
        });
      }
    });
  },

  // 联系人表单输入
  onContactNameInput(e) {
    this.setData({
      'currentContact.name': e.detail.value
    });
  },

  onContactPhoneInput(e) {
    this.setData({
      'currentContact.phone': e.detail.value
    });
  },

  onContactRelationChange(e) {
    const index = e.detail.value;
    this.setData({
      'currentContact.relation': this.data.relationOptions[index]
    });
  },

  // 保存紧急联系人
  saveContact() {
    const { name, phone, relation } = this.data.currentContact;
    
    if (!name || !phone) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    // 验证手机号
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }
    
    if (this.data.isEditingContact) {
      // 更新联系人
      const result = app.updateEmergencyContact(this.data.currentContact.id, {
        name,
        phone,
        relation
      });
      
      if (result.success) {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        });
        this.loadEmergencyContacts();
        this.closeContactModal();
      } else {
        wx.showToast({
          title: result.message || '更新失败',
          icon: 'none'
        });
      }
    } else {
      // 添加新联系人
      const result = app.addEmergencyContact({
        name,
        phone,
        relation
      });
      
      if (result.success) {
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        });
        this.loadEmergencyContacts();
        this.closeContactModal();
      } else {
        wx.showToast({
          title: result.message || '添加失败',
          icon: 'none'
        });
      }
    }
  },

  // 关闭联系人表单
  closeContactModal() {
    this.setData({
      showContactModal: false
    });
  },

  // 查看通知历史
  viewNotificationHistory() {
    this.loadNotificationLogs();
    this.setData({
      showNotificationLogs: true
    });
  },

  // 关闭通知历史
  closeNotificationHistory() {
    this.setData({
      showNotificationLogs: false
    });
  },

  // 格式化通知时间
  formatNotificationTime(timestamp) {
    const date = new Date(timestamp);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hour}:${minute}`;
  },

  // 下一餐建议相关方法
  loadMealAdviceHistory() {
    const history = app.getMealAdviceHistory();
    const unreadCount = history.filter(item => !item.isRead).length;
    
    this.setData({
      mealAdviceHistory: history,
      unreadAdviceCount: unreadCount
    });
  },

  // 检查新建议
  checkNewAdvice() {
    const latestUnread = app.getLatestUnreadAdvice();
    if (latestUnread && !this.data.showMealAdviceDetail) {
      this.showNewAdviceNotification(latestUnread);
    }
  },

  // 显示新建议通知
  showNewAdviceNotification(advice) {
    wx.showModal({
      title: '新的饮食建议',
      content: `您有一条新的下一餐饮食建议，基于餐后血糖${advice.recordValue}mmol/L生成。`,
      confirmText: '查看建议',
      cancelText: '稍后查看',
      success: (res) => {
        if (res.confirm) {
          this.viewMealAdviceDetail(advice.id);
        }
      }
    });
  },

  // 查看建议历史
  viewMealAdviceHistory() {
    this.loadMealAdviceHistory();
    this.setData({
      showMealAdviceHistory: true,
      showMealAdviceDetail: false
    });
  },

  // 关闭建议历史
  closeMealAdviceHistory() {
    this.setData({
      showMealAdviceHistory: false
    });
  },

  // 查看建议详情
  viewMealAdviceDetail(adviceId) {
    const history = this.data.mealAdviceHistory;
    const advice = history.find(item => item.id === adviceId);
    
    if (advice) {
      // 标记为已读
      if (!advice.isRead) {
        app.markMealAdviceAsRead(adviceId);
        this.loadMealAdviceHistory();
      }
      
      this.setData({
        showMealAdviceDetail: true,
        showMealAdviceHistory: false,
        currentAdvice: advice
      });
    }
  },

  // 关闭建议详情
  closeMealAdviceDetail() {
    this.setData({
      showMealAdviceDetail: false,
      currentAdvice: null
    });
  },

  // 删除建议
  deleteMealAdvice(e) {
    const adviceId = e.currentTarget.dataset.id;
    const advice = this.data.mealAdviceHistory.find(item => item.id === adviceId);
    
    if (!advice) return;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除这条饮食建议吗？`,
      success: (res) => {
        if (res.confirm) {
          app.deleteMealAdvice(adviceId);
          this.loadMealAdviceHistory();
          
          if (this.data.currentAdvice && this.data.currentAdvice.id === adviceId) {
            this.closeMealAdviceDetail();
          }
          
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },

  // 格式化建议时间
  formatAdviceTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    // 如果是一天内，显示具体时间
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `今天 ${hours}:${minutes}`;
    }
    
    // 如果是昨天
    if (diff < 2 * 24 * 60 * 60 * 1000) {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `昨天 ${hours}:${minutes}`;
    }
    
    // 其他情况显示日期
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hours}:${minutes}`;
  },

  // 获取状态文本
  getStatusText(status) {
    const statusMap = {
      low: '偏低',
      normal: '正常',
      high: '偏高'
    };
    return statusMap[status] || status;
  },

  // 获取状态颜色类
  getStatusClass(status) {
    const classMap = {
      low: 'status-low',
      normal: 'status-normal',
      high: 'status-high'
    };
    return classMap[status] || '';
  },

  onLogout() {
    wx.showModal({
      title: '确认退出登录',
      content: '退出后将清空所有血糖记录和紧急联系人，此操作不可恢复！',
      confirmColor: '#FF4D4F',
      success: (res) => {
        if (res.confirm) {
          app.logout();
          
          this.setData({
            userInfo: app.globalData.userInfo,
            userTypeName: this.getUserTypeName(app.globalData.userInfo.userType),
            recordCount: 0,
            avatarUrl: '/images/avatar-default.png',
            selectedTypeIndex: 0,
            emergencyContacts: [],
            notificationLogs: [],
            mealAdviceHistory: [],
            unreadAdviceCount: 0
          });
        }
      }
    });
  }
});
