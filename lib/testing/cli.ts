import { getScenarioByCommand, listScenarios, ScenarioDefinition, ScenarioResult } from './scenario-registry';
import { sandbox } from './sandbox';

export type CliOptions = {
  command: string | null;
  debug?: boolean;
  list?: boolean;
};

function formatScenarioResult(result: ScenarioResult, debug = false) {
  const lines = [] as string[];
  lines.push(`Scenario: ${result.name}`);
  lines.push(`Command: ${result.command}`);
  lines.push(`Description: ${result.description}`);
  lines.push(`Status: ${result.success ? 'PASSED' : 'FAILED'}`);
  lines.push(`Timestamp: ${result.timestamp}`);
  lines.push(`Events: ${result.events.length}`);
  lines.push(`Diagnostics: ${result.diagnostics.length}`);
  lines.push(`Recovery records: ${result.recoveryRecords.length}`);
  if (result.errors.length) {
    lines.push('Errors:');
    for (const error of result.errors) lines.push(`  - ${error}`);
  }
  if (debug) {
    lines.push('Event timeline:');
    for (const event of result.events) {
      lines.push(`  • ${event.createdAt} ${event.type} (${event.id}) correlation=${event.correlationId ?? 'none'}`);
    }
    lines.push('Diagnostics timeline:');
    for (const record of result.diagnostics) {
      lines.push(`  • ${record.startedAt} ${record.handlerName} ${record.type} error=${record.error ?? 'none'}`);
    }
    if (result.recoveryRecords.length) {
      lines.push('Recovery records:');
      for (const record of result.recoveryRecords) {
        lines.push(`  • event=${record.eventId} attempts=${record.attempts} escalated=${record.escalated ?? false} error=${record.lastError ?? 'none'}`);
      }
    }
  }
  return lines.join('\n');
}

export async function runSandboxCli(args: string[]) {
  sandbox.assertSandboxMode();
  const cleaned = args.map((arg) => arg.trim()).filter(Boolean);
  if (cleaned.length === 0 || cleaned.includes('--help') || cleaned.includes('-h')) {
    return printUsage();
  }

  if (cleaned.includes('--list')) {
    return printScenarios();
  }

  const commandIndex = cleaned.findIndex((arg) => !arg.startsWith('-'));
  const command = commandIndex >= 0 ? cleaned[commandIndex] : null;
  if (!command) {
    return printUsage('No scenario command provided.');
  }

  const debug = cleaned.includes('--debug');
  const scenario = getScenarioByCommand(command);
  if (!scenario) {
    console.error(`Unknown scenario: ${command}`);
    printScenarios();
    process.exitCode = 1;
    return;
  }

  console.log(`Running sandbox scenario: ${scenario.name}`);
  const result = await executeScenario(scenario);
  console.log(formatScenarioResult(result, debug));
  if (!result.success) {
    process.exitCode = 2;
  }
}

async function executeScenario(scenario: ScenarioDefinition): Promise<ScenarioResult> {
  const result = await scenario.run();
  return result;
}

function printUsage(message?: string) {
  if (message) {
    console.error(`Error: ${message}`);
    console.error('');
  }
  console.log('Sandbox CLI Runner');
  console.log('Usage: npm run sandbox -- <command> [--debug]');
  console.log('Options:');
  console.log('  --list    List available scenarios');
  console.log('  --debug   Show detailed diagnostics and event timeline');
  console.log('Commands:');
  for (const item of listScenarios()) {
    console.log(`  ${item.command.padEnd(18)} ${item.description}`);
  }
}

function printScenarios() {
  console.log('Available sandbox scenarios:');
  for (const item of listScenarios()) {
    console.log(`  ${item.command.padEnd(18)} ${item.description}`);
  }
}
