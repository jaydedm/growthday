import {
  StateSelectElement,
  StateSelectElementProps,
} from '../../../../../../components/forms/state-select-element';
import { useWatch } from 'react-hook-form-mui';
import { UserInfoFormInput } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/user-info-form';

/**
 * Wrapper over StateSelectElement which provides the country from the form values
 * @param props - All the props of StateSelectElement except country
 */
export function StateSelectFromCountry(
  props: Omit<StateSelectElementProps, 'country'>
) {
  const country = useWatch<UserInfoFormInput>({
    name: 'address.country',
    exact: true,
  }) as string;

  return <StateSelectElement country={country} {...props} />;
}
