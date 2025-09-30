import { google } from "googleapis";
import { JWT } from "google-auth-library";
import { CONFIG } from "../config";

const scopes = ["https://www.googleapis.com/auth/drive.readonly"];

function client() {
  const auth = new JWT({
    email: CONFIG.google.clientEmail,
    key: CONFIG.google.privateKey,
    scopes
  });
  return google.drive({ version: "v3", auth });
}

export async function listFolderDocs() {
  const drive = client();
  const q = `'${CONFIG.google.folderId}' in parents and mimeType='application/vnd.google-apps.document' and trashed=false`;
  const res = await drive.files.list({
    q,
    fields: "files(id, name, owners, webViewLink, modifiedTime)"
  });
  return res.data.files || [];
}

export async function exportDocHtml(fileId: string): Promise<string> {
  const drive = client();
  const res = await drive.files.export(
    { fileId, mimeType: "text/html" },
    { responseType: "arraybuffer" }
  );
  return Buffer.from(res.data as ArrayBuffer).toString("utf-8");
}