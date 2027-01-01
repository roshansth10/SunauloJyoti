import { hash } from "@node-rs/argon2";

const ARGON2ID_ALGORITHM = 2; // Algorithm.Argon2id

async function readHiddenLine(promptText: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stderr = process.stderr;

    if (!stdin.isTTY) {
      let data = "";
      stdin.setEncoding("utf8");
      stdin.on("data", (chunk) => {
        data += chunk;
      });
      stdin.on("end", () => {
        resolve(data.replace(/\r?\n$/, ""));
      });
      stdin.on("error", reject);
      return;
    }

    stderr.write(promptText);
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let buffer = "";

    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(Boolean(wasRaw));
      stdin.pause();
    };

    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\u0003") {
          cleanup();
          stderr.write("\nAborted.\n");
          process.exit(130);
        }
        if (ch === "\r" || ch === "\n") {
          cleanup();
          stderr.write("\n");
          resolve(buffer);
          return;
        }
        if (ch === "\u007f" || ch === "\b") {
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
          }
          continue;
        }
        buffer += ch;
      }
    };

    stdin.on("data", onData);
  });
}

async function main() {
  if (!process.stdin.isTTY) {
    process.stderr.write(
      "Error: npm run admin:hash must be run in an interactive terminal so password input stays hidden.\n"
    );
    process.exit(1);
  }

  const first = await readHiddenLine("Enter new admin password (hidden, min 12 chars): ");
  if (first.length < 12) {
    process.stderr.write("Error: Password must be at least 12 characters long.\n");
    process.exit(1);
  }

  const second = await readHiddenLine("Confirm new admin password (hidden): ");
  if (first !== second) {
    process.stderr.write("Error: Passwords do not match.\n");
    process.exit(1);
  }

  const encoded = await hash(first, {
    algorithm: ARGON2ID_ALGORITHM,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });

  // Output ONLY the encoded hash to stdout
  process.stdout.write(`${encoded}\n`);
}

main().catch((err) => {
  process.stderr.write(`Error generating hash: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
