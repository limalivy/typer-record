const Utils = {
  isChineseChar(char) {
    return /[\u4e00-\u9fa5]/.test(char);
  },

  extractChineseText(text) {
    const matches = text.match(/[\u4e00-\u9fa5]+/g);
    return matches ? matches.join('') : '';
  },

  isLetterKey(key) {
    return /^[a-zA-Z]$/.test(key);
  },

  isInputField(element) {
    if (!element) return false;
    
    const tagName = element.tagName.toLowerCase();
    
    if (tagName === 'textarea') return true;
    
    if (tagName === 'input') {
      const type = element.type.toLowerCase();
      return ['text', 'search', 'email', 'url', 'tel', 'number'].includes(type);
    }
    
    if (element.isContentEditable) return true;
    
    return false;
  },

  isPasswordField(element) {
    if (!element) return false;
    
    const tagName = element.tagName.toLowerCase();
    if (tagName === 'input' && element.type.toLowerCase() === 'password') {
      return true;
    }
    
    if (element.closest('input[type="password"]')) {
      return true;
    }
    
    return false;
  },

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  getTimestamp() {
    return Date.now();
  },

  getToday() {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now.getTime();
  },

  isToday(timestamp) {
    const today = this.getToday();
    const tomorrow = today + 24 * 60 * 60 * 1000;
    return timestamp >= today && timestamp < tomorrow;
  },

  formatDelay(ms) {
    return `${ms}ms`;
  },

  getDomain() {
    return window.location.hostname;
  },

  async sendMessage(type, data) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type, data }, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(response);
        }
      });
    });
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Utils;
}
