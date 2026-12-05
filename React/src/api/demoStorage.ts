export interface DemoFileRecord {
  id: number;
  name: string;
  path: string;
  uploaded_at: string;
  content?: string; // text content for pre-seeded / small files
  mimeType?: string;
}

const STORAGE_KEY = 'laravel_react_file_manager_demo_v1';

// In-memory Blob cache for binary files uploaded during the current session
const sessionBlobs = new Map<string, Blob>();

const INITIAL_DEMO_FILES: DemoFileRecord[] = [
  {
    id: 1,
    name: 'Project_Roadmap_2025.pdf',
    path: 'uploads/Project_Roadmap_2025.pdf',
    uploaded_at: '2025-04-12 09:30:00',
    content: 'Project Roadmap 2025 — Demo File\n\nQ1: Core REST API\nQ2: Batch Operations & ZIP Streaming\nQ3: Mobile Adaptive UI\n',
    mimeType: 'text/plain',
  },
  {
    id: 2,
    name: 'Quarterly_Report_Q1.docx',
    path: 'uploads/Quarterly_Report_Q1.docx',
    uploaded_at: '2025-04-14 14:15:00',
    content: 'Quarterly Report Q1 — Sample document for Laravel + React File Manager Demo.\n',
    mimeType: 'text/plain',
  },
  {
    id: 3,
    name: 'Design_System_Tokens.json',
    path: 'uploads/Design_System_Tokens.json',
    uploaded_at: '2025-04-15 11:05:00',
    content: JSON.stringify({ primary: '#1976d2', radius: 8, font: 'Montserrat' }, null, 2),
    mimeType: 'application/json',
  },
  {
    id: 4,
    name: 'Architecture_Notes.md',
    path: 'uploads/Architecture_Notes.md',
    uploaded_at: '2025-04-16 16:40:00',
    content: '# Architecture Notes\n\n- Backend: Laravel 12 REST API + ZipArchive\n- Frontend: React 19 + TypeScript + Material UI\n',
    mimeType: 'text/markdown',
  },
  {
    id: 5,
    name: 'Invoice_Template_042.xlsx',
    path: 'uploads/Invoice_Template_042.xlsx',
    uploaded_at: '2025-04-17 10:20:00',
    content: 'Item,Qty,Price\nConsulting,10,100\n',
    mimeType: 'text/csv',
  },
  {
    id: 6,
    name: 'Landing_Hero_Banner.png',
    path: 'uploads/Landing_Hero_Banner.png',
    uploaded_at: '2025-04-18 13:12:00',
    content: 'Demo placeholder asset for Landing_Hero_Banner.png\n',
    mimeType: 'text/plain',
  },
  {
    id: 7,
    name: 'API_Specification_v2.yaml',
    path: 'uploads/API_Specification_v2.yaml',
    uploaded_at: '2025-04-19 08:45:00',
    content: 'openapi: 3.0.0\ninfo:\n  title: File Manager API\n  version: 2.0.0\n',
    mimeType: 'text/yaml',
  },
  {
    id: 8,
    name: 'Meeting_Transcript.txt',
    path: 'uploads/Meeting_Transcript.txt',
    uploaded_at: '2025-04-20 17:30:00',
    content: 'Sprint Review Notes:\n- Single and bulk file operations verified.\n- Pagination and sorting active.\n',
    mimeType: 'text/plain',
  },
  {
    id: 9,
    name: 'Release_Checklist.md',
    path: 'uploads/Release_Checklist.md',
    uploaded_at: '2025-04-21 12:00:00',
    content: '- [x] Upload files\n- [x] Rename / Bulk Rename\n- [x] Delete / Bulk Delete\n- [x] Download / Bulk ZIP Download\n',
    mimeType: 'text/markdown',
  },
  {
    id: 10,
    name: 'User_Feedback_Summary.csv',
    path: 'uploads/User_Feedback_Summary.csv',
    uploaded_at: '2025-04-22 15:10:00',
    content: 'user,rating,comment\nalice,5,Fast and intuitive UI\nbob,5,Bulk ZIP download works great\n',
    mimeType: 'text/csv',
  },
  {
    id: 11,
    name: 'Brand_Guidelines.pdf',
    path: 'uploads/Brand_Guidelines.pdf',
    uploaded_at: '2025-04-23 09:50:00',
    content: 'Brand Guidelines — Demo File\n',
    mimeType: 'text/plain',
  },
  {
    id: 12,
    name: 'Deployment_Config.env',
    path: 'uploads/Deployment_Config.env',
    uploaded_at: '2025-04-24 18:05:00',
    content: 'APP_NAME=FileManager\nAPP_ENV=production\n',
    mimeType: 'text/plain',
  },
];

function loadFiles(): DemoFileRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveFiles(INITIAL_DEMO_FILES);
      return [...INITIAL_DEMO_FILES];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback if localStorage is disabled
  }
  return [...INITIAL_DEMO_FILES];
}

function saveFiles(files: DemoFileRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
  } catch {
    // Ignore quota errors; in-memory blobs remain active for this session
  }
}

function sortFiles(
  files: DemoFileRecord[],
  sortBy?: string,
  order?: 'asc' | 'desc'
): DemoFileRecord[] {
  const copy = [...files];
  if (!sortBy || !order) return copy;

  const dir = order === 'desc' ? -1 : 1;
  copy.sort((a, b) => {
    const valA = sortBy === 'uploaded_at' ? a.uploaded_at : a.name;
    const valB = sortBy === 'uploaded_at' ? b.uploaded_at : b.name;
    return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' }) * dir;
  });
  return copy;
}

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

async function getBlobForRecord(record: DemoFileRecord): Promise<Blob> {
  const cached = sessionBlobs.get(record.path);
  if (cached) return cached;
  return new Blob([record.content ?? `Demo content for ${record.name}\n`], {
    type: record.mimeType || 'text/plain;charset=utf-8',
  });
}

// Pure-TypeScript ZIP (Store method, CRC-32) generator — zero dependencies
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBlob(entries: { name: string; data: Uint8Array }[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression: store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((acc, part) => acc + part.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // End of central directory signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
}

export const demoStorage = {
  reset(): void {
    sessionBlobs.clear();
    saveFiles(INITIAL_DEMO_FILES);
  },

  async getFiles(offset: number, limit: number, sortBy: string, order: 'asc' | 'desc') {
    const sorted = sortFiles(loadFiles(), sortBy, order);
    return sorted.slice(offset, offset + limit);
  },

  async getFilesCount(): Promise<number> {
    return loadFiles().length;
  },

  async uploadFile(file: File, name: string) {
    const files = loadFiles();
    const nextId = files.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const uniquePath = `uploads/${Date.now()}_${nextId}_${name}`;
    sessionBlobs.set(uniquePath, file);

    let textContent: string | undefined;
    if (file.size <= 64 * 1024 && (file.type.startsWith('text/') || file.type === 'application/json')) {
      try {
        textContent = await file.text();
      } catch {
        textContent = undefined;
      }
    }

    const record: DemoFileRecord = {
      id: nextId,
      name,
      path: uniquePath,
      uploaded_at: formatNow(),
      content: textContent,
      mimeType: file.type || 'application/octet-stream',
    };

    files.push(record);
    saveFiles(files);
    return { message: 'File uploaded successfully', file: record };
  },

  async downloadFile(fileName: string): Promise<void> {
    const record = loadFiles().find((f) => f.name === fileName);
    if (!record) return;

    const blob = await getBlobForRecord(record);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', record.name);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  async renameFile(fileName: string, fullNewName: string): Promise<boolean> {
    const files = loadFiles();
    const idx = files.findIndex((f) => f.name === fileName);
    if (idx === -1) return false;

    files[idx] = { ...files[idx], name: fullNewName };
    saveFiles(files);
    return true;
  },

  async deleteFile(fileName: string): Promise<boolean> {
    const files = loadFiles();
    const target = files.find((f) => f.name === fileName);
    if (!target) return false;

    sessionBlobs.delete(target.path);
    saveFiles(files.filter((f) => f.id !== target.id));
    return true;
  },

  async bulkRename(
    offset: number,
    limit: number,
    prefix: string,
    sortBy: string,
    order: 'asc' | 'desc'
  ) {
    const files = loadFiles();
    const sorted = sortFiles(files, sortBy, order);
    const slice = sorted.slice(offset, offset + limit);
    const renameMap = new Map<number, string>();

    slice.forEach((file, index) => {
      const dotIdx = file.name.lastIndexOf('.');
      const ext = dotIdx > 0 ? file.name.slice(dotIdx) : '';
      renameMap.set(file.id, `${prefix}_${offset + index}${ext}`);
    });

    const updated = files.map((file) =>
      renameMap.has(file.id) ? { ...file, name: renameMap.get(file.id)! } : file
    );
    saveFiles(updated);
    return { message: 'Files renamed' };
  },

  async bulkDelete(offset: number, limit: number, sortBy: string, order: 'asc' | 'desc') {
    const files = loadFiles();
    const sorted = sortFiles(files, sortBy, order);
    const slice = sorted.slice(offset, offset + limit);
    const idsToRemove = new Set(slice.map((f) => f.id));

    slice.forEach((f) => sessionBlobs.delete(f.path));
    saveFiles(files.filter((f) => !idsToRemove.has(f.id)));
    return { message: 'Files deleted' };
  },

  async bulkDownload(offset: number, limit: number): Promise<void> {
    const slice = loadFiles().slice(offset, offset + limit);
    if (slice.length === 0) return;

    const entries: { name: string; data: Uint8Array }[] = [];
    for (const record of slice) {
      const blob = await getBlobForRecord(record);
      const buffer = await blob.arrayBuffer();
      entries.push({ name: record.name, data: new Uint8Array(buffer) });
    }

    const zipBlob = buildZipBlob(entries);
    const url = window.URL.createObjectURL(zipBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'files.zip';
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
