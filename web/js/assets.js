// Asset-Loader für design.art PNG-Spritesheets + JSON-Manifeste in web/assets/
// Lädt marx, miet-hai, portraits, hud, ring und title automatisch und fällt pro
// fehlender Datei/Frame sauber auf prozedurale 8-Bit-Platzhalter zurück.

export class AssetStore {
  constructor(basePath = './assets') {
    this.basePath = basePath;
    this.sheets = {}; // { marx, 'miet-hai', portraits, ... }
    this.images = {}; // { ring, title, logo, logoSmall }
    this.hud = null;  // { image, slots, w, h }
    this.controller = null; // { image, frames, wings, ... }
  }

  async loadAll() {
    await Promise.allSettled([
      this._loadSheet('marx', `${this.basePath}/marx.json`),
      this._loadSheet('miet-hai', `${this.basePath}/miet-hai.json`),
      this._loadSheet('kryptobro', `${this.basePath}/kryptobro.json`),
      this._loadSheet('baron-monopol', `${this.basePath}/baron-monopol.json`),
      this._loadSheet('tech-millionaer', `${this.basePath}/tech-millionaer.json`),
      this._loadSheet('koenig-leberkaes', `${this.basePath}/koenig-leberkaes.json`),
      this._loadSheet('portraits', `${this.basePath}/portraits.json`),
      this._loadHud(`${this.basePath}/hud.json`),
      this._loadController(`${this.basePath}/controller.json`),
      this._loadImage('ring', `${this.basePath}/ring.png`),
      this._loadImage('title', `${this.basePath}/title.png`),
      this._loadImage('logo', `${this.basePath}/logo.png`),
      this._loadImage('logoSmall', `${this.basePath}/logo-small.png`),
    ]);
  }

  async _loadSheet(key, jsonUrl) {
    try {
      const res = await fetch(jsonUrl, { cache: 'no-store' });
      if (!res.ok) return;
      const manifest = await res.json();
      if (!manifest || !manifest.image || !manifest.frames) return;
      const imgUrl = manifest.image.startsWith('http') || manifest.image.startsWith('/')
        ? manifest.image
        : `${this.basePath}/${manifest.image}`;
      const img = await this._fetchImage(imgUrl);
      if (!img) return;
      this.sheets[key] = {
        image: img,
        anchor: manifest.anchor || 'bottom-center',
        frames: manifest.frames,
      };
    } catch {
      // Platzhalter bleibt aktiv
    }
  }

  async _loadHud(jsonUrl) {
    try {
      const res = await fetch(jsonUrl, { cache: 'no-store' });
      if (!res.ok) return;
      const manifest = await res.json();
      if (!manifest || !manifest.image || !manifest.slots) return;
      const img = await this._fetchImage(`${this.basePath}/${manifest.image}`);
      if (!img) return;
      this.hud = {
        image: img,
        w: manifest.w || 256,
        h: manifest.h || 40,
        slots: manifest.slots,
      };
    } catch {
      // Fallback HUD bleibt aktiv
    }
  }

  async _loadController(jsonUrl) {
    try {
      const res = await fetch(jsonUrl, { cache: 'no-store' });
      if (!res.ok) return;
      const manifest = await res.json();
      if (!manifest || !manifest.image || !manifest.frames || !manifest.wings) return;
      const img = await this._fetchImage(`${this.basePath}/${manifest.image}`);
      if (!img) return;
      this.controller = {
        ...manifest,
        image: img,
      };
    } catch {
      // Prozeduraler NES-Controller-Fallback bleibt aktiv
    }
  }

  async _loadImage(key, url) {
    const img = await this._fetchImage(url);
    if (img) this.images[key] = img;
  }

  _fetchImage(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  drawSprite(ctx, sheetKey, frameName, anchorX, anchorY, options = {}) {
    const sheet = this.sheets[sheetKey];
    if (!sheet) return false;
    const frame = sheet.frames[frameName] || sheet.frames.idle_1 || sheet.frames.idle;
    if (!frame) return false;

    const { flipX = false, alpha = 1, dx = 0, dy = 0, centerY = false } = options;
    const ox = (frame.ox || 0) + dx;
    const oy = (frame.oy || 0) + dy;
    const drawX = Math.round(anchorX - frame.w / 2 + ox);
    const drawY = centerY
      ? Math.round(anchorY - frame.h / 2 + oy)
      : Math.round(anchorY - frame.h + oy);

    ctx.save();
    ctx.globalAlpha = alpha;
    if (flipX) {
      ctx.translate(Math.round(anchorX * 2), 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(sheet.image, frame.x, frame.y, frame.w, frame.h, drawX, drawY, frame.w, frame.h);
    ctx.restore();
    return true;
  }
}
