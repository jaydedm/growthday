import HomePage from './components/home-page';

export default async function Home({
  params: { lang },
}: {
  params: { lang: string };
}) {
  return (
    <main>
      <HomePage />
    </main>
  );
}
