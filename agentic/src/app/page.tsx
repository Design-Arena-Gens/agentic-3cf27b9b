import { Planner } from "../components/Planner";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 via-white to-zinc-200 py-16 font-sans">
      <main className="px-4">
        <Planner />
      </main>
    </div>
  );
}
