import { exportDocHtml } from "../../lib/google";
import { htmlToMd } from "../../lib/normalize";
import { createSourceDoc, findByFileId, updateSourceDoc } from "../../lib/notion";

export default async function handler(req: Request) {
  try {
    const { fileId, title, url } = (await req.json()) as {
      fileId: string; title?: string; url?: string;
    };
    if (!fileId) return new Response("Missing fileId", { status: 400 });

    // Mark Ingesting or create row
    const existing = await findByFileId(fileId);
    const props = {
      title: title || `Doc ${fileId}`,
      fileUrl: url || `https://docs.google.com/document/d/${fileId}/edit`,
      fileId,
      status: "Ingesting" as const
    };

    if (existing) {
      await updateSourceDoc((existing as any).id, props);
    } else {
      await createSourceDoc(props);
    }

    // Export + normalize
    const html = await exportDocHtml(fileId);
    const md = htmlToMd(html);

    // Final update
    if (existing) {
      await updateSourceDoc((existing as any).id, {
        ...props,
        normalizedContent: md,
        status: "Ingested"
      });
    } else {
      // Find after create, then update with content
      const created = await findByFileId(fileId);
      if (created) {
        await updateSourceDoc((created as any).id, {
          ...props,
          normalizedContent: md,
          status: "Ingested"
        });
      }
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e: any) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false, error: e.message }), { status: 500 });
  }
}