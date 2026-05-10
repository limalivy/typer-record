const isLetterKey = (key) => /^[a-zA-Z]$/.test(key);

const getTimestamp = () => Date.now();

const isInputField = (element) => {
  if (!element) return false;
  
  const tagName = element.tagName.toLowerCase();
  
  if (tagName === 'textarea') return true;
  
  if (tagName === 'input') {
    const type = element.type.toLowerCase();
    return ['text', 'search', 'email', 'url', 'tel', 'number'].includes(type);
  }
  
  if (element.isContentEditable) return true;
  
  return false;
};

const isPasswordField = (element) => {
  if (!element) return false;
  
  const tagName = element.tagName.toLowerCase();
  if (tagName === 'input' && element.type.toLowerCase() === 'password') {
    return true;
  }
  
  if (element.closest('input[type="password"]')) {
    return true;
  }
  
  return false;
};

const extractChineseText = (text) => {
  const matches = text.match(/[\u4e00-\u9fa5]+/g);
  return matches ? matches.join('') : '';
};

const getDomain = () => window.location.hostname;

class InputMonitor {
  constructor() {
    this.keydownTimestamps = new Map();
    this.lastText = '';
    this.lastKeyWasBackspace = false;
    this.keySequence = [];
    this.candidateDeleteDetected = false;
    this.settings = null;
    
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupEventListeners();
  }

  async loadSettings(retryCount = 0) {
    const MAX_RETRIES = 3;
    const RETRY_DELAY = 1000;

    try {
      const response = await this.sendMessage('getSettings');
      
      if (!response) {
        if (retryCount < MAX_RETRIES) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
          return this.loadSettings(retryCount + 1);
        }
        console.warn('No response from background after retries, using default settings');
        this.settings = this.getDefaultSettings();
        return;
      }
      
      if (response.error) {
        const errorMsg = typeof response.error === 'object' 
          ? JSON.stringify(response.error) 
          : response.error;
        
        if (retryCount < MAX_RETRIES && errorMsg.includes('Could not establish connection')) {
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
          return this.loadSettings(retryCount + 1);
        }
        
        console.error('Background returned error:', errorMsg);
        this.settings = this.getDefaultSettings();
        return;
      }
      
      this.settings = response;
    } catch (error) {
      const errorMsg = error instanceof Error 
        ? error.message 
        : (typeof error === 'object' ? JSON.stringify(error) : String(error));
      
      if (retryCount < MAX_RETRIES && errorMsg.includes('Could not establish connection')) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        return this.loadSettings(retryCount + 1);
      }
      
      console.error('Failed to load settings:', errorMsg);
      this.settings = this.getDefaultSettings();
    }
  }

  getDefaultSettings() {
    return {
      slowThreshold: 500,
      exemptWords: [],
      enabledDomains: ['*']
    };
  }

  setupEventListeners() {
    document.addEventListener('keydown', this.handleKeydown.bind(this), true);
    document.addEventListener('input', this.handleInput.bind(this), true);
  }

  handleKeydown(event) {
    console.log('[handleKeydown] 触发', event.key, event.code, event.target);
    
    if (!this.shouldMonitor(event.target)) {
      console.log('[handleKeydown] shouldMonitor 返回 false');
      return;
    }

    // 中文输入法下，event.key 都是 "Process"，需要检查 event.code
    const isLetterOrProcess = isLetterKey(event.key) || event.key === 'Process';
    const isDeleteKey = event.key === 'Backspace' || event.key === 'Delete' || 
                        event.code === 'Backspace' || event.code === 'Delete';
    
    console.log('[handleKeydown] isLetterOrProcess:', isLetterOrProcess, 'isDeleteKey:', isDeleteKey);
    
    if (isLetterOrProcess && !isDeleteKey) {
      if (!this.keydownTimestamps.has(event.target)) {
        const timestamp = getTimestamp();
        this.keydownTimestamps.set(event.target, timestamp);
        console.log('[新输入序列] 记录开始时间:', timestamp);
      }
      
      // 使用 event.code 来判断实际按键，而不是 event.key
      if (event.code && event.code.startsWith('Key')) {
        const actualKey = event.code.replace('Key', '').toLowerCase();
        this.keySequence.push(actualKey);
      }
      
      this.lastKeyWasBackspace = false;
      console.log('[按键]', event.key, '序列:', this.keySequence, '候选删除:', this.candidateDeleteDetected);
    } else if (isDeleteKey) {
      this.lastKeyWasBackspace = true;
      console.log('[删除键] 候选删除:', this.keySequence.length > 0);
      
      if (this.keySequence.length > 0) {
        this.candidateDeleteDetected = true;
        console.log('[候选框删除检测] 设置为 true');
      }
    } else {
      console.log('[handleKeydown] 其他按键:', event.key);
    }
  }

  handleInput(event) {
    if (!this.shouldMonitor(event.target)) {
      return;
    }

    const target = event.target;
    const keydownTime = this.keydownTimestamps.get(target);
    const inputTime = getTimestamp();

    const currentText = this.getTextContent(target);
    const addedText = this.findAddedChineseText(this.lastText, currentText);

    if (addedText) {
      console.log('[中文上屏]', addedText, '延迟:', keydownTime ? (inputTime - keydownTime) + 'ms' : '无时间');
      
      if (keydownTime) {
        const delay = inputTime - keydownTime;
        this.detectSlowWord(addedText, delay);
      }

      this.detectErrorWord(addedText, currentText);
      
      this.lastText = currentText;
      this.keydownTimestamps.delete(target);
      this.keySequence = [];
      this.candidateDeleteDetected = false;
      console.log('[清除状态] 准备下一个输入序列');
    } else {
      this.lastText = currentText;
    }
  }

  shouldMonitor(element) {
    if (!isInputField(element)) {
      return false;
    }

    if (isPasswordField(element)) {
      return false;
    }

    return true;
  }

  getTextContent(element) {
    if (element.isContentEditable) {
      return element.textContent || '';
    }
    return element.value || '';
  }

  findAddedChineseText(oldText, newText) {
    const oldChinese = extractChineseText(oldText);
    const newChinese = extractChineseText(newText);

    if (!newChinese) {
      return '';
    }

    if (newChinese.length < oldChinese.length) {
      return '';
    }

    if (!oldChinese) {
      return newChinese;
    }

    if (newChinese.startsWith(oldChinese)) {
      return newChinese.slice(oldChinese.length);
    }

    return newChinese;
  }

  async detectSlowWord(text, delay) {
    if (delay <= this.settings.slowThreshold) {
      return;
    }

    if (this.isExempt(text)) {
      return;
    }

    const record = {
      word: text,
      domain: getDomain(),
      timestamp: getTimestamp(),
      delay: delay
    };

    try {
      await this.sendMessage('recordSlowWord', record);
    } catch (error) {
      console.error('Failed to record slow word:', error);
    }
  }

  async detectErrorWord(text, currentText) {
    console.log('[错字检测] 文本:', text, '当前:', currentText, '上次:', this.lastText);
    console.log('[错字检测] lastKeyWasBackspace:', this.lastKeyWasBackspace, 'candidateDeleteDetected:', this.candidateDeleteDetected);
    
    let isPostDelete = false;
    let isCandidateDelete = false;

    if (this.lastKeyWasBackspace && currentText.length < this.lastText.length) {
      isPostDelete = true;
      console.log('[错字检测] 上屏后删除');
    } else if (this.candidateDeleteDetected) {
      isCandidateDelete = true;
      console.log('[错字检测] 候选框删除');
    }

    if (!isPostDelete && !isCandidateDelete) {
      console.log('[错字检测] 未检测到删除，跳过');
      return;
    }

    if (this.isExempt(text)) {
      console.log('[错字检测] 豁免字词，跳过');
      return;
    }

    const record = {
      word: text,
      domain: getDomain(),
      timestamp: getTimestamp(),
      type: isPostDelete ? 'post_delete' : 'candidate_delete'
    };

    console.log('[错字检测] 记录错字:', record);

    try {
      await this.sendMessage('recordErrorWord', record);
      console.log('[错字检测] 记录成功');
    } catch (error) {
      console.error('Failed to record error word:', error);
    }
  }

  isExempt(text) {
    return this.settings.exemptWords.includes(text);
  }

  async sendMessage(type, data, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await new Promise((resolve, reject) => {
          chrome.runtime.sendMessage({ type, data }, (response) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
            } else if (response && response.error) {
              reject(new Error(response.error));
            } else {
              resolve(response);
            }
          });
        });
        return response;
      } catch (error) {
        const isConnectionError = error.message?.includes('Receiving end does not exist')
          || error.message?.includes('Could not establish connection');
        if (isConnectionError && i < retries - 1) {
          await new Promise(r => setTimeout(r, 200));
          continue;
        }
        throw error;
      }
    }
  }
}

const inputMonitor = new InputMonitor();

if (typeof window !== 'undefined') {
  window.inputMonitor = inputMonitor;
}
