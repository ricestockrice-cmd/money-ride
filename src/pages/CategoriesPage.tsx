import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';
import { sortCategoriesByFrequency } from '@/lib/finance';
import { deleteCustomCategory, saveCustomCategory } from '@/lib/financeData';
import { categorySchema } from '@/lib/validation';
import type { Category } from '@/types/database';

const COLOR_PRESETS = [
  '#16A34A',
  '#EF4444',
  '#2563EB',
  '#F97316',
  '#7C3AED',
  '#0D9488',
  '#EC4899',
  '#64748B',
];

export function CategoriesPage() {
  const { user } = useAuth();
  const { categories, transactions, refresh } = useFinance();

  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [color, setColor] = useState('#16A34A');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const sortedTopCategories = useMemo(() => {
    const top = categories.filter((c) => c.kind === tab && c.parent_id === null);
    return sortCategoriesByFrequency(top, transactions);
  }, [categories, tab, transactions]);

  const subcategoriesByParent = useMemo(() => {
    const map = new Map<string, Category[]>();
    for (const c of categories) {
      if (c.kind === tab && c.parent_id) {
        const list = map.get(c.parent_id) ?? [];
        list.push(c);
        map.set(c.parent_id, list);
      }
    }
    return map;
  }, [categories, tab]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setParentId('');
    setColor(tab === 'income' ? '#16A34A' : '#EF4444');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setParentId(cat.parent_id ?? '');
    setColor(cat.color);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);

    const parsed = categorySchema.safeParse({
      name,
      kind: editing ? editing.kind : tab,
      parent_id: parentId || null,
      color,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid category.');
      return;
    }

    setSaving(true);
    const { error } = await saveCustomCategory(user.id, {
      id: editing?.id,
      ...parsed.data,
    });
    setSaving(false);

    if (error) {
      setFormError(error);
      return;
    }

    setModalOpen(false);
    await refresh();
  };

  const handleDelete = async (cat: Category) => {
    if (!user || cat.is_system) return;
    const confirmed = window.confirm(`Delete custom category "${cat.name}"?`);
    if (!confirmed) return;
    await deleteCustomCategory(user.id, cat.id);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">Categories & Income Sources</h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Frequently used categories appear first. Customize your own expense categories and
            income sources anytime.
          </p>
        </div>

        <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
          Add Custom {tab === 'expense' ? 'Category' : 'Income Source'}
        </Button>
      </div>

      {/* Expense vs Income Tab */}
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {(['expense', 'income'] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => setTab(kind)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors ${
              tab === kind
                ? 'bg-[#0F172A] text-white'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            {kind === 'expense' ? 'Expense Categories' : 'Income Sources'}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sortedTopCategories.map((cat) => {
          const children = subcategoriesByParent.get(cat.id) ?? [];
          return (
            <Card key={cat.id} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <Tag className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-bold text-[#0F172A]">{cat.name}</p>
                    <Badge variant={cat.is_system ? 'neutral' : 'income'}>
                      {cat.is_system ? 'Default' : 'Custom'}
                    </Badge>
                  </div>
                </div>

                {!cat.is_system && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${cat.name}`}
                      onClick={() => openEdit(cat)}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${cat.name}`}
                      onClick={() => handleDelete(cat)}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {children.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                  {children.map((sub) => (
                    <span
                      key={sub.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#0F172A]"
                    >
                      {sub.name}
                      {!sub.is_system && (
                        <button
                          type="button"
                          onClick={() => handleDelete(sub)}
                          aria-label={`Delete ${sub.name}`}
                          className="ml-0.5 text-[#64748B] hover:text-[#EF4444]"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `Edit ${editing.name}`
            : `New Custom ${tab === 'expense' ? 'Expense Category' : 'Income Source'}`
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <Alert variant="error">{formError}</Alert>}

          <Input
            label="Name"
            placeholder={
              tab === 'expense' ? 'e.g. Pet Care, Pooja, Coaching' : 'e.g. Dividend, Rental Income'
            }
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {tab === 'expense' && (
            <Select
              label="Parent category (optional — leave blank for top-level)"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              options={[
                { value: '', label: 'Top-level category' },
                ...sortedTopCategories
                  .filter((c) => c.id !== editing?.id)
                  .map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          )}

          <div className="space-y-1.5">
            <p className="text-sm font-medium text-[#0F172A]">Color</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select color ${hex}`}
                  onClick={() => setColor(hex)}
                  className={`h-8 w-8 rounded-full border-2 transition-transform ${
                    color === hex ? 'scale-110 border-[#0F172A]' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
