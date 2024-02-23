import Image from "next/image";
import styles from "./page.module.css";
import { Amplify } from 'aws-amplify';
import { listNotes } from "@/graphql/queries"
import { generateClient } from 'aws-amplify/api';
import config from '../amplifyconfiguration.json';
Amplify.configure(config);

export default async function Home() {

  const client = generateClient()
  const result = await client.graphql({ query: listNotes }).catch(e => e);

  return (
    <main className={styles.main}>
      <h2>{JSON.stringify(result)}</h2>
    </main>
  );
}
