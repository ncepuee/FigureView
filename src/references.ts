import { referencedFiles } from './notation';

/** Use the live TFile as the key so moving a note does not break its references. */
export class ReferenceIndex<Note> {
  private byNote = new Map<Note, Set<string>>();
  private byPath = new Map<string, Set<Note>>();
  private dirty = new Set<Note>();
  private initialized = false;

  /** Only the first tracked move needs to discover existing notes. */
  start(candidates: () => Iterable<Note>) {
    if (this.initialized) return;
    for (const note of candidates()) this.dirty.add(note);
    this.initialized = true;
  }

  invalidate(note: Note) {
    this.dirty.add(note);
  }

  pending(): Note[] { return Array.from(this.dirty); }

  targets(path: string): Note[] { return Array.from(this.byPath.get(path) ?? []); }

  forget(note: Note) {
    this.dirty.delete(note);
    for (const key of this.byNote.get(note) ?? []) {
      const values = this.byPath.get(key);
      values?.delete(note);
      if (!values?.size) this.byPath.delete(key);
    }
    this.byNote.delete(note);
  }

  update(note: Note, text: string) {
    this.forget(note);
    const keys = new Set<string>();
    for (const path of referencedFiles(text)) {
      keys.add(path);
      for (let end = path.indexOf('/'); end > 0; end = path.indexOf('/', end + 1)) {
        keys.add(path.slice(0, end));
      }
    }
    if (!keys.size) return;
    this.byNote.set(note, keys);
    for (const key of keys) {
      const hits = this.byPath.get(key) ?? new Set<Note>();
      hits.add(note);
      this.byPath.set(key, hits);
    }
  }
}
