export const dynamic = "force-dynamic";

import FlightCheck from "./FlightCheck";
import { tagged } from "@/lib/links";

export default function Page() {
  return (
    <main>
      <h1>Drone flight check</h1>
      <p className="lead">
        Click where you plan to fly. You get the Temporary Flight Restrictions (TFRs) active at or near that spot right now,
        with their altitudes, times and the official notice. Not for navigation: get an official briefing before every flight.
      </p>
      <FlightCheck pro={!!process.env.UAS_PRO_KEY} upgradeUrl={tagged("https://uas.tensorust.com/", "drone-flight-check-map")} />
      <footer>Map data © OpenStreetMap contributors. MIT-licensed template.</footer>
    </main>
  );
}
