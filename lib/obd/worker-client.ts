import { LIMITS } from './csv';
import type { Run } from './drive-session';
import type { Request, Response } from './protocol';
export interface WorkerPort {
  onmessage: ((event: MessageEvent<Response>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(message: Request, transfer: Transferable[]): void;
  terminate(): void;
}
export class LogWorkerClient {
  private seq = 0;
  private pending = new Map<number, { resolve: (value: Response) => void; reject: (error: Error) => void }>();
  private readers: Partial<Record<Run, FileReader>> = {};
  private disposed = false;
  constructor(private worker: WorkerPort) {
    worker.onmessage = ({ data }) => { const p = this.pending.get(data.id); this.pending.delete(data.id); if (p) { if ('error' in data) p.reject(new Error(data.error)); else p.resolve(data); } };
    worker.onerror = () => this.dispose('Background processing failed. Try a smaller log or reload the page.');
  }
  private cancelRead(run: Run) {
    const reader = this.readers[run];
    delete this.readers[run];
    reader?.abort();
  }
  async load(file: Blob, run: Run = 'A'): Promise<Response> {
    // Read in the owning document. A cloned File can lose its backing blob in
    // WebKit workers. Transfer ownership of the bytes and decode off-thread.
    const discarded = this.request({ kind: 'discard', run });
    const reader = new FileReader();
    this.readers[run] = reader;
    try {
      await discarded;
      if (this.readers[run] !== reader) throw new Error('Import cancelled.');
      if (file.size > LIMITS.bytes) throw new Error('Maximum file size is 25 MiB. Split the log before importing.');
      const bytes = await new Promise<ArrayBuffer>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(new Error('Could not read this file. Check that it is available on this device and choose it again.'));
        reader.onabort = () => reject(new Error('Import cancelled.'));
        reader.readAsArrayBuffer(file);
      });
      if (this.readers[run] !== reader) throw new Error('Import cancelled.');
      return this.request({ kind: 'load', run, bytes });
    } finally {
      if (this.readers[run] === reader) delete this.readers[run];
    }
  }
  request(message: Request extends infer R ? R extends Request ? Omit<R, 'id'> : never : never): Promise<Response> {
    if (this.disposed) return Promise.reject(new Error('Import cancelled.'));
    if (message.kind === 'discard' || message.kind === 'review') this.cancelRead(message.run ?? 'A');
    if (message.kind === 'clear-b') this.cancelRead('B');
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      try {
        this.worker.postMessage({ ...message, id } as Request, message.kind === 'load' ? [message.bytes] : []);
      } catch (error) {
        this.pending.delete(id);
        reject(error);
      }
    });
  }
  dispose(reason = 'Import cancelled.') {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelRead('A'); this.cancelRead('B');
    this.worker.terminate(); this.worker.onmessage = null; this.worker.onerror = null;
    for (const p of this.pending.values()) p.reject(new Error(reason)); this.pending.clear();
  }
}
