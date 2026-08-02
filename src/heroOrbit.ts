// Scroll-scrubbed hero visual. Draws a frame per scroll progress (0..1).
//
// Reads /assets/frames/hero/manifest.json for the real Kling HERO ORBIT frame
// sequence when present, falling back to a procedural turntable effect over
// the static photo if the manifest is missing.

const PLACEHOLDER_IMAGE = '/assets/ivan-source.jpg'
const MANIFEST_URL = '/assets/frames/hero/manifest.json'

interface Manifest {
  count: number
  pattern: string
}

export class HeroOrbit {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpr = Math.min(window.devicePixelRatio || 1, 2)
  private width = 0
  private height = 0

  private mode: 'loading' | 'procedural' | 'frames' = 'loading'
  private placeholderFiltered: HTMLCanvasElement | null = null
  private frames: HTMLImageElement[] = []
  private lastDrawnFrame: HTMLImageElement | null = null
  private progress = 0
  private rafScheduled = false

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2D canvas context unavailable')
    this.ctx = ctx
    this.resize()
    window.addEventListener('resize', () => this.resize())
  }

  async load() {
    try {
      const res = await fetch(MANIFEST_URL)
      if (res.ok) {
        const manifest: Manifest = await res.json()
        // Resolves as soon as frame 0 is ready so the orbit can paint
        // immediately, instead of blocking on all ~200 frames — that wait
        // previously caused a jarring pop-in if the user scrolled early.
        // The remaining frames keep loading in the background and each one
        // repaints the canvas if it happens to match the current scroll spot.
        await this.loadFrames(manifest)
        this.mode = 'frames'
        this.draw()
        return
      }
    } catch {
      // no manifest yet — fall through to procedural placeholder
    }
    await this.loadPlaceholder()
    this.mode = 'procedural'
    this.draw()
  }

  private loadPlaceholder(): Promise<void> {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        // Bake the color grade once into an offscreen canvas — ctx.filter is
        // expensive to recompute every scroll frame, so we pay that cost a
        // single time here instead of on every draw().
        const off = document.createElement('canvas')
        off.width = img.naturalWidth
        off.height = img.naturalHeight
        const offCtx = off.getContext('2d')
        if (offCtx) {
          offCtx.filter = 'grayscale(0.15) contrast(1.08) brightness(0.92)'
          offCtx.drawImage(img, 0, 0)
          this.placeholderFiltered = off
        }
        resolve()
      }
      img.onerror = () => resolve()
      img.src = PLACEHOLDER_IMAGE
    })
  }

  private loadFrames(manifest: Manifest): Promise<void> {
    const paths = Array.from({ length: manifest.count }, (_, i) =>
      manifest.pattern.replace('%03d', String(i + 1).padStart(3, '0')),
    )
    this.frames = paths.map(() => new Image())

    return new Promise((resolveFirstFrame) => {
      let firstFrameSettled = false
      paths.forEach((path, i) => {
        const img = this.frames[i]
        const onSettle = () => {
          if (!firstFrameSettled) {
            firstFrameSettled = true
            resolveFirstFrame()
          }
          // A later frame may finish loading after the canvas already tried
          // (and skipped) drawing it — repaint if it's still the one wanted.
          const targetIdx = Math.min(
            this.frames.length - 1,
            Math.floor(this.progress * (this.frames.length - 1)),
          )
          if (i === targetIdx) this.draw()
        }
        img.onload = onSettle
        img.onerror = onSettle
        img.src = path
      })
    })
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.width = rect.width
    this.height = rect.height
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.draw()
  }

  setProgress(p: number) {
    this.progress = Math.min(1, Math.max(0, p))
    if (this.rafScheduled) return
    this.rafScheduled = true
    requestAnimationFrame(() => {
      this.rafScheduled = false
      this.draw()
    })
  }

  private draw() {
    if (this.mode === 'loading') return
    const { ctx, width, height } = this
    if (width === 0 || height === 0) return

    ctx.fillStyle = '#08090a'
    ctx.fillRect(0, 0, width, height)

    if (this.mode === 'frames' && this.frames.length) {
      const idx = Math.min(this.frames.length - 1, Math.floor(this.progress * (this.frames.length - 1)))
      const target = this.frames[idx]
      // Hold the last successfully drawn frame instead of flashing to a bare
      // background whenever the scroll-targeted frame hasn't loaded yet.
      const toDraw = target.naturalWidth ? target : this.lastDrawnFrame
      if (toDraw) {
        this.drawCover(toDraw)
        this.lastDrawnFrame = toDraw
      }
      this.rimLight(this.progress)
      return
    }

    this.drawProcedural()
  }

  private drawCover(img: HTMLImageElement) {
    const { ctx, width, height } = this
    if (!img.naturalWidth) return
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h)
  }

  private drawProcedural() {
    const { ctx, width, height, placeholderFiltered, progress } = this
    const source = placeholderFiltered
    if (!source || !source.width) return

    const angle = progress * Math.PI * 2 // one full orbit across the scroll range
    const turntable = Math.cos(angle) // -1..1, simulates a subject turning on a turntable
    const scaleX = 0.55 + Math.abs(turntable) * 0.45
    const facing = Math.cos(angle) >= 0 ? 1 : -1

    const baseH = height * 0.92
    const baseW = (source.width / source.height) * baseH

    ctx.save()
    ctx.translate(width / 2, height * 0.54)

    // contact shadow
    ctx.save()
    ctx.globalAlpha = 0.5
    ctx.fillStyle = '#000'
    ctx.beginPath()
    ctx.ellipse(0, baseH * 0.47, (baseW * scaleX) * 0.42, baseH * 0.045, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // emerald rim light glow on the leading edge (already color-graded via the offscreen cache).
    // Filled only over a box around the figure, not the full canvas — the gradient's alpha
    // is already ~0 past this radius, so the extra fill area was pure wasted rasterization.
    const rimX = facing * (baseW * scaleX) * 0.32
    const glowRadius = baseH * 0.65
    const glow = ctx.createRadialGradient(rimX, 0, 0, rimX, 0, glowRadius)
    glow.addColorStop(0, 'rgba(16, 185, 129, 0.55)')
    glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(rimX - glowRadius, -glowRadius, glowRadius * 2, glowRadius * 2)

    // the figure
    ctx.scale(scaleX * facing, 1)
    ctx.drawImage(source, -baseW / 2 / facing, -baseH / 2, baseW / facing, baseH)
    ctx.restore()

    // Vignette is handled by the static .hero-vignette CSS overlay, not redrawn per frame.
  }

  private rimLight(progress: number) {
    const { ctx, width, height } = this
    const sweep = progress * Math.PI * 2
    const x = width / 2 + Math.cos(sweep) * width * 0.34
    const grad = ctx.createRadialGradient(x, height * 0.5, 0, x, height * 0.5, height * 0.5)
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.18)')
    grad.addColorStop(1, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
  }
}
