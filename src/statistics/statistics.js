class StatisticsManager {
  constructor() {
    this.statistics = null;
    this.activeTab = 'slow';
    this.init();
  }

  async init() {
    await this.loadStatistics();
    this.setupEventListeners();
  }

  async loadStatistics() {
    try {
      const domain = document.getElementById('domainFilter').value;
      const minCount = parseInt(document.getElementById('minCountFilter').value);

      this.statistics = await this.sendMessage('getFilteredStatistics', {
        domain: domain === '*' ? null : domain,
        minCount: minCount
      });

      this.renderStatistics();
      await this.updateDomainFilter();
    } catch (error) {
      console.error('Failed to load statistics:', error?.message || error, error);
    }
  }

  async updateDomainFilter() {
    const allStats = await this.sendMessage('getStatistics');
    const domains = new Set();

    allStats.slowWords.forEach(r => domains.add(r.domain));
    allStats.errorWords.forEach(r => domains.add(r.domain));

    const select = document.getElementById('domainFilter');
    const currentValue = select.value;

    select.innerHTML = '<option value="*">全部</option>';
    domains.forEach(domain => {
      const option = document.createElement('option');
      option.value = domain;
      option.textContent = domain;
      select.appendChild(option);
    });

    select.value = currentValue;
  }

  renderStatistics() {
    this.renderWordList('slowWordsList', this.statistics.slowWords, 'slow');
    this.renderWordList('errorWordsList', this.statistics.errorWords, 'error');

    const slowTotal = this.statistics.slowWords.reduce((sum, w) => sum + w.count, 0);
    const errorTotal = this.statistics.errorWords.reduce((sum, w) => sum + w.count, 0);

    document.getElementById('slowWordsTotal').textContent = `(${slowTotal} 次)`;
    document.getElementById('errorWordsTotal').textContent = `(${errorTotal} 次)`;
    document.getElementById('slowTabCount').textContent = `(${slowTotal})`;
    document.getElementById('errorTabCount').textContent = `(${errorTotal})`;
  }

  renderWordList(containerId, words, type) {
    const container = document.getElementById(containerId);

    if (words.length === 0) {
      container.innerHTML = `<div class="empty-message">暂无${type === 'slow' ? '慢字' : '错字'}统计</div>`;
      return;
    }

    container.innerHTML = words.map(word => {
      const avgDelay = type === 'slow' ? word.avgDelay : 0;
      return `
        <div class="word-item">
          <div class="word-info">
            <div class="word-text">${this.escapeHtml(word.word)}</div>
            <div class="word-domain">${this.escapeHtml(word.domain)}</div>
          </div>
          <div class="word-stats">
            ${word.count} 次${type === 'slow' ? ` · ${avgDelay}ms` : ''}
          </div>
          <button class="button-secondary copy-word-btn"
            data-word="${this.escapeAttr(word.word)}"
            data-domain="${this.escapeAttr(word.domain)}"
            data-count="${word.count}"
            data-avgdelay="${avgDelay}"
            data-type="${type}">复制</button>
        </div>`;
    }).join('');
  }

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  escapeAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  copyWithCountEnabled() {
    return document.getElementById('copyWithCountToggle').checked;
  }

  handleCopyWord(btn) {
    const word = btn.dataset.word;
    const count = btn.dataset.count;

    const text = this.copyWithCountEnabled() ? `${word}\t${count}` : word;

    navigator.clipboard.writeText(text).then(() => {
      this.showMessage('已复制到剪贴板', 'success');
    }).catch(() => {
      this.showMessage('复制失败', 'error');
    });
  }

  handleCopyAll(type) {
    const words = type === 'slow' ? this.statistics.slowWords : this.statistics.errorWords;

    if (words.length === 0) {
      this.showMessage('暂无数据可复制', 'error');
      return;
    }

    const includeCount = this.copyWithCountEnabled();
    const lines = words.map(w => includeCount ? `${w.word}\t${w.count}` : w.word);
    const text = lines.join('\n');

    navigator.clipboard.writeText(text).then(() => {
      this.showMessage(`已复制 ${words.length} 条记录`, 'success');
    }).catch(() => {
      this.showMessage('复制失败', 'error');
    });
  }

  switchTab(tab) {
    this.activeTab = tab;

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `${tab}TabPanel`);
    });
  }

  showMessage(text, type) {
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
      existingMessage.remove();
    }

    const messageEl = document.createElement('div');
    messageEl.className = `message message-${type}`;
    messageEl.textContent = text;
    messageEl.style.position = 'fixed';
    messageEl.style.top = '20px';
    messageEl.style.right = '20px';
    messageEl.style.zIndex = '1000';
    document.body.appendChild(messageEl);

    setTimeout(() => {
      messageEl.remove();
    }, 3000);
  }

  setupEventListeners() {
    document.getElementById('domainFilter').addEventListener('change', () => {
      this.loadStatistics();
    });

    document.getElementById('minCountFilter').addEventListener('change', () => {
      this.loadStatistics();
    });

    document.getElementById('exportBtn').addEventListener('click', async () => {
      try {
        const data = await this.sendMessage('exportData');
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chinese-input-stats-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showMessage('数据导出成功', 'success');
      } catch (error) {
        console.error('Failed to export data:', error);
        this.showMessage('导出失败', 'error');
      }
    });

    document.getElementById('copyAllSlowBtn').addEventListener('click', () => {
      this.handleCopyAll('slow');
    });

    document.getElementById('copyAllErrorBtn').addEventListener('click', () => {
      this.handleCopyAll('error');
    });

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchTab(btn.dataset.tab);
      });
    });

    document.getElementById('slowWordsList').addEventListener('click', (e) => {
      const btn = e.target.closest('.copy-word-btn');
      if (btn) this.handleCopyWord(btn);
    });

    document.getElementById('errorWordsList').addEventListener('click', (e) => {
      const btn = e.target.closest('.copy-word-btn');
      if (btn) this.handleCopyWord(btn);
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

const statisticsManager = new StatisticsManager();
