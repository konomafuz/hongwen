(function(SS){
  function mountLayout(){
    var mount = document.getElementById('studioLayoutMount');
    if(!mount){ return; }
    mount.innerHTML = SS.layoutChunks.join('\n');
    SS.layoutReady = true;
    document.dispatchEvent(new CustomEvent('studio-layout-ready'));
  }

  function runLegacy(){
    var source = SS.legacyChunks.join('\n');
    (0, eval)(source);
  }

  mountLayout();
  // Comment out mock legacy eval script runner for real API mode
  // runLegacy();
})(window.StoryStudio);
