(function(SS){
  SS.legacyChunks = SS.legacyChunks || [];
  var streamCode = `
    // ==================== AI 流式输出模块 ====================
    (function(SS) {
      SS.streamManager = {
        currentStream: null,
        isGenerating: false,
        generatedContent: '',

        startGenerate: function(options) {
          if (this.isGenerating) {
            SS.showToast('正在生成中，请稍候', 'warning');
            return;
          }

          var config = {
            prompt: options.prompt || '',
            context: options.context || '',
            mode: options.mode || 'draft',
            temperature: options.temperature || 0.8,
            max_tokens: options.max_tokens || 4096,
            targetElement: options.targetElement || null,
            onChunk: options.onChunk || null,
            onComplete: options.onComplete || null,
            onError: options.onError || null
          };

          this.isGenerating = true;
          this.generatedContent = '';
          SS.showTypingIndicator && SS.showTypingIndicator(true);

          var onChunk = function(chunk) {
            if (chunk.content) {
              SS.streamManager.generatedContent += chunk.content;
              config.onChunk && config.onChunk(SS.streamManager.generatedContent);
              
              if (config.targetElement) {
                SS.streamManager.typeWriterEffect(config.targetElement, SS.streamManager.generatedContent);
              }
            }
          };

          var onComplete = function(result) {
            SS.streamManager.isGenerating = false;
            SS.streamManager.currentStream = null;
            SS.showTypingIndicator && SS.showTypingIndicator(false);
            
            if (result && result.aborted) {
              SS.showToast('已取消生成', 'info');
            } else {
              SS.showToast('生成完成！', 'success');
            }
            
            config.onComplete && config.onComplete(SS.streamManager.generatedContent);
            SS.streamManager.updateGenerateButton && SS.streamManager.updateGenerateButton(false);
          };

          var onError = function(error) {
            SS.streamManager.isGenerating = false;
            SS.streamManager.currentStream = null;
            SS.showTypingIndicator && SS.showTypingIndicator(false);
            SS.showToast(error || '生成失败', 'error');
            config.onError && config.onError(error);
            SS.streamManager.updateGenerateButton && SS.streamManager.updateGenerateButton(false);
          };

          var streamResult = SS.aiAPI.generateStream({
            prompt: config.prompt,
            context: config.context,
            mode: config.mode,
            temperature: config.temperature,
            max_tokens: config.max_tokens
          }, onChunk, onComplete, onError);

          this.currentStream = streamResult;
          this.updateGenerateButton && this.updateGenerateButton(true);
        },

        cancelGenerate: function() {
          if (this.currentStream && this.isGenerating) {
            this.currentStream.abort();
            this.isGenerating = false;
            this.currentStream = null;
            SS.showTypingIndicator && SS.showTypingIndicator(false);
            SS.showToast('已取消生成', 'info');
            this.updateGenerateButton && this.updateGenerateButton(false);
          }
        },

        typeWriterEffect: function(element, text) {
          if (!element) return;
          
          var html = SS.streamManager.formatMarkdown(text);
          element.innerHTML = html;
          SS.scrollToBottom && SS.scrollToBottom(element);
        },

        formatMarkdown: function(text) {
          if (!text) return '';
          
          text = text
            .replace(/```(\\w+)?\\n([\\s\\S]*?)```/g, '<pre><code class="$1">$2</code></pre>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>')
            .replace(/\\*([^*]+)\\*/g, '<em>$1</em>')
            .replace(/^### (.+)$/gm, '<h3>$1</h3>')
            .replace(/^## (.+)$/gm, '<h2>$1</h2>')
            .replace(/^# (.+)$/gm, '<h1>$1</h1>')
            .replace(/\\n/g, '<br>');
          
          return text;
        },

        updateGenerateButton: function(isGenerating) {
          var btn = document.querySelector('.btn-generate');
          if (btn) {
            btn.disabled = isGenerating;
            btn.textContent = isGenerating ? '生成中...' : '开始生成';
          }

          var cancelBtn = document.querySelector('.btn-cancel-generate');
          if (cancelBtn) {
            cancelBtn.style.display = isGenerating ? 'inline-block' : 'none';
          }
        }
      };

      SS.startAIStream = function(options) {
        SS.streamManager.startGenerate(options);
      };

      SS.cancelAIStream = function() {
        SS.streamManager.cancelGenerate();
      };

      SS.getGeneratedContent = function() {
        return SS.streamManager.generatedContent;
      };

      SS.isGenerating = function() {
        return SS.streamManager.isGenerating;
      };

      console.log('✅ AI 流式输出模块已加载');
    })(SS);

    // ==================== 打字机效果展示 ====================
    (function(SS) {
      SS.typewriterState = {
        element: null,
        text: '',
        speed: 30,
        timeout: null,
        isTyping: false
      };

      SS.typeWriter = function(element, text, speed) {
        if (!element) return;
        
        SS.clearTypewriter();
        SS.typewriterState.element = element;
        SS.typewriterState.text = text;
        SS.typewriterState.speed = speed || 30;
        SS.typewriterState.isTyping = true;
        
        element.innerHTML = '';
        var i = 0;
        
        function type() {
          if (i < text.length && SS.typewriterState.isTyping) {
            element.innerHTML = SS.formatContent(text.substring(0, i + 1));
            i++;
            SS.typewriterState.timeout = setTimeout(type, SS.typewriterState.speed);
          } else {
            SS.typewriterState.isTyping = false;
          }
        }
        
        type();
      };

      SS.clearTypewriter = function() {
        if (SS.typewriterState.timeout) {
          clearTimeout(SS.typewriterState.timeout);
          SS.typewriterState.timeout = null;
        }
        SS.typewriterState.isTyping = false;
      };

      SS.pauseTypewriter = function() {
        SS.typewriterState.isTyping = false;
      };

      SS.resumeTypewriter = function() {
        if (!SS.typewriterState.element || !SS.typewriterState.text) return;
        
        SS.typewriterState.isTyping = true;
        var element = SS.typewriterState.element;
        var text = SS.typewriterState.text;
        var speed = SS.typewriterState.speed;
        var i = element.innerHTML.length;
        
        function type() {
          if (i < text.length && SS.typewriterState.isTyping) {
            element.innerHTML = SS.formatContent(text.substring(0, i + 1));
            i++;
            SS.typewriterState.timeout = setTimeout(type, speed);
          } else {
            SS.typewriterState.isTyping = false;
          }
        }
        
        type();
      };

      SS.formatContent = function(text) {
        if (!text) return '';
        
        text = text
          .replace(/```(\\w+)?\\n([\\s\\S]*?)```/g, '<pre><code class="$1">$2</code></pre>')
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>')
          .replace(/\\*([^*]+)\\*/g, '<em>$1</em>')
          .replace(/^### (.+)$/gm, '<h3>$1</h3>')
          .replace(/^## (.+)$/gm, '<h2>$1</h2>')
          .replace(/^# (.+)$/gm, '<h1>$1</h1>')
          .replace(/\\n/g, '<br>');
        
        return text;
      };

      SS.scrollToBottom = function(element) {
        if (!element) return;
        
        var container = element.closest('.content-container') || element;
        if (container.scrollTo) {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          });
        } else {
          container.scrollTop = container.scrollHeight;
        }
      };

      console.log('✅ 打字机效果模块已加载');
    })(SS);

    // ==================== AI 生成按钮和UI ====================
    (function(SS) {
      SS.showTypingIndicator = function(show) {
        var indicator = document.getElementById('typingIndicator');
        if (!indicator) {
          indicator = document.createElement('div');
          indicator.id = 'typingIndicator';
          indicator.style.cssText = 'position:fixed;bottom:20px;right:20px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;padding:12px 20px;border-radius:12px;box-shadow:0 4px 20px rgba(99,102,241,0.4);z-index:10000;font-size:14px;display:none;';
          indicator.innerHTML = '<span style="display:inline-block;animation:pulse 1.5s infinite;">✨ AI 正在生成...</span>';
          document.body.appendChild(indicator);
        }
        indicator.style.display = show ? 'block' : 'none';
      };

      SS.createAIGenerateUI = function(container) {
        if (!container) return;

        var html = '<div style="margin-top:20px;padding:20px;background:#f8fafc;border-radius:12px;">' +
          '<div style="margin-bottom:12px;font-weight:600;color:#1e293b;">AI 生成选项</div>' +
          '<textarea id="aiPrompt" placeholder="输入你的写作需求..." style="width:100%;min-height:100px;padding:12px;border:2px solid #e2e8f0;border-radius:8px;font-size:14px;resize:vertical;margin-bottom:12px;box-sizing:border-box;"></textarea>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button id="generateOutline" class="btn-generate" style="flex:1;min-width:120px;padding:12px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:500;">生成大纲</button>' +
            '<button id="generateDraft" class="btn-generate" style="flex:1;min-width:120px;padding:12px;background:linear-gradient(135deg,#10b981,#059669);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:500;">生成正文</button>' +
            '<button id="cancelGenerate" class="btn-cancel-generate" style="display:none;flex:1;min-width:100px;padding:12px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:500;">取消</button>' +
          '</div>' +
          '<div id="aiResult" style="margin-top:16px;min-height:100px;padding:16px;background:white;border:2px solid #e2e8f0;border-radius:8px;font-size:14px;line-height:1.6;max-height:400px;overflow-y:auto;"></div>' +
        '</div>';

        container.innerHTML = html;

        document.getElementById('generateOutline').addEventListener('click', function() {
          var prompt = document.getElementById('aiPrompt').value.trim();
          if (!prompt) {
            SS.showToast('请输入写作需求', 'warning');
            return;
          }

          SS.startAIStream({
            prompt: prompt,
            mode: 'chapter',
            targetElement: document.getElementById('aiResult'),
            onComplete: function(content) {
              console.log('生成完成:', content);
            }
          });
        });

        document.getElementById('generateDraft').addEventListener('click', function() {
          var prompt = document.getElementById('aiPrompt').value.trim();
          if (!prompt) {
            SS.showToast('请输入写作需求', 'warning');
            return;
          }

          SS.startAIStream({
            prompt: prompt,
            mode: 'draft',
            targetElement: document.getElementById('aiResult'),
            onComplete: function(content) {
              console.log('生成完成:', content);
            }
          });
        });

        document.getElementById('cancelGenerate').addEventListener('click', function() {
          SS.cancelAIStream();
        });
      };

      SS.addGenerateButtonToEditor = function() {
        var editorContainer = document.querySelector('.editor-container');
        if (!editorContainer) return;

        var generateBtn = document.createElement('button');
        generateBtn.id = 'editorGenerateBtn';
        generateBtn.textContent = '✨ AI 辅助写作';
        generateBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;padding:14px 24px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;border:none;border-radius:12px;cursor:pointer;font-size:15px;font-weight:500;box-shadow:0 4px 20px rgba(99,102,241,0.4);z-index:9999;';
        
        generateBtn.addEventListener('click', function() {
          var modal = document.getElementById('aiGenerateModal');
          if (!modal) {
            modal = document.createElement('div');
            modal.id = 'aiGenerateModal';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;';
            modal.innerHTML = '<div style="background:white;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);width:100%;max-width:800px;max-height:90vh;overflow-y:auto;"></div>';
            document.body.appendChild(modal);
            
            modal.addEventListener('click', function(e) {
              if (e.target === modal) {
                modal.style.display = 'none';
              }
            });
          }

          var contentDiv = modal.querySelector('div');
          SS.createAIGenerateUI(contentDiv);
          modal.style.display = 'flex';
        });

        document.body.appendChild(generateBtn);
      };

      document.addEventListener('DOMContentLoaded', function() {
        setTimeout(function() {
          SS.addGenerateButtonToEditor();
        }, 1000);
      });

      console.log('✅ AI 生成UI模块已加载');
    })(SS);

    console.log('✅ AI 流式输出和打字机效果模块已加载');
  `;
  SS.legacyChunks.push(streamCode);
})(window.StoryStudio);
