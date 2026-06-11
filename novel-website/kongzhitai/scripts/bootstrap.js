(function(SS){
  function mountLayout(){
    var mount = document.getElementById('studioLayoutMount');
    if(!mount){ return; }
    mount.innerHTML = SS.layoutChunks.join('\n');
  }

  mountLayout();
})(window.StoryStudio);
