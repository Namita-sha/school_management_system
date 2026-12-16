interface Props {
  cards: { label: string; value: string }[];
}

export default function StatCards({ cards }: Props) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-xl border border-line bg-white p-5">
          <p className="font-display text-3xl text-sky-main">{card.value}</p>
          <p className="mt-1 text-sm text-muted">{card.label}</p>
        </div>
      ))}
    </div>
  );
}