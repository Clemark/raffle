import Papa from "papaparse";

/** Returns one name per line. For CSV files, only the first column is used. */
export async function readNames(file: File): Promise<string> {
  const content = await file.text();
  if (!file.name.toLowerCase().endsWith(".csv")) return content;

  const rows = Papa.parse<string[]>(content, { skipEmptyLines: true }).data;
  const names = rows
    .map((row) => (row[0] ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  // Skip a header row such as "Name" or "Username".
  if (/^(user ?)?name$/i.test(names[0] ?? "")) names.shift();
  return names.join("\n");
}
