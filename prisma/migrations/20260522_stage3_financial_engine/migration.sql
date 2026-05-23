-- Safe Stage 3 migration (create-only)
-- Adds enums and new tables for the Stage 3 financial engine.
-- This migration is non-destructive: it only creates types/tables/indexes if they do not exist.

-- Create enum types if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transactioncategory') THEN
    CREATE TYPE "TransactionCategory" AS ENUM (
      'LOAN_REPAYMENT', 'SAVINGS_DEPOSIT', 'INVESTMENT_FUNDING', 'FIXED_DEPOSIT', 'WALLET_FUNDING',
      'INTERNAL_TRANSFER', 'ADMIN_ADJUSTMENT', 'PENALTY_CHARGE', 'REFUND', 'DISBURSEMENT'
    );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ledgerentrytype') THEN
    CREATE TYPE "LedgerEntryType" AS ENUM ('DEBIT', 'CREDIT', 'REVERSAL');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'providername') THEN
    CREATE TYPE "ProviderName" AS ENUM ('PAYSTACK', 'FLUTTERWAVE');
  END IF;
END$$;

-- Create Wallet table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'Wallet') THEN
    CREATE TABLE "Wallet" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "customerId" UUID NOT NULL,
      "accountNo" TEXT UNIQUE NOT NULL,
      currency TEXT NOT NULL DEFAULT 'NGN',
      "availableBalance" BIGINT NOT NULL DEFAULT 0,
      "pendingBalance" BIGINT NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      metadata JSONB,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
      "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "Wallet_customerId_idx" ON "Wallet" ("customerId");
    ALTER TABLE "Wallet" ADD CONSTRAINT "Wallet_customer_fk" FOREIGN KEY ("customerId") REFERENCES "Customer"(id) ON DELETE CASCADE;
  END IF;
END$$;

-- Create LedgerEntry table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'LedgerEntry') THEN
    CREATE TABLE "LedgerEntry" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      reference TEXT UNIQUE NOT NULL,
      "transactionId" UUID,
      "debitWalletId" UUID,
      "creditWalletId" UUID,
      type "LedgerEntryType" NOT NULL,
      amount BIGINT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'NGN',
      "postedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
      metadata JSONB
    );
    CREATE INDEX IF NOT EXISTS "LedgerEntry_transactionId_idx" ON "LedgerEntry" ("transactionId");
    CREATE INDEX IF NOT EXISTS "LedgerEntry_debitWalletId_idx" ON "LedgerEntry" ("debitWalletId");
    CREATE INDEX IF NOT EXISTS "LedgerEntry_creditWalletId_idx" ON "LedgerEntry" ("creditWalletId");
    ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_transaction_fk" FOREIGN KEY ("transactionId") REFERENCES "Transaction"(id) ON DELETE SET NULL;
    ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_debitWallet_fk" FOREIGN KEY ("debitWalletId") REFERENCES "Wallet"(id) ON DELETE SET NULL;
    ALTER TABLE "LedgerEntry" ADD CONSTRAINT "LedgerEntry_creditWallet_fk" FOREIGN KEY ("creditWalletId") REFERENCES "Wallet"(id) ON DELETE SET NULL;
  END IF;
END$$;

-- Create PaymentProvider table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'PaymentProvider') THEN
    CREATE TABLE "PaymentProvider" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name "ProviderName" NOT NULL,
      key TEXT,
      config JSONB,
      active BOOLEAN NOT NULL DEFAULT true,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
      "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "PaymentProvider_name_uq" ON "PaymentProvider" (name);
  END IF;
END$$;

-- Create WebhookLog table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'WebhookLog') THEN
    CREATE TABLE "WebhookLog" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      provider "ProviderName" NOT NULL,
      event TEXT NOT NULL,
      reference TEXT,
      payload JSONB NOT NULL,
      signature TEXT,
      verified BOOLEAN NOT NULL DEFAULT false,
      "receivedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
      "processedAt" TIMESTAMP WITH TIME ZONE,
      attempts INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS "WebhookLog_provider_idx" ON "WebhookLog" (provider);
    CREATE INDEX IF NOT EXISTS "WebhookLog_reference_idx" ON "WebhookLog" (reference);
  END IF;
END$$;

-- Create RepaymentSchedule table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'RepaymentSchedule') THEN
    CREATE TABLE "RepaymentSchedule" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "loanId" UUID NOT NULL,
      "installmentNo" INTEGER NOT NULL,
      "dueDate" TIMESTAMP WITH TIME ZONE NOT NULL,
      "principalAmount" BIGINT NOT NULL,
      "interestAmount" BIGINT NOT NULL,
      "totalAmount" BIGINT NOT NULL,
      "paidAmount" BIGINT NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      "paidAt" TIMESTAMP WITH TIME ZONE,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "RepaymentSchedule_loanId_idx" ON "RepaymentSchedule" ("loanId");
    CREATE INDEX IF NOT EXISTS "RepaymentSchedule_dueDate_idx" ON "RepaymentSchedule" ("dueDate");
    ALTER TABLE "RepaymentSchedule" ADD CONSTRAINT "RepaymentSchedule_loan_fk" FOREIGN KEY ("loanId") REFERENCES "Loan"(id) ON DELETE CASCADE;
  END IF;
END$$;

-- Create Receipt table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'Receipt') THEN
    CREATE TABLE "Receipt" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      reference TEXT UNIQUE NOT NULL,
      "transactionId" UUID,
      "paymentId" UUID,
      "issuedTo" TEXT,
      amount BIGINT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'NGN',
      status TEXT NOT NULL DEFAULT 'issued',
      "pdfUrl" TEXT,
      meta JSONB,
      "issuedAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "Receipt_transactionId_idx" ON "Receipt" ("transactionId");
    CREATE INDEX IF NOT EXISTS "Receipt_paymentId_idx" ON "Receipt" ("paymentId");
    ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_transaction_fk" FOREIGN KEY ("transactionId") REFERENCES "Transaction"(id) ON DELETE SET NULL;
    ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_payment_fk" FOREIGN KEY ("paymentId") REFERENCES "Payment"(id) ON DELETE SET NULL;
  END IF;
END$$;

-- Create FinancialReport table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'FinancialReport') THEN
    CREATE TABLE "FinancialReport" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      key TEXT NOT NULL,
      type TEXT NOT NULL,
      "periodFrom" TIMESTAMP WITH TIME ZONE NOT NULL,
      "periodTo" TIMESTAMP WITH TIME ZONE NOT NULL,
      "generatedById" UUID,
      data JSONB NOT NULL,
      "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "FinancialReport_key_uq" ON "FinancialReport" (key);
    CREATE INDEX IF NOT EXISTS "FinancialReport_type_idx" ON "FinancialReport" (type);
    ALTER TABLE "FinancialReport" ADD CONSTRAINT "FinancialReport_generatedBy_fk" FOREIGN KEY ("generatedById") REFERENCES "User"(id) ON DELETE SET NULL;
  END IF;
END$$;

-- Create PenaltyRecord table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'PenaltyRecord') THEN
    CREATE TABLE "PenaltyRecord" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "loanId" UUID NOT NULL,
      amount BIGINT NOT NULL,
      reason TEXT NOT NULL,
      "appliedAt" TIMESTAMP WITH TIME ZONE DEFAULT now(),
      reversed BOOLEAN NOT NULL DEFAULT false,
      metadata JSONB
    );
    CREATE INDEX IF NOT EXISTS "PenaltyRecord_loanId_idx" ON "PenaltyRecord" ("loanId");
    ALTER TABLE "PenaltyRecord" ADD CONSTRAINT "PenaltyRecord_loan_fk" FOREIGN KEY ("loanId") REFERENCES "Loan"(id) ON DELETE CASCADE;
  END IF;
END$$;

-- Create TransactionCategoryMap table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'TransactionCategoryMap') THEN
    CREATE TABLE "TransactionCategoryMap" (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      "transactionId" UUID NOT NULL,
      category "TransactionCategory" NOT NULL
    );
    CREATE INDEX IF NOT EXISTS "TransactionCategoryMap_transactionId_idx" ON "TransactionCategoryMap" ("transactionId");
    ALTER TABLE "TransactionCategoryMap" ADD CONSTRAINT "TransactionCategoryMap_transaction_fk" FOREIGN KEY ("transactionId") REFERENCES "Transaction"(id) ON DELETE CASCADE;
  END IF;
END$$;

-- End of migration

-- Notes:
-- This migration intentionally avoids destructive operations. It creates types/tables/indexes only if they do not already exist.
-- Please review constraints and apply the migration in your development environment with a live DB connection using:
-- npx prisma migrate dev --name stage3_financial_engine
