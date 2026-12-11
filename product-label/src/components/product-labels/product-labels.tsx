import { useState, type ChangeEvent, type FormEvent } from 'react';
import Text from '@commercetools-uikit/text';
import { useProductLabels } from '../../hooks/use-product-labels';
import {
  createEmptyLabel,
  LABEL_POSITIONS,
  type LabelAppearance,
  type LabelPosition,
  type ProductLabel,
  type StoredProductLabel,
} from './types';
import styles from './product-labels.module.css';

const positionLabels: Record<LabelPosition, string> = {
  'top-left': 'Top left',
  'top-center': 'Top center',
  'top-right': 'Top right',
  'middle-left': 'Middle left',
  'middle-center': 'Center',
  'middle-right': 'Middle right',
  'bottom-left': 'Bottom left',
  'bottom-center': 'Bottom center',
  'bottom-right': 'Bottom right',
};

const createKey = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const getStatus = (label: StoredProductLabel) => {
  const now = Date.now();
  if (!label.enabled) return 'Disabled';
  if (label.showFrom && new Date(label.showFrom).getTime() > now)
    return 'Scheduled';
  if (label.showTo && new Date(label.showTo).getTime() < now) return 'Expired';
  return 'Active';
};

const toDateTimeInput = (value: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const fromDateTimeInput = (value: string) =>
  value ? new Date(value).toISOString() : '';

type AppearanceEditorProps = {
  title: string;
  appearance: LabelAppearance;
  onChange: (appearance: LabelAppearance) => void;
};

const AppearanceEditor = ({
  title,
  appearance,
  onChange,
}: AppearanceEditorProps) => {
  const [imageError, setImageError] = useState('');
  const update = <K extends keyof LabelAppearance>(
    field: K,
    value: LabelAppearance[K]
  ) => onChange({ ...appearance, [field]: value });

  const uploadImage = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setImageError('');
    if (file.size > 750 * 1024) {
      setImageError('Image exceeds the 750 KB limit.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update('image', String(reader.result ?? ''));
    reader.readAsDataURL(file);
    input.value = '';
  };

  return (
    <section className={styles.appearanceCard}>
      <div className={styles.sectionHeading}>
        <div>
          <h3>{title}</h3>
          <p>Configure how the label appears for {title.toLowerCase()}.</p>
        </div>
      </div>

      <div className={styles.formGrid}>
        <label className={styles.field}>
          <span>Display type</span>
          <select
            value={appearance.mode}
            onChange={(event) =>
              update(
                'mode',
                event.currentTarget.value as LabelAppearance['mode']
              )
            }
          >
            <option value="text">Text only</option>
            <option value="image">Upload image</option>
          </select>
        </label>

        {appearance.mode === 'text' ? (
          <label className={styles.field}>
            <span>Label text</span>
            <input
              value={appearance.text}
              onChange={(event) => update('text', event.currentTarget.value)}
              placeholder="e.g. New, Sale"
            />
          </label>
        ) : (
          <div className={styles.field}>
            <span>Label image</span>
            <input type="file" accept="image/*" onChange={uploadImage} />
            <small>
              Choose an image up to 750 KB. It will be stored with the label
              configuration.
            </small>
            {imageError && <small role="alert">{imageError}</small>}
            {appearance.image && (
              <img
                className={styles.uploadPreview}
                src={appearance.image}
                alt={`${title} preview`}
              />
            )}
          </div>
        )}

        <label className={styles.field}>
          <span>Text size (px)</span>
          <input
            type="number"
            min="8"
            max="96"
            value={appearance.textSize}
            onChange={(event) =>
              update('textSize', Number(event.currentTarget.value))
            }
          />
        </label>

        <label className={styles.field}>
          <span>Position</span>
          <select
            value={appearance.position}
            onChange={(event) =>
              update('position', event.currentTarget.value as LabelPosition)
            }
          >
            {LABEL_POSITIONS.map((position) => (
              <option value={position} key={position}>
                {positionLabels[position]}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>Custom class</span>
          <input
            value={appearance.className}
            onChange={(event) => update('className', event.currentTarget.value)}
            placeholder="product-label--sale"
          />
        </label>

        <label className={`${styles.field} ${styles.fullWidth}`}>
          <span>Custom CSS</span>
          <textarea
            rows={3}
            value={appearance.customCss}
            onChange={(event) => update('customCss', event.currentTarget.value)}
            placeholder="background-color: #e53935; color: #fff;"
          />
        </label>
      </div>
    </section>
  );
};

const ProductLabels = () => {
  const { labels, loading, error, saveLabel, deleteLabel, saving, deleting } =
    useProductLabels();
  const [draft, setDraft] = useState<ProductLabel>(createEmptyLabel);
  const [editing, setEditing] = useState<StoredProductLabel | null>(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const startNew = () => {
    setDraft(createEmptyLabel());
    setEditing(null);
    setFormError('');
    setNotice('');
  };

  const startEdit = (label: StoredProductLabel) => {
    setDraft({
      name: label.name,
      enabled: label.enabled,
      showFrom: label.showFrom ?? '',
      showTo: label.showTo ?? '',
      priority: label.priority,
      hideIfHigherPriorityApplied: label.hideIfHigherPriorityApplied,
      product: { ...label.product },
      category: { ...label.category },
    });
    setEditing(label);
    setFormError('');
    setNotice('');
  };

  const updateAppearance = (
    target: 'product' | 'category',
    appearance: LabelAppearance
  ) => setDraft((current) => ({ ...current, [target]: appearance }));

  const updateDraft = <K extends keyof ProductLabel>(
    field: K,
    value: ProductLabel[K]
  ) => setDraft((current) => ({ ...current, [field]: value }));

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setNotice('');
    const key = editing?.key ?? createKey(draft.name);
    if (!key) {
      setFormError('Enter a label name to generate a valid key.');
      return;
    }
    if (!editing && labels.some((label) => label.key === key)) {
      setFormError(
        `Key "${key}" already exists. Choose a different label name.`
      );
      return;
    }
    if (
      draft.showFrom &&
      draft.showTo &&
      new Date(draft.showFrom).getTime() > new Date(draft.showTo).getTime()
    ) {
      setFormError('Show from must be earlier than Show to.');
      return;
    }
    try {
      await saveLabel(key, draft, editing?.version);
      setNotice(editing ? 'Label updated.' : 'Label created.');
      setEditing(null);
      setDraft(createEmptyLabel());
    } catch (saveError) {
      setFormError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not save the label.'
      );
    }
  };

  const handleDelete = async (label: StoredProductLabel) => {
    setFormError('');
    setNotice('');
    try {
      await deleteLabel(label);
      if (editing?.key === label.key) startNew();
      setNotice(`Deleted label "${label.name}".`);
    } catch (deleteError) {
      setFormError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Could not delete the label.'
      );
    }
  };

  return (
    <main className={styles.app}>
      <header className={styles.pageHeader}>
        <div>
          <Text.Headline as="h1">Product Label</Text.Headline>
          <p>Manage labels and display rules for products and categories.</p>
        </div>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={startNew}
        >
          + Create label
        </button>
      </header>

      {(error || formError) && (
        <div className={styles.alertError} role="alert">
          {formError || error?.message}
        </div>
      )}
      {notice && <div className={styles.alertSuccess}>{notice}</div>}

      <div className={styles.layout}>
        <section className={styles.listCard}>
          <div className={styles.cardHeading}>
            <div>
              <h2>Labels</h2>
              <span>{labels.length} labels</span>
            </div>
          </div>
          {loading ? (
            <p className={styles.emptyState}>Loading labels…</p>
          ) : labels.length === 0 ? (
            <div className={styles.emptyState}>
              <strong>No labels yet</strong>
              <span>Create your first label to get started.</span>
            </div>
          ) : (
            <div className={styles.labelList}>
              {[...labels]
                .sort((first, second) => second.priority - first.priority)
                .map((label) => (
                  <article
                    className={`${styles.labelRow} ${
                      editing?.key === label.key ? styles.selectedRow : ''
                    }`}
                    key={label.key}
                  >
                    <button
                      type="button"
                      className={styles.labelSummary}
                      onClick={() => startEdit(label)}
                    >
                      <span className={styles.labelName}>{label.name}</span>
                      <span className={styles.labelMeta}>
                        <span>{getStatus(label)}</span>
                        <span>Priority {label.priority}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => void handleDelete(label)}
                      disabled={deleting}
                      aria-label={`Delete ${label.name}`}
                    >
                      Delete
                    </button>
                  </article>
                ))}
            </div>
          )}
        </section>

        <form className={styles.editor} onSubmit={handleSave}>
          <div className={styles.cardHeading}>
            <div>
              <h2>{editing ? 'Edit label' : 'Create label'}</h2>
              <span>
                Key:{' '}
                {editing?.key ??
                  (createKey(draft.name) || 'generated from name')}
              </span>
            </div>
            {editing && (
              <button
                type="button"
                className={styles.textButton}
                onClick={startNew}
              >
                New label
              </button>
            )}
          </div>

          <section className={styles.generalSection}>
            <h3>General settings</h3>
            <div className={styles.formGrid}>
              <label className={`${styles.field} ${styles.fullWidth}`}>
                <span>Label name</span>
                <input
                  required
                  value={draft.name}
                  onChange={(event) =>
                    updateDraft('name', event.currentTarget.value)
                  }
                  placeholder="e.g. New arrival"
                />
              </label>
              <label className={styles.toggleField}>
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  onChange={(event) =>
                    updateDraft('enabled', event.currentTarget.checked)
                  }
                />
                <span>Enable label</span>
              </label>
              <label className={styles.field}>
                <span>Priority (higher number = higher priority)</span>
                <input
                  type="number"
                  value={draft.priority}
                  onChange={(event) =>
                    updateDraft('priority', Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Show from</span>
                <input
                  type="datetime-local"
                  value={toDateTimeInput(draft.showFrom)}
                  onChange={(event) =>
                    updateDraft(
                      'showFrom',
                      fromDateTimeInput(event.currentTarget.value)
                    )
                  }
                />
              </label>
              <label className={styles.field}>
                <span>Show to</span>
                <input
                  type="datetime-local"
                  value={toDateTimeInput(draft.showTo)}
                  onChange={(event) =>
                    updateDraft(
                      'showTo',
                      fromDateTimeInput(event.currentTarget.value)
                    )
                  }
                />
              </label>
              <label className={`${styles.toggleField} ${styles.fullWidth}`}>
                <input
                  type="checkbox"
                  checked={draft.hideIfHigherPriorityApplied}
                  onChange={(event) =>
                    updateDraft(
                      'hideIfHigherPriorityApplied',
                      event.currentTarget.checked
                    )
                  }
                />
                <span>
                  Hide if a higher-priority label has already been applied
                </span>
              </label>
            </div>
          </section>

          <AppearanceEditor
            title="Product"
            appearance={draft.product}
            onChange={(appearance) => updateAppearance('product', appearance)}
          />
          <AppearanceEditor
            title="Category"
            appearance={draft.category}
            onChange={(appearance) => updateAppearance('category', appearance)}
          />

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={saving}
            >
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create label'}
            </button>
            {editing && (
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={startNew}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
};

ProductLabels.displayName = 'ProductLabels';

export default ProductLabels;
