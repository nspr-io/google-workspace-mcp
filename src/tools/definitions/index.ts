/**
 * Tool definitions for Google Workspace MCP
 * 
 * This module exports all tool definitions organized by service:
 * - Account management
 * - Gmail (messages, settings, drafts)
 * - Calendar (events, availability)
 * - Labels (Gmail label management)
 * - Drive (files, folders, permissions)
 * - Contacts
 * - Docs (documents)
 * - Slides (presentations)
 * - Sheets (spreadsheets)
 * - Tasks (task lists, tasks) - requires ENABLE_GOOGLE_TASKS_FORMS=true
 * - Forms (read-only access to forms and responses) - requires ENABLE_GOOGLE_TASKS_FORMS=true
 */

import { ToolMetadata } from "../../modules/tools/registry.js";
import { TASKS_FORMS_ENABLED } from "../../utils/service-initializer.js";

// Import tool definitions from each module
export { accountTools } from "./account.js";
export { gmailTools } from "./gmail.js";
export { calendarTools } from "./calendar.js";
export { labelTools } from "./labels.js";
export { driveTools } from "./drive.js";
export { contactsTools } from "./contacts.js";
export { docsTools } from "./docs.js";
export { slidesTools } from "./slides.js";
export { sheetsTools } from "./sheets.js";
export { tasksTools } from "./tasks.js";
export { formsTools } from "./forms.js";

// Import for combining into allTools
import { accountTools } from "./account.js";
import { gmailTools } from "./gmail.js";
import { calendarTools } from "./calendar.js";
import { labelTools } from "./labels.js";
import { driveTools } from "./drive.js";
import { contactsTools } from "./contacts.js";
import { docsTools } from "./docs.js";
import { slidesTools } from "./slides.js";
import { sheetsTools } from "./sheets.js";
import { tasksTools } from "./tasks.js";
import { formsTools } from "./forms.js";

// Export all tools combined - maintains backward compatibility
// Tasks and Forms are only included if ENABLE_GOOGLE_TASKS_FORMS=true
export const allTools: ToolMetadata[] = [
  ...accountTools,
  ...gmailTools,
  ...calendarTools,
  ...labelTools,
  ...driveTools,
  ...contactsTools,
  ...docsTools,
  ...slidesTools,
  ...sheetsTools,
  ...(TASKS_FORMS_ENABLED ? tasksTools : []),
  ...(TASKS_FORMS_ENABLED ? formsTools : []),
];
