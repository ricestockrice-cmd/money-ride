import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  Landmark,
  Pencil,
  PiggyBank,
  Plus,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { calculateAccountBalance } from '@/lib/finance';
import {
  archiveAccount,
  saveTransaction,
  upsertAccount,
} from '@/lib/financeData';
import { formatCurrency, formatDateDDMMYYYY, getTodayISODate } from '@/lib/format';
import { accountSchema } from '@/lib/validation';
import type { Account, AccountType } from '@/types/database';

const ACCOUNT_META: Record<
  AccountType,
  { label: string; icon: typeof Banknote }
> = {
  cash: { label: 'Cash', icon: Banknote },
  bank: { label: 'Bank Account', icon: Landmark },
  upi: { label: 'UPI Wallet', icon: Smartphone },
  savings: { label: 'Savings Account', icon: PiggyBank },
  credit_card: { label: 'Credit Card', icon: CreditCard },
};

export function AccountsPage() {
  const { user, profile, settings } = useAuth();
  const { accounts, transactions, refresh, ensureStarterAccounts } = useFinance();

  const currency = profile?.preferred_currency ?? 'INR';
  const timeZone = settings?.timezone ?? 'Asia/Kolkata';

  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [creditLimit, setCreditLimit] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Own-account transfer / credit-card bill payment modal
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDate, setTransferDate] = useState(() => getTodayISODate(timeZone));
  const [transferNote, setTransferNote] = useState('');
  const [transferError, setTransferError] = useState<string | null>(null);
  const [transferSaving, setTransferSaving] = useState(false);

  const accountBalances = useMemo(() => {
    const map = new Map<string, number>();
    for (const acc of accounts) {
      map.set(acc.id, calculateAccountBalance(acc, transactions));
    }
    return map;
  }, [accounts, transactions]);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) ?? null;

  const selectedAccountHistory = useMemo(() => {
    if (!selectedAccountId) return [];
    return transactions.filter(
      (tx) => tx.account_id === selectedAccountId || tx.to_account_id === selectedAccountId,
    );
  }, [selectedAccountId, transactions]);

  const openCreateModal = () => {
    setEditingAccount(null);
    setName('');
    setType('bank');
    setOpeningBalance('0');
    setCreditLimit('');
    setFormError(null);
    setAccountModalOpen(true);
  };

  const openEditModal = (acc: Account) => {
    setEditingAccount(acc);
    setName(acc.name);
    setType(acc.type);
    setOpeningBalance(String(acc.opening_balance));
    setCreditLimit(acc.credit_limit != null ? String(acc.credit_limit) : '');
    setFormError(null);
    setAccountModalOpen(true);
  };

  const openTransferModal = () => {
    const nonCards = accounts.filter((a) => a.type !== 'credit_card');
    setFromId(nonCards[0]?.id ?? accounts[0]?.id ?? '');
    setToId(accounts[1]?.id ?? accounts[0]?.id ?? '');
    setTransferAmount('');
    setTransferDate(getTodayISODate(timeZone));
    setTransferNote('');
    setTransferError(null);
    setTransferModalOpen(true);
  };

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    const parsed = accountSchema.safeParse({
      name,
      type,
      opening_balance: openingBalance.trim() === '' ? 0 : Number(openingBalance),
      credit_limit:
        type === 'credit_card' && creditLimit.trim() !== '' ? Number(creditLimit) : null,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid account details.');
      return;
    }

    setSaving(true);
    const { error } = await upsertAccount(user.id, {
      id: editingAccount?.id,
      ...parsed.data,
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    setAccountModalOpen(false);
    await refresh();
  };

  const handleArchive = async (acc: Account) => {
    if (!user) return;
    const confirmed = window.confirm(
      `Archive "${acc.name}"? Existing transactions remain preserved in your history.`,
    );
    if (!confirmed) return;

    await archiveAccount(user.id, acc.id);
    if (selectedAccountId === acc.id) setSelectedAccountId(null);
    await refresh();
  };

  const handleTransferSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setTransferError(null);

    const amt = Number(transferAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setTransferError('Enter a transfer amount greater than zero.');
      return;
    }
    if (!fromId || !toId || fromId === toId) {
      setTransferError('Select two different accounts.');
      return;
    }

    const destAcc = accounts.find((a) => a.id === toId);
    const txType =
      destAcc?.type === 'savings' ? 'savings_transfer' : 'internal_transfer';

    setTransferSaving(true);
    const { error } = await saveTransaction(user.id, {
      amount: amt,
      type: txType,
      account_id: fromId,
      to_account_id: toId,
      category_id: null,
      subcategory_id: null,
      person_id: null,
      payment_method: 'bank',
      transaction_date: transferDate,
      note:
        transferNote.trim() ||
        (destAcc?.type === 'credit_card'
          ? `Credit card bill payment to ${destAcc.name}`
          : null),
    });
    setTransferSaving(false);

    if (error) {
      setTransferError(error);
      return;
    }

    setTransferModalOpen(false);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Accounts & Wallets</h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Track Cash, Bank, UPI, Savings, and Credit Cards. Internal transfers and card bill
            payments never double-count as expenses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {accounts.length >= 2 && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeftRight className="h-4 w-4" />}
              onClick={openTransferModal}
            >
              Own Transfer / Card Bill
            </Button>
          )}
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={openCreateModal}
          >
            Add Account
          </Button>
        </div>
      </div>

      {accounts.length === 0 ? (
        <Card className="space-y-4 text-center" padding="lg">
          <p className="text-base font-semibold text-[#0F172A]">No accounts created yet</p>
          <p className="text-sm text-[#64748B]">
            Create your Cash, Bank, UPI, or Credit Card account to start recording money.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={ensureStarterAccounts}>
              Create Starter Accounts (Cash + Bank/UPI)
            </Button>
            <Button variant="outline" onClick={openCreateModal}>
              Add Custom Account
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((acc) => {
            const meta = ACCOUNT_META[acc.type];
            const Icon = meta.icon;
            const bal = accountBalances.get(acc.id) ?? acc.opening_balance;
            const isCard = acc.type === 'credit_card';
            const cardDue = isCard ? Math.max(0, -bal) : 0;
            const isSelected = selectedAccountId === acc.id;

            return (
              <Card
                key={acc.id}
                hoverable
                className={`flex flex-col justify-between gap-4 cursor-pointer ${
                  isSelected ? 'ring-2 ring-[#16A34A]' : ''
                }`}
                onClick={() =>
                  setSelectedAccountId(isSelected ? null : acc.id)
                }
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A]">{acc.name}</p>
                      <Badge variant="neutral">{meta.label}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      aria-label={`Edit ${acc.name}`}
                      onClick={() => openEditModal(acc)}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Archive ${acc.name}`}
                      onClick={() => handleArchive(acc)}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-xs text-[#64748B]">
                      {isCard ? 'Card Bill Due' : 'Current Balance'}
                    </p>
                    <p
                      className={`text-xl font-bold ${
                        isCard
                          ? cardDue > 0
                            ? 'text-[#EF4444]'
                            : 'text-[#16A34A]'
                          : bal >= 0
                            ? 'text-[#16A34A]'
                            : 'text-[#EF4444]'
                      }`}
                    >
                      {formatCurrency(isCard ? cardDue : bal, currency)}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#2563EB]">
                    {isSelected ? 'Hide history' : 'View history'}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Selected Account History */}
      {selectedAccount && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                {selectedAccount.name} — Transaction History
              </h3>
              <p className="text-xs text-[#64748B]">
                Opening balance: {formatCurrency(selectedAccount.opening_balance, currency)}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setSelectedAccountId(null)}>
              Close
            </Button>
          </div>

          {selectedAccountHistory.length === 0 ? (
            <p className="text-sm text-[#64748B]">No transactions recorded for this account yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {selectedAccountHistory.slice(0, 25).map((tx) => {
                const isIncomingTransfer =
                  (tx.type === 'internal_transfer' || tx.type === 'savings_transfer') &&
                  tx.to_account_id === selectedAccount.id;
                const isCredit =
                  tx.type === 'income' ||
                  tx.type === 'money_returned' ||
                  tx.type === 'refund' ||
                  tx.type === 'money_borrowed' ||
                  isIncomingTransfer;
                const isTransfer =
                  tx.type === 'internal_transfer' || tx.type === 'savings_transfer';

                return (
                  <li key={tx.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-[#0F172A]">
                        {tx.note || tx.type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {formatDateDDMMYYYY(tx.transaction_date, timeZone)} ·{' '}
                        {tx.payment_method.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <span
                      className={`font-semibold ${
                        isTransfer
                          ? 'text-[#2563EB]'
                          : isCredit
                            ? 'text-[#16A34A]'
                            : 'text-[#EF4444]'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {/* Create / Edit Account Modal */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
      >
        <form onSubmit={handleSaveAccount} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}

          <Input
            label="Account name"
            placeholder="e.g. HDFC Savings, Cash Wallet, ICICI Credit Card"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Select
            label="Account type"
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'bank', label: 'Bank Account' },
              { value: 'upi', label: 'UPI Wallet' },
              { value: 'savings', label: 'Savings Account' },
              { value: 'credit_card', label: 'Credit Card' },
            ]}
          />

          <Input
            label={
              type === 'credit_card'
                ? 'Opening balance (use negative if you have existing due, e.g. -2000)'
                : 'Opening balance (₹)'
            }
            type="number"
            step="0.01"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
          />

          {type === 'credit_card' && (
            <Input
              label="Credit limit (optional)"
              type="number"
              min="0"
              placeholder="e.g. 100000"
              value={creditLimit}
              onChange={(e) => setCreditLimit(e.target.value)}
            />
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAccountModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingAccount ? 'Update Account' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Own-Account Transfer / Credit Card Settlement Modal */}
      <Modal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        title="Own-Account Transfer / Card Bill"
        subtitle="Moves money between your own accounts without counting as income or expense."
      >
        <form onSubmit={handleTransferSubmit} className="space-y-4">
          {transferError && <Alert variant="error">{transferError}</Alert>}

          <Select
            label="From account"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            options={accounts.map((a) => ({ value: a.id, label: a.name }))}
          />

          <Select
            label="To account"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            options={accounts.map((a) => ({
              value: a.id,
              label: a.type === 'credit_card' ? `${a.name} (Pay Card Bill)` : a.name,
            }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Amount (₹)"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="e.g. 5000"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              required
            />
            <Input
              label="Date"
              type="date"
              value={transferDate}
              onChange={(e) => setTransferDate(e.target.value)}
              required
            />
          </div>

          <Input
            label="Note (optional)"
            placeholder="e.g. Cash deposit or HDFC card bill"
            value={transferNote}
            onChange={(e) => setTransferNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTransferModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={transferSaving}>
              Save Transfer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
