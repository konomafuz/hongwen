(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.layoutChunks.push(String.raw`          </button>
          <button class="icon-btn-action" id="btnWorkspaceSettings" title="项目全局创作设定">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
          <button class="icon-btn-action" id="btnUndo" title="回滚上一步">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>
          </button>
          <button class="icon-btn-action" id="btnRedo" title="重做">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 7v6h-6"></path><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"></path></svg>
          </button>
          <button class="text-btn-action">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            历史记录
          </button>
          <button class="text-btn-action">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            版本管理
          </button>
          <button class="text-btn-action" id="btnExportWord">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><path d="M16 13H8"></path><path d="M16 17H8"></path><path d="M10 9H8"></path></svg>
            <span id="btnExportWordText">导出 Word</span>
          </button>
          <button class="btn-share-project">分享</button>
        </div>
      </header>

      <!-- Dynamic Content Render Container -->
      <div class="editor-scroll-view">

        <!-- Content-area loader (constrained to editor, does NOT cover left sidebar) -->
        <div class="cinematic-loader" id="cinematicLoader">
          <div class="ink-loader">
            <div class="ink-loader-dot"></div>
            <div class="ink-loader-ring"></div>
            <div class="ink-loader-ring"></div>
            <div class="ink-loader-ring"></div>
          </div>
          <div class="morph-loader-text" id="morphLoaderText">AI 正在深度解析故事脑洞...</div>
        </div>

        <!-- VIEW 0: HOMEPAGE WELCOME DIALOG (第一阶段首页对话框) -->
        <div class="workspace-view active home-only" id="viewHomepage">
          <section class="creation-hub" style="max-width: 820px; width: 100%; margin: 0 auto; flex-grow: 1; display: flex; flex-direction: column; justify-content: center; min-height: 420px; padding: 20px 0;">
            <!-- 1. 顶部性别与格式选择 (移到最顶部) -->
            <div class="top-preference-panel" style="display: flex; gap: 14px; margin-bottom: 24px; flex-wrap: wrap; align-items: center; justify-content: center;">
              <!-- 男女频切换胶囊 -->
              <div class="gender-toggle-capsule" id="genderToggleCapsule" data-active="female" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; height: 40px; padding: 2px; display: flex; position: relative; width: 130px; cursor: pointer; backdrop-filter: blur(10px);">
                <button class="gender-btn female-btn active" data-gender="female" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.85rem; font-weight: 700; position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth);">女频</button>
                <button class="gender-btn male-btn" data-gender="male" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.85rem; font-weight: 700; position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth);">男频</button>
                <div class="capsule-slider" style="position: absolute; top: 2px; left: 2px; width: 62px; height: 34px; border-radius: 18px; background: var(--grad-primary); transition: var(--transition-bounce); z-index: 1;"></div>
              </div>

              <div class="format-select-group" id="formatSelectGroup" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; padding: 2px; display: flex; gap: 2px; backdrop-filter: blur(10px);">
                <button class="format-btn active" data-format="long" style="border: none; background: transparent; padding: 8px 16px; border-radius: 18px; font-family: inherit; font-size: 0.78rem; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: var(--transition-smooth);">长篇小说</button>
                <button class="format-btn" data-format="short" style="border: none; background: transparent; padding: 8px 16px; border-radius: 18px; font-family: inherit; font-size: 0.78rem; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: var(--transition-smooth);">短篇小说</button>
                <button class="format-btn" data-format="script" style="border: none; background: transparent; padding: 8px 16px; border-radius: 18px; font-family: inherit; font-size: 0.78rem; font-weight: 600; color: var(--text-muted); cursor: pointer; transition: var(--transition-smooth);">短剧剧本</button>
              </div>
            </div>

            <!-- 2. Welcome Section -->
            <div class="welcome-section" style="margin-bottom: 24px;">
              <h2 class="welcome-title" style="font-size: 2.1rem; font-weight: 900; color: var(--text-main); line-height: 1.3; letter-spacing: 0.5px;">嘿，今天想写点什么故事呢？</h2>
              <h2 class="welcome-subtitle" style="font-size: 1.05rem; font-weight: 500; color: var(--text-muted); line-height: 1.5; margin-top: 10px;">我可以帮你构思、创作、完善你的故事。</h2>
            </div>

            <!-- 3. Dialogue Input Box (灵感部分往下移动20%) -->
            <div class="input-container" style="border-radius: 24px; padding: 12px 18px; display: flex; align-items: center; gap: 12px; box-shadow: 0 10px 30px rgba(139, 94, 60, 0.05); border: 1px solid var(--border-color); margin-bottom: 16px; margin-top: 20%; position: relative; background: var(--bg-input);">
              <textarea class="inspiration-input" id="inspirationInput" placeholder="输入一句灵感，AI 帮你开启故事世界..." rows="1" style="flex-grow: 1; border: none; outline: none; font-size: 0.9rem; font-family: inherit; color: var(--text-main); resize: none; max-height: 100px; min-height: 24px; line-height: 1.5; background: transparent;"></textarea>
              <button class="btn-send-inspiration" id="btnSendInspiration" aria-label="开始生成" style="width: 36px; height: 36px; border-radius: 50%; background: var(--grad-active); border: none; color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 10px rgba(139, 94, 60, 0.15); transition: var(--transition-bounce); flex-shrink: 0;">
                <svg aria-hidden="true" width="16" height=" 16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
            </div>

            <!-- 4. Sample tags -->
            <div class="tags-container" style="display: flex; align-items: center; gap: 12px; width: 100%; margin-bottom: 24px; flex-wrap: wrap;">
              <div class="tags-list" id="tagsList" style="display: flex; gap: 6px; flex-wrap: wrap;">
                <!-- Dynamically populated in script.js -->
              </div>
              <button class="btn-refresh-tags" id="btnRefreshTags" style="background: none; border: none; color: var(--text-muted); font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: var(--transition-smooth); padding: 4px 8px; border-radius: 6px;">
                <svg class="refresh-icon" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                换一批
              </button>
            </div>


            <!-- 5. Recommendations cards grid -->
            <div class="recommendations-section">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h4 class="section-title-accent" style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 6px; margin-bottom: 0;">
                  <span class="accent-emoji"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></span>
                  今日题材灵感精选
                </h4>
                <button class="btn-refresh-recs" id="btnRefreshRecs" style="background: none; border: none; color: var(--text-muted); font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: var(--transition-smooth); padding: 4px 8px; border-radius: 6px;">
                  <svg class="refresh-icon" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                  换一批
                </button>
              </div>
              <div class="recommendations-grid" id="recGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px;">
                <!-- Dynamically populated in script.js -->
              </div>
            </div>
          </section>
        </div>

        <!-- VIEW A: CO-WRITING CHAT WORKSPACE (正文创作主界面) -->
        <div class="workspace-view studio-only" id="viewWorkspace">
          
          <!-- Current text node focus box (当前焦点正文) -->
          <div class="focus-card">
            <div class="focus-card-header">
              <div class="focus-title">
                <span class="focus-lbl">当前焦点</span>
                <span class="focus-val" id="focusChapterName">第2章 决意复仇 · 2.1 夜色中的对话</span>
              </div>
              <button class="btn-edit-focus" id="btnEditFocus">
                <span class="btn-edit-icon"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg></span>
                <span class="btn-edit-text">编辑</span>
              </button>
            </div>
            
            <!-- Focus text editable box -->
            <div class="focus-text-wrapper">
              <p class="focus-text-content" id="focusTextContent">林晚在雨夜与顾沉再次相遇，她的眼神里藏着恨意，却仍无法掩饰那一丝动摇。</p>
              <textarea class="focus-text-textarea" id="focusTextTextarea" style="display: none;"></textarea>
            </div>
            
            <div class="focus-card-footer">
              <span class="focus-badge pink">情绪基调: <span id="focusMoodBadge">压抑、挣扎</span></span>
              <span class="focus-badge purple">冲突强度: <span id="focusConflictBadge">72%</span></span>
            </div>
          </div>

          <!-- Chat dialogue thread -->
          <div class="chat-thread-container" id="chatThread">
            
            <!-- Message: Agent initial suggestion -->
            <div class="chat-bubble agent-message">
              <div class="message-avatar agent"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="8.5" cy="16.5" r="1.5"></circle><circle cx="15.5" cy="16.5" r="1.5"></circle><path d="M6 7V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"></path><path d="M12 4v3"></path></svg></div>
              <div class="message-body">
                <p class="message-text">基于当前故事进展，我建议接下来的情节走向可以从以下三个方向发展，您更倾向于哪一个？</p>
                <span class="message-time">10:24</span>
                
                <!-- 3 Card choices -->
                <div class="branch-choices-grid">
                  <!-- Choice A -->
                  <div class="branch-choice-card" data-choice="A">
                    <div class="choice-letter">A</div>
                    <h4 class="choice-title">情感试探</h4>
                    <p class="choice-desc">林晚试图探底过去的态度，试图从他的反应中找到复仇的突破口。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>关系张力 ↑</li>
                        <li>复仇计划推进 +20%</li>
                        <li>情感动摇风险 +15%</li>
                      </ul>
                    </div>
                  </div>
                  <!-- Choice B -->
                  <div class="branch-choice-card" data-choice="B">
                    <div class="choice-letter">B</div>
                    <h4 class="choice-title">直接施压</h4>
                    <p class="choice-desc">林晚直接揭露过去的真相，给顾沉造成强烈的心理冲击。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>冲突强度 ↑↑</li>
                        <li>关系破裂风险 +30%</li>
                        <li>复仇计划推进 +35%</li>
                      </ul>
                    </div>
                  </div>
                  <!-- Choice C -->
                  <div class="branch-choice-card" data-choice="C">
                    <div class="choice-letter">C</div>
                    <h4 class="choice-title">暂时退让</h4>
                    <p class="choice-desc">林晚选择暂时隐藏真实意图，以退为进，等待更好的时机。</p>
                    <div class="choice-effects">
                      <span class="effect-header">可能影响:</span>
                      <ul>
                        <li>复仇计划推进 +10%</li>
                        <li>情感动摇风险 -10%</li>
                        <li>后续爆发力 ↑</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <p class="message-footer-note">您也可以提出新的方向或要求调整设定。</p>
              </div>
            </div>

            <!-- More bubbles dynamically appended here in script.js -->
            
          </div>

          <!-- Bottom Floating Input Area -->
          <div class="editor-input-area">
            <div class="input-panel-container">
              <textarea class="chat-textarea" id="chatInput" placeholder="输入您的指令，或直接描述您想要的情节发展..." rows="1"></textarea>
              <div class="input-panel-footer">
                <div class="input-actions-left">
                  <button class="input-action-btn" title="查看剧情历史">
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  </button>
                  <button class="input-action-btn" title="剧情画布">
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>
                  </button>
                  <div class="model-selector">
                    <span class="model-indicator-dot"></span>
                    <select class="model-select" id="modelSelect">
                      <option value="sonnet">Claude 3.5 Sonnet</option>
                      <option value="pro">Gemini 1.5 Pro</option>
                      <option value="gpt4o">GPT-4o</option>
                    </select>
                  </div>
                </div>
                <button class="btn-send-message" id="btnSendMessage" aria-label="发送">
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                </button>
              </div>
            </div>
          </div>
`);
})(window.StoryStudio);
