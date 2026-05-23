import { ProviderName } from '@/lib/types/payment';

export interface ProviderConfig {
  name: ProviderName;
  enabled: boolean;
  keyEnv?: string;
  webhookSecretEnv?: string;
  baseUrlEnv?: string;
  options?: Record<string, unknown>;
}

export interface ProviderClientConfig {
  secretKey: string;
  webhookSecret?: string;
  baseUrl?: string;
  options?: Record<string, unknown>;
}

export interface PaymentConfig {
  providers: ProviderConfig[];
}

interface ProviderEnvSettings {
  keyEnvs: string[];
  webhookSecretEnv: string;
  baseUrlEnv?: string;
}

const providerEnvSettings: Record<ProviderName, ProviderEnvSettings> = {
  [ProviderName.PAYSTACK]: {
    keyEnvs: ['PAYSTACK_SECRET', 'PAYSTACK_KEY'],
    webhookSecretEnv: 'PAYSTACK_WEBHOOK_SECRET',
    baseUrlEnv: 'PAYSTACK_BASE_URL',
  },
  [ProviderName.FLUTTERWAVE]: {
    keyEnvs: ['FLW_SECRET', 'FLW_KEY'],
    webhookSecretEnv: 'FLW_WEBHOOK_SECRET',
    baseUrlEnv: 'FLW_BASE_URL',
  },
};

function envVar(name?: string): string | undefined {
  if (!name) return undefined;
  const value = process.env[name];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function envVarExists(name?: string) {
  return typeof name === 'string' && envVar(name) !== undefined;
}

export function loadPaymentConfig(): PaymentConfig {
  const providers = Object.values(ProviderName).map((providerName) => {
    const settings = providerEnvSettings[providerName];
    const keyEnv = settings.keyEnvs.find(envVarExists);
    const webhookSecretEnv = envVarExists(settings.webhookSecretEnv) ? settings.webhookSecretEnv : undefined;
    const baseUrlEnv = settings.baseUrlEnv && envVarExists(settings.baseUrlEnv) ? settings.baseUrlEnv : undefined;

    return {
      name: providerName,
      enabled: Boolean(keyEnv),
      keyEnv,
      webhookSecretEnv,
      baseUrlEnv,
      options: baseUrlEnv ? { baseUrlEnv } : undefined,
    } as ProviderConfig;
  });

  return { providers };
}

export function getProviderConfig(providerName: ProviderName): ProviderConfig | undefined {
  return loadPaymentConfig().providers.find((provider) => provider.name === providerName);
}

export function resolveProviderClientConfig(providerName: ProviderName): ProviderClientConfig | undefined {
  const providerConfig = getProviderConfig(providerName);
  if (!providerConfig?.enabled || !providerConfig.keyEnv) return undefined;

  const secretKey = envVar(providerConfig.keyEnv);
  if (!secretKey) return undefined;

  const webhookSecret = providerConfig.webhookSecretEnv ? envVar(providerConfig.webhookSecretEnv) : undefined;
  const baseUrl = providerConfig.baseUrlEnv ? envVar(providerConfig.baseUrlEnv) : undefined;

  return {
    secretKey,
    webhookSecret,
    baseUrl,
    options: providerConfig.options,
  };
}

export function validatePaymentConfig(config: PaymentConfig): boolean {
  return config.providers.every((provider) => !provider.enabled || Boolean(provider.keyEnv));
}

export default loadPaymentConfig;
