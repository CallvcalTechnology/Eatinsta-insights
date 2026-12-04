/**
 * The app's own sign-in, drawn plainly: "Who is signing in?", the team as tiles, then that
 * person's PIN. Ink and pencil only; nothing here can be pressed, so nothing is violet.
 */
const TEAM = [
  { name: 'Owner', initials: 'OW', picked: true },
  { name: 'Manager', initials: 'MA' },
  { name: 'Cashier', initials: 'CA' },
  { name: 'Waiter', initials: 'WA' },
  { name: 'Kitchen', initials: 'KI' },
  { name: 'Delivery', initials: 'DE' },
];

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''];

export function StaffPin() {
  return (
    <figure aria-labelledby="pin-caption" className="screen mx-auto w-full max-w-[19rem]">
      <figcaption id="pin-caption" className="sr-only">
        The app asks who is signing in. The owner is picked, and two digits of the owner’s four-digit PIN are entered.
      </figcaption>
      <p className="text-[15px] font-semibold text-fg">Who is signing in?</p>
      <ul className="mt-3 grid grid-cols-3 gap-2" aria-hidden="true">
        {TEAM.map((member) => (
          <li key={member.name} className={member.picked ? 'screen-tile screen-tile--picked' : 'screen-tile'}>
            <span className="screen-avatar">{member.initials}</span>
            <span className="text-[11px] text-fg-muted">{member.name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-center gap-3" aria-hidden="true">
        {[true, true, false, false].map((filled, i) => (
          <span key={i} className={filled ? 'screen-pin screen-pin--filled' : 'screen-pin'} />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {KEYS.map((key, i) => (
          <span key={i} className={key ? 'screen-key' : 'screen-key screen-key--blank'}>
            {key}
          </span>
        ))}
      </div>
    </figure>
  );
}
