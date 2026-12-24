import type { WorkerEnv } from '../../types';
import { getGoogleAccessToken } from './auth';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

const ensuredTabCache = new Set<string>();
const sheetIdCache = new Map<string, number>();

export interface SheetRecordRow {
  rowNumber: number; // 1-indexed spreadsheet row (header = 1, first data row = 2)
  record: Record<string, string>;
}

function columnIndexToA1(index: number): string {
  let n = index + 1;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result || 'A';
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sheetsFetch(
  env: WorkerEnv,
  url: string,
  init: RequestInit,
  attempt = 0
): Promise<Response> {
  const token = await getGoogleAccessToken(env);
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
  }

  const response = await fetch(url, {
    ...init,
    headers,
    signal: AbortSignal.timeout(12_000),
  });

  if (
    attempt < 2 &&
    (response.status === 429 || response.status === 500 || response.status === 502 || response.status === 503)
  ) {
    await delay(150 * Math.pow(2, attempt));
    return sheetsFetch(env, url, init, attempt + 1);
  }

  return response;
}

function serializeRecordRow(
  headers: readonly string[],
  values: Record<string, string | number | boolean | null | undefined>
): string[] {
  return headers.map((col) => {
    const raw = values[col];
    if (raw === null || raw === undefined) return '';
    return String(raw);
  });
}

async function fetchSpreadsheetMetadata(
  env: WorkerEnv,
  spreadsheetId: string
): Promise<Array<{ sheetId: number; title: string }>> {
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}?fields=sheets.properties(sheetId,title)`;
  const res = await sheetsFetch(env, url, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Failed to inspect spreadsheet metadata (${res.status}).`);
  }
  const data = (await res.json()) as {
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };

  const tabs: Array<{ sheetId: number; title: string }> = [];
  for (const sheet of data.sheets ?? []) {
    const title = sheet.properties?.title;
    const sheetId = sheet.properties?.sheetId;
    if (typeof title === 'string' && typeof sheetId === 'number') {
      tabs.push({ sheetId, title });
      sheetIdCache.set(`${spreadsheetId}:${title}`, sheetId);
    }
  }
  return tabs;
}

/**
 * Ensures the target worksheet tab exists and has the expected column header row.
 * Runs at most once per Worker isolate for each (spreadsheetId, tabName) pair.
 */
export async function ensureTabHeaders(
  env: WorkerEnv,
  spreadsheetId: string,
  tabName: string,
  headers: readonly string[]
): Promise<void> {
  const cacheKey = `${spreadsheetId}:${tabName}`;
  if (ensuredTabCache.has(cacheKey)) return;

  const lastCol = columnIndexToA1(headers.length - 1);
  const headerRange = `${tabName}!A1:${lastCol}1`;
  const checkUrl = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(headerRange)}`;

  const checkRes = await sheetsFetch(env, checkUrl, { method: 'GET' });
  if (checkRes.status === 400 || checkRes.status === 404) {
    const tabs = await fetchSpreadsheetMetadata(env, spreadsheetId);
    const exists = tabs.some((t) => t.title === tabName);
    if (!exists) {
      const addUrl = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`;
      const addRes = await sheetsFetch(env, addUrl, {
        method: 'POST',
        body: JSON.stringify({
          requests: [
            {
              addSheet: {
                properties: { title: tabName },
              },
            },
          ],
        }),
      });
      if (!addRes.ok) {
        throw new Error(`Unable to initialize tab "${tabName}" (${addRes.status}).`);
      }
      const addData = (await addRes.json()) as {
        replies?: Array<{ addSheet?: { properties?: { sheetId?: number } } }>;
      };
      const createdId = addData.replies?.[0]?.addSheet?.properties?.sheetId;
      if (typeof createdId === 'number') {
        sheetIdCache.set(cacheKey, createdId);
      }
    }
  } else if (!checkRes.ok) {
    throw new Error(`Unable to read header row for "${tabName}" (${checkRes.status}).`);
  } else {
    const existing = (await checkRes.json()) as { values?: string[][] };
    const firstRow = existing.values?.[0] ?? [];
    if (firstRow.length >= headers.length && firstRow[0] === headers[0]) {
      ensuredTabCache.add(cacheKey);
      return;
    }
  }

  // Write canonical header row using RAW mode (never evaluate formulas).
  const putUrl = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`;
  const putRes = await sheetsFetch(env, putUrl, {
    method: 'PUT',
    body: JSON.stringify({
      range: headerRange,
      majorDimension: 'ROWS',
      values: [[...headers]],
    }),
  });
  if (!putRes.ok) {
    throw new Error(`Failed to write header row for "${tabName}" (${putRes.status}).`);
  }

  ensuredTabCache.add(cacheKey);
}

export async function readTabRecords(
  env: WorkerEnv,
  spreadsheetId: string,
  tabName: string,
  headers: readonly string[]
): Promise<SheetRecordRow[]> {
  await ensureTabHeaders(env, spreadsheetId, tabName, headers);

  const lastCol = columnIndexToA1(headers.length - 1);
  const range = `${tabName}!A:${lastCol}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}?majorDimension=ROWS`;

  const res = await sheetsFetch(env, url, { method: 'GET' });
  if (!res.ok) {
    throw new Error(`Failed to read rows from "${tabName}" (${res.status}).`);
  }

  const data = (await res.json()) as { values?: string[][] };
  const allRows = data.values ?? [];
  if (allRows.length <= 1) return [];

  const rows: SheetRecordRow[] = [];
  for (let idx = 1; idx < allRows.length; idx += 1) {
    const rawRow = allRows[idx];
    if (!rawRow || rawRow.every((cell) => cell === '' || cell === undefined)) {
      continue;
    }
    const record: Record<string, string> = {};
    for (let colIdx = 0; colIdx < headers.length; colIdx += 1) {
      record[headers[colIdx]] = rawRow[colIdx] !== undefined ? String(rawRow[colIdx]) : '';
    }
    rows.push({
      rowNumber: idx + 1,
      record,
    });
  }

  return rows;
}

export async function appendTabRecords(
  env: WorkerEnv,
  spreadsheetId: string,
  tabName: string,
  headers: readonly string[],
  records: Array<Record<string, string | number | boolean | null | undefined>>
): Promise<void> {
  if (records.length === 0) return;
  await ensureTabHeaders(env, spreadsheetId, tabName, headers);

  const lastCol = columnIndexToA1(headers.length - 1);
  const range = `${tabName}!A1:${lastCol}1`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;

  const res = await sheetsFetch(env, url, {
    method: 'POST',
    body: JSON.stringify({
      majorDimension: 'ROWS',
      values: records.map((item) => serializeRecordRow(headers, item)),
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to append rows to "${tabName}" (${res.status}).`);
  }
}

export async function updateTabRow(
  env: WorkerEnv,
  spreadsheetId: string,
  tabName: string,
  headers: readonly string[],
  rowNumber: number,
  nextValues: Record<string, string | number | boolean | null | undefined>
): Promise<void> {
  const lastCol = columnIndexToA1(headers.length - 1);
  const range = `${tabName}!A${rowNumber}:${lastCol}${rowNumber}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}?valueInputOption=RAW`;

  const res = await sheetsFetch(env, url, {
    method: 'PUT',
    body: JSON.stringify({
      range,
      majorDimension: 'ROWS',
      values: [serializeRecordRow(headers, nextValues)],
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to update row ${rowNumber} in "${tabName}" (${res.status}).`);
  }
}

export async function deleteTabRow(
  env: WorkerEnv,
  spreadsheetId: string,
  tabName: string,
  rowNumber: number
): Promise<void> {
  if (rowNumber <= 1) return;
  const cacheKey = `${spreadsheetId}:${tabName}`;
  let sheetId = sheetIdCache.get(cacheKey);
  if (sheetId === undefined) {
    await fetchSpreadsheetMetadata(env, spreadsheetId);
    sheetId = sheetIdCache.get(cacheKey);
  }
  if (sheetId === undefined) {
    throw new Error(`Sheet ID not found for tab "${tabName}".`);
  }

  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`;
  const res = await sheetsFetch(env, url, {
    method: 'POST',
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId,
              dimension: 'ROWS',
              startIndex: rowNumber - 1,
              endIndex: rowNumber,
            },
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to delete row ${rowNumber} in "${tabName}" (${res.status}).`);
  }
}

export function clearSheetsCaches(): void {
  ensuredTabCache.clear();
  sheetIdCache.clear();
}
