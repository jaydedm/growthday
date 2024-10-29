import { redirect } from "next/navigation";

export default async function MeetupsPage({
}) {
  redirect('/community/meetups/explore');
}
