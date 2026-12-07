import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Send,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { sortCategoriesByFrequency } from '@/lib/finance';
import {
  findOrCreatePerson,
  saveCustomCategory,
  saveTransaction,
} from '@/lib/financeData';
import { getTodayISODate } from '@/lib/format';
import { transactionSchema } from '@/lib/validation';
import type { PaymentMethod, Transaction, TransactionType } from '@/types/database';

type FlowStep = 'choose' | 'expense' | 'income' | 'send_lend';
type SendLendKind =
  | 'gift_contribution'
  | 'money_lent'
  | 'family'
  | 'friend'
  | 'other';

interface QuickAddModalProps {
  open: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
  initialFlow?: FlowStep;
}

export function QuickAddModal({
  open,
  onClose,
  editingTransaction = null,
  initialFlow = 'choose',
}: QuickAddModalProps) {
  const { user, settings } = useAuth();
  const {
    accounts,
    categories,
    people,
    transactions,
    refresh,
    ensureStarterAccounts,
  } = useFinance();

  const timeZone = settings?.timezone ?? 'Asia/Kolkata';

  const [step, setStep] = useState<FlowStep>(initialFlow);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [txDate, setTxDate] = useState(() => getTodayISODate(timeZone));
  const [note, setNote] = useState('');

  // Send / Lend fields
  const [sendKind, setSendKind] = useState<SendLendKind>('gift_contribution');
  const [personName, setPersonName] = useState('');
  const [expectedReturnDate, setExpectedReturnDate] = useState('');

  // Quick inline custom category creation
  const [addingCustomCat, setAddingCustomCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const expenseTopCategories = useMemo(() => {
    const top = categories.filter((c) => c.kind === 'expense' && c.parent_id === null);
    return sortCategoriesByFrequency(top, transactions);
  }, [categories, transactions]);

  const incomeCategories = useMemo(() => {
    const inc = categories.filter((c) => c.kind === 'income' && c.parent_id === null);
    return sortCategoriesByFrequency(inc, transactions);
  }, [categories, transactions]);

  const subcategories = useMemo(() => {
    if (!categoryId) return [];
    return categories.filter((c) => c.parent_id === categoryId);
  }, [categories, categoryId]);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setAddingCustomCat(false);
    setNewCatName('');

    if (editingTransaction) {
      setAmount(String(editingTransaction.amount));
      setAccountId(editingTransaction.account_id);
      setToAccountId(editingTransaction.to_account_id ?? '');
      setCategoryId(editingTransaction.category_id ?? '');
      setSubcategoryId(editingTransaction.subcategory_id ?? '');
      setPaymentMethod(editingTransaction.payment_method);
      setTxDate(editingTransaction.transaction_date);
      setNote(editingTransaction.note ?? '');
      setExpectedReturnDate('');

      const linkedPerson = people.find((p) => p.id === editingTransaction.person_id);
      setPersonName(linkedPerson?.name ?? '');

      if (editingTransaction.type === 'income') {
        setStep('income');
      } else if (
        editingTransaction.type === 'money_lent' ||
        editingTransaction.type === 'gift_contribution'
      ) {
        setStep('send_lend');
        const metaKind = editingTransaction.metadata?.send_kind as SendLendKind | undefined;
        setSendKind(
          editingTransaction.type === 'money_lent'
            ? 'money_lent'
            : metaKind ?? 'gift_contribution',
        );
      } else {
        setStep('expense');
      }
      return;
    }

    setStep(initialFlow);
    setAmount('');
    setAccountId(accounts[0]?.id ?? '');
    setToAccountId('');
    setCategoryId(expenseTopCategories[0]?.id ?? '');
    setSubcategoryId('');
    setPaymentMethod('upi');
    setTxDate(getTodayISODate(timeZone));
    setNote('');
    setSendKind('gift_contribution');
    setPersonName('');
    setExpectedReturnDate('');
  }, [
    open,
    editingTransaction,
    initialFlow,
    accounts,
    expenseTopCategories,
    people,
    timeZone,
  ]);

  // Adjust default category when switching to income flow
  useEffect(() => {
    if (!editingTransaction && step === 'income' && !incomeCategories.some((c) => c.id === categoryId)) {
      setCategoryId(incomeCategories[0]?.id ?? '');
      setSubcategoryId('');
    } else if (
      !editingTransaction &&
      step === 'expense' &&
      !expenseTopCategories.some((c) => c.id === categoryId)
    ) {
      setCategoryId(expenseTopCategories[0]?.id ?? '');
      setSubcategoryId('');
    }
  }, [step, editingTransaction, incomeCategories, expenseTopCategories, categoryId]);

  const handleQuickCreateCategory = async () => {
    if (!user || !newCatName.trim()) return;
    const kind = step === 'income' ? 'income' : 'expense';
    const { data, error } = await saveCustomCategory(user.id, {
      name: newCatName.trim(),
      kind,
      parent_id: null,
      color: kind === 'income' ? '#16A34A' : '#EF4444',
    });
    if (error || !data) {
      setFormError(error ?? 'Could not create category.');
      return;
    }
    setCategoryId(data.id);
    setSubcategoryId('');
    setNewCatName('');
    setAddingCustomCat(false);
    await refresh();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    let activeAccounts = accounts;
    if (activeAccounts.length === 0) {
      activeAccounts = await ensureStarterAccounts();
      if (activeAccounts.length === 0) {
        setFormError('Please create an account first.');
        return;
      }
    }

    const chosenAccountId = accountId || activeAccounts[0].id;
    const numericAmount = Number(amount);

    let resolvedType: TransactionType = 'consumption_expense';
    let resolvedCategoryId: string | null = categoryId || null;
    let resolvedSubcategoryId: string | null = subcategoryId || null;
    let resolvedPersonId: string | null = null;
    const metadata: Record<string, unknown> = {};

    if (step === 'income') {
      resolvedType = 'income';
      resolvedSubcategoryId = null;
    } else if (step === 'send_lend') {
      resolvedCategoryId = null;
      resolvedSubcategoryId = null;

      if (sendKind === 'money_lent') {
        resolvedType = 'money_lent';
        if (!personName.trim()) {
          setFormError('Please enter the person name for money lent.');
          return;
        }
      } else {
        resolvedType = 'gift_contribution';
        metadata.send_kind = sendKind;
      }

      if (personName.trim()) {
        const { data: person, error: personErr } = await findOrCreatePerson(
          user.id,
          personName,
        );
        if (personErr || !person) {
          setFormError(personErr ?? 'Could not save person details.');
          return;
        }
        resolvedPersonId = person.id;
      }
    } else if (editingTransaction?.type === 'internal_transfer' || editingTransaction?.type === 'savings_transfer') {
      resolvedType = editingTransaction.type;
    }

    const validated = transactionSchema.safeParse({
      amount: numericAmount,
      type: resolvedType,
      account_id: chosenAccountId,
      to_account_id: toAccountId || null,
      category_id: resolvedCategoryId,
      subcategory_id: resolvedSubcategoryId,
      person_id: resolvedPersonId,
      payment_method: paymentMethod,
      transaction_date: txDate,
      note: note.trim() ? note.trim() : null,
    });

    if (!validated.success) {
      setFormError(validated.error.issues[0]?.message ?? 'Please check your entry.');
      return;
    }

    setSaving(true);
    const { error } = await saveTransaction(user.id, {
      id: editingTransaction?.id,
      ...validated.data,
      metadata,
      expected_return_date:
        resolvedType === 'money_lent' && expectedReturnDate ? expectedReturnDate : null,
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    await refresh();
    onClose();
  };

  const modalTitle = editingTransaction
    ? 'Edit Transaction'
    : step === 'choose'
      ? 'Quick Add Transaction'
      : step === 'expense'
        ? 'Add Expense'
        : step === 'income'
          ? 'Add Income'
          : 'Send / Lend Money';

  return (
    <Modal open={open} onClose={onClose} title={modalTitle}>
      {step === 'choose' && !editingTransaction && (
        <div className="space-y-3">
          <p className="text-sm text-[#64748B]">
            Choose what you want to record in seconds:
          </p>

          <button
            type="button"
            onClick={() => setStep('expense')}
            className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left hover:border-[#EF4444]/40 hover:bg-red-50/40 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EF4444]/10 text-[#EF4444]">
              <ArrowUpRight className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0F172A]">Add Expense</p>
              <p className="text-xs text-[#64748B]">
                Food, groceries, transport, bills, shopping, or custom categories
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStep('income')}
            className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left hover:border-[#16A34A]/40 hover:bg-green-50/40 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
              <ArrowDownLeft className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0F172A]">Add Income</p>
              <p className="text-xs text-[#64748B]">
                Salary, business, freelance, interest, bonus, or gifts received
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setStep('send_lend')}
            className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left hover:border-[#2563EB]/40 hover:bg-blue-50/40 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]/10 text-[#2563EB]">
              <Send className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-[#0F172A]">Send / Lend Money</p>
              <p className="text-xs text-[#64748B]">
                Gift/contribution, money lent (receivable), or sent to family & friends
              </p>
            </div>
          </button>
        </div>
      )}

      {step !== 'choose' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editingTransaction && (
            <button
              type="button"
              onClick={() => setStep('choose')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change transaction type
            </button>
          )}

          {formError && <Alert variant="error">{formError}</Alert>}

          {accounts.length === 0 && (
            <Alert variant="info" title="Starter accounts will be created">
              We will automatically set up Cash Wallet and Primary Bank / UPI for you on save.
            </Alert>
          )}

          <Input
            label="Amount (₹)"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            required
          />

          {step === 'send_lend' && (
            <>
              <Select
                label="What kind of transfer is this?"
                value={sendKind}
                onChange={(e) => setSendKind(e.target.value as SendLendKind)}
                options={[
                  { value: 'gift_contribution', label: 'Gift / Contribution (Expense)' },
                  { value: 'money_lent', label: 'Money Lent (Expect Return — Receivable)' },
                  { value: 'family', label: 'Money Sent to Family' },
                  { value: 'friend', label: 'Money Sent to Friend' },
                  { value: 'other', label: 'Other' },
                ]}
              />

              <div>
                <Input
                  label={
                    sendKind === 'money_lent'
                      ? 'Person name (required)'
                      : 'Person name (optional)'
                  }
                  list="money-ride-people-list"
                  placeholder="e.g. Rahul, Mom, Amit"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  required={sendKind === 'money_lent'}
                />
                <datalist id="money-ride-people-list">
                  {people.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>

              {sendKind === 'money_lent' && (
                <Input
                  label="Expected return date (optional)"
                  type="date"
                  value={expectedReturnDate}
                  onChange={(e) => setExpectedReturnDate(e.target.value)}
                />
              )}
            </>
          )}

          {(step === 'expense' || step === 'income') &&
            editingTransaction?.type !== 'internal_transfer' &&
            editingTransaction?.type !== 'savings_transfer' && (
              <div className="space-y-3">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Select
                      label={step === 'income' ? 'Income source' : 'Category'}
                      value={categoryId}
                      onChange={(e) => {
                        setCategoryId(e.target.value);
                        setSubcategoryId('');
                      }}
                      options={(step === 'income' ? incomeCategories : expenseTopCategories).map(
                        (c) => ({
                          value: c.id,
                          label: c.name,
                        }),
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => setAddingCustomCat((v) => !v)}
                  >
                    + Custom
                  </Button>
                </div>

                {addingCustomCat && (
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <Input
                      placeholder={
                        step === 'income' ? 'New income source' : 'New expense category'
                      }
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                    />
                    <Button type="button" size="sm" onClick={handleQuickCreateCategory}>
                      Add
                    </Button>
                  </div>
                )}

                {step === 'expense' && subcategories.length > 0 && (
                  <Select
                    label="Subcategory (optional)"
                    value={subcategoryId}
                    onChange={(e) => setSubcategoryId(e.target.value)}
                    options={[
                      { value: '', label: 'None' },
                      ...subcategories.map((sub) => ({
                        value: sub.id,
                        label: sub.name,
                      })),
                    ]}
                  />
                )}
              </div>
            )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              type="date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              required
            />

            <Select
              label="Payment method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              options={[
                { value: 'upi', label: 'UPI' },
                { value: 'cash', label: 'Cash' },
                { value: 'bank', label: 'Bank' },
                { value: 'debit_card', label: 'Debit Card' },
                { value: 'credit_card', label: 'Credit Card' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </div>

          {accounts.length > 0 && (
            <Select
              label="Account"
              value={accountId || accounts[0].id}
              onChange={(e) => setAccountId(e.target.value)}
              options={accounts.map((a) => ({
                value: a.id,
                label: a.name,
              }))}
            />
          )}

          <Input
            label="Note (optional)"
            placeholder="e.g. Lunch with team, metro pass, electricity bill"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingTransaction ? 'Update Transaction' : 'Save Transaction'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
