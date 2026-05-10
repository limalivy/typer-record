class SettingsManager {
  constructor() {
    this.settings = null;
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.renderExemptWords();
    this.displayVersion();
    this.setupEventListeners();
  }

  async loadSettings() {
    try {
      this.settings = await this.sendMessage('getSettings');
      document.getElementById('threshold').value = this.settings.slowThreshold;
    } catch (error) {
      console.error('Failed to load settings:', error);
      this.showMessage('加载设置失败', 'error');
    }
  }

  displayVersion() {
    const versionEl = document.getElementById('version');
    if (versionEl && this.settings && this.settings.version) {
      versionEl.textContent = this.settings.version;
    } else {
      versionEl.textContent = '未知';
    }
  }

  renderExemptWords() {
    const container = document.getElementById('exemptTags');
    container.innerHTML = '';

    this.settings.exemptWords.forEach(word => {
      const tag = document.createElement('div');
      tag.className = 'tag';
      const escaped = word.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      tag.innerHTML = `
        <span>${escaped}</span>
        <span class="tag-remove" data-word="${escaped}">×</span>
      `;
      container.appendChild(tag);
    });
  }

  setupEventListeners() {
    document.getElementById('threshold').addEventListener('change', async (e) => {
      const value = parseInt(e.target.value);
      if (value < 100 || value > 10000) {
        this.showMessage('阈值必须在 100-10000 毫秒之间', 'error');
        e.target.value = this.settings.slowThreshold;
        return;
      }

      await this.updateSettings({ slowThreshold: value });
    });

    document.getElementById('addExemptBtn').addEventListener('click', async () => {
      const input = document.getElementById('newExemptWord');
      const word = input.value.trim();

      if (!word) {
        this.showMessage('请输入字词', 'error');
        return;
      }

      if (!/[\u4e00-\u9fa5]/.test(word)) {
        this.showMessage('只能添加中文字词', 'error');
        return;
      }

      if (this.settings.exemptWords.includes(word)) {
        this.showMessage('该字词已在豁免列表中', 'error');
        return;
      }

      const newExemptWords = [...this.settings.exemptWords, word];
      await this.updateSettings({ exemptWords: newExemptWords });
      input.value = '';
      this.renderExemptWords();
    });

    document.getElementById('exemptTags').addEventListener('click', async (e) => {
      if (e.target.classList.contains('tag-remove')) {
        const word = e.target.dataset.word;
        const newExemptWords = this.settings.exemptWords.filter(w => w !== word);
        await this.updateSettings({ exemptWords: newExemptWords });
        this.renderExemptWords();
      }
    });

    document.getElementById('importBtn').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';

      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
          const text = await file.text();
          const data = JSON.parse(text);

          if (!data.statistics) {
            this.showMessage('无效的导入文件：缺少统计数据', 'error');
            return;
          }

          const statsCount = (data.statistics.slowWords?.length || 0) + (data.statistics.errorWords?.length || 0);
          const msg = data.settings
            ? `导入此文件将覆盖您现有的统计数据和设置（${statsCount} 条记录）。此操作不可恢复。确定要继续吗？`
            : `导入此文件将覆盖您现有的统计数据（${statsCount} 条记录）。此操作不可恢复。确定要继续吗？`;

          if (!confirm(msg)) return;

          await this.sendMessage('importData', data);
          await this.loadSettings();
          this.renderExemptWords();
          this.showMessage('数据导入成功', 'success');
        } catch (err) {
          if (err instanceof SyntaxError) {
            this.showMessage('无效的 JSON 文件', 'error');
          } else {
            console.error('Failed to import data:', err);
            this.showMessage('导入失败', 'error');
          }
        }
      });

      input.click();
    });

    document.getElementById('clearBtn').addEventListener('click', async () => {
      if (!confirm('确定要清空所有统计数据吗？此操作不可恢复。')) {
        return;
      }

      try {
        await this.sendMessage('clearStatistics');
        this.showMessage('数据已清空', 'success');
      } catch (error) {
        console.error('Failed to clear data:', error);
        this.showMessage('清空失败', 'error');
      }
    });

    document.getElementById('resetBtn').addEventListener('click', async () => {
      if (!confirm('确定要重置所有设置为默认值吗？')) {
        return;
      }

      try {
        await this.sendMessage('resetSettings');
        await this.loadSettings();
        this.renderExemptWords();
        this.showMessage('设置已重置', 'success');
      } catch (error) {
        console.error('Failed to reset settings:', error);
        this.showMessage('重置失败', 'error');
      }
    });
  }

  async updateSettings(newSettings) {
    try {
      await this.sendMessage('updateSettings', newSettings);
      this.settings = { ...this.settings, ...newSettings };
      this.showMessage('设置已保存', 'success');
    } catch (error) {
      console.error('Failed to update settings:', error);
      this.showMessage('保存失败', 'error');
    }
  }

  showMessage(text, type) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message message-${type}`;
    messageEl.classList.remove('hidden');

    setTimeout(() => {
      messageEl.classList.add('hidden');
    }, 3000);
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

const settingsManager = new SettingsManager();
