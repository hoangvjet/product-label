export const LABEL_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'middle-center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

export type LabelPosition = (typeof LABEL_POSITIONS)[number];
export type LabelContentMode = 'text' | 'image';

export type LabelAppearance = {
  mode: LabelContentMode;
  text: string;
  textSize: number;
  customCss: string;
  className: string;
  position: LabelPosition;
  image: string;
};

export type ProductLabel = {
  name: string;
  enabled: boolean;
  showFrom: string;
  showTo: string;
  priority: number;
  hideIfHigherPriorityApplied: boolean;
  product: LabelAppearance;
  category: LabelAppearance;
};

export type StoredProductLabel = ProductLabel & {
  key: string;
  version: number;
  lastModifiedAt?: string;
};

export const createEmptyAppearance = (): LabelAppearance => ({
  mode: 'text',
  text: '',
  textSize: 14,
  customCss: '',
  className: '',
  position: 'top-left',
  image: '',
});

export const createEmptyLabel = (): ProductLabel => ({
  name: '',
  enabled: true,
  showFrom: '',
  showTo: '',
  priority: 0,
  hideIfHigherPriorityApplied: false,
  product: createEmptyAppearance(),
  category: createEmptyAppearance(),
});
