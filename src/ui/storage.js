const STORAGE_KEY = 'cueb_3d_huaxiang_save_v1';

export class SaveStore {
  constructor() {
    this.data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          checkins: Array.isArray(parsed.checkins) ? parsed.checkins : ['south-gate'],
          cats: Array.isArray(parsed.cats) ? parsed.cats : [],
          dishes: Array.isArray(parsed.dishes) ? parsed.dishes : []
        };
      }
    } catch {
      // Ignore storage errors
    }
    return { checkins: ['south-gate'], cats: [], dishes: [] };
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota errors
    }
  }

  unlockCheckin(id) {
    if (this.data.checkins.includes(id)) return false;
    this.data.checkins.push(id);
    this._save();
    return true;
  }

  unlockCat(id) {
    if (this.data.cats.includes(id)) return false;
    this.data.cats.push(id);
    this._save();
    return true;
  }

  unlockDish(id) {
    if (this.data.dishes.includes(id)) return false;
    this.data.dishes.push(id);
    this._save();
    return true;
  }
}
