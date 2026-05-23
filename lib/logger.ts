export function logInfo(message: string, meta?: any) {
  // Structured logging scaffold. Replace with real logger (pino/winston) later.
  console.info(JSON.stringify({ level: 'info', message, meta: maskSensitiveData(meta), ts: new Date().toISOString() }, jsonBigIntReplacer));
}

export function logError(message: string, meta?: any) {
  console.error(JSON.stringify({ level: 'error', message, meta: maskSensitiveData(meta), ts: new Date().toISOString() }, jsonBigIntReplacer));
}

export function logProviderEvent(provider: string, event: string, meta?: any) {
  logInfo(`provider.${provider}.${event}`, meta);
}

export function logProviderError(provider: string, event: string, meta?: any) {
  logError(`provider.${provider}.${event}`, meta);
}

function jsonBigIntReplacer(_key: string, value: any) {
  return typeof value === 'bigint' ? value.toString() : value;
}

function maskSensitiveData(value: any): any {
  if (value == null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(maskSensitiveData);
  return Object.keys(value).reduce((acc, key) => {
    const rawValue = value[key];
    if (typeof rawValue === 'object' && rawValue !== null) {
      acc[key] = maskSensitiveData(rawValue);
    } else if (/secret|token|key|auth|signature/i.test(key)) {
      acc[key] = rawValue ? '***REDACTED***' : rawValue;
    } else {
      acc[key] = rawValue;
    }
    return acc;
  }, {} as Record<string, any>);
}

export default { logInfo, logError };
