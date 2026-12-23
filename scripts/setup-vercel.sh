#!/bin/bash
# Copies the variables in .env.vercel to the live Vercel project, then redeploys it.
# Add --new-password after changing the database password in Atlas.
set -euo pipefail
cd "$(dirname "$0")/.."
vercel() { npx --yes vercel@69.9.0 "$@"; }

password=""
if [ "${1:-}" = "--new-password" ]; then
  echo "Paste the new database password from Atlas, then press Enter. It stays hidden."
  read -rs password
fi
export password

node --input-type=module <<'JS'
import { readFileSync, writeFileSync } from "node:fs";
import { MongoClient } from "mongodb";

const { password } = process.env;
const files = [".env.local", ".env.vercel"].map((path) => {
  let text = readFileSync(path, "utf8");
  if (password) {
    text = text.replace(
      /^(MONGODB_URI=[^:]+:\/\/[^:]+:)[^@]*@/m,
      (_, start) => `${start}${encodeURIComponent(password)}@`,
    );
  }
  return { path, text };
});
const uri = files[1].text.match(/^MONGODB_URI=(.*)$/m)[1];
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
try {
  await client.db().command({ ping: 1 });
} catch (error) {
  console.error(`MongoDB refused the connection: ${error.message}`);
  console.error("Nothing was changed. Check the password and Network Access in Atlas.");
  process.exit(1);
} finally {
  await client.close();
}
for (const { path, text } of files) writeFileSync(path, text);
console.log("MongoDB connection works.");
JS

while IFS= read -r line || [ -n "$line" ]; do
  [[ "$line" == *=* ]] || continue
  echo "Adding ${line%%=*}"
  printf %s "${line#*=}" | vercel env add "${line%%=*}" --environment production \
    --project geocottage --scope beka-sanashvili --force --yes >/dev/null
done < .env.vercel

echo "Redeploying"
vercel redeploy geocottage.vercel.app --environment production --scope beka-sanashvili
echo "Done. Open https://geocottage.vercel.app/sign-up"
