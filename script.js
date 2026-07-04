/* ==========================================================================
   🌌 Cosm PR & Brand Landing Page Interactivity Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  
  /* ------------------------------------------------------------------------
     1. 全画面 3D インタラクティブ宇宙ワープ背景 (Generative Starfield)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("cosmic-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let stars = [];
    let trails = []; // マウス軌跡トレイル用の配列
    const maxStars = window.innerWidth < 768 ? 150 : 300;
    
    // インタラクティブパラメータ
    let speed = 1.2; // 0.4 から 1.2 へ引き上げ（スクロールしていなくても星の流れがはっきり見える）
    let targetSpeed = 1.2;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let targetMouseX = window.innerWidth / 2;
    let targetMouseY = window.innerHeight / 2;

    // ネオン星雲オーラ (Neon Nebula Clouds)
    let nebulaClouds = [
      { x: 0.3, y: 0.4, vx: 0.0006, vy: 0.0005, r: 0.42, color: "255, 83, 183", phase: 0, orbitAngle: 0, orbitSpeed: 0.0016, orbitRadius: 0.12 },
      { x: 0.7, y: 0.6, vx: -0.0005, vy: -0.0006, r: 0.48, color: "0, 242, 254", phase: Math.PI / 2, orbitAngle: Math.PI, orbitSpeed: 0.0012, orbitRadius: 0.14 },
      { x: 0.5, y: 0.5, vx: 0.0004, vy: -0.0005, r: 0.38, color: "255, 215, 0", phase: Math.PI, orbitAngle: Math.PI * 1.5, orbitSpeed: 0.0018, orbitRadius: 0.09 }
    ];

    // パフォーマンススリープ用の監視タイマー
    let lastUserActivity = Date.now();
    let isSleeping = false;

    // レゾリューションの適合 (Retina)
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
      initStars();
    };

    // 星屑の初期化
    const initStars = () => {
      stars = [];
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      for (let i = 0; i < maxStars; i++) {
        stars.push({
          x: Math.random() * width - width / 2,
          y: Math.random() * height - height / 2,
          z: Math.random() * width,
          radius: 0.5 + Math.random() * 1.2,
          color: getRandomCosmicColor(),
        });
      }
    };

    const getRandomCosmicColor = () => {
      const colors = [
        "rgba(255, 83, 183, ", // ピンク
        "rgba(0, 242, 254, ",  // シアン
        "rgba(189, 43, 246, ", // パープル
        "rgba(255, 255, 255, ",// ホワイト
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    };

    // アニメーションループ
    const drawStarfield = () => {
      // ユーザーアクティビティが 30 秒間なく、星の移動が一定になったらスリープ
      if (Date.now() - lastUserActivity > 30000 && !isSleeping) {
        isSleeping = true;
      }

      // 非表示またはスリープ時は rAF を再キューにせずループを停止（ウェイクアップ時に再起動）
      if (document.hidden || isSleeping) {
        animationFrameId = null;
        return; // rAFを呼び出さない → CPUロードがほぼゼロに落ちる
      }

      const width = window.innerWidth;
      const height = window.innerHeight;

      // わずかな半透明黒を重ねることで、美しい残像効果（Warp Trail）を生み出す
      ctx.fillStyle = "rgba(5, 1, 10, 0.16)";
      ctx.fillRect(0, 0, width, height);

      // 1. 煌びやかなネオン星雲ガス (Neon Nebula Gas) の描画（加算ブレンドでまばゆく発光）
      ctx.globalCompositeOperation = "screen";
      nebulaClouds.forEach(cloud => {
        cloud.phase += 0.0048; // 脈動スピードを3倍以上に高速化
        cloud.orbitAngle += cloud.orbitSpeed;
        cloud.x += cloud.vx;
        cloud.y += cloud.vy;
        
        if (cloud.x < 0.05 || cloud.x > 0.95) cloud.vx *= -1;
        if (cloud.y < 0.05 || cloud.y > 0.95) cloud.vy *= -1;

        // 自転/公転のような軌道うねり計算を追加
        const ox = Math.cos(cloud.orbitAngle) * cloud.orbitRadius;
        const oy = Math.sin(cloud.orbitAngle) * cloud.orbitRadius;

        const cx = (cloud.x + ox) * width;
        const cy = (cloud.y + oy) * height;
        const cr = cloud.r * Math.min(width, height) * (1 + Math.sin(cloud.phase) * 0.15);

        // 二重のグラデーション構造（超高輝度のネオン・コア ➔ 柔らかな発光オーラ）
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        grad.addColorStop(0, `rgba(${cloud.color}, 0.38)`);    // 中心コア (極めて明るい)
        grad.addColorStop(0.12, `rgba(${cloud.color}, 0.24)`);  // コア外縁
        grad.addColorStop(0.4, `rgba(${cloud.color}, 0.08)`);   // 減衰
        grad.addColorStop(1, "rgba(5, 1, 10, 0)");             // 消滅

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over"; // 通常ブレンドに戻す

      // マウス位置のゆっくりとした補間 (LERP)
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // スピードの補間
      speed += (targetSpeed - speed) * 0.08;

      // 2. 星屑のアップデート ＆ 描画
      stars.forEach((star) => {
        star.z -= speed;

        if (star.z <= 0) {
          star.z = width;
          star.x = Math.random() * width - width / 2;
          star.y = Math.random() * height - height / 2;
          star.color = getRandomCosmicColor();
        }

        const k = 120 / star.z;
        const px = star.x * k + width / 2 + (mouseX - width / 2) * (1 - star.z / width) * 0.2;
        const py = star.y * k + height / 2 + (mouseY - height / 2) * (1 - star.z / width) * 0.2;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const size = star.radius * (1 - star.z / width) * 2;
          const alpha = (1 - star.z / width);

          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.5, size), 0, Math.PI * 2);
          ctx.fillStyle = `${star.color}${alpha})`;
          ctx.fill();
        }
      });

      // 3. マウス軌跡の星屑トレイルのアップデートと描画 (GPU Composite 加速)
      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.alpha -= t.decay;

        if (t.alpha <= 0) {
          trails.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${t.color}, ${t.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${t.color}, 0.8)`;
        ctx.fill();
        ctx.shadowBlur = 0; // リセット
      }

      animationFrameId = requestAnimationFrame(drawStarfield);
    };

    // ユーザー操作の検知 (スリープ解除用)
    const wakeUp = () => {
      lastUserActivity = Date.now();
      if (isSleeping) {
        isSleeping = false;
        // rAFループが停まっている場合は再起動する
        if (!animationFrameId) {
          drawStarfield();
        }
      }
    };

    // document.hidden 変化時にも再起動する
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !animationFrameId) {
        wakeUp();
      }
    });

    // イベント登録
    window.addEventListener("resize", resizeCanvas);
    
    // タッチデバイス以外のみインタラクティブエフェクトを有効化
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouch) {
      window.addEventListener("mousemove", (e) => {
        targetMouseX = e.clientX;
        targetMouseY = e.clientY;
        wakeUp();

        // プレミアム星屑トレイル (Stardust Trail) の生成
        if (Math.random() < 0.6) {
          const colors = [
            "255, 83, 183", // ピンク
            "0, 242, 254",   // シアン
            "189, 43, 246", // パープル
            "255, 215, 0",   // ゴールド
            "255, 255, 255"  // ホワイト
          ];
          trails.push({
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5) * 1.2,
            vy: (Math.random() - 0.5) * 1.2,
            radius: 0.8 + Math.random() * 2.2,
            alpha: 1.0,
            decay: 0.012 + Math.random() * 0.015, // ゆっくり消える
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
      }, { passive: true });

      window.addEventListener("mouseleave", () => {
        targetMouseX = window.innerWidth / 2;
        targetMouseY = window.innerHeight / 2;
        wakeUp();
      }, { passive: true });
    }

    // スクリュー速度の変更
    window.addEventListener("scroll", () => {
      targetSpeed = Math.min(3.5, 0.4 + window.scrollY * 0.005);
      wakeUp();
    }, { passive: true });

    // 初期化と起動
    resizeCanvas();
    drawStarfield();
  }

  /* ------------------------------------------------------------------------
     2. 感情ささやき体験シミュレータ (Resonance Simulator)
     ------------------------------------------------------------------------ */
  const simSpace = document.getElementById("sim-space");
  const simCanvas = document.getElementById("sim-canvas");
  const textInput = document.getElementById("sim-text");
  const btnShoot = document.getElementById("btn-shoot");
  const charCount = document.getElementById("char-count");

  if (simCanvas && textInput && btnShoot) {
    const ctx = simCanvas.getContext("2d");
    let particles = [];
    let simWidth = simSpace.clientWidth;
    let simHeight = simSpace.clientHeight;
    
    // ページ言語を検出（en.html は <html lang="en">、index.html は <html lang="ja">）
    const isEnglish = document.documentElement.lang === "en";

    // 初期ささやき（浮遊星）— 言語別に切り替え
    const defaultWhisperStars = isEnglish ? [
      { text: "I can't quite explain it, but I feel lonely", x: 100, y: 80,  vx:  0.05, vy: -0.04, r: 2.2, color: "#ff53b7" },
      { text: "I'll make it through tomorrow too",           x: 280, y: 180, vx: -0.03, vy:  0.05, r: 2.5, color: "#00f2fe" },
      { text: "The starry sky is so beautiful tonight",      x: 150, y: 220, vx:  0.04, vy:  0.03, r: 3.0, color: "#bd2bf6" },
      { text: "I hope this reaches someone",                 x: 380, y: 90,  vx: -0.05, vy: -0.03, r: 2.0, color: "#ffd700" }
    ] : [
      { text: "うまく言えないけど寂しいな", x: 100, y: 80,  vx:  0.05, vy: -0.04, r: 2.2, color: "#ff53b7" },
      { text: "明日もなんとか乗り切ろう",   x: 280, y: 180, vx: -0.03, vy:  0.05, r: 2.5, color: "#00f2fe" },
      { text: "星空がとても綺麗だね",        x: 150, y: 220, vx:  0.04, vy:  0.03, r: 3.0, color: "#bd2bf6" },
      { text: "誰かに届きますように",        x: 380, y: 90,  vx: -0.05, vy: -0.03, r: 2.0, color: "#ffd700" }
    ];


    const resizeSimCanvas = () => {
      simWidth = simSpace.clientWidth;
      simHeight = simSpace.clientHeight;
      simCanvas.width = simWidth;
      simCanvas.height = simHeight;
    };

    window.addEventListener("resize", resizeSimCanvas);
    resizeSimCanvas();

    // 浮遊星のデータを初期設定
    let starsList = defaultWhisperStars.map((s, i) => ({
      id: `star-${i}`,
      text: s.text,
      x: Math.random() * (simWidth - 100) + 50,
      y: Math.random() * (simHeight - 100) + 50,
      vx: s.vx,
      vy: s.vy,
      radius: s.r,
      color: s.color,
      pulsePhase: Math.random() * Math.PI,
      pulseSpeed: 0.02 + Math.random() * 0.03,
      glowIntensity: 10 + Math.random() * 15,
      isUserCreated: false,
    }));

    // シミュレータの描画ループ
    const drawSim = () => {
      ctx.clearRect(0, 0, simWidth, simHeight);

      // 星々の更新と描画
      starsList.forEach((star) => {
        // 自転移動
        star.x += star.vx;
        star.y += star.vy;

        // 壁の跳ね返り
        if (star.x < 20 || star.x > simWidth - 20) star.vx *= -1;
        if (star.y < 20 || star.y > simHeight - 20) star.vy *= -1;

        // またたき
        star.pulsePhase += star.pulseSpeed;
        const currentRadius = star.radius * (1 + Math.sin(star.pulsePhase) * 0.25);

        // 描画
        ctx.beginPath();
        ctx.arc(star.x, star.y, currentRadius, 0, Math.PI * 2);
        ctx.shadowBlur = star.glowIntensity;
        ctx.shadowColor = star.color;
        ctx.fillStyle = star.color;
        ctx.fill();
        ctx.shadowBlur = 0; // リセット

        // マウスホバーまたはユーザー作成の星であればテキストを表示
        const isHovered = false; // 必要ならホバー判定を追加可能ですが、シンプルにするため常に少し浮き立たせます
        
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.font = "11px 'Noto Sans JP', sans-serif";
        ctx.textAlign = "center";
        
        // 星の少し上にテキストを描く
        ctx.fillText(star.text, star.x, star.y - 12);
      });

      // 距離が近い星同士に「感情共鳴」の光の線を引く
      for (let i = 0; i < starsList.length; i++) {
        for (let j = i + 1; j < starsList.length; j++) {
          const s1 = starsList[i];
          const s2 = starsList[j];

          const dx = s1.x - s2.x;
          const dy = s1.y - s2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.22;
            ctx.beginPath();
            ctx.moveTo(s1.x, s1.y);
            ctx.lineTo(s2.x, s2.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawSim);
    };

    drawSim();

    // 文字数カウンター
    textInput.addEventListener("input", (e) => {
      const len = e.target.value.length;
      charCount.textContent = `${len} / 140`;
    });

    // 送信処理（星の打上げ）
    btnShoot.addEventListener("click", () => {
      const text = textInput.value.trim();
      if (!text) return;

      // プレースホルダーを非表示に
      const placeholder = document.querySelector(".sim-placeholder");
      if (placeholder) {
        placeholder.style.opacity = "0";
      }

      // 新しい星を作成
      const colors = ["#ff53b7", "#00f2fe", "#bd2bf6", "#ffd700", "#ff0055"];
      const newStar = {
        id: `star-user-${Date.now()}`,
        text: text,
        x: simWidth / 2,
        y: simHeight - 30, // 画面下部から打ち上がる
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.2 - Math.random() * 0.2, // 上に向かう速度
        radius: 3.5 + Math.random() * 1.5, // 自分の星は少し大きく
        color: colors[Math.floor(Math.random() * colors.length)],
        pulsePhase: 0,
        pulseSpeed: 0.05,
        glowIntensity: 25,
        isUserCreated: true,
      };

      starsList.push(newStar);
      
      // ① カード保存UIを表示する（最後に入力したテキスト・カラーを保持）
      const exportArea = document.getElementById("card-export-area");
      if (exportArea) {
        exportArea.style.display = "block";
        exportArea.dataset.lastText = text;
        exportArea.dataset.lastColor = newStar.color;
      }
      
      // テキストクリア
      textInput.value = "";
      charCount.textContent = "0 / 140";

      // 打ち上げ時の効果音的な演出（ダミー）
      btnShoot.style.transform = "scale(0.95)";
      setTimeout(() => {
        btnShoot.style.transform = "none";
      }, 100);
    });

    // ① カードを保存ボタン
    const btnSaveCard = document.getElementById("btn-save-card");
    if (btnSaveCard) {
      btnSaveCard.addEventListener("click", () => {
        const exportArea = document.getElementById("card-export-area");
        const text = exportArea?.dataset.lastText || "";
        const color = exportArea?.dataset.lastColor || "#ff53b7";
        if (text) exportEmotionCard(text, color, "ja");
      });
    }

    // ① X共有ボタン（シミュレータ）
    const btnShareX = document.getElementById("btn-share-x");
    if (btnShareX) {
      btnShareX.addEventListener("click", () => {
        const exportArea = document.getElementById("card-export-area");
        const text = exportArea?.dataset.lastText || "";
        const truncated = text.length > 60 ? text.slice(0, 57) + "..." : text;
        const shareText = `「${truncated}」\n星空にささやきました。🌌\ncosm-world.com で体験\n#Cosm #星雲のささやき`;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. コズミック診断アクティビティ
     ------------------------------------------------------------------------ */
  const choicesContainer = document.getElementById("diagnosis-choices");
  const resultContainer = document.getElementById("diagnosis-result");
  const resultTitle = document.getElementById("result-title");
  const resultDesc = document.getElementById("result-desc");
  const resultBadge = document.getElementById("result-badge");
  const btnReset = document.getElementById("btn-diag-reset");

  const DIAGNOSIS_DATA = {
    silent: {
      title: "静寂の宇宙飛行士（コズミック・ソロ）",
      desc: "現在のあなたは、周囲のノイズから離れて、静かで美しい時間に浸りたい状態です。Cosmの『銀河の巡回（タイムライン）』で他人の穏やかな日常をゆっくりと眺めたり、宇宙のアンビエント音に耳を傾けるのが最も癒やしになるでしょう。",
      badge: "🍵 タイムライン閲覧 ➔ リラクゼーション推奨"
    },
    anonymous: {
      title: "星雲のメッセンジャー（ネビュラ・エコー）",
      desc: "心の中に、言葉にしたくても現実では言えないモヤモヤや寂しさがあるようです。Cosmの『星雲のささやき（匿名空間）』へ、その想いを完全匿名で放ってみてください。宇宙の誰かの星と光線で繋がる『感情共鳴』が、あなたの心に静かな温もりを与えてくれます。",
      badge: "🌌 星雲のささやき ➔ 感情共鳴推奨"
    },
    aesthetic: {
      title: "スターダスト・コレクター",
      desc: "あなたの感性は今、非常に豊かで、美しいビジュアルや収集欲を満たしたい衝動を持っています。Cosm内の『利用規約』『プライバシーポリシー』の奥底に隠された『星の欠片』を集めてみてください。限定テーマ『スターダスト・ピンク』の息をのむネオン発光と、流体美があなたを迎え入れます。",
      badge: "🌸 隠し要素の探検 ➔ 限定テーマ解放推奨"
    }
  };

  // 現在の診断データを保持（カード生成用）
  let currentDiagData = null;

  if (choicesContainer && resultContainer && btnReset) {
    choicesContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-choice");
      if (!btn) return;

      const type = btn.getAttribute("data-type");
      const data = DIAGNOSIS_DATA[type];

      if (data) {
        // 結果の流し込み
        resultTitle.textContent = data.title;
        resultDesc.textContent = data.desc;
        resultBadge.textContent = data.badge;
        currentDiagData = data; // カード生成用に保持

        // 表示のフェードイン切り替え
        choicesContainer.style.display = "none";
        resultContainer.style.display = "block";
      }
    });

    btnReset.addEventListener("click", () => {
      resultContainer.style.display = "none";
      choicesContainer.style.display = "flex";
      currentDiagData = null;
    });

    // ② 診断カード保存ボタン
    const btnDiagSaveCard = document.getElementById("btn-diag-save-card");
    if (btnDiagSaveCard) {
      btnDiagSaveCard.addEventListener("click", () => {
        if (currentDiagData) exportDiagnosisCard(currentDiagData, "ja");
      });
    }

    // ② 診断X共有ボタン
    const btnDiagShareX = document.getElementById("btn-diag-share-x");
    if (btnDiagShareX) {
      btnDiagShareX.addEventListener("click", () => {
        if (!currentDiagData) return;
        const shareText = `【コズミック感情診断】\n🌌「${currentDiagData.title}」\n${currentDiagData.badge}\n\nあなたも診断してみる👉 cosm-world.com/diagnosis\n#Cosm #コズミック診断 #星座診断`;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. スクロール連動フェードインアニメーション (Scroll Reveal)
     ------------------------------------------------------------------------ */
  const scrollElements = document.querySelectorAll(".scroll-fade");

  if (scrollElements.length > 0) {
    const elementInViewport = (el, dividend = 1) => {
      const elementTop = el.getBoundingClientRect().top;
      return (
        elementTop <=
        (window.innerHeight || document.documentElement.clientHeight) / dividend
      );
    };

    const displayScrollElement = (element) => {
      element.classList.add("visible");
    };

    const handleScrollAnimation = () => {
      scrollElements.forEach((el) => {
        if (elementInViewport(el, 1.15)) {
          displayScrollElement(el);
        }
      });
    };

    // 初期化と登録
    window.addEventListener("scroll", () => {
      handleScrollAnimation();
    }, { passive: true });

    // 初回起動（初期画面に見えている要素を表示）
    setTimeout(handleScrollAnimation, 200);
  }

});

/* ==========================================================================
   ① 感情カード画像生成 (Canvas 9:16 バイラルカード)
   ユーザーがシミュレータで入力した感情を、SNSシェア用カード画像に変換する
   ========================================================================== */

/**
 * テキストを Canvas 上で自動折り返して描画するヘルパー
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x - 中央X座標
 * @param {number} y - 開始Y座標
 * @param {number} maxWidth
 * @param {number} lineHeight
 * @returns {number} 最終Y座標
 */
const canvasWrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
  const words = text.split("");
  let line = "";
  let currentY = y;

  // 日本語は文字単位で折り返す
  const isJapanese = /[\u3040-\u30ff\u4e00-\u9faf]/.test(text);

  if (isJapanese) {
    for (let i = 0; i < text.length; i++) {
      const testLine = line + text[i];
      if (ctx.measureText(testLine).width > maxWidth && line !== "") {
        ctx.fillText(line, x, currentY);
        line = text[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
  } else {
    const wordArr = text.split(" ");
    for (let i = 0; i < wordArr.length; i++) {
      const testLine = line + (line ? " " : "") + wordArr[i];
      if (ctx.measureText(testLine).width > maxWidth && line !== "") {
        ctx.fillText(line, x, currentY);
        line = wordArr[i];
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY;
};

/**
 * Canvas に丸角矩形を描画するヘルパー
 */
const canvasRoundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

/**
 * ランダムな星屑を Canvas に描画するヘルパー
 */
const drawCardStars = (ctx, w, h, count = 220) => {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = Math.random() * 1.5;
    const alpha = 0.2 + Math.random() * 0.7;
    const colors = ["255,255,255", "255,83,183", "0,242,254", "189,43,246", "255,215,0"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${color},${alpha})`;
    ctx.fill();
  }
};

/**
 * ① 感情カード (9:16) を Canvas で生成し PNG としてダウンロード
 * @param {string} emotionText - ユーザーが入力した感情テキスト
 * @param {string} starColor   - 星の色 (#hex)
 * @param {string} lang        - "ja" | "en"
 */
const exportEmotionCard = (emotionText, starColor = "#ff53b7", lang = "ja") => {
  const W = 1080, H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // --- 背景 ---
  const bg = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, H * 0.75);
  bg.addColorStop(0, "#1e0840");
  bg.addColorStop(0.5, "#0d041a");
  bg.addColorStop(1, "#030107");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // --- 星屑 ---
  drawCardStars(ctx, W, H, 250);

  // --- 星雲オーラ ---
  const nebula = ctx.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, W * 0.55);
  nebula.addColorStop(0, "rgba(255,83,183,0.12)");
  nebula.addColorStop(0.5, "rgba(189,43,246,0.06)");
  nebula.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";

  // --- ロゴ ---
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "bold 68px Outfit, sans-serif";
  ctx.fillText("🌌 Cosm", W / 2, 160);

  // --- サブタイトル ---
  ctx.fillStyle = "rgba(163,156,180,0.8)";
  ctx.font = "36px sans-serif";
  const subtitle = lang === "ja" ? "星空に放った感情のかけら" : "A whisper sent to the stars";
  ctx.fillText(subtitle, W / 2, 230);

  // --- カード枠 (グラスモーフィズム風) ---
  const cardX = 80, cardY = 680, cardW = W - 160, cardH = 560, cardR = 48;
  canvasRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = "rgba(18,6,31,0.72)";
  ctx.fill();
  ctx.strokeStyle = starColor + "88";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // --- 発光ドット ---
  ctx.save();
  ctx.shadowBlur = 60;
  ctx.shadowColor = starColor;
  ctx.beginPath();
  ctx.arc(W / 2, cardY - 28, 22, 0, Math.PI * 2);
  ctx.fillStyle = starColor;
  ctx.fill();
  ctx.restore();

  // --- 引用符 ---
  ctx.fillStyle = "rgba(255,83,183,0.4)";
  ctx.font = "bold 120px serif";
  ctx.fillText("\u201C", cardX + 52, cardY + 110);

  // --- 感情テキスト ---
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px sans-serif";
  ctx.textAlign = "center";
  canvasWrapText(ctx, emotionText, W / 2, cardY + 200, cardW - 120, 72);

  // --- 星雲共鳴ライン ---
  ctx.strokeStyle = "rgba(255,83,183,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 60, cardY + cardH - 80);
  ctx.lineTo(cardX + cardW - 60, cardY + cardH - 80);
  ctx.stroke();

  // --- URL + ハッシュタグ ---
  ctx.fillStyle = "rgba(163,156,180,0.65)";
  ctx.font = "36px Outfit, sans-serif";
  ctx.fillText("cosm-world.com", W / 2, H - 180);

  ctx.fillStyle = "rgba(255,83,183,0.8)";
  ctx.font = "bold 38px sans-serif";
  const hashtag = lang === "ja" ? "#Cosm  #星雲のささやき" : "#Cosm  #CosmicWhisper";
  ctx.fillText(hashtag, W / 2, H - 110);

  // --- ダウンロード ---
  const link = document.createElement("a");
  link.download = "cosm-emotion-card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
};

/* ==========================================================================
   ② 診断結果カード画像生成 (Canvas 9:16)
   診断結果をバイラルシェア用カードとして書き出す（動的OGP代替）
   ========================================================================== */

/**
 * ② 診断結果カード (9:16) を Canvas で生成し PNG としてダウンロード
 * @param {{ title: string, desc: string, badge: string }} diagData
 * @param {string} lang - "ja" | "en"
 */
const exportDiagnosisCard = (diagData, lang = "ja") => {
  const W = 1080, H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // --- 背景 (紫系グラデーション — 診断カードはパープル基調) ---
  const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, H * 0.7);
  bg.addColorStop(0, "#1a0535");
  bg.addColorStop(0.5, "#0d0220");
  bg.addColorStop(1, "#030107");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // --- 星屑 ---
  drawCardStars(ctx, W, H, 280);

  // --- 星雲オーラ (紫) ---
  const nebula = ctx.createRadialGradient(W * 0.3, H * 0.35, 0, W * 0.3, H * 0.35, W * 0.65);
  nebula.addColorStop(0, "rgba(189,43,246,0.18)");
  nebula.addColorStop(0.6, "rgba(255,83,183,0.06)");
  nebula.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalCompositeOperation = "screen";
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";

  // --- ヘッダー ---
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 68px Outfit, sans-serif";
  ctx.fillText("🌌 Cosm", W / 2, 155);

  ctx.fillStyle = "rgba(189,43,246,0.9)";
  ctx.font = "bold 38px sans-serif";
  const heading = lang === "ja" ? "コズミック感情診断" : "Cosmic Personality Diagnosis";
  ctx.fillText(heading, W / 2, 225);

  // --- 診断タイプカード ---
  const cardX = 60, cardY = 600, cardW = W - 120, cardH = 660, cardR = 52;
  canvasRoundRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fillStyle = "rgba(20,6,40,0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(189,43,246,0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // --- 星のアイコン ---
  ctx.save();
  ctx.shadowBlur = 80;
  ctx.shadowColor = "#bd2bf6";
  ctx.font = "110px sans-serif";
  ctx.fillText("✨", W / 2, cardY + 130);
  ctx.restore();

  // --- タイトル ---
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 56px sans-serif";
  const lastY = canvasWrapText(ctx, diagData.title, W / 2, cardY + 240, cardW - 100, 74);

  // --- 区切りライン ---
  ctx.strokeStyle = "rgba(189,43,246,0.3)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 80, lastY + 55);
  ctx.lineTo(cardX + cardW - 80, lastY + 55);
  ctx.stroke();

  // --- 説明文 ---
  ctx.fillStyle = "rgba(163,156,180,0.85)";
  ctx.font = "36px sans-serif";
  canvasWrapText(ctx, diagData.desc, W / 2, lastY + 110, cardW - 120, 56);

  // --- バッジ ---
  const badgeY = cardY + cardH - 80;
  ctx.fillStyle = "rgba(255,83,183,0.15)";
  canvasRoundRect(ctx, cardX + 80, badgeY - 44, cardW - 160, 60, 30);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,83,183,0.45)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#ff53b7";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(diagData.badge, W / 2, badgeY);

  // --- フッター ---
  ctx.fillStyle = "rgba(163,156,180,0.6)";
  ctx.font = "36px Outfit, sans-serif";
  ctx.fillText("cosm-world.com/diagnosis", W / 2, H - 180);

  ctx.fillStyle = "rgba(189,43,246,0.85)";
  ctx.font = "bold 38px sans-serif";
  const tag = lang === "ja" ? "#Cosm  #コズミック診断  #星座" : "#Cosm  #CosmicDiagnosis";
  ctx.fillText(tag, W / 2, H - 110);

  // --- ダウンロード ---
  const link = document.createElement("a");
  link.download = "cosm-diagnosis-card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
};

