export const CONFIG = {
  google: {
    clientEmail: process.env.GOOGLE_CLIENT_EMAIL!,
    privateKey: (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    folderId: process.env.GOOGLE_DRIVE_FOLDER_ID!
  },
  notion: {
    token: process.env.NOTION_TOKEN!,
    sourceDataSourceUrl: process.env.NOTION_SOURCE_DOCS_DATA_SOURCE_URL || "",
    sourceDbId: process.env.NOTION_SOURCE_DOCS_DB_ID || ""
  }
};