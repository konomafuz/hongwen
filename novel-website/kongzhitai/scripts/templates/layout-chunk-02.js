(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.layoutChunks.push(String.raw`</button>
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
          <button class="btn-share-project">分享</button>
          <!-- Collapsed state trigger button (only visible when collapsed) -->
          <button class="icon-btn-action studio-only" id="bodySidebarCollapsedTrigger" title="展开正文栏" style="display: none; background: rgba(139, 94, 60, 0.08); border-color: rgba(139, 94, 60, 0.2); color: var(--primary);">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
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

        <div class="workspace-view active home-only" id="viewHomepage">
          <section class="creation-hub" style="max-width: 820px; width: 100%; margin: 0 auto; flex-grow: 1; display: flex; flex-direction: column; justify-content: center; min-height: 420px; padding: 80px 0 20px 0; display:none;">
            <!-- 2. Welcome Section (Centered) -->
            <div class="welcome-section" style="margin-bottom: 28px; text-align: center;">
              <h2 class="welcome-title" style="font-size: 2.1rem; font-weight: 900; line-height: 1.3; letter-spacing: 0.5px; text-align: center; text-wrap: balance;">嘿，今天想写点什么故事呢？</h2>
              <h2 class="welcome-subtitle" style="font-size: 1.05rem; font-weight: 500; color: var(--text-muted); line-height: 1.5; margin-top: 10px; text-align: center; text-wrap: balance;">我可以帮你构思、创作、完善你的故事。</h2>
            </div>

            <!-- 1. Preference rows matching reference screenshot -->
            <div class="top-preference-panel" style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 24px; max-width: 780px; width: 100%; margin-left: auto; margin-right: auto; padding: 0 10px;">
              <!-- Audience row -->
              <div class="preference-row" style="display: flex; align-items: center; gap: 16px;">
                <span class="preference-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); min-width: 70px;">受众选择</span>
                <div class="gender-btn-group" id="genderToggleCapsule" data-active="female" style="display: flex; gap: 10px; position: relative;">
                  <button class="pref-btn gender-btn female-btn active" data-gender="female" style="display: flex; align-items: center; gap: 8px; padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-main); cursor: pointer; transition: all 0.2s ease;">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 12v9M9 17h6"/></svg>
                    女频
                  </button>
                  <button class="pref-btn gender-btn male-btn" data-gender="male" style="display: flex; align-items: center; gap: 8px; padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    男频
                  </button>
                </div>
              </div>
              
              <!-- Format row -->
              <div class="preference-row" style="display: flex; align-items: center; gap: 16px;">
                <span class="preference-label" style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); min-width: 70px;">创作形式</span>
                <div class="format-btn-group" id="formatSelectGroup" style="display: flex; gap: 10px; flex-wrap: wrap;">
                  <button class="pref-btn format-btn active" data-format="long" style="padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-main); cursor: pointer; transition: all 0.2s ease;">长篇小说</button>
                  <button class="pref-btn format-btn" data-format="short" style="padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">短篇小说</button>
                  <button class="pref-btn format-btn" data-format="script" style="padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">短剧剧本</button>
                  <button class="pref-btn format-btn" data-format="comic" style="padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">漫画脚本</button>
                  <button class="pref-btn format-btn" data-format="interactive" style="padding: 8px 18px; border: 1px solid var(--border-color); border-radius: 12px; background: var(--bg-card); font-size: 0.82rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s ease;">互动故事</button>
                </div>
              </div>
            </div>

            <!-- 3. Dialogue Input Box (Expanded/Glowing) -->
            <div class="input-container glowing-input-container" style="border-radius: 24px; padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; border: 1.5px solid var(--border-color); margin-bottom: 20px; max-width: 780px; width: 100%; margin-left: auto; margin-right: auto; position: relative; background: var(--bg-input); transition: all 0.3s ease;">
              <textarea class="inspiration-input" id="inspirationInput" aria-label="输入您的创作灵感或故事脑洞" placeholder="比如：“如果反派知道自己只是小说角色？”" rows="3" style="flex-grow: 1; border: none; outline: none; font-size: 0.98rem; font-family: inherit; color: var(--text-main); resize: none; min-height: 80px; line-height: 1.6; background: transparent;"></textarea>
              <div class="input-bottom-bar" style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                <div class="input-tools-left" style="display: flex; align-items: center; gap: 10px;">
                  <button class="tool-btn" type="button" aria-label="添加附件" style="background: none; border: none; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 6px; border-radius: 50%; transition: all 0.2s ease;"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg></button>
                  <button class="pref-btn ai-mode-btn" type="button" style="background: rgba(139, 94, 60, 0.08); border: 1px solid rgba(139, 94, 60, 0.2); color: var(--primary); cursor: pointer; display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 20px; font-size: 0.76rem; font-weight: 700; transition: all 0.2s ease;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    AI 推演模式 v
                  </button>
                </div>
                <button class="btn-send-inspiration" id="btnSendInspiration" aria-label="开始生成" style="width: 38px; height: 38px; border-radius: 50%; border: none; color: #fff; background: var(--grad-primary); display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 12px rgba(139, 94, 60, 0.2); transition: var(--transition-bounce); flex-shrink: 0;">
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"/></svg>
                </button>
              </div>
            </div>

            <!-- 4. Tags List with # Prefix (Center & Reference Layout) -->
            <div class="tags-container" style="display: flex; align-items: center; gap: 8px; width: 100%; max-width: 780px; margin-left: auto; margin-right: auto; margin-bottom: 24px; flex-wrap: wrap; padding: 0 10px;">
              <span class="tags-label" style="font-size: 0.82rem; font-weight: 700; color: var(--text-muted); display: flex; align-items: center; gap: 4px; margin-right: 4px;">
                <span class="fire-icon">🔥</span> 热门标签
              </span>
              <div class="tags-list" id="tagsList" style="display: flex; gap: 8px; flex-wrap: wrap;">
                <!-- Dynamically populated in script.js -->
              </div>
              <button class="btn-refresh-tags" id="btnRefreshTags" style="background: none; border: none; color: var(--text-muted); font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: var(--transition-smooth); padding: 4px 8px; border-radius: 6px;">
                <svg class="refresh-icon" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                换一批
              </button>
            </div>

            <!-- 5. Recommendations cards grid -->
            <div class="recommendations-section" style="max-width: 780px; width: 100%; margin-left: auto; margin-right: auto; padding: 0 10px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h4 class="section-title-accent" style="font-size: 0.88rem; font-weight: 700; color: var(--text-main); display: flex; align-items: center; gap: 6px; margin-bottom: 0;">
                  <span class="accent-emoji"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="gold" stroke="#d97706" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></span>
                  今日题材灵感精选
                </h4>
                <button class="btn-refresh-recs" id="btnRefreshRecs" style="background: none; border: none; color: var(--text-muted); font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: var(--transition-smooth); padding: 4px 8px; border-radius: 6px;">
                  <svg class="refresh-icon" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
                  换一批
                </button>
              </div>
              <div class="recommendations-grid" id="recGrid">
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
              <div class="message-avatar agent" style="background: var(--primary); color: #ffffff; font-size: 0.72rem; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 6px; width: 32px; height: 32px; flex-shrink: 0;">AI</div>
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
              <textarea class="chat-textarea" id="chatInput" aria-label="输入协同创作指令或情节描述" placeholder="输入您的指令，或直接描述您想要的情节发展..." rows="1"></textarea>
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
          </div>`);
})(window.StoryStudio);
