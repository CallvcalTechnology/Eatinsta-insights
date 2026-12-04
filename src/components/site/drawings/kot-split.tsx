import { Paper, PrintCentre, PrintRow, PrintRule, PrinterSlot } from './paper';

/** One order, two kitchens: each prints only its own dishes (the app's per-kitchen routing). */
const STATIONS = [
  { name: 'Tandoor', dishes: [{ qty: 1, name: 'Paneer tikka' }] },
  {
    name: 'Main kitchen',
    dishes: [
      { qty: 1, name: 'Masala dosa' },
      { qty: 1, name: 'Chicken 65' },
      { qty: 2, name: 'Filter coffee' },
    ],
  },
];

export function KotSplit() {
  return (
    <figure aria-labelledby="kot-caption" className="mx-auto grid max-w-[28rem] grid-cols-2 items-end gap-4 sm:gap-6">
      <figcaption id="kot-caption" className="sr-only">
        One order from table 4 prints as two kitchen tickets: the tandoor gets the paneer tikka, the main kitchen gets the
        rest.
      </figcaption>
      {STATIONS.map((station) => (
        <div key={station.name} className="kot">
          <div className="kot-window">
            <Paper className="kot-paper">
              <PrintCentre strong>{station.name}</PrintCentre>
              <PrintRule />
              <PrintRow label="KOT 18" value="13:40" />
              <PrintRow label="Table 4" />
              <PrintRule />
              {station.dishes.map((dish) => (
                <PrintRow key={dish.name} label={`${dish.qty}  ${dish.name}`} />
              ))}
            </Paper>
          </div>
          <PrinterSlot small />
        </div>
      ))}
    </figure>
  );
}
