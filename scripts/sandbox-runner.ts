import { runSandboxCli } from '../lib/testing/cli';

async function main() {
  await runSandboxCli(process.argv.slice(2));
}

main().catch((error) => {
  console.error('Sandbox runner failed:', error);
  process.exit(1);
});
