import dayjs from 'dayjs';
import { ITimezoneOption } from 'react-timezone-select';

/**
 * Utility to get timezone information based on the timezone name.
 * Can be used to take any timezone and return the value from the standard list
 * @param timezoneName - The name of the timezone.
 * @param timezones - list of timezone info objects
 * @returns Timezone information object or null.
 */
export function getTimezoneInfo(
  timezoneName: string | null | undefined,
  timezones: ITimezoneOption[]
) {
  if (!timezoneName) {
    return null;
  }

  try {
    const offset = dayjs
      .duration({
        minutes: dayjs().tz(timezoneName).utcOffset(),
      })
      .asHours();

    return (
      // Search for exact match
      timezones.find((option) => option.value === timezoneName) ??
      // Search for match by offset
      timezones.find((option) => option.offset === offset)
    );
  } catch (e) {
    return null;
  }
}
