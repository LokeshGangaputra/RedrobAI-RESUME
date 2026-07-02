import fs from "fs";
import https from "https";

const fileId = "1YRVIUNk7ts-W4LXEwR0moGv3iXsg2Q37";
const url = `https://docs.google.com/uc?export=download&id=${fileId}`;

console.log("Starting download from Google Drive...");

async function download(downloadUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    https.get(downloadUrl, (res) => {
      if (res.statusCode === 302 || res.statusCode === 301 || res.statusCode === 303) {
        console.log(`Redirecting (${res.statusCode}) to: ${res.headers.location}`);
        download(res.headers.location!).then(resolve).catch(reject);
        return;
      }

      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download: ${res.statusCode} ${res.statusMessage}`));
        return;
      }

      const contentType = res.headers["content-type"] || "";
      if (contentType.includes("text/html")) {
        console.log("HTML confirmation page received. Extracting confirm query...");
        let body = "";
        res.on("data", (chunk) => body += chunk);
        res.on("end", () => {
          const formMatch = body.match(/<form id="download-form" action="([^"]+)"/i);
          if (formMatch) {
            const formAction = formMatch[1];
            const inputRegex = /<input type="hidden" name="([^"]+)" value="([^"]+)">/gi;
            const params: string[] = [];
            let inputMatch;
            while ((inputMatch = inputRegex.exec(body)) !== null) {
              params.push(`${encodeURIComponent(inputMatch[1])}=${encodeURIComponent(inputMatch[2])}`);
            }
            const finalConfirmUrl = `${formAction}?${params.join("&")}`;
            console.log("Redirecting to final confirmation URL...");
            download(finalConfirmUrl).then(resolve).catch(reject);
          } else {
            reject(new Error("Could not find download-form in Google Drive warning."));
          }
        });
        return;
      }

      const fileStream = fs.createWriteStream("dataset.zip");
      res.pipe(fileStream);

      fileStream.on("finish", () => {
        fileStream.close();
        console.log("Download complete!");
        resolve();
      });

      fileStream.on("error", (err) => {
        fs.unlink("dataset.zip", () => {});
        reject(err);
      });
    }).on("error", (err) => {
      reject(err);
    });
  });
}

download(url).then(() => {
  console.log("File downloaded successfully!");
}).catch((err) => {
  console.error("Download failed:", err);
});
