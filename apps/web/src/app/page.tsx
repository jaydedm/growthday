import styles from "./page.module.css";
import { listNotes } from "@/graphql/queries"
import { generateClient } from 'aws-amplify/api';
import App from "./App";

export default async function Home() {

  const client = generateClient()
  const result = await client.graphql({ query: listNotes }).catch(e => e);

  return (
    <main className={styles.main}>
      <App/>
      <h2>{JSON.stringify(result)}</h2>
    </main>
  );
}
