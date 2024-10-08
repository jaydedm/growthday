import { GraphqlClient } from '@/libs/amplify/types';
import { ChecklistItem, PopulatedChecklist } from './types';

export async function deleteChecklist(
  graphqlClient: GraphqlClient,
  owner: string,
  input: PopulatedChecklist,
  checklistItems: ChecklistItem[]
) {
  // delete the checklist
  await graphqlClient.models.Checklist.delete({owner, date: input.date});
  console.log(`checklist for ${input.date} was deleted`);

  // delete each checklist item
  for (const checklistItem of input.items) {
    await graphqlClient.models.ChecklistItem.delete({id: checklistItem.id});
    console.log(`checklist item ${checklistItem.id} was deleted`);
  }

  // delete each additionally provided checklist item
  for (const checklistItem of checklistItems) {
    await graphqlClient.models.ChecklistItem.delete({id: checklistItem.id});
    console.log(`checklist item ${checklistItem.id} was deleted`);
  }

  return input;
}