/**
 * RackNerd noVNC 增强 - Background Service
 * 后台服务脚本（不再注册右键菜单）
 */

console.log('[RackNerd noVNC] Background service worker 启动');

// 扩展安装或更新时的处理
chrome.runtime.onInstalled.addListener(() => {
  console.log('[RackNerd noVNC] 扩展已安装/更新');
});

console.log('[RackNerd noVNC] ✓ Background service 初始化完成');
