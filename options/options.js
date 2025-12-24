/**
 * RackNerd noVNC 增强 - Options Page
 * 扩展选项页面脚本
 */

// 初始化国际化
function initI18n() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    const message = chrome.i18n.getMessage(key);
    if (message) {
      if (element.tagName === 'TITLE') {
        element.textContent = message;
      } else {
        element.textContent = message;
      }
    }
  });
}

// 加载设置
function loadSettings() {
  chrome.storage.sync.get(['autoConfirm'], function (result) {
    const autoConfirmCheckbox = document.getElementById('autoConfirm');
    if (autoConfirmCheckbox) {
      autoConfirmCheckbox.checked = result.autoConfirm || false;
    }
  });
}

// 保存设置
function saveSetting(key, value) {
  const settings = {};
  settings[key] = value;

  chrome.storage.sync.set(settings, function () {
    console.log('[Options] 设置已保存:', settings);
    showSaveStatus();
  });
}

// 显示保存状态
function showSaveStatus() {
  const status = document.getElementById('saveStatus');
  if (status) {
    status.textContent = chrome.i18n.getMessage('saved') || '✓ Saved';
    status.classList.remove('hidden');

    setTimeout(() => {
      status.classList.add('hidden');
    }, 2000);
  }
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
  // 应用国际化
  initI18n();

  // 加载设置
  loadSettings();

  // 监听设置变化
  const autoConfirmCheckbox = document.getElementById('autoConfirm');
  if (autoConfirmCheckbox) {
    autoConfirmCheckbox.addEventListener('change', function (e) {
      saveSetting('autoConfirm', e.target.checked);
    });
  }
});

console.log('[Options] 选项页面加载完成');
