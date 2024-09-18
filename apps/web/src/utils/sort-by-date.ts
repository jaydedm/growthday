import { ModelSortDirection } from '@/__generated__/API';
import dayjs from 'dayjs';

/**
 * Sort an array of objects by a date property.
 * @param objects the objects to sort
 * @param sortBy the date property to sort by, defaults to createdAt
 * @param order the order to sort in, defaults to DESC
 * @returns the sorted array of objects
 */
export function sortByDate<T extends Record<string, any>>(
  objects: T[],
  sortBy: keyof T = 'createdAt',
  order: ModelSortDirection = ModelSortDirection.DESC
) {
  try {
    if (objects.length > 0) {
      const regex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
      const formatValid = regex.test(objects[0][sortBy]);
      if (!formatValid) {
        throw new Error('Error attempting to sort by invalid date format');
      }
    }
    return objects.sort((a, b) => {
      const dateA = dayjs(a[sortBy]);
      const dateB = dayjs(b[sortBy]);
      
      if (order === ModelSortDirection.ASC) {
        return dateA.isBefore(dateB) ? -1 : 1;
      } else if (order === ModelSortDirection.DESC) {
        return dateA.isAfter(dateB) ? -1 : 1;
      }
      return 0;
    });
  } catch (e) {
    console.log('error sorting date: ', e, objects[0]);
    return undefined;
  }
}
