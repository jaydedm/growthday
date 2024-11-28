import { useCallback, useEffect } from 'react';
import {
  UseFormReturn,
  FieldValues,
  Path,
  useWatch,
  DeepPartial
} from 'react-hook-form-mui';

type UseFormPersistOptions<T extends FieldValues> = {
  storage?: Storage;
  validate?: boolean;
  onDataRestored?: (data: T) => void;
};

export function useFormPersist<T extends FieldValues>(
  formKey: string,
  form: UseFormReturn<T>,
  {
    storage = typeof window !== 'undefined' ? window.localStorage : undefined,
    onDataRestored,
    validate
  }: UseFormPersistOptions<T> = {}
) {
  const values = useWatch({ control: form.control });

  const clearStorageValues = () => {
    if (!formKey) return;
    storage?.removeItem(formKey);
  };

  const setStorageValues = useCallback(
    (inputValues: DeepPartial<T>) => {
      if (!formKey) return;
      storage?.setItem(formKey, JSON.stringify(inputValues));
    },
    [formKey, storage]
  );

  // Watch form values
  useEffect(() => {
    const subscription = form.watch((values) => {
      if (!formKey) return;
      setStorageValues(values);
    });

    return () => subscription.unsubscribe();
  }, [formKey, storage, form, setStorageValues]);

  // Load stored data
  useEffect(() => {
    if (!formKey) return;

    const storedValue = storage?.getItem(formKey);
    if (!storedValue) return;

    try {
      const values = JSON.parse(storedValue) as T;

      Object.keys(values).forEach((key) => {
        form.setValue(key as Path<T>, values[key as Path<T>], {
          shouldValidate: validate
        });
      });

      onDataRestored?.(values);
    } catch (error) {
      console.error('Error restoring form data:', error);
    }
  }, [formKey, form, storage, validate, onDataRestored]);

  return { clearStorageValues, setStorageValues };
}
