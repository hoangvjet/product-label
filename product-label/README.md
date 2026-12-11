# Product Label

Merchant Center Custom Application for creating and managing storefront labels.

## Features

- Create, edit, enable, disable, and delete multiple labels.
- Configure show-from/show-to dates, priority, and the higher-priority hiding rule.
- Keep Product and Category presentation settings separate.
- Choose text or image, configure text size, custom CSS/class, and one of nine positions.
- Persist configuration as commercetools Custom Objects in the `product-labels` container.

Uploaded images are saved as data URLs inside their label's Custom Object. The UI accepts images up to 750 KB.

## Development

Use Node `24.22.3` or a version supported by the current Merchant Center toolchain.

```sh
nvm use 24
npm start
```

The local development config uses project key `men-demo-b2c` in region `gcp-au`.

```sh
npm run typecheck
CUSTOM_APPLICATION_ID=local-product-label APPLICATION_URL=https://product-label.local.invalid npm run build
```

Connect supplies the production ID and URL when building for deployment.

The Merchant Center customization requests `view_key_value_documents` and `manage_key_value_documents` scopes to read and write label Custom Objects.
