import { OAuth2Client } from "google-auth-library";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";

export function createGoogleStorageClient(config) {
  const auth = new OAuth2Client(config.clientId, config.clientSecret);
  let authenticated = false;
  async function request(url, options = {}) {
    if (!authenticated) {
      const stored = config.refreshToken
        ? { refresh_token: config.refreshToken }
        : JSON.parse(await readFile(config.tokenFile, "utf8"));
      if (!stored.refresh_token)
        throw new Error("Google storage refresh token missing");
      auth.setCredentials({ refresh_token: stored.refresh_token });
      authenticated = true;
    }
    const token = await auth.getAccessToken();
    const response = await fetch(url, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token.token}` },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`Google API HTTP ${response.status}`);
    return response.status === 204 ? null : response.json();
  }
  const sheets = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(config.spreadsheetId)}`;
  const rangeUrl = (range) => `${sheets}/values/${encodeURIComponent(range)}`;
  const sheetName = config.sheetName;
  let sheetId;
  let rowCount = 0;
  const quotedSheet = `'${sheetName.replaceAll("'", "''")}'`;
  async function writeValues(range, values) {
    return request(rangeUrl(range) + "?valueInputOption=RAW", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ majorDimension: "ROWS", values }),
    });
  }
  return {
    async prepareSheet(headers) {
      const metadata = await request(
        sheets +
          "?fields=sheets(properties(title,sheetId,gridProperties(rowCount)))",
      );
      let properties = metadata.sheets?.find(
        (sheet) => sheet.properties?.title === sheetName,
      )?.properties;
      if (!properties) {
        const created = await request(sheets + ":batchUpdate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            requests: [{ addSheet: { properties: { title: sheetName } } }],
          }),
        });
        properties = created.replies?.[0]?.addSheet?.properties;
      }
      sheetId = properties?.sheetId;
      rowCount = properties?.gridProperties?.rowCount || 1000;
      const existing = await request(rangeUrl(`${quotedSheet}!A1:N1`));
      const row = existing.values?.[0] || [];
      if (row.length && JSON.stringify(row) !== JSON.stringify(headers))
        throw new Error("Google Sheet tab has different headers");
      if (!row.length) await writeValues(`${quotedSheet}!A1:N1`, [headers]);
      const column = await request(rangeUrl(`${quotedSheet}!A:A`));
      return Math.max(2, (column.values?.length || 1) + 1);
    },
    async findImage(digest) {
      const query = `'${config.folderId}' in parents and trashed = false and appProperties has { key='sha256' and value='${digest}' }`;
      const params = new URLSearchParams({
        q: query,
        fields: "files(id)",
        pageSize: "1",
        supportsAllDrives: "true",
        includeItemsFromAllDrives: "true",
      });
      const data = await request(
        "https://www.googleapis.com/drive/v3/files?" + params,
      );
      return data.files?.[0]?.id || null;
    },
    async uploadImage(bytes, mime, digest) {
      const boundary = "lichviet_" + randomBytes(16).toString("hex");
      const metadata = {
        name: `${digest}.${mime.split("/")[1].replace("jpeg", "jpg")}`,
        parents: [config.folderId],
        appProperties: { sha256: digest },
      };
      const body = Buffer.concat([
        Buffer.from(
          `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`,
        ),
        bytes,
        Buffer.from(`\r\n--${boundary}--\r\n`),
      ]);
      const data = await request(
        "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id&supportsAllDrives=true",
        {
          method: "POST",
          headers: {
            "Content-Type": `multipart/related; boundary=${boundary}`,
          },
          body,
        },
      );
      if (!data.id) throw new Error("Google Drive did not return a file ID");
      return data.id;
    },
    async clearRows(ranges) {
      const data = ranges.map(
        ({ start, count }) => `${quotedSheet}!A${start}:N${start + count - 1}`,
      );
      await request(sheets + "/values:batchClear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ranges: data }),
      });
    },
    async writeRows(start, rows) {
      const required = start + rows.length - 1;
      if (required > rowCount) {
        if (!Number.isInteger(sheetId))
          throw new Error("Google Sheet ID is missing");
        const length = Math.max(1000, required - rowCount);
        await request(sheets + ":batchUpdate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            requests: [
              { appendDimension: { sheetId, dimension: "ROWS", length } },
            ],
          }),
        });
        rowCount += length;
      }
      await writeValues(
        `${quotedSheet}!A${start}:N${start + rows.length - 1}`,
        rows,
      );
    },
  };
}
