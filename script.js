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

      // 非表示またはスリープ時は処理を休止してデバイスを保護
      if (document.hidden || isSleeping) {
        animationFrameId = requestAnimationFrame(drawStarfield);
        return;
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
      }
    };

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
    
    // 初期ささやき（浮遊星）の配置
    const defaultWhisperStars = [
      { text: "うまく言えないけど寂しいな", x: 100, y: 80, vx: 0.05, vy: -0.04, r: 2.2, color: "#ff53b7" },
      { text: "明日もなんとか乗り切ろう", x: 280, y: 180, vx: -0.03, vy: 0.05, r: 2.5, color: "#00f2fe" },
      { text: "星空がとても綺麗だね", x: 150, y: 220, vx: 0.04, vy: 0.03, r: 3.0, color: "#bd2bf6" },
      { text: "誰かに届きますように", x: 380, y: 90, vx: -0.05, vy: -0.03, r: 2.0, color: "#ffd700" }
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
      
      // テキストクリア
      textInput.value = "";
      charCount.textContent = "0 / 140";

      // 打ち上げ時の効果音的な演出（ダミー）
      btnShoot.style.transform = "scale(0.95)";
      setTimeout(() => {
        btnShoot.style.transform = "none";
      }, 100);
    });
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

        // 表示のフェードイン切り替え
        choicesContainer.style.display = "none";
        resultContainer.style.display = "block";
      }
    });

    btnReset.addEventListener("click", () => {
      resultContainer.style.display = "none";
      choicesContainer.style.display = "flex";
    });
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
