import FightApp from "@/components/FightApp";

export default function Home() {
  return (
    <>
      <div className="letterbox top"></div>
      <div className="letterbox bottom"></div>
      <div className="app">
        <FightApp />
      </div>
    </>
  );
}
