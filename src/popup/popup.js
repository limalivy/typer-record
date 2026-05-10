class PopupManager {
  constructor() {
    this.init();
  }

  async init() {
    await this.loadVersion();
    await this.loadTodayStatistics();
    this.setupEventListeners();
  }

  async loadVersion() {
    try {
      const settings = await this.sendMessage('getSettings');
      const versionEl = document.getElementById('version');
      if (versionEl && settings && settings.version) {
        versionEl.textContent = settings.version;
      }
    } catch (error) {
      console.error('Failed to load version:', error);
    }
  }

  async loadTodayStatistics() {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const response = await this.sendMessage('getFilteredStatistics', {
        dateRange: {
          start: today.getTime(),
          end: tomorrow.getTime()
        }
      });

      const slowWordsCount = response.slowWords.reduce((sum, w) => sum + w.count, 0);
      const errorWordsCount = response.errorWords.reduce((sum, w) => sum + w.count, 0);

      document.getElementById('slowWordsCount').textContent = `${slowWordsCount} 次`;
      document.getElementById('errorWordsCount').textContent = `${errorWordsCount} 次`;
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  }

  setupEventListeners() {
    document.getElementById('settingsBtn').addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('src/settings/settings.html') });
    });

    document.getElementById('statisticsBtn').addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('src/statistics/statistics.html') });
    });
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

const popupManager = new PopupManager();
