// Scroll-scrubbed video visual. Draws a frame per scroll progress (0..1) from
// a pre-extracted JPEG sequence described by /assets/frames/<name>/manifest.json:
//   { "count": 81, "pattern": "/assets/frames/<name>/%03d.jpg" }

interface Manifest {
  count: number
  pattern: string
}

export class FrameScrubber {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private dpr = Math.min(window.devicePixelRatio || 1, 2)
  private width = 0
  private height = 0

  private frames: HTMLImageElement[] = []
  private progress = 0
  private rafScheduled = false
  private ready = false

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('2D canvas context unavailable')
    this.ctx = ctx
    this.resize()
    window.addEventListener('resize', () => this.resize())
  }

  async load(name: string) {
    const res = await fetch(`/assets/frames/${name}/manifest.json`)
    const manifest: Manifest = await res.json()
    const loaders = Array.from({ length: manifest.count }, (_, i) => {
      const path = manifest.pattern.replace('%03d', String(i + 1).padStart(3, '0'))
      return new Promise<HTMLImageElement>((resolve) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = () => resolve(img)
        img.src = path
      })
    })
    this.frames = await Promise.all(loaders)
    this.ready = true
    this.draw()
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
    if (!this.ready || !this.frames.length) return
    const { ctx, width, height } = this
    if (width === 0 || height === 0) return

    ctx.fillStyle = '#08090a'
    ctx.fillRect(0, 0, width, height)

    const idx = Math.min(this.frames.length - 1, Math.floor(this.progress * (this.frames.length - 1)))
    this.drawCover(this.frames[idx])
  }

  private drawCover(img: HTMLImageElement) {
    const { ctx, width, height } = this
    if (!img.naturalWidth) return
    const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h)
  }
}
