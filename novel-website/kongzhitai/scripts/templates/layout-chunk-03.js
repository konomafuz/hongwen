(function(SS){
  SS.layoutChunks = SS.layoutChunks || [];
  SS.layoutChunks.push(String.raw`
        </div>

        <!-- VIEW B: CHARACTERS LIST VIEW (左侧点击“角色”切换至此) -->
        <div class="workspace-view studio-only" id="viewCharacters">
          <div class="view-title-section">
            <h2 class="view-title">故事角色设定</h2>
            <p class="view-subtitle">本项目已录入的 6 个关键故事角色设定</p>
          </div>
          
          <div class="characters-grid" id="charactersGrid">
            <!-- Dynamically populated character cards matching romance/revenge theme -->
          </div>
        </div>

        <!-- VIEW C: WORLDVIEW SETTING VIEW (左侧点击“世界观”切换至此) -->
        <div class="workspace-view studio-only" id="viewWorldview">
          <div class="view-title-section">
            <h2 class="view-title">故事世界观设定</h2>
            <p class="view-subtitle">故事发生的基础舞台与核心规则设定</p>
          </div>
          
          <div class="worldview-layout">
            <div class="worldview-card">
              <h3 class="card-sec-title"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2C14.5 4.5 16 7.5 16 12C16 16.5 14.5 19.5 12 22C9.5 19.5 8 16.5 8 12C8 7.5 9.5 4.5 12 2Z"></path></svg> 势力阵营划分</h3>
              <div class="factions-list-container" id="viewFactionsContainer">
                <!-- Dynamically populated -->
              </div>
            </div>
            
            <div class="worldview-card" style="margin-top: 24px;">
              <h3 class="card-sec-title"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"></path></svg> 核心世界规则</h3>
              <ul class="rules-list" id="viewRulesContainer">
                <!-- Dynamically populated -->
              </ul>
            </div>
          </div>
        </div>

        <!-- VIEW D: CONFLICTS VIEW (左侧点击“冲突”切换至此) -->
        <div class="workspace-view studio-only" id="viewConflicts">
          <div class="view-title-section">
            <h2 class="view-title">大纲冲突事件</h2>
            <p class="view-subtitle">驱动主线剧情发展的主要矛盾点与剧烈冲突事件</p>
          </div>
          
          <div class="conflicts-list" id="conflictsContainer">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- VIEW E: EMOTIONS VIEW (左侧点击“情绪基调”切换至此) -->
        <div class="workspace-view studio-only" id="viewEmotions">
          <div class="view-title-section">
            <h2 class="view-title">故事心理与情绪基调</h2>
            <p class="view-subtitle">各章节中人物情感张力起伏与情绪曲线分布</p>
          </div>
          
          <div class="emotions-card" id="emotionsContainer">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- VIEW F: WORKFLOWS LIST VIEW -->
        <div class="workspace-view home-only" id="viewWorkflows">
          <div class="view-title-section">
            <h2 class="view-title">官方协同创作工作流</h2>
            <p class="view-subtitle">内置系统工作流定义的详细节点与配置项（支持自动分步创作）</p>
          </div>
          <div class="workflow-details-container" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; padding: 30px; box-shadow: var(--shadow-sm); backdrop-filter: var(--hw-blur); display: flex; flex-direction: column; gap: 24px;">
            <div style="display: flex; align-items: center; gap: 12px; border-bottom: 1.5px dashed var(--border-color); padding-bottom: 16px;">
              <span style="font-size: 1.8rem;">⚙️</span>
              <div>
                <h3 style="margin: 0; font-size: 1.15rem; color: var(--text-main);">官方标准写手工作流 (official_novel_v1)</h3>
                <span style="font-size: 0.76rem; color: var(--text-muted);">版本: v1.0.0 · 适用类型: 故事/小说/大纲与正文连贯创作</span>
              </div>
            </div>
            <div class="workflow-timeline" style="display: flex; flex-direction: column; gap: 18px; position: relative; padding-left: 20px; border-left: 2px solid var(--border-color);">
              <div class="workflow-stage" style="position: relative;">
                <span style="position: absolute; left: -28px; top: 0; width: 14px; height: 14px; border-radius: 50%; background: var(--primary); border: 3px solid var(--bg-neutral);"></span>
                <h4 style="margin: 0 0 6px; font-size: 0.9rem; color: var(--text-main);">第一步：核心设定 (Concept)</h4>
                <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">设定作品的世界观、故事简介、男女频受众及基础基调，建立故事底盘。</p>
              </div>
              <div class="workflow-stage" style="position: relative;">
                <span style="position: absolute; left: -28px; top: 0; width: 14px; height: 14px; border-radius: 50%; background: var(--primary); border: 3px solid var(--bg-neutral);"></span>
                <h4 style="margin: 0 0 6px; font-size: 0.9rem; color: var(--text-main);">第二步：角色构建 (Characters)</h4>
                <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">自定义或自动推演主角、反派及配角关系卡片，防止写作中途人设崩坏。</p>
              </div>
              <div class="workflow-stage" style="position: relative;">
                <span style="position: absolute; left: -28px; top: 0; width: 14px; height: 14px; border-radius: 50%; background: var(--primary); border: 3px solid var(--bg-neutral);"></span>
                <h4 style="margin: 0 0 6px; font-size: 0.9rem; color: var(--text-main);">第三步：卷分大纲 (Outline)</h4>
                <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">构建故事冲突曲线，自动细化黄金三章及全书章节的结构大纲。</p>
              </div>
              <div class="workflow-stage" style="position: relative;">
                <span style="position: absolute; left: -28px; top: 0; width: 14px; height: 14px; border-radius: 50%; background: var(--primary); border: 3px solid var(--bg-neutral);"></span>
                <h4 style="margin: 0 0 6px; font-size: 0.9rem; color: var(--text-main);">第四步：联想细纲 (Section Outlines)</h4>
                <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">针对每一小节的细节行动、环境烘托、悬念和爆点进行行级细纲拆解。</p>
              </div>
              <div class="workflow-stage" style="position: relative;">
                <span style="position: absolute; left: -28px; top: 0; width: 14px; height: 14px; border-radius: 50%; background: var(--primary); border: 3px solid var(--bg-neutral);"></span>
                <h4 style="margin: 0 0 6px; font-size: 0.9rem; color: var(--text-main);">第五步：智能续写 (Co-Writing & Review)</h4>
                <p style="margin: 0; font-size: 0.78rem; color: var(--text-muted);">结合上下文和语感词库，由 AI 推进生成去 AI 痕迹的流畅正文稿件。</p>
              </div>
            </div>
          </div>
        </div>

        <!-- VIEW G: RECYCLE BIN VIEW -->
        <div class="workspace-view home-only" id="viewTrash">
          <div class="view-title-section">
            <h2 class="view-title">项目回收站</h2>
            <p class="view-subtitle">管理您已移入回收站的项目，支持随时恢复或彻底删除</p>
          </div>
          <div class="trash-list-container" id="trashListContainer" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 16px; padding: 24px; box-shadow: var(--shadow-sm); min-height: 240px; display: flex; flex-direction: column; gap: 12px; backdrop-filter: var(--hw-blur);">
            <!-- 动态加载已删除项目 -->
          </div>
        </div>

      </div>
    </main>

    <!-- 3. RIGHT PANEL (右侧项目设置) -->
    <aside class="sidebar-right">
      <!-- Right sidebar Homepage view -->
      <div class="sidebar-right-home home-only" id="sidebarRightHome" style="width: 100%; display: flex; flex-direction: column; padding: 0 4px;">
        <!-- Squares Scrolling Image Notification Bar (方形滚动图片通知栏) -->
        <div class="square-carousel" style="width: 100%; aspect-ratio: 1/1; border-radius: 16px; overflow: hidden; position: relative; border: 1px solid var(--border-color); box-shadow: var(--shadow-md); margin-bottom: 20px;">
          <div class="carousel-track" style="display: flex; width: 300%; height: 100%; transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);">
            <!-- Slide 1 -->
            <div class="carousel-slide" style="width: 33.333%; height: 100%; background: var(--grad-slide1); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; position: relative; box-sizing: border-box;">
              <div style="font-size: 0.65rem; background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 12px; align-self: flex-start; font-weight: 700; backdrop-filter: blur(5px); display: flex; align-items: center; gap: 4px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C12 2 8 7 8 11C8 15.42 10.23 17 12 17C13.77 17 16 15.42 16 11C16 7 12 2 12 2Z"></path><path d="M12 22C14 22 16 19 16 17C16 15 14 13 12 13C10 13 8 15 8 17C8 19 10 22 12 22Z"></path></svg> 热门活动</div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <h4 style="font-size: 1.05rem; font-weight: 900; line-height: 1.3; margin: 0;">AI 写作训练营 · 第一期</h4>
                <p style="font-size: 0.72rem; opacity: 0.9; line-height: 1.4; margin: 0;">手把手带你用 萤火写作 创作百万字爆款小说，优秀学员直签年薪！</p>
              </div>
            </div>
            <!-- Slide 2 -->
            <div class="carousel-slide" style="width: 33.333%; height: 100%; background: var(--grad-slide2); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; position: relative; box-sizing: border-box;">
              <div style="font-size: 0.65rem; background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 12px; align-self: flex-start; font-weight: 700; backdrop-filter: blur(5px); display: flex; align-items: center; gap: 4px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2Z"></path></svg> 功能上新</div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <h4 style="font-size: 1.05rem; font-weight: 900; line-height: 1.3; margin: 0;">全新自动化工作流上线</h4>
                <p style="font-size: 0.72rem; opacity: 0.9; line-height: 1.4; margin: 0;">一键配置角色关系矩阵，AI 自动根据大纲自动生成上万字正文段落！</p>
              </div>
            </div>
            <!-- Slide 3 -->
            <div class="carousel-slide" style="width: 33.333%; height: 100%; background: var(--grad-slide3); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; position: relative; box-sizing: border-box;">
              <div style="font-size: 0.65rem; background: rgba(255,255,255,0.2); padding: 4px 8px; border-radius: 12px; align-self: flex-start; font-weight: 700; backdrop-filter: blur(5px); display: flex; align-items: center; gap: 4px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5C3.95 9 3.475 9.196 3.148 9.525C2.821 9.854 2.625 10.329 2.625 10.875V13.5H5.25H6V9Z"></path><path d="M18 9H19.5C20.05 9 20.525 9.196 20.852 9.525C21.179 9.854 21.375 10.329 21.375 10.875V13.5H18.75H18V9Z"></path><path d="M18 13.5H18.75V16.5C18.75 17.05 18.554 17.525 18.225 17.852C17.896 18.179 17.421 18.375 16.875 18.375H15.75L15 21H9L8.25 18.375H7.125C6.575 18.375 6.1 18.179 5.772 17.852C5.443 17.525 5.25 17.05 5.25 16.5V13.5H6V16.5H8.25L9 19H15L15.75 16.5H18V13.5Z"></path><path d="M12 3L8.25 5.625V9.75H15.75V5.625L12 3Z"></path></svg> 征文大赛</div>
              <div style="display: flex; flex-direction: column; gap: 8px;">
                <h4 style="font-size: 1.05rem; font-weight: 900; line-height: 1.3; margin: 0;">“墨语杯”科幻征文开启</h4>
                <p style="font-size: 0.72rem; opacity: 0.9; line-height: 1.4; margin: 0;">瓜分十万现金奖池，入选作品将获得出版及有声书开发权，快来投稿！</p>
              </div>
            </div>
          </div>
          <!-- Indicators -->
          <div class="carousel-indicators" style="position: absolute; bottom: 12px; left: 0; right: 0; display: flex; justify-content: center; gap: 6px; z-index: 10;">
            <span class="indicator-dot active" style="width: 16px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.9); transition: var(--transition-smooth);"></span>
            <span class="indicator-dot" style="width: 6px; height: 6px; border-radius: 50%; background: rgba(255, 255, 255, 0.4); transition: var(--transition-smooth);"></span>
            <span class="indicator-dot" style="width: 6px; height: 6px; border-radius: 50%; background: rgba(255, 255, 255, 0.4); transition: var(--transition-smooth);"></span>
          </div>
        </div>
        <div class="sidebar-right-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding: 4px 0;">
          <h4 class="trending-header-title" style="font-size: 0.88rem; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 6px;">
            <span class="trending-fire" style="color: #f43f5e; display: inline-flex;" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c0 0-4 4.5-4 8.5C8 14.9 10 16.5 12 16.5s4-1.6 4-6c0-4-4-8.5-4-8.5zm0 11.5c-1.1 0-2-1-2-2.5s2-3.5 2-3.5 2 2 2 3.5-1 2.5-2 2.5z"/></svg>
            </span>
            今日热门创作脑洞
          </h4>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button class="btn-refresh-trending" id="btnRefreshTrending" style="background: none; border: none; color: var(--text-muted); font-size: 0.75rem; font-weight: 600; display: flex; align-items: center; gap: 4px; cursor: pointer; transition: var(--transition-smooth); padding: 4px 8px; border-radius: 6px;">
              <svg class="refresh-icon" aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
              换一批
            </button>
            <span class="trending-time-badge" style="font-size: 0.65rem; font-weight: 700; color: #f43f5e; background-color: rgba(244, 63, 94, 0.08); padding: 2px 6px; border-radius: 4px;">实时更新</span>
          </div>
        </div>
        <div class="trending-list" id="trendingList" style="display: flex; flex-direction: column; gap: 8px;">
          <!-- Dynamically populated in script.js -->
        </div>
      </div>

      <!-- Right sidebar Studio view (正文内容查看器 - 可折叠) -->
      <div class="sidebar-right-studio studio-only" id="sidebarRightStudio" style="height: 100%; display: flex; flex-direction: column; width: 100%;">
        <!-- Header with toggle button -->
        <div class="body-sidebar-header">
          <h3 class="body-sidebar-title">正文内容</h3>
          <button class="body-sidebar-toggle" id="bodySidebarToggle" aria-label="收起/展开正文栏">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

        <!-- Source tabs -->
        <div class="body-source-tabs" id="bodySourceTabs">
          <button class="body-source-tab active" data-source-tab="outline">大纲原文</button>
          <button class="body-source-tab" data-source-tab="body">正文原文</button>
        </div>

        <!-- Outline source panel -->
        <div class="body-source-pane active" id="paneOutlineSource">
          <div class="body-scroll-content">
            <div class="body-content-container">
              <h4 class="body-chapter-title" id="outlineSourceTitle">第2章 决意复仇</h4>
              <div class="body-text-content" id="outlineSourceContent" style="font-size: 0.95rem; line-height: 1.8; color: var(--text-main);">
<!-- Populated dynamically via JS -->
              </div>
            </div>
          </div>
        </div>

        <!-- Body source panel -->
        <div class="body-source-pane" id="paneBodySource">
          <div class="body-scroll-content">
            <div class="body-content-container">
              <h4 class="body-chapter-title" id="bodySourceTitle">第2章 决意复仇</h4>
              <div class="body-text-content" id="bodySourceContent">
<!-- Populated dynamically via JS - 示例内容 -->
<p class="reader-paragraph">夜色沉沉，城市的霓虹在雨幕中晕染开一片迷离的光。林晚站在酒店房间的落地窗前，手中握着一杯已经微凉的咖啡，眼神却锐利得像一把刀。</p>
<p class="reader-paragraph">重生回来已经三天了。三天前，她还是那个被丈夫和继妹联手背叛，最终惨死在车祸中的可怜虫。而现在，她回来了，回到了一切悲剧开始之前。</p>
<p class="reader-paragraph">"咚咚咚——"敲门声响起。</p>
<p class="reader-paragraph">林晚深吸一口气，调整好表情，转身开门。门外站着的是她的丈夫顾晏辰，以及她的继妹林柔柔。</p>
<p class="reader-paragraph">"姐姐，你怎么一个人站在窗前发呆呀？"林柔柔故作天真地问道，眼神却在房间里四处打量。</p>
<p class="reader-paragraph">顾晏辰的目光落在林晚脸上，带着几分不易察觉的探究："晚晚，你这几天看起来有些不一样。"</p>
<p class="reader-paragraph">林晚在心中冷笑。不一样？当然不一样了。经历过那样的背叛和死亡，她怎么可能还是原来那个愚蠢又天真的林晚？</p>
<p class="reader-paragraph">"没什么，"林晚淡淡一笑，侧身让他们进来，"只是在想一些事情。"</p>
<p class="reader-paragraph">顾晏辰和林柔柔走进房间，林柔柔立刻故作亲昵地挽住顾晏辰的胳膊，那副姿态看得林晚心中作呕。</p>
<p class="reader-paragraph">这一世，她不会再让任何人摆布她的人生。顾晏辰，林柔柔，你们欠我的，我会一点一点，全部讨回来！</p>
<p class="reader-paragraph">正当林晚在心中谋划时，顾晏辰突然开口说道："晚晚，关于公司股权的事，我想和你商量一下……"</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </aside>
    </div>

  <!-- Left Sidebar floating expand trigger (only visible when collapsed) -->
  <button class="left-sidebar-collapsed-trigger studio-only" id="leftSidebarCollapsedTrigger" aria-label="展开左侧导航栏" style="display: none;">
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
  </button>

  <!-- Sidebar mobile backdrop overlay -->
  <div class="sidebar-backdrop" id="sidebarBackdrop"></div>

  <!-- Workspace Settings Popover Modal -->
  <div class="modal-backdrop" id="workspaceSettingsModal">
    <div class="modal-card">
      <div class="modal-header">
        <h3 class="modal-title"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 6px;"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg> 项目全局创作设定</h3>
        <button class="modal-close-btn" id="btnSettingsClose">✕</button>
      </div>
      <div class="modal-body">
        <div class="modal-grid">
          <!-- Left Column: Story Base Settings -->
          <div class="modal-column">
            <h4 class="settings-section-title">故事基础设定</h4>
            
            <div class="setting-row">
              <label class="setting-label" for="storyGenreSelect">故事类型</label>
              <select class="setting-select" id="storyGenreSelect">
                <option value="romance_revenge">现代言情 · 复仇</option>
                <option value="scifi_wasteland">科幻未来 · 废土</option>
                <option value="xianxia_system">东方仙侠 · 系统</option>
                <option value="suspense_folk">中式悬疑 · 民俗</option>
              </select>
            </div>
            
            <div class="setting-row">
              <label class="setting-label" for="storyPOVSelect">故事视角</label>
              <select class="setting-select" id="storyPOVSelect">
                <option value="third_limited">第三人称 · 限定视角</option>
                <option value="third_omnipotent">第三人称 · 全知视角</option>
                <option value="first_pov">第一人称 · 主角视角</option>
              </select>
            </div>
            
            <div class="setting-row">
              <label class="setting-label" for="storyTimeSelect">时间背景</label>
              <select class="setting-select" id="storyTimeSelect">
                <option value="modern">现代</option>
                <option value="cyberpunk">未来 / 赛博朋克</option>
                <option value="ancient">古代架空</option>
                <option value="wasteland_time">废土纪元</option>
              </select>
            </div>

            <div class="setting-row">
              <label class="setting-label" for="storySpaceSelect">地点背景</label>
              <select class="setting-select" id="storySpaceSelect">
                <option value="city">国内 · 都市</option>
                <option value="sect">仙山 / 荒原宗门</option>`);
})(window.StoryStudio);
