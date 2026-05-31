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

  mountLayout();
  runLegacy();
})(window.StoryStudio);
