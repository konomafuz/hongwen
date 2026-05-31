(function(SS){
  function mountLayout(){
    var mount = document.getElementById('studioLayoutMount');
    if(!mount){ return; }
    mount.innerHTML = SS.layoutChunks.join('\n');
  }

  function runLegacy(){
    var source = SS.legacyChunks.join('\n');
    (0, eval)(source);
  }

  function initAPIIntegration(){
    setTimeout(function(){
      SS.initAuthState && SS.initAuthState();
      SS.updateUIForAuthState && SS.updateUIForAuthState();
      
      if (SS.state && SS.state.auth && SS.state.auth.isLoggedIn) {
        SS.loadProjects && SS.loadProjects();
      }
      
      console.log('🚀 API集成初始化完成');
    }, 100);
  }

  mountLayout();
  runLegacy();
  initAPIIntegration();
  
  document.addEventListener('DOMContentLoaded', initAPIIntegration);
})(window.StoryStudio);
