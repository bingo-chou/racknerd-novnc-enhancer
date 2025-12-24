/**
 * RackNerd noVNC 增强 - Isolated World Script
 * 处理粘贴逻辑、确认对话框和通知显示
 */

console.log('[RackNerd noVNC] Isolated world 脚本加载');

// 默认配置
let config = {
  autoConfirm: false // 默认需要确认
};

// 加载配置
chrome.storage.sync.get(['autoConfirm'], function (result) {
  if (result.autoConfirm !== undefined) {
    config.autoConfirm = result.autoConfirm;
    console.log('[RackNerd noVNC] 配置已加载:', config);
  }
});

// 监听配置变化
chrome.storage.onChanged.addListener(function (changes, namespace) {
  if (changes.autoConfirm) {
    config.autoConfirm = changes.autoConfirm.newValue;
    console.log('[RackNerd noVNC] 配置已更新:', config);
  }
});

/**
 * 显示通知
 */
function showNotification(message, type = 'success') {
  const existing = document.getElementById('racknerd-novnc-notification');
  if (existing) existing.remove();

  const notification = document.createElement('div');
  notification.id = 'racknerd-novnc-notification';
  notification.textContent = message;

  const bgColor = type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : '#ef4444';
  Object.assign(notification.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    backgroundColor: bgColor,
    color: 'white',
    padding: '12px 20px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: '9999999',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'opacity 0.3s ease',
    opacity: '0'
  });

  document.body.appendChild(notification);
  setTimeout(() => notification.style.opacity = '1', 10);
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 2500);
}

/**
 * 显示确认对话框
 */
function showConfirmDialog(text) {
  return new Promise((resolve) => {
    // 移除已存在的对话框
    const existing = document.getElementById('racknerd-novnc-confirm-dialog');
    if (existing) existing.remove();

    // 创建对话框
    const dialog = document.createElement('div');
    dialog.id = 'racknerd-novnc-confirm-dialog';
    dialog.style.cssText = `
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999999;
      opacity: 0;
      transition: opacity 0.2s;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 24px;
      max-width: 500px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    `;

    const title = document.createElement('div');
    title.textContent = chrome.i18n.getMessage('confirmPaste');
    title.style.cssText = `
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #1f2937;
    `;

    // 使用textarea替代div，允许编辑
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.cssText = `
      width: 100%;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 12px;
      margin-bottom: 12px;
      font-family: monospace;
      font-size: 13px;
      color: #374151;
      min-height: 200px;
      max-height: 600px;
      min-width: 300px;
      max-width: 800px;
      resize: both;
      box-sizing: border-box;
      outline: none;
    `;

    // 聚焦时高亮边框
    textarea.onfocus = () => textarea.style.borderColor = '#10b981';
    textarea.onblur = () => textarea.style.borderColor = '#e5e7eb';

    // ⚠️ 重要：阻止键盘事件传播到noVNC，防止输入被发送到终端
    textarea.addEventListener('keydown', (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);

    textarea.addEventListener('keyup', (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);

    textarea.addEventListener('keypress', (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);

    // 监听textarea大小变化，同步更新父容器宽度
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        // 考虑padding和边框，同步更新content容器的最大宽度
        content.style.maxWidth = `${width + 48}px`; // 48px = padding(24*2)
      }
    });
    resizeObserver.observe(textarea);

    const info = document.createElement('div');
    info.id = 'char-count-info';
    info.textContent = chrome.i18n.getMessage('charCount', [text.length.toString()]);
    info.style.cssText = `
      font-size: 12px;
      color: #6b7280;
      margin-bottom: 4px;
    `;

    // 实时更新字符数
    textarea.addEventListener('input', () => {
      info.textContent = chrome.i18n.getMessage('charCount', [textarea.value.length.toString()]);
    });

    const hint = document.createElement('div');
    hint.textContent = chrome.i18n.getMessage('editHint');
    hint.style.cssText = `
      font-size: 11px;
      color: #9ca3af;
      margin-bottom: 20px;
    `;

    const buttons = document.createElement('div');
    buttons.style.cssText = `
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    `;

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = chrome.i18n.getMessage('cancel');
    cancelBtn.style.cssText = `
      padding: 8px 20px;
      background: #f3f4f6;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      color: #374151;
    `;
    cancelBtn.onmouseover = () => cancelBtn.style.background = '#e5e7eb';
    cancelBtn.onmouseout = () => cancelBtn.style.background = '#f3f4f6';
    cancelBtn.onclick = () => {
      dialog.style.opacity = '0';
      setTimeout(() => dialog.remove(), 200);
      resolve(null); // 返回null表示取消
    };

    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = chrome.i18n.getMessage('confirm');
    confirmBtn.style.cssText = `
      padding: 8px 20px;
      background: #10b981;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      color: white;
      font-weight: 500;
    `;
    confirmBtn.onmouseover = () => confirmBtn.style.background = '#059669';
    confirmBtn.onmouseout = () => confirmBtn.style.background = '#10b981';
    confirmBtn.onclick = () => {
      dialog.style.opacity = '0';
      setTimeout(() => dialog.remove(), 200);
      resolve(textarea.value); // 返回编辑后的内容
    };

    buttons.appendChild(cancelBtn);
    buttons.appendChild(confirmBtn);

    content.appendChild(title);
    content.appendChild(textarea);
    content.appendChild(info);
    content.appendChild(hint);
    content.appendChild(buttons);
    dialog.appendChild(content);
    document.body.appendChild(dialog);

    // 淡入效果
    setTimeout(() => {
      dialog.style.opacity = '1';
      textarea.focus(); // 自动聚焦到textarea
      textarea.setSelectionRange(text.length, text.length); // 光标移到末尾
    }, 10);
  });
}

/**
 * 执行粘贴 - 通过 postMessage 发送到 MAIN world
 */
async function performPaste(skipConfirm = false) {
  console.log('[RackNerd noVNC] === 执行粘贴 ===');

  try {
    // 读取剪贴板
    let clipboardText = await navigator.clipboard.readText(); // 改为let，允许重新赋值
    console.log('[RackNerd noVNC] 剪贴板内容长度:', clipboardText.length);

    if (!clipboardText) {
      showNotification(chrome.i18n.getMessage('clipboardEmpty'), 'error');
      return false;
    }

    // 如果不自动确认且不跳过确认，显示确认对话框
    if (!config.autoConfirm && !skipConfirm) {
      const editedText = await showConfirmDialog(clipboardText);
      if (editedText === null) {
        console.log('[RackNerd noVNC] 用户取消粘贴');
        return false;
      }
      // 使用编辑后的文本
      clipboardText = editedText;
      console.log('[RackNerd noVNC] 用户编辑后的内容长度:', clipboardText.length);
    }

    console.log('[RackNerd noVNC] 发送消息到 MAIN world');

    // 监听结果
    const resultPromise = new Promise((resolve) => {
      const handler = (event) => {
        if (event.data && event.data.type === 'RACKNERD_NOVNC_PASTE_RESULT') {
          window.removeEventListener('message', handler);
          resolve(event.data);
        }
      };
      window.addEventListener('message', handler);

      // 超时处理
      setTimeout(() => {
        window.removeEventListener('message', handler);
        resolve({ success: false, error: '超时' });
      }, 5000);
    });

    // 发送消息到 MAIN world
    window.postMessage({
      type: 'RACKNERD_NOVNC_PASTE',
      text: clipboardText
    }, '*');

    // 等待结果
    const result = await resultPromise;

    if (result.success) {
      showNotification(chrome.i18n.getMessage('pasteSuccess', [clipboardText.length.toString()]));
      return true;
    } else {
      showNotification(chrome.i18n.getMessage('pasteFailed', [result.error || 'Failed']), 'error');
      return false;
    }

  } catch (error) {
    console.error('[RackNerd noVNC] 错误:', error);

    if (error.name === 'NotAllowedError') {
      showNotification(chrome.i18n.getMessage('clipboardPermission'), 'error');
    } else {
      showNotification(chrome.i18n.getMessage('pasteFailed', ['Unknown error']), 'error');
    }
    return false;
  }
}

/**
 * 监听来自 MAIN world 的触发粘贴消息（canvas右键）
 */
window.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'RACKNERD_NOVNC_TRIGGER_PASTE') {
    console.log('[RackNerd noVNC] 收到来自 MAIN world 的粘贴触发（canvas右键）');
    performPaste(false); // canvas右键，需要确认（除非配置为自动确认）
  }
});

console.log('[RackNerd noVNC] ✓ 初始化完成');
