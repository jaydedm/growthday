import { notFound } from 'next/navigation';
import DatagridList, { type DatagridListModel } from '@/app/components/datagrid-list';

export default async function DatagridModelPage({
  params
}: {
  params: { model: string }
}) {
  const modelNames = ['Note'];
  const modelName = modelNames.find(m => m.toLowerCase() === params.model.toLowerCase()) as DatagridListModel;
  if (!modelName) notFound();

  return (
    <main>
      <DatagridList model={modelName} />
    </main>
  )
}
