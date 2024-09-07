import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import dayjs from 'dayjs';
import { Lifescores, LifescoreType } from '../assessments/constants/labels';
import { getLifescoreHistoryQueryKey } from './constants';

/**
 * Prefetches and caches the history of lifescores (daily or monthly) for a specified time range.
 *
 * @param {LifescoreType} lifescoreType - The type of lifescore to fetch (`daily` or `monthly`).
 * @param {number} dayRangeFilter - The number of days (for daily) or months (for monthly) to go back for fetching data.
 * @returns {Promise<void>} - A promise that resolves once the data has been fetched and cached.
 */
export async function prefetchLifescoreHistory(
  lifescoreType: LifescoreType,
  dayRangeFilter: number
): Promise<void> {
  const user = await getCurrentUserServer();
  const queryKey = getLifescoreHistoryQueryKey(lifescoreType, dayRangeFilter);
  const queryClient = getServerQueryClient();
  const graphqlClient = await getServerGraphqlClient();
  const owner = user ? `${user.id}::${user.id}` : '';

  if (!owner) return;

  // Prefetch lifescore data and store it in the react-query cache
  await queryClient.prefetchQuery({
    queryKey,
    async queryFn(): Promise<Lifescores> {
      // Calculate the start date based on the dayRangeFilter
      const fromDate = dayjs()
        .startOf('day') // Start from the beginning of the day
        .subtract(dayRangeFilter, 'day') // Go back by the specified number of days/months
        .toISOString();

      const args = {
        owner, // List lifescore for current suer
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

      // Fetch all data in pages until there is no nextToken (pagination)
      try {
        do {
          const res = await (getLifescores as any)(args, {
            ...opts,
            nextToken
          });

          // Check if the response contains valid data
          if (res && res.data) {
            // Append the fetched data to the existing lifescore array
            data = [...data, ...(res.data as Lifescores)];
            nextToken = res.nextToken; // Update the nextToken for pagination
          } else {
            console.error(
              `Invalid response for ${lifescoreType} lifescores:`,
              res
            );
            break;
          }
        } while (nextToken);
      } catch (e) {
        console.error(`Error fetching ${lifescoreType} lifescores`);
      }

      // Post-process the lifescore data: link each lifescore to the previous one for comparisons
      data.forEach((lifescore, index, lifescoresArray) => {
        if (index > 0) {
          lifescore.previousLifescore = lifescoresArray[index - 1];
        }
      });

      return data;
    }
  });
}
