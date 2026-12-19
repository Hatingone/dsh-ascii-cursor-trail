window.__ModuleLoader__.load({
  id: 'dsh-ascii-cursor-trail',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const HERO_GLYPHS = ['0', '1', '<', '>', '#', '*', '/', '+', '=', '{', '}', '[', ']', '\\'];
    const DUST_GLYPHS = ['0', '1', '<', '>', '/', '\\', '{', '}', '[', ']', '+', '-', '=', '~', '_', ';', ':', '|', '@', '%'];
    const SPACING = 22;
    const CLUSTER_SIZE = 4;
    const DUST_PER_CLUSTER = 2;
    const HERO_SIZE = [7, 9.5];
    const DUST_SIZE = [5.5, 7];
    const MAX_PARTICLES = 220;
    const MAX_DPR = 2;
    const MAX_CANVAS_PIXELS = 8_000_000;
    const IDLE_GAP_MS = 260;
    const SIZE_MIN = 0.5;
    const SIZE_MAX = 2;
    const OPACITY_MIN = 0.1;
    const OPACITY_MAX = 1;
    const DEFAULT_SIZE = 1;
    const DEFAULT_OPACITY = 0.5;
    const SETTINGS_NS = 'asciiCursorTrailSettings';
    const SETTINGS_KEY = 'dsh-ascii-cursor-trail#ascii-cursor-trail';

    const SETTINGS_COPY = {
      ru: {
        title: 'Настройки ASCII-шлейфа',
        size: 'Размер символов',
        sizeHint: 'Общий масштаб всех символов. 100% — исходный размер: основные глифы 7–9,5 px, мелкие — 5,5–7 px.',
        opacity: 'Непрозрачность',
        opacityHint: 'Максимальная яркость символов. 50% — значение по умолчанию; меньше — прозрачнее.',
        smaller: 'Меньше',
        larger: 'Больше',
        dimmer: 'Прозрачнее',
        brighter: 'Ярче',
        save: 'Сохранить',
        discard: 'Отменить',
        defaults: 'По умолчанию',
        idle: 'Настройки сохранены.',
        unsaved: 'Есть несохранённые изменения.',
        saving: 'Сохраняю…',
        saved: 'Сохранено — шлейф уже использует новые настройки.',
        failed: 'Не удалось сохранить. Попробуйте ещё раз.',
        loading: 'Загружаем настройки…',
        locked: 'Настройки недоступны для изменения в этом профиле.',
      },
      en: {
        title: 'ASCII trail settings',
        size: 'Glyph size',
        sizeHint: 'Overall scale of every glyph. 100% is the base size: main glyphs are 7–9.5 px, tiny ones 5.5–7 px.',
        opacity: 'Opacity',
        opacityHint: 'Maximum glyph brightness. 50% is the default; lower values are more transparent.',
        smaller: 'Smaller',
        larger: 'Larger',
        dimmer: 'Fainter',
        brighter: 'Brighter',
        save: 'Save',
        discard: 'Discard',
        defaults: 'Reset to defaults',
        idle: 'Settings are saved.',
        unsaved: 'You have unsaved changes.',
        saving: 'Saving…',
        saved: 'Saved — the trail is already using the new settings.',
        failed: 'Couldn’t save. Please try again.',
        loading: 'Loading settings…',
        locked: 'Settings can’t be changed in this profile.',
      },
      zh: {
        title: 'ASCII 轨迹设置',
        size: '字符大小',
        sizeHint: '所有字符的整体缩放。100% 为默认大小：主字符 7–9.5 像素，细小字符 5.5–7 像素。',
        opacity: '不透明度',
        opacityHint: '字符的最大亮度。50% 为默认值；数值越低越透明。',
        smaller: '更小',
        larger: '更大',
        dimmer: '更透明',
        brighter: '更亮',
        save: '保存',
        discard: '放弃',
        defaults: '恢复默认值',
        idle: '设置已保存。',
        unsaved: '有未保存的更改。',
        saving: '正在保存…',
        saved: '已保存，轨迹已使用新设置。',
        failed: '保存失败，请重试。',
        loading: '正在加载设置…',
        locked: '无法在当前配置中更改设置。',
      },
    };

    const SETTINGS_CSS = `
      .ascii-trail-settings {
        display: flex;
        flex-direction: column;
        gap: 18px;
        width: 100%;
        max-width: 640px;
        padding: 16px 0 4px;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.5;
      }
      .ascii-trail-setting { display: flex; flex-direction: column; gap: 7px; }
      .ascii-trail-setting-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
      .ascii-trail-setting-label { font-weight: 600; color: var(--dsw-alias-label-primary); }
      .ascii-trail-setting-value { color: var(--dsw-alias-brand-primary); font-weight: 600; font-variant-numeric: tabular-nums; }
      .ascii-trail-range { width: 100%; margin: 0; accent-color: var(--dsw-alias-brand-primary); cursor: pointer; }
      .ascii-trail-range:disabled { cursor: default; opacity: 0.5; }
      .ascii-trail-range:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; border-radius: 4px; }
      .ascii-trail-range-ends { display: flex; justify-content: space-between; gap: 12px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ascii-trail-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ascii-trail-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 2px; }
      .ascii-trail-status { flex: 1 1 210px; min-height: 20px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .ascii-trail-status[data-tone="success"] { color: var(--dsw-alias-state-success-primary); }
      .ascii-trail-status[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }
      .ascii-trail-buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-left: auto; }
      .ascii-trail-button { appearance: none; min-height: 30px; padding: 5px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
      .ascii-trail-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
      .ascii-trail-button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .ascii-trail-button:disabled { opacity: 0.45; cursor: default; }
      .ascii-trail-button-primary { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); font-weight: 600; }
    `;

    function numberSetting(ref, fallback, min, max) {
      try {
        const value = ref && typeof ref.get === 'function' ? ref.get() : ref;
        if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
        return Math.min(max, Math.max(min, value));
      } catch {
        return fallback;
      }
    }

    function subscribeSetting(ref, listener) {
      if (!ref || typeof ref.subscribe !== 'function') return () => {};
      try {
        const dispose = ref.subscribe(listener);
        return typeof dispose === 'function' ? dispose : () => {};
      } catch {
        return () => {};
      }
    }

    function createPalette(probe) {
      const fallback = {
        brand: '#3b82f6',
        primary: '#6b7280',
        secondary: '#8b95a5',
        mono: 'ui-monospace, "Cascadia Code", Consolas, monospace',
      };
      try {
        const computed = window.getComputedStyle(document.body);
        const read = (name) => computed.getPropertyValue(name).trim();
        const readColor = (name, fallbackColor) => {
          const raw = read(name);
          if (!raw) return fallbackColor;
          if (probe) {
            // Resolve token aliases and color-mix() into the rgb() form Canvas accepts.
            probe.style.color = `var(${name})`;
            const resolved = window.getComputedStyle(probe).color.trim();
            if (resolved) return resolved;
          }
          return raw;
        };
        const mono = read('--dsh-font-family-code').replace(/\s+/g, ' ');
        return {
          brand: readColor('--dsw-alias-brand-primary', fallback.brand),
          primary: readColor('--dsw-alias-label-primary', fallback.primary),
          secondary: readColor('--dsw-alias-label-secondary', fallback.secondary),
          mono: mono || fallback.mono,
        };
      } catch {
        return fallback;
      }
    }

    function AsciiCursorTrail(props = {}) {
      const canvasRef = React.useRef(null);
      const probeRef = React.useRef(null);
      const sizeRef = props.configSize;
      const opacityRef = props.configOpacity;

      React.useEffect(() => {
        const canvas = canvasRef.current;
        const probe = probeRef.current;
        if (!canvas || !probe) return undefined;
        const context = canvas.getContext('2d', { alpha: true });
        if (!context) return undefined;

        const motionQuery = typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)')
          : null;
        let reduced = Boolean(motionQuery && motionQuery.matches);
        let disposed = false;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let raf = 0;
        let lastFrame = 0;
        let lastX = 0;
        let lastY = 0;
        let lastAt = 0;
        let carry = 0;
        let particles = [];
        let palette = createPalette(probe);
        let paletteAt = 0;
        let resizeObserver = null;
        let sizeScale = numberSetting(sizeRef, DEFAULT_SIZE, SIZE_MIN, SIZE_MAX);
        let opacityScale = numberSetting(opacityRef, DEFAULT_OPACITY, OPACITY_MIN, OPACITY_MAX);

        const random = (min, max) => min + Math.random() * (max - min);
        const pick = (list) => list[(Math.random() * list.length) | 0];

        function addParticle(x, y, directionX, directionY, dust) {
          if (particles.length >= MAX_PARTICLES) particles.shift();

          const hero = !dust;
          const moving = Math.hypot(directionX, directionY);

          if (dust) {
            if (moving > 0.05) {
              const side = Math.random() < 0.5 ? -1 : 1;
              x += (-directionY / moving) * side * random(3, 9) - directionX * random(4, 14);
              y += (directionX / moving) * side * random(3, 9) - directionY * random(4, 14);
            } else {
              x += random(-3, 3);
              y += random(-3, 3);
            }
          }

          const tone = hero ? (Math.random() < 0.62 ? 'brand' : 'primary') : 'secondary';
          // A reduced-motion preference keeps a gentler version of the flight
          // instead of freezing the glyphs or turning the effect off.
          const motion = reduced ? 0.72 : 1;
          const downward = Math.random() < 0.6;
          const angle = downward
            ? random(Math.PI * 0.12, Math.PI * 0.88)
            : random(0, Math.PI * 2);
          const speed = random(hero ? 45 : 28, hero ? 135 : 78) * motion;
          const momentum = moving > 0.05 ? random(6, 24) : 0;
          const sway = random(0, Math.PI * 2);

          particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed + directionX * momentum,
            vy: Math.sin(angle) * speed + directionY * momentum + (downward ? random(8, 24) : random(4, 14)),
            glyph: pick(hero ? HERO_GLYPHS : DUST_GLYPHS),
            age: 0,
            life: hero ? random(950, 1300) : random(760, 1100),
            size: random(...(hero ? HERO_SIZE : DUST_SIZE)),
            weight: hero ? (Math.random() < 0.2 ? 700 : 600) : 500,
            rotation: reduced ? random(-0.03, 0.03) : hero ? random(-0.06, 0.06) : random(-0.22, 0.22),
            spin: reduced ? 0 : random(-0.22, 0.22),
            sway,
            swayStrength: reduced ? 0 : random(2.5, 7),
            gravity: (hero ? random(85, 130) : random(65, 100)) * motion,
            drag: hero ? random(0.8, 1.15) : random(1, 1.45),
            tone,
            // Relative weights: opacityScale below turns these into the
            // visible alpha, so the setting directly controls brightness.
            alpha: hero ? (tone === 'brand' ? 1 : 0.72) : 0.6,
          });
        }

        function emitAt(x, y, velocityX, velocityY) {
          // Every point of the trail is a little constellation of tiny glyphs,
          // including the first one under a resting pointer. Reduced motion
          // keeps the constellation but softens its flight and disables spin.
          const heroCount = reduced ? CLUSTER_SIZE + 1 : CLUSTER_SIZE;
          for (let index = 0; index < heroCount; index += 1) {
            const angle = (Math.PI * 2 * index) / heroCount + random(-0.35, 0.35);
            addParticle(
              x + Math.cos(angle) * random(4, 8),
              y + Math.sin(angle) * random(2.5, 5.5),
              velocityX,
              velocityY,
              false,
            );
          }
          if (!reduced) {
            for (let index = 0; index < DUST_PER_CLUSTER; index += 1) {
              addParticle(
                x + random(-9, 9),
                y + random(-6, 6),
                velocityX,
                velocityY,
                true,
              );
            }
          }
        }

        function clearTrail() {
          if (raf !== 0) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
          particles = [];
          if (width > 0 && height > 0) {
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
        }

        function resize() {
          if (disposed) return;
          const rect = canvas.getBoundingClientRect();
          const nextWidth = Math.max(1, Math.round(rect.width));
          const nextHeight = Math.max(1, Math.round(rect.height));
          const pixelBudgetDpr = Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, nextWidth * nextHeight));
          const nextDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR, pixelBudgetDpr);
          if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;

          if (raf !== 0) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
          particles = [];
          width = nextWidth;
          height = nextHeight;
          dpr = nextDpr;
          canvas.width = Math.max(1, Math.round(width * dpr));
          canvas.height = Math.max(1, Math.round(height * dpr));
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
          context.clearRect(0, 0, width, height);
          lastAt = 0;
          carry = 0;
        }

        function drawFrame(now) {
          if (width <= 0 || height <= 0) return;
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
          context.globalAlpha = 1;
          context.clearRect(0, 0, width, height);

          if (now - paletteAt > 500) {
            palette = createPalette(probe);
            paletteAt = now;
          }

          context.textAlign = 'center';
          context.textBaseline = 'middle';

          for (const particle of particles) {
            const progress = particle.age / particle.life;
            if (progress >= 1) continue;
            const fadeIn = Math.min(1, particle.age / 40);
            const fadeOut = Math.pow(1 - progress, 1.35);
            const alpha = particle.alpha * opacityScale * fadeIn * fadeOut;
            if (alpha <= 0.002) continue;

            const angle = particle.rotation + particle.spin * progress;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            context.globalAlpha = alpha;
            context.fillStyle = palette[particle.tone];
            context.font = `${particle.weight} ${(particle.size * sizeScale).toFixed(1)}px ${palette.mono}`;
            context.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, particle.x * dpr, particle.y * dpr);
            context.fillText(particle.glyph, 0, 0);
          }

          context.globalAlpha = 1;
          context.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function frame(now) {
          raf = 0;
          if (disposed) return;

          const elapsed = Math.min(64, Math.max(0, now - lastFrame));
          lastFrame = now;
          const seconds = elapsed / 1000;
          let write = 0;

          for (let read = 0; read < particles.length; read += 1) {
            const particle = particles[read];
            particle.age += elapsed;
            if (particle.age >= particle.life) continue;
            const damp = Math.exp(-particle.drag * seconds);
            particle.vx *= damp;
            particle.vy = particle.vy * damp + particle.gravity * seconds;
            particle.x += (particle.vx + Math.sin(particle.age * 0.006 + particle.sway) * particle.swayStrength) * seconds;
            particle.y += particle.vy * seconds;
            particles[write] = particle;
            write += 1;
          }
          particles.length = write;

          drawFrame(now);
          if (particles.length > 0) raf = requestAnimationFrame(frame);
          else if (width > 0 && height > 0) {
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
        }

        function schedule() {
          if (disposed || raf !== 0) return;
          lastFrame = performance.now();
          raf = requestAnimationFrame(frame);
        }

        function onPointerMove(event) {
          if (disposed || event.isPrimary === false || event.pointerType === 'touch') return;

          const rect = canvas.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
            lastAt = 0;
            carry = 0;
            return;
          }

          const now = performance.now();
          if (lastAt === 0 || now - lastAt > IDLE_GAP_MS) {
            lastX = x;
            lastY = y;
            lastAt = now;
            carry = 0;
            emitAt(x, y, 0, 0);
            schedule();
            return;
          }

          const dt = Math.max(4, Math.min(60, now - lastAt));
          const originX = lastX;
          const originY = lastY;
          const dx = x - originX;
          const dy = y - originY;
          lastX = x;
          lastY = y;
          lastAt = now;

          const distance = Math.hypot(dx, dy);
          if (distance < 0.25) return;

          if (distance > 260) {
            carry = 0;
            emitAt(x, y, 0, 0);
            schedule();
            return;
          }

          const velocityX = dx / dt;
          const velocityY = dy / dt;
          const budget = carry + distance;
          const count = Math.floor(budget / SPACING);
          for (let index = 0; index < count; index += 1) {
            const along = SPACING - carry + index * SPACING;
            const t = along / distance;
            emitAt(originX + dx * t, originY + dy * t, velocityX, velocityY);
          }
          carry = budget - count * SPACING;
          if (count > 0) schedule();
        }

        function resetPointer() {
          lastAt = 0;
          carry = 0;
        }

        function onMotionChange(event) {
          reduced = event.matches;
          clearTrail();
          resetPointer();
        }

        function onVisibilityChange() {
          if (document.hidden) {
            clearTrail();
            resetPointer();
          }
        }

        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('resize', resize, { passive: true });
        document.documentElement.addEventListener('mouseleave', resetPointer);
        document.addEventListener('visibilitychange', onVisibilityChange);
        if (motionQuery) {
          if (typeof motionQuery.addEventListener === 'function') motionQuery.addEventListener('change', onMotionChange);
          else if (typeof motionQuery.addListener === 'function') motionQuery.addListener(onMotionChange);
        }
        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(canvas);
        }
        resize();
        const stopSize = subscribeSetting(sizeRef, () => {
          sizeScale = numberSetting(sizeRef, DEFAULT_SIZE, SIZE_MIN, SIZE_MAX);
        });
        const stopOpacity = subscribeSetting(opacityRef, () => {
          opacityScale = numberSetting(opacityRef, DEFAULT_OPACITY, OPACITY_MIN, OPACITY_MAX);
        });

        return () => {
          disposed = true;
          stopSize();
          stopOpacity();
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('resize', resize);
          document.documentElement.removeEventListener('mouseleave', resetPointer);
          document.removeEventListener('visibilitychange', onVisibilityChange);
          if (motionQuery) {
            if (typeof motionQuery.removeEventListener === 'function') motionQuery.removeEventListener('change', onMotionChange);
            else if (typeof motionQuery.removeListener === 'function') motionQuery.removeListener(onMotionChange);
          }
          if (resizeObserver) resizeObserver.disconnect();
          clearTrail();
        };
      }, [sizeRef, opacityRef]);

      return h(
        'div',
        {
          'data-ascii-cursor-trail': '',
          'aria-hidden': true,
          style: {
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            userSelect: 'none',
          },
        },
        h('canvas', {
          ref: canvasRef,
          style: {
            display: 'block',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          },
        }),
        h('span', {
          ref: probeRef,
          'aria-hidden': true,
          style: {
            position: 'absolute',
            width: 0,
            height: 0,
            overflow: 'hidden',
            visibility: 'hidden',
            pointerEvents: 'none',
          },
        }),
      );
    }

    function CursorTrailSettings(props = {}) {
      const form = props.form;
      const translate = typeof props.t === 'function'
        ? props.t
        : key => SETTINGS_COPY.en[key] || key;
      const state = form && form.state;
      const value = state && state.value && typeof state.value === 'object' ? state.value : {};
      const savedSizePct = Math.round(numberSetting(value.size, DEFAULT_SIZE, SIZE_MIN, SIZE_MAX) * 100);
      const savedOpacityPct = Math.round(numberSetting(value.opacity, DEFAULT_OPACITY, OPACITY_MIN, OPACITY_MAX) * 100);
      const [sizePct, setSizePct] = React.useState(savedSizePct);
      const [opacityPct, setOpacityPct] = React.useState(savedOpacityPct);
      const [saving, setSaving] = React.useState(false);
      const [status, setStatus] = React.useState(null);
      const revision = state ? state.revision : undefined;
      const writable = Boolean(state && state.writable);
      const dirty = sizePct !== savedSizePct || opacityPct !== savedOpacityPct;
      const disabled = !form || !state || !writable || saving;

      React.useEffect(() => {
        setSizePct(savedSizePct);
        setOpacityPct(savedOpacityPct);
      }, [savedSizePct, savedOpacityPct, revision]);

      async function save() {
        if (!form || !state || !writable || saving || !dirty) return;
        setSaving(true);
        setStatus(null);
        try {
          const accepted = await form.mutate([
            { op: 'set', path: ['size'], value: sizePct / 100 },
            { op: 'set', path: ['opacity'], value: opacityPct / 100 },
          ], state.revision);
          setStatus(accepted ? 'saved' : 'failed');
        } catch {
          setStatus('failed');
        } finally {
          setSaving(false);
        }
      }

      function discard() {
        setSizePct(savedSizePct);
        setOpacityPct(savedOpacityPct);
        setStatus(null);
      }

      function resetDefaults() {
        setSizePct(Math.round(DEFAULT_SIZE * 100));
        setOpacityPct(Math.round(DEFAULT_OPACITY * 100));
        setStatus(null);
      }

      let statusKey = 'idle';
      let statusTone = 'neutral';
      if (!form || !state) {
        statusKey = 'loading';
      } else if (!writable) {
        statusKey = 'locked';
      } else if (status === 'saved') {
        statusKey = 'saved';
        statusTone = 'success';
      } else if (status === 'failed') {
        statusKey = 'failed';
        statusTone = 'error';
      } else if (saving) {
        statusKey = 'saving';
      } else if (dirty) {
        statusKey = 'unsaved';
      }

      function slider(key, label, hintKey, minimum, maximum, current, setter) {
        const id = `ascii-cursor-trail-${key}`;
        const hintId = `${id}-hint`;
        return h(
          'div',
          { className: 'ascii-trail-setting', key },
          h(
            'div',
            { className: 'ascii-trail-setting-head' },
            h('label', { className: 'ascii-trail-setting-label', htmlFor: id }, label),
            h('output', { className: 'ascii-trail-setting-value', htmlFor: id }, `${current}%`),
          ),
          h('input', {
            id,
            className: 'ascii-trail-range',
            type: 'range',
            min: minimum,
            max: maximum,
            step: 5,
            value: current,
            disabled,
            'aria-describedby': hintId,
            onChange(event) {
              setter(Number(event.target.value));
              setStatus(null);
            },
          }),
          h(
            'div',
            { className: 'ascii-trail-range-ends', 'aria-hidden': true },
            h('span', null, key === 'size' ? translate('smaller') : translate('dimmer')),
            h('span', null, key === 'size' ? translate('larger') : translate('brighter')),
          ),
          h('p', { className: 'ascii-trail-hint', id: hintId }, translate(hintKey)),
        );
      }

      return h(
        'div',
        {
          className: 'ascii-trail-settings',
          role: 'group',
          'aria-label': translate('title'),
          'data-ascii-trail-settings': '',
        },
        h('style', { key: 'style' }, SETTINGS_CSS),
        slider('size', translate('size'), 'sizeHint', 50, 200, sizePct, setSizePct),
        slider('opacity', translate('opacity'), 'opacityHint', 10, 100, opacityPct, setOpacityPct),
        h(
          'div',
          { className: 'ascii-trail-actions', key: 'actions' },
          h(
            'span',
            {
              className: 'ascii-trail-status',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
              'data-tone': statusTone,
            },
            translate(statusKey),
          ),
          h(
            'div',
            { className: 'ascii-trail-buttons' },
            h('button', {
              type: 'button',
              className: 'ascii-trail-button',
              disabled,
              onClick: resetDefaults,
            }, translate('defaults')),
            h('button', {
              type: 'button',
              className: 'ascii-trail-button',
              disabled: disabled || !dirty,
              onClick: discard,
            }, translate('discard')),
            h('button', {
              type: 'button',
              className: 'ascii-trail-button ascii-trail-button-primary',
              disabled: disabled || !dirty,
              onClick() { void save(); },
            }, saving ? translate('saving') : translate('save')),
          ),
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx, config) {
        const liveConfig = config || {};
        ctx.effect(
          () => ctx.locale.register(SETTINGS_NS, SETTINGS_COPY),
          'ascii-cursor-trail: settings locale',
        );
        ctx.effect(
          () => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
            name: 'shell.overlay',
            id: 'ascii-cursor-trail',
            order: -1000,
            inject: () => ({
              configSize: liveConfig.size,
              configOpacity: liveConfig.opacity,
            }),
          }, AsciiCursorTrail)),
          'ascii-cursor-trail: shell overlay',
        );
        ctx.effect(
          () => ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
            name: 'plugins.row.config',
            key: SETTINGS_KEY,
            locale: SETTINGS_NS,
          }, CursorTrailSettings)),
          'ascii-cursor-trail: row settings',
        );
      },
    };
  },
});
