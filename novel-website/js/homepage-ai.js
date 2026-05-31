// 首页灵感输入处理
document.addEventListener('DOMContentLoaded', function() {
  const input = document.getElementById('homepageInspiration');
  const btn = document.getElementById('homepageStartBtn');

  if (input && btn) {
    // 按钮点击
    btn.addEventListener('click', handleStart);

    // 回车发送
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleStart();
      }
    });

    console.log('🎯 首页灵感输入功能已就绪');
  }

  function handleStart() {
    const inspiration = input.value.trim();
    
    if (!inspiration) {
      // 没有输入时也可以进入
      window.location.href = '/kongzhitai/';
      return;
    }

    // 保存灵感到本地存储
    localStorage.setItem('hongwen_inspiration', inspiration);

    // 跳转到工作台
    window.location.href = '/kongzhitai/';
  }
});
