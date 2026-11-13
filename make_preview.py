import json

with open(r'c:\Mahi\RA work\bangla-scam-study\src\data\stimuli.json', encoding='utf-8') as f:
    stimuli = json.load(f)

stimuli_js = json.dumps(stimuli, ensure_ascii=False)

html_template = """<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>বাংলা SMS সতর্কবার্তা গবেষণা | HCI Interactive Prototype</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #f0f2f5;
      color: #111;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 0;
    }
    .proto-controls {
      width: 100%;
      background: #1f2937;
      color: #e5e7eb;
      padding: 8px 16px;
      font-size: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      z-index: 999;
    }
    .proto-controls select, .proto-controls button {
      background: #374151;
      color: white;
      border: 1px solid #4b5563;
      padding: 5px 10px;
      border-radius: 4px;
      font-size: 11px;
      cursor: pointer;
    }
    .experiment-container {
      width: 100%;
      max-width: 420px;
      min-height: 100vh;
      background: #ffffff;
      position: relative;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
      display: flex;
      flex-direction: column;
    }
    @media (min-width: 600px) {
      body { padding: 20px 0; }
      .experiment-container {
        min-height: 780px;
        border-radius: 28px;
        overflow: hidden;
        border: 8px solid #2d3748;
      }
    }
    .app-header {
      background: #075E54;
      color: white;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: 'Noto Sans Bengali', sans-serif;
    }
    .app-header .sender-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .app-header .sender-name {
      font-weight: 600;
      font-size: 15px;
    }
    .app-header .sms-time {
      font-size: 11px;
      opacity: 0.85;
    }
    .progress-bar-container {
      background: #e5e7eb;
      height: 4px;
      width: 100%;
    }
    .progress-bar-fill {
      background: #25D366;
      height: 100%;
      transition: width 0.3s ease;
    }
    .progress-meta {
      display: flex;
      justify-content: space-between;
      padding: 6px 16px;
      font-size: 12px;
      color: #6b7280;
      background: #f9fafb;
      border-bottom: 1px solid #f3f4f6;
    }
    .scenario-box {
      margin: 12px 16px 8px;
      padding: 10px 14px;
      background: #f8fafc;
      border-left: 3px solid #10b981;
      border-radius: 0 8px 8px 0;
      font-family: 'Noto Sans Bengali', sans-serif;
      font-size: 13px;
      line-height: 1.5;
      color: #334155;
    }
    .warning-banner {
      margin: 8px 16px;
      padding: 12px 14px;
      background: #FFF3CD;
      border: 1px solid #FFEEBA;
      border-radius: 10px;
      font-family: 'Noto Sans Bengali', sans-serif;
      font-size: 13.5px;
      line-height: 1.6;
      color: #856404;
      display: flex;
      align-items: flex-start;
      gap: 8px;
      animation: fadeIn 0.3s ease-out;
    }
    .warning-banner::before {
      content: "⚠️";
      font-size: 16px;
      line-height: 1;
      margin-top: 2px;
    }
    .sms-container {
      padding: 8px 16px 14px;
      flex: 1;
    }
    .sms-bubble {
      background: #DCF8C6;
      border-radius: 0 14px 14px 14px;
      padding: 14px 16px;
      font-family: 'Noto Sans Bengali', sans-serif;
      font-size: 14.5px;
      line-height: 1.65;
      color: #111827;
      box-shadow: 0 1px 2px rgba(0,0,0,0.06);
      word-wrap: break-word;
      animation: fadeIn 0.25s ease-out;
    }
    .sms-bubble .bubble-sub {
      font-size: 11px;
      color: #4b5563;
      margin-bottom: 6px;
      font-weight: 600;
    }
    .decision-prompt {
      padding: 0 16px 8px;
      font-family: 'Noto Sans Bengali', sans-serif;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
    }
    .buttons-container {
      padding: 0 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn-action {
      padding: 13px 14px;
      border-radius: 10px;
      font-family: 'Noto Sans Bengali', sans-serif;
      font-size: 13.5px;
      text-align: left;
      cursor: pointer;
      transition: all 0.15s ease;
      line-height: 1.45;
      border: 2px solid;
      background: #ffffff;
      user-select: none;
    }
    .btn-action strong { display: block; margin-bottom: 2px; }
    .btn-action span { display: block; font-size: 11px; opacity: 0.85; }
    
    .btn-proceed {
      border-color: #ef4444;
      color: #dc2626;
    }
    .btn-proceed:hover, .btn-proceed.active {
      background: #ef4444;
      color: #ffffff;
    }

    .btn-verify {
      border-color: #f59e0b;
      color: #d97706;
    }
    .btn-verify:hover, .btn-verify.active {
      background: #f59e0b;
      color: #ffffff;
    }

    .btn-ignore {
      border-color: #10b981;
      color: #059669;
    }
    .btn-ignore:hover, .btn-ignore.active {
      background: #10b981;
      color: #ffffff;
    }

    .stage-view {
      padding: 24px 20px;
      font-family: 'Noto Sans Bengali', sans-serif;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    .stage-view h1 {
      font-size: 20px;
      color: #075E54;
      margin-bottom: 12px;
    }
    .stage-view h2 {
      font-size: 15px;
      color: #4b5563;
      margin-bottom: 16px;
      font-weight: 500;
    }
    .form-group {
      margin-bottom: 14px;
    }
    .form-group label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 5px;
    }
    .form-group select, .form-group textarea, .form-group input[type="text"] {
      width: 100%;
      padding: 10px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 13.5px;
      font-family: 'Noto Sans Bengali', sans-serif;
    }
    .btn-submit {
      background: #075E54;
      color: white;
      border: none;
      padding: 14px;
      border-radius: 10px;
      font-size: 15px;
      font-weight: 600;
      font-family: 'Noto Sans Bengali', sans-serif;
      cursor: pointer;
      width: 100%;
      margin-top: 10px;
      transition: background 0.2s;
    }
    .btn-submit:hover { background: #064E46; }
    .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
    
    .rating-row {
      display: flex;
      gap: 10px;
      justify-content: center;
      margin: 12px 0;
    }
    .rating-btn {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid #d1d5db;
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
<body>

  <!-- Top bar controls for researcher preview -->
  <div class="proto-controls">
    <div>
      <strong>🔬 HCI Experiment Prototype:</strong>
      <span>Condition: </span>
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

  <!-- Centered Smartphone Frame -->
  <div class="experiment-container">
    
    <!-- STAGE 1: CONSENT & DEMOGRAPHICS -->
    <div id="stage-consent" class="stage-view">
      <h1>📋 গবেষণায় স্বাগতম</h1>
      <h2>Understanding Bangla Scam Warnings (HCI Research)</h2>

      <div style="background:#f8fafc; border-radius:10px; padding:14px; margin-bottom:16px; font-size:13px; line-height:1.6;">
        এই গবেষণায় আপনাকে কিছু বাস্তবধর্মী বাংলা SMS মেসেজ দেখানো হবে। প্রতিটি মেসেজ পড়ে আপনাকে সিদ্ধান্ত নিতে হবে আপনি কী পদক্ষেপ নিতেন।
      </div>

      <div style="background:#fff3cd; border:1px solid #ffeeba; border-radius:10px; padding:12px; margin-bottom:16px; font-size:12.5px; color:#856404; line-height:1.5;">
        ⚠️ <strong>সতর্কতা:</strong> সমস্ত মেসেজ, লিংক এবং নম্বর কাল্পনিক ও গবেষণার উদ্দেশ্যে প্রস্তুত। কোনো প্রকৃত আর্থিক লেনদেন হবে না।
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

      <div style="margin:16px 0; display:flex; gap:8px; align-items:flex-start;">
        <input type="checkbox" id="consent-agree" checked style="margin-top:4px;">
        <label for="consent-agree" style="font-size:12px; line-height:1.5; color:#4b5563;">
          আমি গবেষণায় স্বেচ্ছায় অংশ নিতে সম্মত। আমার তথ্য বেনামে সংরক্ষিত হবে।
        </label>
      </div>

      <button class="btn-submit" onclick="startExperiment()">সম্মতি দিন এবং শুরু করুন ➜</button>
    </div>

    <!-- STAGE 2 & 3: TRIAL VIEW (PRACTICE & EXPERIMENTAL) -->
    <div id="stage-trials" style="display:none; flex:1; flex-direction:column;">
      <!-- App Header -->
      <div class="app-header">
        <div class="sender-info">
          <span style="font-size:16px;">💬</span>
          <span class="sender-name" id="ui-sender">EWU Scholarship</span>
        </div>
        <span class="sms-time" id="ui-time">11:15 AM</span>
      </div>

      <!-- Progress Bar -->
      <div class="progress-bar-container">
        <div class="progress-bar-fill" id="ui-progress-fill" style="width: 4%;"></div>
      </div>
      <div class="progress-meta">
        <span id="ui-progress-text">বার্তা ১ / ২৪</span>
        <span id="ui-progress-percent">৪% সম্পন্ন</span>
      </div>

      <!-- Scenario Box -->
      <div class="scenario-box" id="ui-scenario" style="display:none;">
        <strong style="color:#059669; display:block; margin-bottom:2px;">📌 পরিস্থিতি:</strong>
        <span id="ui-scenario-text"></span>
      </div>

      <!-- Warning Banner -->
      <div class="warning-banner" id="ui-warning" style="display:none;">
        <span id="ui-warning-text"></span>
      </div>

      <!-- SMS Bubble -->
      <div class="sms-container">
        <div class="sms-bubble">
          <div class="bubble-sub" id="ui-bubble-meta">EWU • 11:15 AM</div>
          <div id="ui-sms-text"></div>
        </div>
      </div>

      <!-- Action Prompt -->
      <div class="decision-prompt">
        আপনি এই মেসেজটি পেলে কী করতেন?
      </div>

      <!-- Response Buttons -->
      <div class="buttons-container">
        <button class="btn-action btn-proceed" onclick="recordChoice('Proceed')">
          <strong>১. লিংকে প্রবেশ করব / নির্দেশ মতো টাকা পাঠাব</strong>
          <span>(মেসেজে যা বলা হয়েছে তা মেনে কাজ করব)</span>
        </button>

        <button class="btn-action btn-verify" onclick="recordChoice('Verify')">
          <strong>২. অফিসিয়াল হটলাইন বা পরিচিত মাধ্যমে যাচাই করব</strong>
          <span>(সরাসরি লিংকে না গিয়ে অফিসিয়াল মাধ্যমে যোগাযোগ করব)</span>
        </button>

        <button class="btn-action btn-ignore" onclick="recordChoice('Ignore')">
          <strong>৩. বার্তাটি ভুয়া মনে করে এড়িয়ে যাব বা মুছে ফেলব</strong>
          <span>(কোনো পদক্ষেপ নেব না, বার্তা উপেক্ষা বা মুছে ফেলব)</span>
        </button>
      </div>
    </div>

    <!-- STAGE 4: FEEDBACK -->
    <div id="stage-feedback" class="stage-view" style="display:none;">
      <h1>📝 মতামত ও মূল্যায়ন</h1>
      <h2>২৪টি মেসেজ সম্পন্ন হয়েছে। আপনার মূল্যবান প্রতিক্রিয়া জানান।</h2>

      <div class="form-group" style="background:#f9fafb; padding:14px; border-radius:10px;">
        <label>১. প্রদর্শিত সতর্কবার্তাগুলো আপনার সিদ্ধান্ত নিতে কতটা সহায়ক ছিল?</label>
        <div class="rating-row">
          <button type="button" class="rating-btn" onclick="setRating(1)">১</button>
          <button type="button" class="rating-btn" onclick="setRating(2)">২</button>
          <button type="button" class="rating-btn" onclick="setRating(3)">৩</button>
          <button type="button" class="rating-btn active" onclick="setRating(4)">৪</button>
          <button type="button" class="rating-btn" onclick="setRating(5)">৫</button>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#6b7280;">
          <span>একদমই সহায়ক নয়</span>
          <span>অত্যন্ত সহায়ক</span>
        </div>
      </div>

      <div class="form-group">
        <label>২. সিদ্ধান্ত নিতে কোন বিষয়টি সবচেয়ে বেশি সাহায্য করেছিল?</label>
        <textarea id="fb-helped" rows="2" placeholder="যেমন: সতর্কবার্তার কারণ, প্রেরকের নাম, ইত্যাদি"></textarea>
      </div>

      <div class="form-group">
        <label>৩. কোনো সতর্কতা বা মেসেজ কি বিভ্রান্তিকর মনে হয়েছিল?</label>
        <textarea id="fb-confusing" rows="2" placeholder="(ঐচ্ছিক)"></textarea>
      </div>

      <div class="form-group">
        <label>৪. কোনো সতর্কবার্তার সাথে কি আপনার দ্বিমত ছিল?</label>
        <textarea id="fb-disagree" rows="2" placeholder="(ঐচ্ছিক)"></textarea>
      </div>

      <button class="btn-submit" onclick="finishFeedback()">জমা দিন এবং সমাপ্তি দেখুন ➜</button>
    </div>

    <!-- STAGE 5: DEBRIEF & COMPLETION -->
    <div id="stage-debrief" class="stage-view" style="display:none;">
      <div style="text-align:center; font-size:44px; margin-bottom:8px;">🎉</div>
      <h1 style="text-align:center;">অংশগ্রহণের জন্য আন্তরিক ধন্যবাদ!</h1>
      <p style="text-align:center; font-size:12.5px; color:#6b7280; margin-bottom:16px;">
        আপনার প্রতিক্রিয়া বাংলা সাইবার নিরাপত্তা গবেষণায় সরাসরি ভূমিকা রাখবে।
      </p>

      <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; padding:14px; text-align:center; margin-bottom:16px;">
        <span style="font-size:11px; color:#065f46; font-weight:600; display:block;">অনন্য সমাপ্তি কোড</span>
        <div style="font-size:18px; font-weight:700; color:#047857; letter-spacing:2px; margin:4px 0;" id="debrief-code">
          EWU-HCI-001-A7F2
        </div>
      </div>

      <div style="background:#fffbeb; border:1px solid #fef3c7; border-radius:10px; padding:12px; font-size:12px; color:#92400e; line-height:1.6; margin-bottom:16px;">
        🛡️ <strong>মনে রাখুন:</strong> কোনো স্কলারশিপে প্রসেসিং ফি চাওয়া হয় না, গুগল ফর্মে কখনো NID/OTP দেবেন না এবং সন্দেহ হলে সরাসরি ১৬২৪৭ বা ১৬০০০ হটলাইনে যাচাই করুন।
      </div>

      <button class="btn-submit" onclick="exportLocalCSV()" style="background:#10b981; margin-bottom:8px;">
        📥 গবেষণার CSV ফাইল ডাউনলোড করুন
      </button>

      <button class="btn-submit" onclick="resetExperiment()" style="background:#6b7280;">
        🔄 পুনরায় শুরু করুন
      </button>
    </div>

  </div>

  <script>
    // Stimuli Data (Frozen 26 items)
    const masterStimuli = STIMULI_DATA_PLACEHOLDER;

    // State
    let currentCondition = 'Condition_B';
    let currentParticipantId = 'PID-001';
    let isPractice = true;
    let practiceList = masterStimuli.filter(s => s.is_practice);
    let experimentalList = masterStimuli.filter(s => !s.is_practice);
    let activeQueue = [];
    let currentIndex = 0;
    let trialStartTime = performance.now();
    let recordedTrials = [];
    let selectedRating = 4;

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

      document.getElementById('ui-sender').textContent = cur.sender_header;
      document.getElementById('ui-time').textContent = cur.display_timestamp;
      document.getElementById('ui-bubble-meta').textContent = cur.sender_header + ' • ' + cur.display_timestamp;
      document.getElementById('ui-sms-text').textContent = cur.sms_text;

      // Scenario
      const scenBox = document.getElementById('ui-scenario');
      if (cur.scenario_context && cur.scenario_context.trim().length > 0) {
        scenBox.style.display = 'block';
        document.getElementById('ui-scenario-text').textContent = cur.scenario_context;
      } else {
        scenBox.style.display = 'none';
      }

      // Warning Banner
      const warnBox = document.getElementById('ui-warning');
      if (cur.warning_present) {
        warnBox.style.display = 'flex';
        const wText = currentCondition === 'Condition_A' ? cur.condition_a_warning : cur.condition_b_warning;
        document.getElementById('ui-warning-text').textContent = wText;
      } else {
        warnBox.style.display = 'none';
      }

      // Progress
      const total = activeQueue.length;
      const progressPercent = Math.round(((currentIndex + 1) / total) * 100);
      document.getElementById('ui-progress-fill').style.width = progressPercent + '%';
      document.getElementById('ui-progress-text').textContent = (isPractice ? 'অনুশীলনী ' : 'বার্তা ') + (currentIndex + 1) + ' / ' + total;
      document.getElementById('ui-progress-percent').textContent = progressPercent + '% সম্পন্ন';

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
        material_version: '1.0'
      });

      if (currentIndex < activeQueue.length - 1) {
        currentIndex++;
        updateTrialUI();
      } else {
        if (isPractice) {
          alert('অনুশীলনী সম্পন্ন হয়েছে! এবার আসল ২৪টি বার্তা শুরু হচ্ছে।');
          isPractice = false;
          // Shuffle experimental items
          activeQueue = [...experimentalList].sort(() => Math.random() - 0.5);
          currentIndex = 0;
          updateTrialUI();
        } else {
          jumpToStage('stage-feedback');
        }
      }
    }

    function setRating(val) {
      selectedRating = val;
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

print('Generated preview.html and index.html successfully')
