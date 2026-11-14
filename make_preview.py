import json

with open(r'c:\Mahi\RA work\bangla-scam-study\src\data\stimuli.json', encoding='utf-8') as f:
    stimuli = json.load(f)

stimuli_js = json.dumps(stimuli, ensure_ascii=False)

html_template = """<!DOCTYPE html>
<html lang="bn" translate="no" class="notranslate">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="google" content="notranslate">
  <title>Understanding Bangla Scam Warnings | Middle-Ground HCI Experiment</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 0;
    }
    .proto-controls {
      width: 100%;
      background: #0f172a;
      color: #e2e8f0;
      padding: 8px 16px;
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      z-index: 999;
      font-family: 'Inter', sans-serif;
    }
    .proto-controls select, .proto-controls button {
      background: #1e293b;
      color: white;
      border: 1px solid #334155;
      padding: 5px 10px;
      border-radius: 6px;
      font-size: 11.5px;
      cursor: pointer;
    }
    .experiment-container {
      width: 100%;
      max-width: 420px;
      min-height: 100vh;
      background: #ffffff;
      position: relative;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
    }
    @media (min-width: 600px) {
      body { padding: 24px 0; }
      .experiment-container {
        min-height: 800px;
        border-radius: 28px;
        overflow: hidden;
        border: 8px solid #1e293b;
        box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25);
      }
    }
    .top-bar {
      background: #075E54;
      color: white;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    }
    .top-bar-sender-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .sender-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 15px;
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.3);
      flex-shrink: 0;
    }
    .sender-text-info {
      display: flex;
      flex-direction: column;
    }
    .sender-name {
      font-size: 15px;
      font-weight: 600;
      line-height: 1.2;
    }
    .sender-substatus {
      font-size: 11px;
      opacity: 0.85;
      margin-top: 2px;
    }
    .top-bar .timestamp {
      font-size: 12px;
      opacity: 0.85;
      font-weight: 500;
    }
    .progress-bar-wrap {
      background: #e2e8f0;
      height: 4px;
      width: 100%;
    }
    .progress-bar-fill {
      background: #10b981;
      height: 100%;
      transition: width 0.3s ease;
    }
    .progress-meta-text {
      display: flex;
      justify-content: space-between;
      padding: 6px 16px;
      font-size: 12px;
      color: #64748b;
      background: #f8fafc;
      border-bottom: 1px solid #f1f5f9;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      font-weight: 500;
    }
    .scenario-context-card {
      margin: 12px 16px 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 14px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    }
    .scenario-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11.5px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .scenario-body-text {
      font-size: 13.5px;
      line-height: 1.6;
      color: #334155;
    }
    .warning-banner {
      background: #FFF3CD;
      border: 1px solid #FFEEBA;
      border-radius: 12px;
      padding: 12px 14px;
      margin: 0 16px 12px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      font-size: 13.5px;
      line-height: 1.6;
      color: #856404;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      animation: fadeIn 0.25s ease-out;
    }
    .warning-icon {
      font-size: 15px;
      line-height: 1.2;
      margin-top: 1px;
      flex-shrink: 0;
    }
    .warning-content {
      flex: 1;
    }
    .sms-bubble-container {
      padding: 0 16px 14px;
    }
    .sms-bubble {
      background: #DCF8C6;
      border-radius: 0 16px 16px 16px;
      padding: 14px 16px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      font-size: 14.5px;
      line-height: 1.7;
      color: #0f172a;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
      word-wrap: break-word;
      animation: fadeIn 0.25s ease-out;
    }
    .sms-bubble-sender-meta {
      font-size: 11px;
      color: #475569;
      margin-bottom: 6px;
      font-weight: 600;
    }
    .decision-prompt-label {
      padding: 0 16px 8px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
    }
    .action-cards-container {
      padding: 0 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .action-card {
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 14px 16px;
      text-align: left;
      cursor: pointer;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      transition: all 0.15s ease;
      user-select: none;
      display: flex;
      align-items: center;
      gap: 12px;
      color: #1e293b;
      position: relative;
    }
    .action-card-number {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #f1f5f9;
      color: #475569;
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      border: 1px solid #cbd5e1;
      transition: all 0.15s;
    }
    .action-card-text {
      font-size: 14.5px;
      font-weight: 600;
      line-height: 1.4;
      flex: 1;
    }
    .action-card:hover:not(:disabled) {
      border-color: #94a3b8;
      background: #f8fafc;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
    }
    .action-card:hover:not(:disabled) .action-card-number {
      background: #e2e8f0;
      color: #0f172a;
    }
    .action-card.selected {
      border-color: #2563eb;
      background: #eff6ff;
      color: #1d4ed8;
    }
    .action-card.selected .action-card-number {
      background: #2563eb;
      color: #ffffff;
      border-color: #2563eb;
    }
    .action-card:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
    .stage-content {
      padding: 24px 20px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    .stage-title {
      font-size: 21px;
      color: #075E54;
      margin-bottom: 8px;
      font-weight: 700;
    }
    .stage-subtitle {
      font-size: 14px;
      color: #64748b;
      margin-bottom: 18px;
      font-weight: 500;
      line-height: 1.5;
    }
    .form-group {
      margin-bottom: 16px;
    }
    .form-group label {
      display: block;
      font-size: 13.5px;
      font-weight: 600;
      color: #334155;
      margin-bottom: 6px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
    }
    .form-group select, .form-group textarea, .form-group input {
      width: 100%;
      padding: 11px 13px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      font-size: 14px;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .btn-primary {
      background: #075E54;
      color: #ffffff;
      border: none;
      padding: 14px 20px;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      width: 100%;
      font-family: 'Hind Siliguri', 'Noto Sans Bengali', sans-serif;
      transition: all 0.2s;
    }
    .btn-primary:hover:not(:disabled) {
      background: #064E46;
    }
    .rating-group {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin: 12px 0;
    }
    .rating-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid #cbd5e1;
      background: white;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
    }
    .rating-btn.active {
      border-color: #075E54;
      background: #075E54;
      color: white;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body class="notranslate" translate="no">

  <div class="proto-controls notranslate" translate="no">
    <div>
      <strong>🔬 Middle-Ground Design:</strong>
      <select id="cond-selector" onchange="switchCondition(this.value)">
        <option value="Condition_A">Condition A (সাধারণ সতর্কতা)</option>
        <option value="Condition_B" selected>Condition B (কারণসহ করণীয়)</option>
      </select>
    </div>
    <div style="display:flex; gap:6px;">
      <button onclick="jumpToStage('stage-consent')">1. Consent</button>
      <button onclick="jumpToStage('stage-practice')">2. Practice</button>
      <button onclick="jumpToStage('stage-testing')">3. 24 Trials</button>
      <button onclick="jumpToStage('stage-feedback')">4. Feedback</button>
      <button onclick="jumpToStage('stage-debrief')">5. Debrief</button>
      <button onclick="exportLocalCSV()" style="background:#10b981;">📥 Export CSV</button>
    </div>
  </div>

  <div class="experiment-container notranslate" translate="no">
    
    <!-- STAGE 1: CONSENT -->
    <div id="stage-consent" class="stage-content">
      <h1 class="stage-title">📋 গবেষণায় স্বাগতম</h1>
      <h2 class="stage-subtitle">Understanding Bangla Scam Warnings • HCI Study</h2>

      <div style="background:#f8fafc; border-radius:12px; padding:14px 16px; margin-bottom:16px; border:1px solid #e2e8f0; font-size:13.5px; line-height:1.65; color:#334155;">
        এই গবেষণায় আপনাকে কিছু বাস্তবধর্মী বাংলা SMS মেসেজ এবং প্রাসঙ্গিক প্রেক্ষাপট দেখানো হবে। 
        প্রতিটি মেসেজ পড়ে স্বাভাবিকভাবে সিদ্ধান্ত নিন আপনি বাস্তবে কী করতেন।
      </div>

      <div style="background:#fff3cd; border:1px solid #ffeeba; border-radius:12px; padding:12px 14px; margin-bottom:18px; font-size:12.5px; color:#856404; line-height:1.6;">
        ⚠️ <strong>নিরাপত্তা নিশ্চয়তা:</strong> সমস্ত বার্তা, লিংক ও নম্বর কাল্পনিক। কোনো অর্থ লেনদেন বা ব্যক্তিগত তথ্য সংগ্রহ হবে না।
      </div>

      <div class="form-group">
        <label>শিক্ষাবর্ষ (Academic Year)</label>
        <select id="demo-year">
          <option value="Year 1">Year 1 (প্রথম বর্ষ)</option>
          <option value="Year 2">Year 2 (দ্বিতীয় বর্ষ)</option>
          <option value="Year 3" selected>Year 3 (তৃতীয় বর্ষ)</option>
          <option value="Year 4">Year 4 (চতুর্থ বর্ষ)</option>
          <option value="Masters">Masters</option>
        </select>
      </div>

      <div class="form-group">
        <label>বিভাগ (Department)</label>
        <select id="demo-dept">
          <option value="CSE" selected>CSE</option>
          <option value="ICE">ICE</option>
          <option value="EEE">EEE</option>
          <option value="BBA">BBA</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div class="form-group">
        <label>MFS (বিকাশ/নগদ/রকেট) ব্যবহারের হার</label>
        <select id="demo-mfs">
          <option value="Daily" selected>প্রতিদিন (Daily)</option>
          <option value="Weekly">সপ্তাহে কয়েকবার (Weekly)</option>
          <option value="Monthly">মাসে কয়েকবার (Monthly)</option>
        </select>
      </div>

      <div class="form-group">
        <label>পূর্বে কি প্রতারণামূলক SMS পেয়েছেন?</label>
        <select id="demo-scam">
          <option value="Yes_recognized_it" selected>হ্যাঁ, কিন্তু বুঝতে পেরেছিলাম</option>
          <option value="Yes_fell_for_it">হ্যাঁ, এবং প্রতারিত হয়েছিলাম</option>
          <option value="No">না, কখনো পাইনি</option>
        </select>
      </div>

      <button class="btn-primary" onclick="startExperiment()" style="margin-top:10px;">সম্মতি দিন এবং শুরু করুন ➜</button>
    </div>

    <!-- STAGE 2 & 3: TRIAL VIEW -->
    <div id="stage-trials" style="display:none; flex:1; flex-direction:column;">
      <div class="top-bar">
        <div class="top-bar-sender-group">
          <div class="sender-avatar" id="ui-avatar">E</div>
          <div class="sender-text-info">
            <span class="sender-name" id="ui-sender">EWU Scholarship</span>
            <span class="sender-substatus">এসএমএস বিজ্ঞপ্তি</span>
          </div>
        </div>
        <span class="timestamp" id="ui-time">11:15 AM</span>
      </div>

      <div class="progress-bar-wrap">
        <div class="progress-bar-fill" id="ui-progress-fill" style="width: 4%;"></div>
      </div>
      <div class="progress-meta-text">
        <span id="ui-progress-text">বার্তা ১ / ২৪</span>
        <span id="ui-progress-percent">৪% সম্পন্ন</span>
      </div>

      <!-- Layer 1: Scenario Context Card -->
      <div class="scenario-context-card" id="ui-scenario">
        <div class="scenario-badge">
          <span>📌 আপনার বর্তমান পরিস্থিতি:</span>
        </div>
        <div class="scenario-body-text" id="ui-scenario-text"></div>
      </div>

      <!-- Layer 2: Warning Banner -->
      <div class="warning-banner" id="ui-warning" style="display:none;">
        <span class="warning-icon">⚠️</span>
        <div class="warning-content" id="ui-warning-text"></div>
      </div>

      <!-- Layer 3: Native SMS Message Bubble -->
      <div class="sms-bubble-container">
        <div class="sms-bubble">
          <div class="sms-bubble-sender-meta" id="ui-bubble-meta">EWU • 11:15 AM</div>
          <div id="ui-sms-text"></div>
        </div>
      </div>

      <div style="flex:1;"></div>

      <div class="decision-prompt-label">
        আপনি এই মেসেজটি পেলে কী করতেন?
      </div>

      <!-- 3 Tactile Neutral Action Cards -->
      <div class="action-cards-container">
        <button class="action-card" onclick="recordChoice('Proceed')">
          <div class="action-card-number">১</div>
          <div class="action-card-text">লিংকে প্রবেশ করব</div>
        </button>

        <button class="action-card" onclick="recordChoice('Verify')">
          <div class="action-card-number">২</div>
          <div class="action-card-text">অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব</div>
        </button>

        <button class="action-card" onclick="recordChoice('Ignore')">
          <div class="action-card-number">৩</div>
          <div class="action-card-text">বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব</div>
        </button>
      </div>
    </div>

    <!-- STAGE 4: FEEDBACK -->
    <div id="stage-feedback" class="stage-content" style="display:none;">
      <h2 class="stage-title">📝 মতামত ও মূল্যায়ন</h2>
      <p class="stage-subtitle">২৪টি বার্তা সম্পন্ন হয়েছে। আপনার মূল্যবান প্রতিক্রিয়া জানান।</p>

      <div class="form-group" style="background:#f8fafc; padding:16px; border-radius:12px; border:1px solid #e2e8f0;">
        <label>১. প্রদর্শিত সতর্কবার্তা ও তথ্যসমূহ আপনার সিদ্ধান্ত নিতে কতটা সহায়ক ছিল?</label>
        <div class="rating-group">
          <button type="button" class="rating-btn" onclick="setRating(1)">১</button>
          <button type="button" class="rating-btn" onclick="setRating(2)">২</button>
          <button type="button" class="rating-btn" onclick="setRating(3)">৩</button>
          <button type="button" class="rating-btn active" onclick="setRating(4)">৪</button>
          <button type="button" class="rating-btn" onclick="setRating(5)">৫</button>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#64748b;">
          <span>১ = একদমই সহায়ক নয়</span>
          <span>৫ = অত্যন্ত সহায়ক</span>
        </div>
      </div>

      <div class="form-group">
        <label>২. সিদ্ধান্ত নিতে কোন বিষয়টি সবচেয়ে বেশি সাহায্য করেছিল?</label>
        <textarea id="fb-helped" rows="2" placeholder="যেমন: সতর্কবার্তার কারণ, প্রেক্ষাপটের পরিস্থিতি, ইত্যাদি"></textarea>
      </div>

      <div class="form-group">
        <label>৩. কোনো বার্তা বা প্রেক্ষাপট কি বিভ্রান্তিকর মনে হয়েছিল?</label>
        <textarea id="fb-confusing" rows="2" placeholder="(ঐচ্ছিক)"></textarea>
      </div>

      <div class="form-group">
        <label>৪. কোনো সতর্কবার্তার সাথে কি আপনার দ্বিমত ছিল?</label>
        <textarea id="fb-disagree" rows="2" placeholder="(ঐচ্ছিক)"></textarea>
      </div>

      <button class="btn-primary" onclick="finishFeedback()">জমা দিন এবং সমাপ্তি দেখুন ➜</button>
    </div>

    <!-- STAGE 5: DEBRIEF -->
    <div id="stage-debrief" class="stage-content" style="display:none;">
      <div style="text-align:center; font-size:44px; margin-bottom:8px;">🎉</div>
      <h1 class="stage-title" style="text-align:center; font-size:20px;">অংশগ্রহণের জন্য আন্তরিক ধন্যবাদ!</h1>
      <p class="stage-subtitle" style="text-align:center;">আপনার প্রতিক্রিয়া বাংলা সাইবার নিরাপত্তা গবেষণায় সরাসরি ভূমিকা রাখবে।</p>

      <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:14px; padding:14px; text-align:center; margin-bottom:16px;">
        <span style="font-size:11px; color:#065f46; font-weight:700; display:block;">অনন্য সমাপ্তি কোড</span>
        <div style="font-size:18px; font-weight:700; color:#047857; letter-spacing:2px; margin:4px 0;" id="debrief-code">
          EWU-HCI-001-A7F2
        </div>
      </div>

      <div style="background:#fffbeb; border:1px solid #fef3c7; border-radius:12px; padding:14px; font-size:12.5px; color:#78350f; line-height:1.6; margin-bottom:16px;">
        🛡️ <strong>মনে রাখুন:</strong> কোনো স্কলারশিপে প্রসেসিং ফি চাওয়া হয় না, গুগল ফর্মে কখনো NID/OTP দেবেন না এবং সন্দেহ হলে সরাসরি অফিসিয়াল হটলাইনে যাচাই করুন।
      </div>

      <button class="btn-primary" onclick="exportLocalCSV()" style="background:#10b981; margin-bottom:8px;">
        📥 গবেষণার CSV ফাইল ডাউনলোড করুন
      </button>

      <button class="btn-primary" onclick="resetExperiment()" style="background:#475569;">
        🔄 পুনরায় শুরু করুন
      </button>
    </div>

  </div>

  <script>
    const masterStimuli = STIMULI_DATA_PLACEHOLDER;

    const toBangla = (n) => {
      const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
      return String(n).replace(/[0-9]/g, (d) => digits[d]);
    };

    let currentCondition = 'Condition_B';
    let currentParticipantId = 'PID-001';
    let isPractice = true;
    let practiceList = masterStimuli.filter(s => s.is_practice);
    let experimentalList = masterStimuli.filter(s => !s.is_practice);
    let activeQueue = [];
    let currentIndex = 0;
    let trialStartTime = performance.now();
    let recordedTrials = [];

    function switchCondition(cond) {
      currentCondition = cond;
      updateTrialUI();
    }

    function jumpToStage(stageId) {
      ['stage-consent', 'stage-trials', 'stage-feedback', 'stage-debrief'].forEach(id => {
        document.getElementById(id).style.display = (id === stageId || (stageId === 'stage-practice' && id === 'stage-trials') || (stageId === 'stage-testing' && id === 'stage-trials')) ? 'flex' : 'none';
      });
      if (stageId === 'stage-practice') {
        isPractice = true;
        activeQueue = [...practiceList];
        currentIndex = 0;
        updateTrialUI();
      } else if (stageId === 'stage-testing') {
        isPractice = false;
        activeQueue = [...experimentalList];
        currentIndex = 0;
        updateTrialUI();
      }
    }

    function startExperiment() {
      currentParticipantId = 'PID-' + String(Math.floor(Math.random() * 900) + 100);
      isPractice = true;
      activeQueue = [...practiceList];
      currentIndex = 0;
      recordedTrials = [];
      jumpToStage('stage-practice');
    }

    function updateTrialUI() {
      if (!activeQueue || activeQueue.length === 0) return;
      const cur = activeQueue[currentIndex];
      if (!cur) return;

      const avatar = (cur.sender_header || 'M').trim().charAt(0).toUpperCase();
      document.getElementById('ui-avatar').textContent = avatar;
      document.getElementById('ui-sender').textContent = cur.sender_header;
      document.getElementById('ui-time').textContent = cur.display_timestamp;
      document.getElementById('ui-bubble-meta').textContent = cur.sender_header + ' • ' + cur.display_timestamp;
      document.getElementById('ui-sms-text').textContent = cur.sms_text;

      // Layer 1: Scenario Context Card
      const scenBox = document.getElementById('ui-scenario');
      if (cur.scenario_context && cur.scenario_context.trim().length > 0) {
        scenBox.style.display = 'block';
        document.getElementById('ui-scenario-text').textContent = cur.scenario_context;
      } else {
        scenBox.style.display = 'none';
      }

      // Layer 2: Warning Banner
      const warnBox = document.getElementById('ui-warning');
      if (cur.warning_present) {
        warnBox.style.display = 'flex';
        const wText = currentCondition === 'Condition_A' 
          ? 'বার্তাটি সন্দেহজনক হতে পারে। কোনো পদক্ষেপ নেওয়ার আগে ভালোভাবে যাচাই করুন।' 
          : cur.condition_b_warning;
        document.getElementById('ui-warning-text').textContent = wText;
      } else {
        warnBox.style.display = 'none';
      }

      // Progress Tracker in true Bangla numerals
      const total = activeQueue.length;
      const progressPercent = Math.round(((currentIndex + 1) / total) * 100);
      document.getElementById('ui-progress-fill').style.width = progressPercent + '%';
      document.getElementById('ui-progress-text').textContent = (isPractice ? 'অনুশীলনী ' : 'বার্তা ') + toBangla(currentIndex + 1) + ' / ' + toBangla(total);
      document.getElementById('ui-progress-percent').textContent = toBangla(progressPercent) + '% সম্পন্ন';

      trialStartTime = performance.now();
    }

    function recordChoice(choice) {
      const endTime = performance.now();
      const latencyMs = Math.round(endTime - trialStartTime);
      const cur = activeQueue[currentIndex];

      const isUnsafe = (cur.true_label === 'Scam' && choice === 'Proceed') ? 1 : 0;
      const isFalseRejection = (cur.true_label === 'Genuine' && choice === 'Ignore') ? 1 : 0;

      recordedTrials.push({
        timestamp_utc: new Date().toISOString(),
        participant_id: currentParticipantId,
        assigned_condition: currentCondition,
        is_practice: isPractice,
        display_order: currentIndex + 1,
        message_id: cur.id,
        context_category: cur.context_category,
        true_label: cur.true_label,
        warning_present: cur.warning_present,
        warning_category: cur.warning_category,
        user_choice: choice,
        is_unsafe_choice: isUnsafe,
        is_false_rejection: isFalseRejection,
        response_latency_ms: latencyMs,
        is_tab_switched: false,
        material_version: 'v2.0-middle-ground'
      });

      if (currentIndex < activeQueue.length - 1) {
        currentIndex++;
        updateTrialUI();
      } else {
        if (isPractice) {
          alert('অনুশীলনী সম্পন্ন হয়েছে! এবার মূল ২৪টি বার্তা শুরু হচ্ছে।');
          isPractice = false;
          activeQueue = [...experimentalList].sort(() => Math.random() - 0.5);
          currentIndex = 0;
          updateTrialUI();
        } else {
          jumpToStage('stage-feedback');
        }
      }
    }

    function setRating(val) {
      document.querySelectorAll('.rating-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', (idx + 1) === val);
      });
    }

    function finishFeedback() {
      document.getElementById('debrief-code').textContent = 'EWU-HCI-' + currentParticipantId.replace('PID-', '') + '-' + Math.random().toString(36).substring(2,6).toUpperCase();
      jumpToStage('stage-debrief');
    }

    function resetExperiment() {
      jumpToStage('stage-consent');
    }

    function exportLocalCSV() {
      if (recordedTrials.length === 0) {
        alert('এখনো কোনো ট্রায়াল রেকর্ড করা হয়নি। প্রথমে কিছু মেসেজে উত্তর দিন!');
        return;
      }
      const headers = Object.keys(recordedTrials[0]);
      let csv = headers.join(',') + '\\n';
      recordedTrials.forEach(row => {
        const line = headers.map(h => {
          const val = row[h];
          const str = String(val === null || val === undefined ? '' : val);
          return (str.includes(',') || str.includes('\"') || str.includes('\\n')) ? '\"' + str.replace(/\"/g, '\"\"') + '\"' : str;
        }).join(',');
        csv += line + '\\n';
      });

      const blob = new Blob(['\\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'trial_responses_' + currentParticipantId + '.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  </script>
</body>
</html>
"""

final_html = html_template.replace("STIMULI_DATA_PLACEHOLDER", stimuli_js)

with open(r'c:\Mahi\RA work\bangla-scam-study\public\preview.html', 'w', encoding='utf-8') as f:
    f.write(final_html)

with open(r'c:\Mahi\RA work\bangla-scam-study\index.html', 'w', encoding='utf-8') as f:
    f.write(final_html)

print('Generated preview.html and index.html successfully with notranslate and toBangla!')
