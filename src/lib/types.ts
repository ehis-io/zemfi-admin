/**
 * Types for zemfi-backend's admin API. This file is the client-side copy of
 * the contract; nothing here is inferred from responses, so if the backend
 * adds a field it must be added here too before the UI can read it.
 */

export type AdminRole = 'OWNER' | 'AGENT';

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  totpEnabled: boolean;
}

export interface LoginResult {
  admin: Admin;
  accessToken: string;
  /** The backend requires two-factor and this admin has not set it up: the
   * token only reaches the two-factor setup until they do. */
  totpEnrolmentRequired?: true;
}

/** The password was right; a code from the authenticator app comes next. */
export interface TwoFactorChallenge {
  twoFactorRequired: true;
  challengeToken: string;
}

/** POST /admin/auth/2fa/setup. */
export interface TotpSetup {
  secret: string;
  otpauthUrl: string;
}

export interface TicketCounts {
  open: number;
  awaitingUser: number;
  resolved: number;
  closed: number;
}

export interface Stats {
  users: number;
  usersLinkedToBridge: number;
  twoFactorEnabled: number;
  newUsersLast7Days: number;
  /** Customers who moved money (a transaction that did not fail) in each
   * window. Absent from a server that predates it. */
  activeCustomers?: ActiveCustomers;
  tickets: TicketCounts;
}

export interface ActiveCustomers {
  last7Days: number;
  last30Days: number;
  last90Days: number;
  allTime: number;
}

/** The users list's activity filter: moved money in N days, or ever. */
export type ActiveWindow = '7' | '30' | '90' | 'ever';

export type TransactionKind =
  | 'SELL'
  | 'BUY'
  | 'DEPOSIT'
  | 'FUNDING'
  | 'WITHDRAWAL'
  | 'CRYPTO_SEND'
  | 'GLOBAL_SEND';
export type TransactionState = 'PENDING' | 'COMPLETED' | 'FAILED';

export const TRANSACTION_KINDS: readonly TransactionKind[] = [
  'FUNDING',
  'WITHDRAWAL',
  'DEPOSIT',
  'CRYPTO_SEND',
  'GLOBAL_SEND',
  'BUY',
  'SELL',
];
export const TRANSACTION_STATES: readonly TransactionState[] = ['PENDING', 'COMPLETED', 'FAILED'];

/** How each kind reads in the portal. */
export const TRANSACTION_KIND_LABEL: Record<TransactionKind, string> = {
  FUNDING: 'Bank funding',
  WITHDRAWAL: 'Withdrawal',
  DEPOSIT: 'Crypto deposit',
  CRYPTO_SEND: 'Crypto send',
  GLOBAL_SEND: 'Send abroad',
  BUY: 'Buy',
  SELL: 'Sell',
};

export interface AdminTransaction {
  id: string;
  reference: string;
  kind: TransactionKind;
  status: TransactionState;
  amount: string;
  currency: string;
  counterAmount: string | null;
  counterCurrency: string | null;
  fee: string | null;
  partnerFee: string | null;
  network: string | null;
  txHash: string | null;
  destination: string | null;
  purpose: string | null;
  purposeNote: string | null;
  failureReason: string | null;
  lastEvent: string;
  occurredAt: string;
  completedAt: string | null;
  /** Null once the customer deleted their account. */
  customer: { id: string; name: string; email: string; phoneNumber: string } | null;
}

/**
 * How a transaction ended, as the backend's totals count it. Each transaction
 * has exactly one, so they add up to the total:
 * completed -- status COMPLETED; reversed -- FAILED because the payout came
 * back (its last event was a reversal); failed -- FAILED and not reversed;
 * pending -- not settled yet.
 */
export interface TransactionTotals {
  total: number;
  completed: number;
  failed: number;
  reversed: number;
  pending: number;
  /** Sum of completed amounts per currency, never added across currencies. */
  completedAmounts: { currency: string; amount: string; count: number }[];
  completedByKind: Record<TransactionKind, number>;
}

/** The Overview chart's window, in Lagos calendar days (today included). */
export type SummaryWindow = '7' | '30' | '90';

export interface SummaryPoint {
  /** yyyy-mm-dd, a Lagos calendar day. */
  date: string;
  completed: number;
  failed: number;
  reversed: number;
  /** Every transaction that day, pending ones included. */
  total: number;
}

export interface TransactionsSummary {
  days: number;
  timeZone: string;
  from: string;
  series: SummaryPoint[];
  window: TransactionTotals;
  allTime: TransactionTotals;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface UserSummary {
  id: string;
  email: string;
  firstName: string;
  /** Null when they have none. Absent from an older server. */
  middleName?: string | null;
  lastName: string;
  phoneNumber: string;
  country: string;
  dutchmanCustomerId: string | null;
  twoFactorEnabled: boolean;
  kycCacheSyncedAt: string | null;
  createdAt: string;
  /** When they last moved money; null if never. Absent from an older server. */
  lastActivityAt?: string | null;
  /** Transactions in the list's period. Absent from an older server. */
  transactions?: TxnStats;
}

/** How many transactions, and how much per currency (decimal strings). */
export interface TxnStats {
  count: number;
  volume: Record<string, string>;
}

/** `period` on the user list: the window for transaction count and volume. */
export type TxnPeriod = '30' | '90' | '180' | 'all';

/** The user list: a page, its period, and every user's total for that period
 * (first page only; null on later pages). */
export interface UserPage extends Page<UserSummary> {
  period?: TxnPeriod;
  totals?: TxnStats | null;
}

export type KycLevel = 1 | 2 | 3;
export type KycStatus = 'PENDING' | 'REVIEW' | 'APPROVED' | 'REJECTED';

export interface KycRecord {
  id: string;
  customerId: string;
  level: KycLevel;
  status: KycStatus;
  idType: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface KycReverification {
  items: string[];
  message: string | null;
}

export interface UserDetailRecord extends UserSummary {
  kycRecords: KycRecord[] | null;
  kycReverification: KycReverification | null;
}

export interface WalletBalance {
  currency: string;
  balance: number;
}

export interface WalletAddress {
  network: string;
  address: string;
}

export interface VirtualAccount {
  accountNumber: string;
  accountName: string;
  bankName: string;
  bankCode: string;
  currency: string;
  status: string;
}

export interface BridgeSnapshot {
  customer: Record<string, unknown>;
  kyc: {
    records: KycRecord[];
    reverification: unknown | null;
  };
  wallet: {
    balances: WalletBalance[];
    addresses: WalletAddress[];
    virtualAccount: VirtualAccount | null;
  };
}

export interface UserDetail {
  user: UserDetailRecord;
  bridge: BridgeSnapshot | null;
  bridgeError: string | null;
  /** The referral code they signed up with, and whose it is. Absent from a
   * server that predates referrals. */
  referredBy?: ReferredBy | null;
}

/** A person a referral code belongs to. */
export interface ReferralOwner {
  id: string;
  name: string;
  email: string;
}

export interface ReferredBy {
  code: string;
  owner: ReferralOwner | null;
  label: string | null;
}

/** A referral code: a customer's own (owner) or an agent/campaign code (label). */
export interface ReferralCode {
  id: string;
  code: string;
  owner: ReferralOwner | null;
  label: string | null;
  active: boolean;
  signups: number;
  createdAt: string;
}

export interface WithdrawalBankAccount {
  bankName: string;
  accountName: string;
  accountNumberLast4: string;
}

export interface Withdrawal {
  id: string;
  reference: string;
  amount: string;
  currency: string;
  status: string;
  failureReason: string | null;
  bankAccount: WithdrawalBankAccount | null;
  createdAt: string;
}

export interface TwoFactorResetResult {
  twoFactorEnabled: false;
}

export interface KycRefreshResult {
  records: KycRecord[];
  reverification: unknown | null;
}

export type TicketStatus = 'OPEN' | 'AWAITING_USER' | 'RESOLVED' | 'CLOSED';
export type TicketCategory = 'TRANSACTION' | 'VERIFICATION' | 'ACCOUNT' | 'OTHER';
export type MessageAuthorType = 'USER' | 'ADMIN';

export interface TicketCustomer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface TicketLastMessage {
  authorType: MessageAuthorType;
  body: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  transactionReference: string | null;
  lastMessageAt: string;
  userLastReadAt: string | null;
  createdAt: string;
  customer: TicketCustomer;
  lastMessage: TicketLastMessage | null;
}

export interface TicketMessage {
  id: string;
  authorType: MessageAuthorType;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface TicketDetail {
  ticket: Ticket;
  customer: TicketCustomer;
  messages: TicketMessage[];
}

export const TICKET_STATUSES: readonly TicketStatus[] = [
  'OPEN',
  'AWAITING_USER',
  'RESOLVED',
  'CLOSED',
] as const;

export type FeatureStatus = 'LIVE' | 'COMING_SOON' | 'OFF';

export interface Feature {
  key: string;
  /** What the switch controls, in the backend's own words. */
  label: string;
  status: FeatureStatus;
  /**
   * Whether a request may proceed. Only LIVE does -- COMING_SOON is not a
   * soft version of on, so this is not `status !== 'OFF'`.
   */
  enabled: boolean;
  /** Shown to users while the capability is unavailable. */
  message: string | null;
  updatedBy: string | null;
  updatedByName: string | null;
  updatedAt: string | null;
}

export const FEATURE_STATUSES: readonly FeatureStatus[] = [
  'LIVE',
  'COMING_SOON',
  'OFF',
] as const;

/** What each state means to an operator choosing between them. */
export const FEATURE_STATUS_HINTS: Record<FeatureStatus, string> = {
  LIVE: 'Working normally.',
  COMING_SOON: 'Visible but not usable yet.',
  OFF: 'Switched off — an outage or a pause.',
};

/** The transaction kinds a ZemFi fee can be attached to. */
export type FeeFlow = 'GLOBAL_SEND' | 'SELL' | 'BUY' | 'CRYPTO_SEND';

/** `currency` on a rule that covers every currency its flow runs in. */
export const ANY_CURRENCY = '*';

/**
 * What ZemFi charges on top of the payments partner's fee, as /admin/fees returns
 * it. Amounts are numbers rather than strings: the backend has already turned
 * its decimals into them, and the portal only displays and edits them.
 */
export interface FeeRule {
  id: string;
  flow: FeeFlow;
  /** What the flow is, in the backend's own words. */
  label: string;
  /** ISO code, or `*` for every currency this flow runs in. */
  currency: string;
  /** Percentage part in basis points: 50 is 0.50%. */
  feeBps: number;
  /** Fixed part, in `currency`. */
  feeFlat: number;
  feeMin: number | null;
  feeMax: number | null;
  /**
   * A rule charges nothing until this is true, whatever its numbers say.
   * Turning it on is what starts billing customers.
   */
  active: boolean;
  updatedBy: string | null;
  updatedByName: string | null;
  updatedAt: string | null;
}

export const FEE_FLOWS: readonly FeeFlow[] = [
  'GLOBAL_SEND',
  'SELL',
  'BUY',
  'CRYPTO_SEND',
] as const;

/** Enough for an operator to tell the flows apart when adding a rule. */
export const FEE_FLOW_HINTS: Record<FeeFlow, string> = {
  GLOBAL_SEND: 'Cross-border payouts.',
  SELL: 'Selling crypto for local currency.',
  BUY: 'Buying crypto with local currency.',
  CRYPTO_SEND: 'On-chain transfers.',
};

/** A staff account, as /admin/admins returns it. Never carries a hash. */
export interface AdminAccount {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt: string | null;
  totpEnabled: boolean;
  createdAt: string;
}

export const ADMIN_ROLES: readonly AdminRole[] = ['OWNER', 'AGENT'] as const;

/** What each role may do, so the choice is not made on the word alone. */
export const ADMIN_ROLE_HINTS: Record<AdminRole, string> = {
  OWNER: 'Everything an agent can do, plus switches, fees and these accounts.',
  AGENT: 'Support and operations: customers, tickets, KYC.',
};

/** Matches the backend DTO; checked here so a too-short password is caught
 * before it is sent anywhere. */
export const MIN_ADMIN_PASSWORD_LENGTH = 12;

// ---------------------------------------------------------------- KYC queue

export interface KycQueueRecord {
  id: string;
  level: number;
  status: KycStatus;
  idType: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface KycQueueItem {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    country: string;
    dutchmanCustomerId: string | null;
    kycCacheSyncedAt: string | null;
    createdAt: string;
  };
  /** Only the records in the status being listed, oldest first. */
  records: KycQueueRecord[];
  /** When the oldest of those was raised -- how long they have waited. */
  waitingSince: string;
}

export const KYC_QUEUE_STATUSES: readonly KycStatus[] = [
  'REVIEW',
  'PENDING',
  'REJECTED',
  'APPROVED',
] as const;

/** What each status means for the person waiting, not for the partner. */
export const KYC_STATUS_HINTS: Record<KycStatus, string> = {
  REVIEW: 'Being checked — waiting on a decision.',
  PENDING: 'Submitted, not yet picked up.',
  REJECTED: 'Turned down. The customer must re-submit.',
  APPROVED: 'Verified.',
};

// -------------------------------------------------------------- audit log

export interface AuditEvent {
  id: string;
  /** Stable dotted key, e.g. `user.two_factor_reset`. */
  action: string;
  targetType: string;
  targetId: string;
  /** How the target read when it happened. */
  targetLabel: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
  admin: { id: string; name: string; email: string } | null;
}

/** Plain-English readings of the actions the backend records. An action
 * with no entry here falls back to its key, so a new one still shows. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  'admin.signed_in': 'Signed in',
  'admin.created': 'Added an admin',
  'admin.updated': 'Changed an admin',
  'admin.password_set': 'Set an admin password',
  'admin.totp_enabled': 'Turned on two-factor',
  'admin.totp_reset': "Reset an admin's two-factor",
  'user.two_factor_reset': 'Reset 2FA',
  'user.kyc_refreshed': 'Refreshed KYC',
  'ticket.replied': 'Replied to a ticket',
  'ticket.status_changed': 'Changed a ticket status',
  'feature.changed': 'Changed a switch',
};

/** Where a target can be opened, when the portal has a page for it. */
export const auditTargetHref = (
  targetType: string,
  targetId: string,
): string | null => {
  if (targetType === 'user') return `/dashboard/users/${targetId}`;
  if (targetType === 'ticket') return `/dashboard/support/${targetId}`;
  if (targetType === 'feature') return '/dashboard/features';
  if (targetType === 'fee') return '/dashboard/fees';
  return null;
};

