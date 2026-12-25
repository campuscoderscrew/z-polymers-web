export default function SelectiveReinforcement() {
  return (
    <div className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      <img
        src="/images/selective-reinforcement.jpg"
        alt="A part mid-print: pale Tullomer lines reinforce the edges of a clear base material"
        width={1200}
        height={900}
        loading="lazy"
        decoding="async"
        className="aspect-[4/3] w-full rounded-card object-cover"
      />
      <div className="flex flex-col gap-4">
        <p className="type-label">Selective reinforcement</p>
        <h2 className="type-section text-left">Strength where the part needs it</h2>
        <p className="type-body">
          There are two ways to print with Tullomer: make the whole part from it, or use it to reinforce a part printed in
          another material.
        </p>
        <p className="type-body">
          Selective reinforcement is the most economical way to make continuous-fiber-strength parts on stock, open-source
          hardware.
        </p>
      </div>
    </div>
  );
}
