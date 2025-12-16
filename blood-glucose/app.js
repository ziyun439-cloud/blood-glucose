
App({
  onLaunch() {
    const userInfo = wx.getStorageSync('userInfo') || {};
    const bloodGlucoseRecords = wx.getStorageSync('bloodGlucoseRecords') || [];
    const emergencyContacts = wx.getStorageSync('emergencyContacts') || [];
    const mealAdviceHistory = wx.getStorageSync('mealAdviceHistory') || [];

    this.globalData = {
      userInfo: userInfo,
      isLogin: !!wx.getStorageSync('loginFlag'),
      bloodGlucoseRecords: bloodGlucoseRecords,
      emergencyContacts: emergencyContacts,
      mealAdviceHistory: mealAdviceHistory,

      // 血糖正常范围
      bloodSugarRanges: {
        adult: { 
          fasting: { min: 4.4, max: 7.0 },
          postMeal: { min: 4.4, max: 10.0 },
          bedtime: { min: 5.0, max: 7.8 }
        },
        elder: { 
          fasting: { min: 5.0, max: 7.2 },
          postMeal: { min: 4.4, max: 10.0 },
          bedtime: { min: 5.0, max: 8.3 }
        },
        pregnant: { 
          fasting: { min: 3.3, max: 5.3 },
          postMeal: { min: 3.3, max: 6.7 },
          bedtime: { min: 3.3, max: 5.3 }
        }
      },

      measureTypeMap: {
        fasting: '空腹',
        postMeal: '餐后',
        bedtime: '睡前'
      },

      // 下一餐建议配置
      nextMealAdviceConfig: {
        adult: {
          low: {
            title: '血糖偏低',
            mainFood: '增加主食摄入量，如米饭、面条等，建议增加30-50g',
            protein: '适量增加蛋白质，如鸡蛋、牛奶、豆制品',
            vegetable: '保持蔬菜摄入量不变',
            fruit: '可适量食用低糖水果，如苹果、梨',
            tips: '餐后1小时可适当加餐，如饼干、水果'
          },
          normal: {
            title: '血糖正常',
            mainFood: '保持当前主食摄入量',
            protein: '适量优质蛋白，如鱼、虾、瘦肉',
            vegetable: '多吃蔬菜，尤其是绿叶蔬菜',
            fruit: '可适量食用水果，最好在两餐之间',
            tips: '保持均衡饮食，避免暴饮暴食'
          },
          high: {
            title: '血糖偏高',
            mainFood: '减少主食摄入量，用粗粮替代精粮',
            protein: '选择低脂蛋白质，如鸡胸肉、鱼、豆腐',
            vegetable: '增加蔬菜摄入，尤其是膳食纤维丰富的蔬菜',
            fruit: '暂时避免高糖水果，可食用少量低糖水果',
            tips: '控制油盐摄入，避免油炸食品'
          }
        },
        elder: {
          low: {
            title: '血糖偏低',
            mainFood: '适当增加易消化主食，如粥、烂面条',
            protein: '选择易消化蛋白质，如鸡蛋羹、豆腐',
            vegetable: '选择软烂蔬菜，如南瓜、胡萝卜',
            fruit: '避免空腹吃水果，可少量食用香蕉',
            tips: '少量多餐，避免长时间空腹'
          },
          normal: {
            title: '血糖正常',
            mainFood: '保持均衡饮食，主食多样化',
            protein: '适量优质蛋白，注意易消化',
            vegetable: '多吃蔬菜，注意烹调软烂',
            fruit: '选择软质水果，如香蕉、熟透的梨',
            tips: '细嚼慢咽，注意饮食卫生'
          },
          high: {
            title: '血糖偏高',
            mainFood: '控制主食量，增加粗粮比例',
            protein: '选择低脂蛋白质，如鱼、去皮鸡肉',
            vegetable: '多吃绿叶蔬菜，注意烹调方式',
            fruit: '限制水果摄入，可选用番茄、黄瓜替代',
            tips: '避免高糖高油食物，注意餐后适当活动'
          }
        },
        pregnant: {
          low: {
            title: '血糖偏低',
            mainFood: '适当增加主食，注意分餐',
            protein: '增加优质蛋白，如鸡蛋、牛奶、瘦肉',
            vegetable: '保持蔬菜摄入',
            fruit: '选择低糖水果，如草莓、柚子',
            tips: '携带应急糖果，避免低血糖'
          },
          normal: {
            title: '血糖正常',
            mainFood: '保持均衡营养，注意食物多样化',
            protein: '保证充足优质蛋白',
            vegetable: '多吃富含叶酸的蔬菜',
            fruit: '适量水果，注意控制总量',
            tips: '少食多餐，保证营养均衡'
          },
          high: {
            title: '血糖偏高',
            mainFood: '严格控制主食，增加粗粮',
            protein: '选择低脂高蛋白食物',
            vegetable: '多吃绿叶蔬菜，注意烹调方式',
            fruit: '限制高糖水果，可选用黄瓜、番茄',
            tips: '严格控制甜食，保证适当运动'
          }
        }
      }
    };

    if (!this.globalData.isLogin) {
      this.showLoginModal();
    }
    else if (!userInfo.userType) {
      wx.switchTab({ url: '/pages/mine/mine' });
      wx.showToast({ title: '请先设置健康类型', icon: 'none' });
    }
  },

  globalData: {},

  showLoginModal() {
    wx.showModal({
      title: '欢迎使用血糖管理工具',
      editable: true,
      placeholderText: '请输入您的用户名',
      success: (res) => {
        if (res.confirm && res.content.trim()) {
          const localUserInfo = wx.getStorageSync('userInfo') || {};
  
          const newUserInfo = {
            username: res.content.trim(),
            userType: localUserInfo.userType || ''
          };
  
          this.globalData.userInfo = newUserInfo;
          this.globalData.isLogin = true;
  
          wx.setStorageSync('loginFlag', true);
          wx.setStorageSync('userInfo', newUserInfo);
  
          wx.reLaunch({ url: '/pages/mine/mine' });
          wx.showToast({
            title: `欢迎 ${newUserInfo.username}！`,
            icon: 'success'
          });
        } else {
          this.showLoginModal();
        }
      }
    });
  },

  saveUserType(userType) {
    const userInfo = { ...this.globalData.userInfo, userType };
    this.globalData.userInfo = userInfo;
    wx.setStorageSync('userInfo', userInfo);
  },

  saveBloodGlucoseRecord(record) {
    this.globalData.bloodGlucoseRecords.unshift(record);
    wx.setStorageSync('bloodGlucoseRecords', this.globalData.bloodGlucoseRecords);
    
    // 检测血糖异常并自动通知
    this.checkAndNotify(record);
    
    // 如果是餐后血糖，生成下一餐建议
    if (record.measureTypeValue === 'postMeal') {
      this.generateNextMealAdvice(record);
    }
  },

  // 生成下一餐建议
// 生成下一餐建议（使用豆包API）
generateNextMealAdvice(record) {
  const userType = record.userType || this.globalData.userInfo.userType;
  const value = record.value;
  
  if (!userType) return;
  
  // 调用豆包API获取建议
  this.getDoubaoAdvice(record)
    .then(aiAdvice => {
      // 确定状态
      const ranges = this.globalData.bloodSugarRanges[userType];
      let status = 'normal';
      if (value < ranges.postMeal.min) status = 'low';
      else if (value > ranges.postMeal.max) status = 'high';
      
      // 生成建议对象（整合AI建议）
      const mealAdvice = {
        id: 'advice_' + Date.now(),
        recordId: record.id,
        recordValue: value,
        recordTime: record.measureTime,
        userType: userType,
        status: status,
        advice: {
          title: aiAdvice.title,
          mainFood: aiAdvice.diet.mainFood,
          protein: aiAdvice.diet.protein,
          vegetable: aiAdvice.diet.vegetable,
          fruit: aiAdvice.diet.fruit,
          exercise: aiAdvice.exercise, // 新增运动建议
          tips: aiAdvice.tips
        },
        generateTime: Date.now(),
        isRead: false
      };
      
      // 保存建议历史（原有逻辑不变）
      const history = this.globalData.mealAdviceHistory || [];
      history.unshift(mealAdvice);
      if (history.length > 30) history.pop();
      
      this.globalData.mealAdviceHistory = history;
      wx.setStorageSync('mealAdviceHistory', history);
      
      // 显示建议提醒
      this.showAdviceNotification(mealAdvice);
    })
    .catch(err => {
      console.error('生成建议失败', err);
    });
},

// 显示建议通知
showAdviceNotification(advice) {
  setTimeout(() => {
    wx.showModal({
      title: '个性化饮食运动建议',
      content: `根据您的血糖${advice.recordValue}mmol/L，已生成专属建议`,
      confirmText: '查看',
      cancelText: '稍后',
      success: (res) => {
        if (res.confirm) {
          wx.switchTab({ url: '/pages/intervention/intervention' });
        }
      }
    });
  }, 1500);
},

  // 获取下一餐建议历史
  getMealAdviceHistory() {
    return this.globalData.mealAdviceHistory || [];
  },

  // 标记建议为已读
  markMealAdviceAsRead(adviceId) {
    const history = this.globalData.mealAdviceHistory;
    const advice = history.find(item => item.id === adviceId);
    if (advice) {
      advice.isRead = true;
      wx.setStorageSync('mealAdviceHistory', history);
    }
  },

  // 删除建议
  deleteMealAdvice(adviceId) {
    const history = this.globalData.mealAdviceHistory;
    const newHistory = history.filter(item => item.id !== adviceId);
    this.globalData.mealAdviceHistory = newHistory;
    wx.setStorageSync('mealAdviceHistory', newHistory);
  },

  // 获取最新的未读建议
  getLatestUnreadAdvice() {
    const history = this.globalData.mealAdviceHistory;
    return history.find(item => !item.isRead);
  },

  getBloodGlucoseRecords() {
    return this.globalData.bloodGlucoseRecords.sort(
      (a, b) => b.createTime - a.createTime
    );
  },

  recalculateAllRecordsStatus(newUserType) {
    const records = this.getBloodGlucoseRecords();
    const username = this.globalData.userInfo.username;
    
    const updatedRecords = records.map(record => {
      if (record.username !== username) {
        return record;
      }
      
      const userRanges = this.globalData.bloodSugarRanges[newUserType] || {};
      
      let range = {};
      switch (record.measureTypeValue) {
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
      
      let status = 'normal';
      if (record.value < range.min) status = 'low';
      if (record.value > range.max) status = 'high';
      
      return {
        ...record,
        userType: newUserType,
        normalRange: `${range.min}-${range.max} mmol/L`,
        status: status
      };
    });
    
    this.globalData.bloodGlucoseRecords = updatedRecords;
    wx.setStorageSync('bloodGlucoseRecords', updatedRecords);
    
    return updatedRecords;
  },

  clearAllRecords() {
    this.globalData.bloodGlucoseRecords = [];
    wx.setStorageSync('bloodGlucoseRecords', []);
  },

  // 紧急联系人相关方法
  getEmergencyContacts() {
    return this.globalData.emergencyContacts;
  },

  saveEmergencyContacts(contacts) {
    // 限制最多3位联系人
    const limitedContacts = contacts.slice(0, 3);
    this.globalData.emergencyContacts = limitedContacts;
    wx.setStorageSync('emergencyContacts', limitedContacts);
    
    return limitedContacts;
  },

  addEmergencyContact(contact) {
    const contacts = this.getEmergencyContacts();
    
    // 检查是否已存在相同的电话号码
    const existingContact = contacts.find(c => c.phone === contact.phone);
    if (existingContact) {
      return { success: false, message: '该电话号码已存在' };
    }
    
    // 检查是否超过3位
    if (contacts.length >= 3) {
      return { success: false, message: '最多只能添加3位紧急联系人' };
    }
    
    const newContact = {
      id: Date.now().toString(),
      name: contact.name,
      phone: contact.phone,
      relation: contact.relation || '家人'
    };
    
    contacts.push(newContact);
    this.saveEmergencyContacts(contacts);
    
    return { success: true, data: newContact };
  },

  updateEmergencyContact(id, updatedContact) {
    const contacts = this.getEmergencyContacts();
    const index = contacts.findIndex(contact => contact.id === id);
    
    if (index === -1) {
      return { success: false, message: '联系人不存在' };
    }
    
    // 检查电话号码是否与其他联系人重复
    const duplicateContact = contacts.find((c, i) => 
      i !== index && c.phone === updatedContact.phone
    );
    if (duplicateContact) {
      return { success: false, message: '该电话号码已存在' };
    }
    
    contacts[index] = { ...contacts[index], ...updatedContact };
    this.saveEmergencyContacts(contacts);
    
    return { success: true, data: contacts[index] };
  },

  deleteEmergencyContact(id) {
    const contacts = this.getEmergencyContacts();
    const newContacts = contacts.filter(contact => contact.id !== id);
    this.saveEmergencyContacts(newContacts);
    
    return { success: true };
  },

  // 检测血糖异常并自动通知家属（不询问用户）
  checkAndNotify(record) {
    if (record.status === 'normal') {
      return false;
    }
    
    const contacts = this.getEmergencyContacts();
    
    if (contacts.length === 0) {
      // 没有紧急联系人，只显示提醒
      setTimeout(() => {
        wx.showModal({
          title: '血糖异常',
          content: `您的${record.measureType}血糖值为${record.value}mmol/L，已${record.status === 'high' ? '高于' : '低于'}正常范围。请${record.status === 'high' ? '注意饮食控制' : '及时补充能量'}。`,
          showCancel: false,
          confirmText: '我知道了'
        });
      }, 1000);
      
      return true;
    }
    
    // 有紧急联系人，自动通知所有联系人
    const currentTime = Date.now();
    const lastNotificationTime = wx.getStorageSync('lastNotificationTime') || 0;
    const notificationCooldown = 5 * 60 * 1000; // 5分钟冷却时间
    
    // 检查冷却时间，避免短时间内频繁通知
    if (currentTime - lastNotificationTime < notificationCooldown) {
      console.log('通知冷却时间中，跳过本次通知');
      return true;
    }
    
    // 显示通知提示
    wx.showToast({
      title: '血糖异常，正在通知家属...',
      icon: 'none',
      duration: 2000
    });
    
    // 记录最后通知时间
    wx.setStorageSync('lastNotificationTime', currentTime);
    
    // 延迟1秒开始通知（避免干扰其他操作）
    setTimeout(() => {
      this.notifyAllEmergencyContacts(contacts, record);
    }, 1000);
    
    return true;
  },

  // 通知所有紧急联系人（按顺序拨打）
  notifyAllEmergencyContacts(contacts, record) {
    if (contacts.length === 0) return;
    
    // 先显示第一个联系人的通知
    const firstContact = contacts[0];
    
    // 显示通知提示
    wx.showToast({
      title: `正在联系${firstContact.name}...`,
      icon: 'none',
      duration: 3000
    });
    
    // 延迟后拨打第一个联系人电话
    setTimeout(() => {
      this.makeEmergencyCall(firstContact, record);
      
      // 如果有更多联系人，延迟10秒后拨打下一个
      if (contacts.length > 1) {
        setTimeout(() => {
          this.notifyNextContact(contacts, 1, record);
        }, 10000); // 10秒后通知下一个
      }
    }, 2000);
  },

  // 通知下一个联系人
  notifyNextContact(contacts, index, record) {
    if (index >= contacts.length) {
      return;
    }
    
    const contact = contacts[index];
    
    wx.showToast({
      title: `正在联系${contact.name}...`,
      icon: 'none',
      duration: 3000
    });
    
    setTimeout(() => {
      this.makeEmergencyCall(contact, record);
      
      // 通知下一个联系人
      if (index + 1 < contacts.length) {
        setTimeout(() => {
          this.notifyNextContact(contacts, index + 1, record);
        }, 10000); // 10秒后通知下一个
      } else {
        // 所有联系人都已通知
        setTimeout(() => {
          wx.showToast({
            title: '已通知所有紧急联系人',
            icon: 'success',
            duration: 2000
          });
        }, 2000);
      }
    }, 2000);
  },

  // 拨打电话
  makeEmergencyCall(contact, record) {
    wx.makePhoneCall({
      phoneNumber: contact.phone,
      success: () => {
        // 记录通知历史
        this.logNotification(contact, record);
        
        // 显示成功提示
        setTimeout(() => {
          wx.showToast({
            title: `已联系${contact.name}`,
            icon: 'success',
            duration: 1500
          });
        }, 500);
      },
      fail: (err) => {
        console.error('拨打电话失败:', err);
        
        // 显示失败提示
        setTimeout(() => {
          wx.showToast({
            title: `${contact.name}电话拨打失败`,
            icon: 'none',
            duration: 2000
          });
        }, 500);
      }
    });
  },

  // 记录通知历史
  logNotification(contact, record) {
    const logs = wx.getStorageSync('notificationLogs') || [];
    
    logs.unshift({
      timestamp: Date.now(),
      contactName: contact.name,
      contactPhone: contact.phone,
      recordId: record.id,
      glucoseValue: record.value,
      measureType: record.measureType,
      status: record.status
    });
    
    // 只保留最近50条记录
    wx.setStorageSync('notificationLogs', logs.slice(0, 50));
  },

  // 获取通知历史
  getNotificationLogs() {
    return wx.getStorageSync('notificationLogs') || [];
  },

  logout() {
    // 清空所有血糖记录
    this.clearAllRecords();
    
    // 清空建议历史
    this.globalData.mealAdviceHistory = [];
    wx.removeStorageSync('mealAdviceHistory');
    
    // 清空用户信息
    this.globalData.userInfo = {
      username: '',
      userType: ''
    };
    wx.removeStorageSync('userInfo');
    
    // 清空登录状态
    this.globalData.isLogin = false;
    wx.removeStorageSync('loginFlag');
    
    // 清空紧急联系人（可选）
    this.saveEmergencyContacts([]);

    setTimeout(() => {
      this.showLoginModal();
    }, 300);
  },


   // 豆包API配置（请替换为实际密钥）
  DOUBAO_CONFIG:{
  apiKey: 'ZY',
  secretKey: '60dd03ea-5e6a-4cf8-a2d1-9e041a441fce',
  endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
  },

// 生成豆包API认证Token（简化版，实际需按官方签名算法实现）
  getDoubaoAuthToken() {
    return `Bearer ${btoa(this.DOUBAO_CONFIG.apiKey + ':' + this.DOUBAO_CONFIG.secretKey)}`;
  },

  // 3. 修复async方法写法（核心修改）
  getDoubaoAdvice(latestRecord) {
    // 用async函数包裹逻辑，返回Promise
    const asyncFn = async () => {
      try {
        // 构造提示词（保持原逻辑）
        const userTypeMap = {
          adult: '一般成人',
          elder: '老年人（≥65岁）',
          pregnant: '妊娠期女性'
        };
        const userTypeText = userTypeMap[latestRecord.userType] || '一般成人';
        const prompt = `
          作为专业的血糖管理健康顾问，请根据以下信息提供下一餐的饮食建议和运动建议：
          - 用户类型：${userTypeText}
          - 最新血糖值：${latestRecord.value} mmol/L（${latestRecord.measureType}测量）
          - 血糖状态：${latestRecord.status === 'high' ? '偏高' : latestRecord.status === 'low' ? '偏低' : '正常'}
          
          请按以下格式返回（使用JSON）：
          {
            "title": "建议标题（如：血糖偏高饮食运动建议）",
            "diet": {
              "mainFood": "主食建议",
              "protein": "蛋白质建议",
              "vegetable": "蔬菜建议",
              "fruit": "水果建议"
            },
            "exercise": "运动建议（包括类型、时长、注意事项）",
            "tips": "其他温馨提示"
          }
        `.trim();

        // 调用豆包API（改用await + Promise封装）
        const response = await new Promise((resolve, reject) => {
          wx.request({
            url: this.DOUBAO_CONFIG.endpoint,
            method: 'POST',
            header: {
              'Content-Type': 'application/json',
              'Authorization': this.getDoubaoAuthToken()
            },
            data: {
              model: 'doubao-pro',
              messages: [
                { role: 'system', content: '你是专业的血糖管理健康顾问，提供科学的饮食和运动建议。' },
                { role: 'user', content: prompt }
              ],
              temperature: 0.7,
              response_format: { type: 'json_object' }
            },
            success: resolve,
            fail: reject
          });
        });

        // 解析响应
        if (response.statusCode === 200 && response.data.choices?.length > 0) {
          const adviceContent = response.data.choices[0].message.content;
          return JSON.parse(adviceContent);
        } else {
          throw new Error(`API调用失败：${response.data?.error?.message || '未知错误'}`);
        }
      } catch (err) {
        console.error('豆包API调用出错：', err);
        // 降级返回默认建议
        return this.getFallbackAdvice(latestRecord);
      }
    };

    // 返回async函数的执行结果（Promise）
    return asyncFn.call(this);
  },

  // 4. 降级默认建议（保持原逻辑）
  getFallbackAdvice(record) {
    const userType = record.userType || this.globalData.userInfo.userType;
    const status = record.status || 'normal';
    const baseAdvice = this.globalData.nextMealAdviceConfig[userType]?.[status] || {};
    
    const exerciseAdvice = {
      low: '建议进行轻度运动如散步10-15分钟，避免剧烈运动以防血糖进一步降低',
      normal: '推荐中等强度运动如快走20-30分钟，有助于血糖稳定',
      high: '建议餐后1小时进行30分钟快走或太极拳等运动，帮助降低血糖'
    };
    
    return {
      title: baseAdvice.title || `${status === 'high' ? '血糖偏高' : status === 'low' ? '血糖偏低' : '正常血糖'}建议`,
      diet: baseAdvice,
      exercise: exerciseAdvice[status],
      tips: baseAdvice.tips || '请保持规律监测血糖'
    };
  },
});