import { useCallback } from 'react';
import { gql } from '@apollo/client';
import {
  useMcMutation,
  useMcQuery,
} from '@commercetools-frontend/application-shell';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import type {
  ProductLabel,
  StoredProductLabel,
} from '../components/product-labels/types';

const CONTAINER = 'product-labels';

const FETCH_LABELS = gql`
  query FetchProductLabels($container: String!, $limit: Int!) {
    customObjects(container: $container, limit: $limit) {
      results {
        key
        value
        version
        lastModifiedAt
      }
    }
  }
`;

const SAVE_LABEL = gql`
  mutation SaveProductLabel($draft: CustomObjectDraft!) {
    createOrUpdateCustomObject(draft: $draft) {
      key
      value
      version
      lastModifiedAt
    }
  }
`;

const DELETE_LABEL = gql`
  mutation DeleteProductLabel(
    $container: String!
    $key: String!
    $version: Long!
  ) {
    deleteCustomObject(container: $container, key: $key, version: $version) {
      key
    }
  }
`;

type FetchLabelsResult = {
  customObjects?: {
    results: Array<{
      key: string;
      value: ProductLabel;
      version: number;
      lastModifiedAt?: string;
    }>;
  };
};

type ProductLabelCustomObject = {
  key: string;
  value: ProductLabel;
  version: number;
  lastModifiedAt?: string;
};

type SaveLabelResult = {
  createOrUpdateCustomObject: {
    key: string;
    version: number;
    value: ProductLabel;
    lastModifiedAt?: string;
  };
};

type SaveLabelVariables = {
  draft: {
    container: string;
    key: string;
    value: string;
    version?: number;
  };
};

type DeleteLabelVariables = {
  container: string;
  key: string;
  version: number;
};

export const useProductLabels = () => {
  const { data, loading, error, refetch } = useMcQuery<FetchLabelsResult>(
    FETCH_LABELS,
    {
      variables: { container: CONTAINER, limit: 500 },
      context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      fetchPolicy: 'network-only',
    }
  );
  const [saveMutation, saveState] = useMcMutation<
    SaveLabelResult,
    SaveLabelVariables
  >(SAVE_LABEL);
  const [deleteMutation, deleteState] = useMcMutation<
    unknown,
    DeleteLabelVariables
  >(DELETE_LABEL);

  const labels: StoredProductLabel[] = (data?.customObjects?.results ?? []).map(
    (result: ProductLabelCustomObject) => ({
      ...result.value,
      key: result.key,
      version: result.version,
      lastModifiedAt: result.lastModifiedAt,
    })
  );

  const saveLabel = useCallback(
    async (key: string, label: ProductLabel, version?: number) => {
      await saveMutation({
        variables: {
          draft: {
            container: CONTAINER,
            key,
            value: JSON.stringify(label),
            ...(version ? { version } : {}),
          },
        },
        context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      });
      await refetch();
    },
    [refetch, saveMutation]
  );

  const deleteLabel = useCallback(
    async (label: StoredProductLabel) => {
      await deleteMutation({
        variables: {
          container: CONTAINER,
          key: label.key,
          version: label.version,
        },
        context: { target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM },
      });
      await refetch();
    },
    [deleteMutation, refetch]
  );

  return {
    labels,
    loading,
    error,
    saveLabel,
    deleteLabel,
    saving: saveState.loading,
    deleting: deleteState.loading,
  };
};
