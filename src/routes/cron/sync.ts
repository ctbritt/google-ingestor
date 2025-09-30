import { listFolderDocs, exportDocHtml } from "../../lib/google";
import { htmlToMd } from "../../lib/normalize";
import { createSourceDoc, findByFileId, updateSourceDoc } from "../../lib/notion";

export default async function handler() {
  try {
    const files = await listFolderDocs();

    for (const f of files) {
      const fileId = f.id!;
      const url = f.webViewLink!;
      const title = f.name!;
      const existing = await findByFileId(fileId);

      // Start or mark Ingesting
      if (existing) {
        await updateSourceDoc((existing as any).id, {
          title, fileUrl: url, fileId, status: "Ingesting"
        });
      } else {
        await createSourceDoc({
          title, fileUrl: url, fileId, status: "Ingesting"
        });
      }

      // Export + normalize
      const html = await exportDocHtml(fileId);
      const md = htmlToMd(html);

      // Finalize
      const page = existing || await findByFileId(fileId);
      if (page) {
        await updateSourceDoc((page as any).id, {
          title, fileUrl: url, fileId,
          normalizedContent: md,
          status: "Ingested"
        });
      }
    }

    return new Response(JSON.stringify({ ok: true, count: files.length }), { status: 200 });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false, error: e.message }), { status: 500 });
  }
}