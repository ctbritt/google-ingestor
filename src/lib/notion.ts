import { Client } from "@notionhq/client";
import { CONFIG } from "../config";

const notion = new Client({ auth: CONFIG.notion.token });

// Helper to find or create by Google file ID
export async function findByFileId(fileId: string) {
  // If you know the data source URL, you can query by filter. Fallback uses databaseId if provided.
  const databaseId = CONFIG.notion.sourceDbId;
  if (!databaseId) return null;

  const res = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: "Google file ID",
      rich_text: { equals: fileId }
    }
  });
  return res.results[0] || null;
}

type PageProps = {
  title: string;
  fileUrl: string;
  fileId: string;
  ownerUserId?: string; // optional, if you want to map Owner
  normalizedContent?: string;
  rights?: "Public" | "Internal" | "Licensed" | "Restricted";
  status?: "Queued" | "Ingesting" | "Ingested" | "Error";
};

function mapProps(p: PageProps) {
  const props: any = {
    "Source title": { title: [{ text: { content: p.title } }] },
    "Source type": { select: { name: "Google Doc" } },
    "Google file URL": { url: p.fileUrl },
    "Google file ID": { rich_text: [{ text: { content: p.fileId } }] },
    "Ingestion status": { status: { name: p.status || "Ingesting" } },
    "Rights/usage": { select: { name: p.rights || "Internal" } }
  };
  if (p.ownerUserId) props["Owner"] = { people: [{ id: p.ownerUserId }] };
  if (p.normalizedContent)
    props["Normalized content"] = {
      rich_text: [{ text: { content: p.normalizedContent.slice(0, 1900) } }]
    };
  // Last synced as datetime
  props["Last synced"] = {
    date: { start: new Date().toISOString() }
  };
  return props;
}

export async function createSourceDoc(page: PageProps) {
  if (!CONFIG.notion.sourceDbId) throw new Error("Missing NOTION_SOURCE_DOCS_DB_ID");
  return notion.pages.create({
    parent: { database_id: CONFIG.notion.sourceDbId },
    properties: mapProps(page)
  });
}

export async function updateSourceDoc(pageId: string, page: PageProps) {
  return notion.pages.update({
    page_id: pageId,
    properties: mapProps(page)
  });
}