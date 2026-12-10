import type { ReactNode } from 'react';
import Spacings from '@commercetools-uikit/spacings';
import ProductLabels from './components/product-labels';

type ApplicationRoutesProps = {
  children?: ReactNode;
};

const ApplicationRoutes = (_props: ApplicationRoutesProps) => (
  <Spacings.Inset scale="l">
    <ProductLabels />
  </Spacings.Inset>
);

ApplicationRoutes.displayName = 'ApplicationRoutes';

export default ApplicationRoutes;
