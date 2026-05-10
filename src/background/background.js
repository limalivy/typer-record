const DEFAULT_SETTINGS = {
  slowThreshold: 500,
  exemptWords: [],
  enabledDomains: ['*'],
  version: '1.1.7'
};

const MAX_RECORDS = 10000;

class BackgroundService {
  constructor() {
    this.ready = false;
  }

  async init() {
    await this.initializeStorage();
    this.setupMessageListener();
    this.ready = true;
  }

  async initializeStorage() {
    try {
      const result = await chrome.storage.local.get(['settings', 'statistics']);
      
      if (!result.settings) {
        await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
      } else if (result.settings.version !== DEFAULT_SETTINGS.version) {
        // 版本不匹配，更新 settings（保留用户配置）
        const updatedSettings = {
          ...DEFAULT_SETTINGS,
          slowThreshold: result.settings.slowThreshold || DEFAULT_SETTINGS.slowThreshold,
          exemptWords: result.settings.exemptWords || DEFAULT_SETTINGS.exemptWords,
          enabledDomains: result.settings.enabledDomains || DEFAULT_SETTINGS.enabledDomains
        };
        await chrome.storage.local.set({ settings: updatedSettings });
        console.log('Settings updated to version', DEFAULT_SETTINGS.version);
      }
      
      if (!result.statistics) {
        await chrome.storage.local.set({
          statistics: {
            slowWords: [],
            errorWords: []
          }
        });
      }
    } catch (error) {
      console.error('Failed to initialize storage:', error);
    }
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true;
    });
  }

  async handleMessage(request, sender, sendResponse) {
    if (!this.ready) {
      sendResponse({ error: 'Background not ready' });
      return;
    }

    const { type, data } = request;

    try {
      let response;
      
      switch (type) {
        case 'getSettings':
          response = await this.getSettings();
          break;
        case 'updateSettings':
          response = await this.updateSettings(data);
          break;
        case 'recordSlowWord':
          response = await this.recordSlowWord(data);
          break;
        case 'recordErrorWord':
          response = await this.recordErrorWord(data);
          break;
        case 'getStatistics':
          response = await this.getStatistics();
          break;
        case 'getFilteredStatistics':
          response = await this.getFilteredStatistics(data);
          break;
        case 'clearStatistics':
          response = await this.clearStatistics();
          break;
        case 'exportData':
          response = await this.exportData();
          break;
        case 'importData':
          response = await this.importData(data);
          break;
        case 'resetSettings':
          response = await this.resetSettings();
          break;
        default:
          response = { error: 'Unknown message type' };
      }
      
      sendResponse(response);
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ error: error.message });
    }
  }

  async getSettings() {
    try {
      const result = await chrome.storage.local.get('settings');
      return result.settings || DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Failed to get settings:', error);
      return DEFAULT_SETTINGS;
    }
  }

  async updateSettings(newSettings) {
    const currentSettings = await this.getSettings();
    const updatedSettings = { ...currentSettings, ...newSettings };
    await chrome.storage.local.set({ settings: updatedSettings });
    return { success: true };
  }

  async recordSlowWord(record) {
    const result = await chrome.storage.local.get('statistics');
    const statistics = result.statistics;
    
    statistics.slowWords.push(record);
    
    if (statistics.slowWords.length > MAX_RECORDS) {
      statistics.slowWords = statistics.slowWords.slice(-MAX_RECORDS);
    }
    
    await chrome.storage.local.set({ statistics });
    return { success: true };
  }

  async recordErrorWord(record) {
    const result = await chrome.storage.local.get('statistics');
    const statistics = result.statistics;
    
    statistics.errorWords.push(record);
    
    if (statistics.errorWords.length > MAX_RECORDS) {
      statistics.errorWords = statistics.errorWords.slice(-MAX_RECORDS);
    }
    
    await chrome.storage.local.set({ statistics });
    return { success: true };
  }

  async getStatistics() {
    const result = await chrome.storage.local.get('statistics');
    return result.statistics || { slowWords: [], errorWords: [] };
  }

  async getFilteredStatistics(filters = {}) {
    const statistics = await this.getStatistics();
    const { domain, minCount, dateRange } = filters;

    let slowWords = statistics.slowWords;
    let errorWords = statistics.errorWords;

    if (domain && domain !== '*') {
      slowWords = slowWords.filter(r => r.domain === domain);
      errorWords = errorWords.filter(r => r.domain === domain);
    }

    if (dateRange) {
      const { start, end } = dateRange;
      slowWords = slowWords.filter(r => r.timestamp >= start && r.timestamp <= end);
      errorWords = errorWords.filter(r => r.timestamp >= start && r.timestamp <= end);
    }

    const aggregatedSlowWords = this.aggregateWords(slowWords, 'slow');
    const aggregatedErrorWords = this.aggregateWords(errorWords, 'error');

    if (minCount && minCount > 1) {
      return {
        slowWords: aggregatedSlowWords.filter(w => w.count >= minCount),
        errorWords: aggregatedErrorWords.filter(w => w.count >= minCount)
      };
    }

    return {
      slowWords: aggregatedSlowWords,
      errorWords: aggregatedErrorWords
    };
  }

  aggregateWords(records, type) {
    const wordMap = new Map();

    records.forEach(record => {
      const key = `${record.word}|${record.domain}`;
      
      if (!wordMap.has(key)) {
        wordMap.set(key, {
          word: record.word,
          domain: record.domain,
          count: 0,
          totalDelay: 0
        });
      }
      
      const entry = wordMap.get(key);
      entry.count++;
      if (type === 'slow' && record.delay) {
        entry.totalDelay += record.delay;
      }
    });

    const result = Array.from(wordMap.values()).map(entry => {
      const aggregated = {
        word: entry.word,
        domain: entry.domain,
        count: entry.count
      };
      
      if (type === 'slow') {
        aggregated.avgDelay = Math.round(entry.totalDelay / entry.count);
      }
      
      return aggregated;
    });

    return result.sort((a, b) => b.count - a.count);
  }

  async clearStatistics() {
    await chrome.storage.local.set({
      statistics: {
        slowWords: [],
        errorWords: []
      }
    });
    return { success: true };
  }

  async exportData() {
    const settings = await this.getSettings();
    const statistics = await this.getStatistics();
    
    return {
      settings,
      statistics,
      exportDate: new Date().toISOString()
    };
  }

  async importData(imported) {
    if (!imported || !imported.statistics) {
      return { success: false, error: '无效的导入数据：缺少统计数据' };
    }

    const stats = imported.statistics;
    if (!Array.isArray(stats.slowWords) || !Array.isArray(stats.errorWords)) {
      return { success: false, error: '无效的导入数据：数据格式不正确' };
    }

    const trimmedStats = {
      slowWords: stats.slowWords.slice(-MAX_RECORDS),
      errorWords: stats.errorWords.slice(-MAX_RECORDS)
    };

    await chrome.storage.local.set({ statistics: trimmedStats });

    if (imported.settings) {
      const currentSettings = await this.getSettings();
      const mergedSettings = { ...currentSettings, ...imported.settings, version: currentSettings.version };
      await chrome.storage.local.set({ settings: mergedSettings });
    }

    return { success: true };
  }

  async resetSettings() {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    return { success: true };
  }
}

const backgroundService = new BackgroundService();
backgroundService.init().catch(error => {
  console.error('Service worker init failed:', error);
});
