/**
 * RackNerd noVNC 增强 - Popup Script
 * 处理配置保存和加载，支持国际化
 */

// 初始化国际化
function initI18n() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    element.textContent = chrome.i18n.getMessage(key);
  });
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
  // 应用国际化
  initI18n();

  // 加载配置
  chrome.storage.sync.get(['autoConfirm'], function (result) {
    const autoConfirmCheckbox = document.getElementById('autoConfirm');
    if (autoConfirmCheckbox) {
      autoConfirmCheckbox.checked = result.autoConfirm || false;
    }
  });

  // 监听配置变化
  document.getElementById('autoConfirm')?.addEventListener('change', function (e) {
    const autoConfirm = e.target.checked;

    // 保存配置
    chrome.storage.sync.set({ autoConfirm }, function () {
      console.log('[Popup] 配置已保存:', { autoConfirm });

      // 显示简短的保存提示
      showSaveNotification();
    });
  });
});

// 显示保存提示
function showSaveNotification() {
  const descElement = document.querySelector('.setting-desc');
  if (descElement) {
    const originalDesc = descElement.textContent;
    descElement.textContent = chrome.i18n.getMessage('saved');
    descElement.style.color = '#10b981';

    setTimeout(() => {
      descElement.textContent = originalDesc;
      descElement.style.color = '#718096';
    }, 1000);
  }
}

console.log('[Popup] 脚本加载完成');
