import { useMutation } from '@tanstack/react-query';
import {
  CdnAssetUploadResponse,
  CreateCdnImageMutationVariables
} from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useCreateCdnImage() {
  const graphqlClient = useGraphqlClient();
  return useMutation({
    async mutationFn(input: CreateCdnImageMutationVariables) {
      const response = await graphqlClient.mutations.createCdnImage(input);
      throwGraphqlError(response.errors);
      return response.data;
    }
  });
}

export type UploadCdnImageMutationVariables = CdnAssetUploadResponse & {
  file: File;
};

export function useUploadCdnImage() {
  return useMutation({
    async mutationFn(input: UploadCdnImageMutationVariables) {
      if (!input.uploadUrl) {
        return;
      }
      const response = await fetch(input.uploadUrl, {
        method: input.uploadUrlRequestMethod || 'PUT',
        body: input.file
      });

      if (!response.ok) {
        throw response.body;
      }
    }
  });
}

export function useCreateAndUploadCdnImage() {
  const { mutateAsync: createCdnImage } = useCreateCdnImage();
  const { mutateAsync: uploadCdnImage } = useUploadCdnImage();

  return useMutation({
    async mutationFn(
      input: CreateCdnImageMutationVariables &
        Pick<UploadCdnImageMutationVariables, 'file'>
    ) {
      const response = await createCdnImage({
        partitionId: input.partitionId,
        filename: input.file.name
      });
      if (response?.cdnUrl && response.uploadUrl) {
        await uploadCdnImage({
          ...response,
          file: input.file
        } as UploadCdnImageMutationVariables);
      }

      return response;
    }
  });
}
