(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.layoutChunks.push(String.raw`                <option value="space">外星轨道 / 荒野废墟</option>
              </select>
            </div>

            <div class="setting-row">
              <label class="setting-label" for="storyStyleSelect">主题风格</label>
              <select class="setting-select" id="storyStyleSelect">
                <option value="dark_heavy">暗黑、虐恋、情感张力强烈</option>
                <option value="light_funny">欢脱、玩梗、反套路轻松</option>
                <option value="hard_core">冷酷、硬核、升级热血</option>
                <option value="thriller">诡谲、中式怪谈、烧脑悬疑</option>
              </select>
            </div>

            <div class="setting-row">
              <label class="setting-label" for="storyAudienceSelect">目标读者</label>
              <select class="setting-select" id="storyAudienceSelect">
                <option value="female_18_35">女性，18-35岁</option>
                <option value="male_16_30">男性，16-30岁</option>
                <option value="general">全年龄段大众读者</option>
              </select>
            </div>

            <h4 class="settings-section-title" style="margin-top:20px;">辅助伴写偏好</h4>
            <div class="pref-checkbox-group">
              <label class="pref-checkbox-label">
                <input type="checkbox" id="prefConflict" checked> 启用 AI 爆款冲突句式预测
              </label>
              <label class="pref-checkbox-label">
                <input type="checkbox" id="prefWordLimit" checked> 章节字数预警限制 (3000字)
              </label>
              <label class="pref-checkbox-label">
                <input type="checkbox" id="prefCharacterCheck"> 开启人设错乱实时红线检测
              </label>
            </div>

            <h4 class="settings-section-title" style="margin-top:20px;">界面主题设定</h4>
            <div class="theme-select-group" id="themeSelectGroup" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 20px; height: 36px; padding: 2px; display: flex; position: relative; gap: 2px; backdrop-filter: blur(10px); width: 270px; margin-top: 10px;">
              <button class="theme-btn active" data-theme="light" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth); white-space: nowrap; padding: 0 6px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>纸张</button>
              <button class="theme-btn" data-theme="purewhite" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth); white-space: nowrap; padding: 0 6px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px;"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>纯白</button>
              <button class="theme-btn" data-theme="nightblue" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth); white-space: nowrap; padding: 0 6px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>深蓝</button>
              <button class="theme-btn" data-theme="eyecare" style="flex: 1; border: none; background: transparent; font-family: inherit; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); position: relative; z-index: 2; cursor: pointer; transition: var(--transition-smooth); white-space: nowrap; padding: 0 6px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px;"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>护眼</button>
              <div class="capsule-slider" style="position: absolute; top: 2px; left: 2px; width: 65px; height: 30px; border-radius: 18px; background: var(--grad-primary); transition: var(--transition-bounce); z-index: 1;"></div>
            </div>
          </div>

          <!-- Right Column: Sliders, Theme, Keywords, Notes -->
          <div class="modal-column">
            <h4 class="settings-section-title">写作风格百分比</h4>
            
            <div class="slider-row">
              <div class="slider-info">
                <span class="slider-label">文笔风格</span>
                <span class="slider-val" id="valWritingStyle">80%</span>
              </div>
              <input type="range" class="style-slider" id="sliderWritingStyle" min="0" max="100" value="80">
            </div>

            <div class="slider-row">
              <div class="slider-info">
                <span class="slider-label">情感强度</span>
                <span class="slider-val" id="valEmotional">75%</span>
              </div>
              <input type="range" class="style-slider" id="sliderEmotional" min="0" max="100" value="75">
            </div>

            <div class="slider-row">
              <div class="slider-info">
                <span class="slider-label">节奏速度</span>
                <span class="slider-val" id="valPacing">40%</span>
              </div>
              <input type="range" class="style-slider" id="sliderPacing" min="0" max="100" value="40">
            </div>

            <div class="slider-row">
              <div class="slider-info">
                <span class="slider-label">描写比重</span>
                <span class="slider-val" id="valDescription">70%</span>
              </div>
              <input type="range" class="style-slider" id="sliderDescription" min="0" max="100" value="70">
            </div>

            <div class="slider-row">
              <div class="slider-info">
                <span class="slider-label">对话比重</span>
                <span class="slider-val" id="valDialogue">50%</span>
              </div>
              <input type="range" class="style-slider" id="sliderDialogue" min="0" max="100" value="50">
            </div>

            <h4 class="settings-section-title" style="margin-top:20px;">核心主题</h4>
            <div class="theme-textarea-wrapper">
              <textarea class="theme-textarea" id="coreThemeText" aria-label="输入核心主题" rows="2">爱与恨的交织，复仇与救赎的抉择，人性的复杂与挣扎。</textarea>
            </div>

            <h4 class="settings-section-title" style="margin-top:15px;">关键词</h4>
            <div class="keywords-list" id="modalKeywordsList">
              <span class="keyword-tag">重生 <span class="tag-remove">×</span></span>
              <span class="keyword-tag">复仇 <span class="tag-remove">×</span></span>
              <span class="keyword-tag">虐恋 <span class="tag-remove">×</span></span>
              <button class="btn-add-keyword" id="btnModalAddKeyword">+ 添加关键词</button>
            </div>

            <h4 class="settings-section-title" style="margin-top:15px;">全局备注</h4>
            <div class="notes-textarea-wrapper">
              <textarea class="notes-textarea" id="globalNotesText" aria-label="输入全局备注" placeholder="记录一些全局性的想法或设定..." rows="2"></textarea>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-modal-save" id="btnSaveSettings">确认并关闭</button>
      </div>
    </div>
  </div>

  <!-- Toast Notification System -->
  <div class="toast-container" id="toastContainer"></div>`);
})(window.StoryStudio);
