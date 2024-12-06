import { Team } from '../api/read/query-options';

export function getTeamRemainingSeats(team: Team) {
  return (team.totalSeats ?? 0) - (team.usedSeats ?? 0);
}

export function getTeamNewTotalSeats(team: Team, seatsToPurchase: number) {
  const newUsedSeats = (team.usedSeats ?? 0) + seatsToPurchase;
  // Total seat count increases more seats than capacity are purchased
  return Math.max(team.totalSeats ?? 0, newUsedSeats);
}
