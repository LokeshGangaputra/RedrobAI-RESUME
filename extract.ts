import AdmZip from "adm-zip";
import fs from "fs";
import path from "path";

try {
  console.log("Reading dataset.zip...");
  const zip = new AdmZip("dataset.zip");
  const zipEntries = zip.getEntries();
  
  console.log("Files found in zip:");
  zipEntries.forEach((entry) => {
    console.log(`- ${entry.entryName} (Size: ${entry.header.size} bytes)`);
  });

  console.log("\nExtracting all files...");
  zip.extractAllTo("./", true);
  console.log("Extraction complete!");
} catch (error) {
  console.error("Extraction failed:", error);
}
