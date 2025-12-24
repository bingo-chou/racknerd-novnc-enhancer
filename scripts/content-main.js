/**
 * RackNerd noVNC 增强 - MAIN World Script
 * 劫持canvas的contextmenu事件并允许滚轮穿透
 */

console.log('[RackNerd noVNC] MAIN world 脚本加载');

// 监听来自 isolated world 的消息
window.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'RACKNERD_NOVNC_PASTE') {
    console.log('[RackNerd noVNC] 收到粘贴请求');

    const text = event.data.text;

    // 检查 sendString 函数
    if (typeof window.sendString === 'function') {
      console.log('[RackNerd noVNC] 调用 sendString，长度:', text.length);

      // 使用增强版sendString，正确处理换行符
      sendStringEnhanced(text);

      // 通知 isolated world 成功
      window.postMessage({
        type: 'RACKNERD_NOVNC_PASTE_RESULT',
        success: true
      }, '*');
    } else {
      console.log('[RackNerd noVNC] ⚠ sendString 不存在');

      // 通知 isolated world 失败
      window.postMessage({
        type: 'RACKNERD_NOVNC_PASTE_RESULT',
        success: false,
        error: 'sendString 函数不存在，请等待页面加载完成'
      }, '*');
    }
  }
});

/**
 * 增强版sendString，正确处理换行符
 */
function sendStringEnhanced(str) {
  const XK_Return = 0xff0d; // 回车键的键码
  const XK_Shift_L = 0xffe1; // 左Shift键的键码

  const chars = str.split('');

  function sendNext(index) {
    if (index >= chars.length) {
      return;
    }

    const character = chars[index];
    const code = character.charCodeAt(0);

    // 特殊处理换行符
    if (character === '\n' || character === '\r') {
      console.log('[RackNerd noVNC] 发送回车键');
      window.rfb.sendKey(XK_Return, 1);
      window.rfb.sendKey(XK_Return, 0);
    } else {
      // 检查是否需要Shift（大写字母和特殊符号）
      const needs_shift = character.match(/[A-Z!@#$%^&*()_+{}:"<>?~|]/);

      if (needs_shift) {
        window.rfb.sendKey(XK_Shift_L, 1);
      }

      window.rfb.sendKey(code, 1);
      window.rfb.sendKey(code, 0);

      if (needs_shift) {
        window.rfb.sendKey(XK_Shift_L, 0);
      }
    }

    // 继续发送下一个字符
    if (index < chars.length - 1) {
      setTimeout(() => sendNext(index + 1), 10);
    }
  }

  sendNext(0);
}


// 等待页面加载后劫持canvas的事件
function hijackCanvasEvents() {
  const canvas = document.getElementById('noVNC_canvas');
  if (!canvas) {
    console.log('[RackNerd noVNC] canvas未找到，等待中...');
    setTimeout(hijackCanvasEvents, 500);
    return;
  }

  console.log('[RackNerd noVNC] 找到canvas，劫持事件');

  // 劫持右键菜单事件
  canvas.addEventListener('contextmenu', function (e) {
    console.log('[RackNerd noVNC] ✓ Canvas右键被拦截！');

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    // 通知 isolated world 执行粘贴
    window.postMessage({
      type: 'RACKNERD_NOVNC_TRIGGER_PASTE',
      x: e.clientX,
      y: e.clientY
    }, '*');

    return false;
  }, true); // capture阶段

  // 劫持滚轮事件，允许页面滚动
  const wheelHandler = function (e) {
    // 停止事件传播到noVNC
    e.stopPropagation();
    e.stopImmediatePropagation();

    // 获取canvas的父容器（通常是可滚动的div）
    let scrollableParent = canvas.parentElement;
    while (scrollableParent && scrollableParent !== document.body) {
      const style = window.getComputedStyle(scrollableParent);
      const hasScroll = style.overflow === 'auto' ||
        style.overflow === 'scroll' ||
        style.overflowY === 'auto' ||
        style.overflowY === 'scroll';

      if (hasScroll && scrollableParent.scrollHeight > scrollableParent.clientHeight) {
        // 找到可滚动容器，手动滚动
        const delta = e.deltaY || e.detail || (-e.wheelDelta);
        scrollableParent.scrollTop += delta;
        console.log('[RackNerd noVNC] 滚动容器:', scrollableParent.id || scrollableParent.className);
        break;
      }

      scrollableParent = scrollableParent.parentElement;
    }

    // 如果没找到可滚动容器，尝试滚动window
    if (!scrollableParent || scrollableParent === document.body) {
      const delta = e.deltaY || e.detail || (-e.wheelDelta);
      window.scrollBy(0, delta);
    }

    return false;
  };

  // 监听不同浏览器的滚轮事件
  canvas.addEventListener('wheel', wheelHandler, true);
  canvas.addEventListener('mousewheel', wheelHandler, true);
  canvas.addEventListener('DOMMouseScroll', wheelHandler, true); // Firefox

  console.log('[RackNerd noVNC] ✓ 事件已劫持（右键 + 滚轮）');
}

// 页面加载后延迟执行（等待noVNC初始化）
setTimeout(hijackCanvasEvents, 2500);

console.log('[RackNerd noVNC] ✓ MAIN world 初始化完成');
