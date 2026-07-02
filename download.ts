import fs from "fs";
import https from "https";

const fileId = "1YRVIUNk7ts-W4LXEwR0moGv3iXsg2Q37";
const url = `https://docs.google.com/uc?export=download&id=${fileId}`;

console.log("Starting download from Google Drive...");

const download = (downloadUrl: string): Promise<void> => {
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

      // Check if it's a confirmation page
      const contentType = res.headers["content-type"] || "";
      if (contentType.includes("text/html")) {
        console.log("HTML response received. Google might be asking for virus scan confirmation...");
        let body = "";
        res.on("data", (chunk) => body += chunk);
        res.on("end", () => {
          console.log("HTML length:", body.length);
          
          // Verify if form exists
          const formMatch = body.match(/<form id="download-form" action="([^"]+)"/i);
          if (formMatch) {
            const formAction = formMatch[1];
            console.log("Form Action:", formAction);
            
            // Extract all hidden inputs
            const inputRegex = /<input type="hidden" name="([^"]+)" value="([^"]+)">/gi;
            const params: string[] = [];
            let inputMatch;
            while ((inputMatch = inputRegex.exec(body)) !== null) {
              const name = inputMatch[1];
              const value = inputMatch[2];
              params.push(`${encodeURIComponent(name)}=${encodeURIComponent(value)}`);
            }
            
            const finalConfirmUrl = `${formAction}?${params.join("&")}`;
            console.log("Constructed final confirmation URL:", finalConfirmUrl);
            
            download(finalConfirmUrl).then(resolve).catch(reject);
          } else {
            console.log("FULL HTML BODY:", body);
            reject(new Error("Could not find download-form in Google Drive warning."));
          }
        });
        return;
      }

      const fileStream = fs.createWriteStream("dataset.zip");
      res.pipe(fileStream);

      fileStream.on("finish", () => {
        fileStream.close();
        console.log("Download complete and saved to dataset.zip!");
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
};

download(url).catch((err) => {
  console.error("Download failed:", err);
  process.exit(1);
});
