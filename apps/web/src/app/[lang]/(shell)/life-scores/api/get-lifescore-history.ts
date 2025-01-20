import { GraphqlClient } from '@/libs/amplify/types';
import {
  DefaultError,
  QueryKey,
  UseSuspenseQueryOptions
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Lifescores, LifescoreType } from '../assessments/constants/labels';
import { getLifescoreHistoryQueryKey } from './constants';

export function getLifescoreHistory(
  graphqlClient: GraphqlClient,
  ownerId: string,
  lifescoreType: LifescoreType,
  dayRangeFilter: number
): UseSuspenseQueryOptions<
  Lifescores | null,
  DefaultError,
  Lifescores | null,
  QueryKey
> {
  const queryKey = getLifescoreHistoryQueryKey(
    ownerId ?? '',
    lifescoreType,
    dayRangeFilter
  );
  const composedOwnerId = ownerId ? `${ownerId}::${ownerId}` : '';

  return {
    queryKey,
    queryFn: async () => {
      // Calculate the start date based on the dayRangeFilter
      const fromDate = dayjs()
        .startOf('day') // Start from the beginning of the day
        .subtract(dayRangeFilter, 'day') // Go back by the specified number of days/months
        .toISOString();

      const args = {
        owner: composedOwnerId, // List lifescore for current suer
        createdAt: { ge: fromDate } // Filter by the creation date
      };

      const opts = {
        limit: 1000,
        sortDirection: 'ASC' as 'ASC' | 'DESC' // Sort records in ascending order by creation date
      };

      // Select the appropriate GraphQL query based on the type of lifescore
      const getLifescores =
        lifescoreType === 'daily'
          ? graphqlClient.models.DailyLifescore
              .listDailyLifescoreByOwnerAndCreatedAt
          : graphqlClient.models.MonthlyLifescore
              .listMonthlyLifescoreByOwnerAndCreatedAt;

      let data: Lifescores = [];
      let nextToken: string | undefined | null;

      try {
        do {
          const res = await (getLifescores as any)(args, {
            ...opts,
            nextToken
          });

          // Ensure that the response is valid and contains data
          if (res && res.data) {
            // Verify that res.data is an array before spreading
            if (Array.isArray(res.data)) {
              data = [...data, ...(res.data as Lifescores)]; // Spread only if it's a valid array
            } else {
              console.error(
                `Unexpected data format for ${lifescoreType} lifescores:`,
                res.data
              );
              break; // Exit the loop if the data format is unexpected
            }

            nextToken = res.nextToken; // Update the nextToken for pagination
          } else {
            console.error(
              `Invalid response for ${lifescoreType} lifescores:`,
              res
            );
            break; // Exit the loop if the response doesn't contain data
          }
        } while (nextToken);
      } catch (e) {
        console.error(`Error fetching ${lifescoreType} lifescores`, e);
      }

      // Post-process the lifescore data: link each lifescore to the previous one for comparisons
      data.forEach((lifescore, index, lifescoresArray) => {
        if (index > 0) {
          lifescore.previousLifescore = lifescoresArray[index - 1];
        }
      });

      return data;
    }
  };
}
