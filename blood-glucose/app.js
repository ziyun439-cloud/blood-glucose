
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
  generateNextMealAdvice(record) {
    const userType = record.userType || this.globalData.userInfo.userType;
    const value = record.value;
    
    if (!userType) return;
    
    this.getDoubaoAdvice(record)
      .then(aiAdvice => {
        // 1. 打印AI返回的原始建议（排查是否有exercise字段）
        console.log('【建议生成-AI原始返回】：', aiAdvice);
  
        const ranges = this.globalData.bloodSugarRanges[userType];
        let status = 'normal';
        if (value < ranges.postMeal.min) status = 'low';
        else if (value > ranges.postMeal.max) status = 'high';
        
        const mealAdvice = {
          id: 'advice_' + Date.now(),
          recordId: record.id,
          recordValue: value,
          recordTime: record.measureTime,
          userType: userType,
          status: status,
          advice: {
            title: aiAdvice.title || (status === 'high' ? '血糖偏高建议' : status === 'low' ? '血糖偏低建议' : '正常血糖建议'),
            mainFood: aiAdvice.diet.mainFood,
            protein: aiAdvice.diet.protein,
            vegetable: aiAdvice.diet.vegetable,
            fruit: aiAdvice.diet.fruit,
            exercise: aiAdvice.exercise, // 运动建议字段
            tips: aiAdvice.tips
          },
          generateTime: Date.now(),
          isRead: false
        };
  
        // 2. 打印最终生成的建议对象（重点看advice.exercise）
        console.log('【建议生成-最终对象】：', mealAdvice);
        console.log('【建议生成-运动建议字段】：', mealAdvice.advice.exercise);
  
        // 保存建议历史...
        const history = this.globalData.mealAdviceHistory || [];
        history.unshift(mealAdvice);
        if (history.length > 30) history.pop();
        this.globalData.mealAdviceHistory = history;
        wx.setStorageSync('mealAdviceHistory', history);
  
        // 3. 打印保存后的全局数据（排查存储是否成功）
        console.log('【建议生成-全局历史数据】：', this.globalData.mealAdviceHistory);
        
        this.showAdviceNotification(mealAdvice);
      })
      .catch(err => {
        console.error('【建议生成失败】：', err);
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
  

// 1. 时间戳格式化（智谱接口规范要求）
formatDate(date) {
  if (!(date instanceof Date)) date = new Date(date); // 兼容时间戳/字符串入参
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
},

// 2. 生成请求头nonce（随机字符串，符合接口安全规范）
generateNonce() {
  const randomStr = () => Math.random().toString(36).substring(2, 15);
  return randomStr() + randomStr(); // 确保长度足够（26位）
},

// 3. 核心方法：调用GLM-4.6V-Flash获取血糖建议（全链路容错）
getDoubaoAdvice(record) {
  // 入参校验：避免空值导致接口异常
  if (!record || !record.value) {
    return Promise.resolve(this.getFallbackAdvice({ status: 'normal', userType: '成人' }));
  }

  return new Promise((resolve, reject) => {
    try {
      // 3.1 配置智谱API（建议放到环境变量，避免硬编码）
      const ZHIPU_API_KEY = 'd89cc432787347e58cfdbdacad6fa9fe.hoIA1X9NVV829la7';
      if (!ZHIPU_API_KEY || !ZHIPU_API_KEY.includes('.')) {
        reject(new Error('智谱API Key配置错误（格式应为「sk-xxx.xxx」）'));
        return;
      }

      // 3.2 解析并格式化血糖记录参数（防NaN/空值）
      const bloodGlucose = parseFloat(record.value) || 5.5; // 默认正常值
      const measureType = {
        fasting: '空腹',
        postMeal: '餐后',
        bedtime: '睡前'
      }[record.measureTypeValue] || '随机'; // 兜底随机测量
      const userType = ['成人', '老人', '孕妇'].includes(record.userType) 
        ? record.userType 
        : this.globalData.userInfo.userType || '成人'; // 严格校验用户类型

      // 3.3 构造精准Prompt（强制JSON格式，适配GLM-4.6V-Flash的指令遵循性）
      const prompt = `
严格遵守以下规则生成JSON字符串，无任何额外内容：
1. 仅返回JSON，禁止反引号、换行、注释、示例说明；
2. 字段要求：
 - title：简短标题（如"血糖偏高"）；
 - diet：包含mainFood/protein/vegetable/fruit（均为具体饮食建议）；
 - exercise：具体运动建议（运动类型+时长，如"餐后30分钟快走20分钟"）；
 - tips：血糖管理小贴士；
3. 生成依据：血糖值${bloodGlucose}mmol/L，${measureType}测量，${userType}用户；
4. 血糖判定标准：<3.9mmol/L为偏低，3.9~6.1mmol/L为正常，>6.1mmol/L为偏高。

示例（仅参考结构，需根据实际血糖值生成）：
{"title":"血糖正常","diet":{"mainFood":"保持粗粮摄入","protein":"适量鸡蛋","vegetable":"多吃菠菜","fruit":"两餐间吃苹果"},"exercise":"餐后30分钟快走20分钟","tips":"规律监测血糖"}
      `.trim(); // 移除首尾空白，减少无效指令

      // 3.4 调用GLM-4.5V-Flash接口（严格遵循智谱文档规范）
      wx.request({
        url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${ZHIPU_API_KEY}`, // 智谱要求的鉴权格式
          'X-Request-ID': this.generateNonce().substr(0, 10), // 复用nonce方法，缩短长度
          'X-Timestamp': this.formatDate(new Date()), // 补充时间戳头（接口规范建议）
          'X-Nonce': this.generateNonce() // 补充随机nonce（提升请求唯一性）
        },
        data: {
          model: "glm-4v-flash", // 明确指定目标模型
          messages: [{ 
            role: "user", 
            content: prompt 
          }],
          temperature: 0.1, // 低随机性，保证结果稳定
          top_p: 0.9, // 补充top_p参数（文档推荐）
          stream: false, // 非流式返回
          result_format: "json", // 强制JSON格式输出
          max_tokens: 1000, // 限制返回长度，避免冗余
          stop: [] // 无停止符，确保完整返回
        },
        success: (res) => {
          console.log('GLM-4V-Flash原始响应：', res.data);
          
          // 3.5 响应状态码校验（先判断接口是否成功）
          if (res.statusCode !== 200 || !res.data?.choices?.length) {
            const errMsg = res.data?.error?.message || `接口返回异常：${res.statusCode}`;
            console.error('接口返回错误：', errMsg);
            resolve(this.getFallbackAdvice(record)); // 降级到默认建议
            return;
          }

          // 3.6 清洗并解析返回内容（全维度容错）
          let rawContent = res.data.choices[0].message.content || '';
          // 清洗规则：移除反引号、代码块标记、空白字符、json前缀
          rawContent = rawContent
            .replace(/`/g, '') // 移除所有反引号
            .replace(/^json/i, '') // 移除开头的json标记
            .replace(/^\s+|\s+$/g, '') // 移除首尾空白
            .replace(/[\n\t]/g, ''); // 移除换行/制表符

          // 3.7 安全解析JSON（多层兜底）
          let advice;
          try {
            advice = JSON.parse(rawContent);
            // 校验核心字段是否存在，不存在则补全
            if (!advice.title) advice.title = '血糖管理建议';
            if (!advice.diet) advice.diet = {};
            // 饮食字段兜底
            advice.diet.mainFood = advice.diet.mainFood || '优先选择粗粮，控制主食量';
            advice.diet.protein = advice.diet.protein || '适量摄入优质蛋白（鸡蛋/瘦肉）';
            advice.diet.vegetable = advice.diet.vegetable || '多吃绿叶蔬菜，每日不少于500g';
            advice.diet.fruit = advice.diet.fruit || '低糖水果（苹果/柚子），两餐间食用';
            // 运动建议兜底（核心字段强制保障）
            advice.exercise = advice.exercise || this._getDefaultExercise(bloodGlucose);
            advice.tips = advice.tips || '规律监测血糖，保持健康作息';
          } catch (e) {
            console.error('JSON解析失败：', e);
            // 解析失败则降级到默认建议
            advice = this.getFallbackAdvice(record);
          }

          resolve(advice);
        },
        fail: (err) => {
          console.error('接口调用失败：', err);
          // 网络失败直接返回兜底建议
          resolve(this.getFallbackAdvice(record));
        }
      });
    } catch (err) {
      console.error('业务逻辑异常：', err);
      // 代码执行异常兜底
      resolve(this.getFallbackAdvice(record));
    }
  });
},

// 3.8 辅助方法：根据血糖值生成默认运动建议
_getDefaultExercise(bloodGlucose) {
  if (bloodGlucose < 3.9) {
    return '轻度慢走10分钟，避免空腹运动，及时补充糖分';
  } else if (bloodGlucose > 6.1) {
    return '餐后1小时快走30分钟或打太极，避免剧烈运动';
  } else {
    return '每日20-30分钟中等强度运动（快走/游泳/瑜伽）';
  }
},

// 4. 降级默认建议（完善入参和逻辑）
getFallbackAdvice(record) {
  // 入参兜底，避免undefined
  const userType = record.userType || this.globalData.userInfo.userType || '成人';
  // 自动判定血糖状态（替代原手动status）
  const bloodGlucose = parseFloat(record.value) || 5.5;
  let status = 'normal';
  if (bloodGlucose < 3.9) status = 'low';
  else if (bloodGlucose > 6.1) status = 'high';

  // 获取基础配置，兜底空对象
  const baseAdvice = this.globalData.nextMealAdviceConfig[userType]?.[status] || {};
  
  // 运动建议映射
  const exerciseAdvice = {
    low: '建议进行轻度运动如散步10-15分钟，避免剧烈运动以防血糖进一步降低',
    normal: '推荐中等强度运动如快走20-30分钟，有助于血糖稳定',
    high: '建议餐后1小时进行30分钟快走或太极拳等运动，帮助降低血糖'
  };
  
  // 构造最终兜底建议（确保字段完整性）
  return {
    title: baseAdvice.title || `${status === 'high' ? '血糖偏高' : status === 'low' ? '血糖偏低' : '正常血糖'}建议`,
    diet: {
      mainFood: baseAdvice.mainFood || '优先选择粗粮，控制主食摄入量',
      protein: baseAdvice.protein || '适量摄入优质蛋白',
      vegetable: baseAdvice.vegetable || '多吃绿叶蔬菜',
      fruit: baseAdvice.fruit || '低糖水果，两餐间食用'
    },
    exercise: exerciseAdvice[status],
    tips: baseAdvice.tips || '请保持规律监测血糖，如有不适及时就医'
  };
}
});