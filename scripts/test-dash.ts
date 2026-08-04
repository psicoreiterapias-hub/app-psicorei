import fs from "fs";

const line = fs
  .readFileSync("tmp-pdf-extract.txt", "utf8")
  .split("\n")
  .find((l) => l.includes("26. Ojo"));

if (line) {
  console.log(JSON.stringify(line));
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if ("-–—−/".includes(c) || c.charCodeAt(0) > 127) {
      console.log(i, c, c.charCodeAt(0));
    }
  }
  const rest = line.replace(/^\s*26\.\s+/, "");
  console.log("rest", JSON.stringify(rest));
  console.log("inline", /^(.+?)\s*[–\-]\s*(.+)$/.exec(rest));
  console.log("inline2", /^(.+?)\s*[-–—−]\s*(.+)$/.exec(rest));
}
