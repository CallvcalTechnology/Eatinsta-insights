import { PlayWhenVisible } from '../play-when-visible';

/**
 * The restaurant with the internet off (EATINSTA_BUSINESS_SITE_DESIGN §8.2): the line to the
 * internet breaks, then an order runs from a captain's phone through the Wi-Fi router to the
 * counter phone, and on to the kitchen printer, which pushes out its KOT. Ink and pencil only:
 * nothing here is online, so nothing is violet. The finished frame is the drawing without script
 * or with reduced motion; site.css animates it once when `data-motion="play"`.
 */
export function OfflineDiagram() {
  return (
    <figure aria-labelledby="offline-caption" className="mx-auto w-full max-w-[28rem]">
      <figcaption id="offline-caption" className="sr-only">
        The internet is off: a captain’s phone sends an order to the counter phone over the restaurant’s Wi-Fi router, and
        the KOT prints in the kitchen.
      </figcaption>
      <PlayWhenVisible>
        <svg viewBox="0 0 360 290" className="dia w-full" aria-hidden="true">
          {/* The internet, cut off. */}
          <path
            className="dia-faint"
            d="M152 58 a14 14 0 0 1 0-28 a20 20 0 0 1 36-10 a16 16 0 0 1 24 14 a12 12 0 0 1 2 24 z"
          />
          <text x="182" y="47" textAnchor="middle" className="dia-label">
            Internet
          </text>
          <line className="dia-faint dia-dashed" x1="182" y1="62" x2="182" y2="82" />
          <line className="dia-faint dia-dashed dia-net-mid" x1="182" y1="82" x2="182" y2="106" />
          <line className="dia-faint dia-dashed" x1="182" y1="106" x2="182" y2="126" />
          <g className="dia-net-off">
            <circle className="dia-faint dia-off-ring" cx="182" cy="94" r="7" />
            <line className="dia-faint" x1="177" y1="99" x2="187" y2="89" />
          </g>

          {/* Local links: the restaurant's own Wi-Fi. */}
          <line className="dia-link" x1="160" y1="160" x2="80" y2="200" />
          <line className="dia-link" x1="206" y1="146" x2="284" y2="124" />
          <line className="dia-link" x1="204" y1="160" x2="282" y2="224" />

          {/* Wi-Fi router */}
          <line className="dia-ink" x1="168" y1="138" x2="164" y2="126" />
          <line className="dia-ink" x1="196" y1="138" x2="200" y2="126" />
          <rect className="dia-ink dia-fill" x="158" y="138" width="48" height="24" rx="6" />
          <circle className="dia-dot" cx="173" cy="150" r="1.6" />
          <circle className="dia-dot" cx="182" cy="150" r="1.6" />
          <circle className="dia-dot" cx="191" cy="150" r="1.6" />
          <text x="182" y="180" textAnchor="middle" className="dia-label">
            Wi-Fi router
          </text>

          {/* Counter phone */}
          <rect className="dia-ink dia-fill" x="44" y="186" width="36" height="62" rx="7" />
          <line className="dia-ink" x1="56" y1="192" x2="68" y2="192" />
          <text x="62" y="266" textAnchor="middle" className="dia-label">
            Counter phone
          </text>

          {/* Captain's phone */}
          <rect className="dia-ink dia-fill" x="284" y="92" width="36" height="62" rx="7" />
          <line className="dia-ink" x1="296" y1="98" x2="308" y2="98" />
          <text x="302" y="172" textAnchor="middle" className="dia-label">
            Captain
          </text>

          {/* Kitchen printer, and the KOT it pushes out */}
          <g className="dia-ticket">
            <rect className="dia-ink dia-paper" x="290" y="204" width="24" height="22" />
            <line className="dia-faint" x1="294" y1="210" x2="310" y2="210" />
            <line className="dia-faint" x1="294" y1="215" x2="306" y2="215" />
          </g>
          <rect className="dia-ink dia-fill" x="276" y="222" width="52" height="26" rx="6" />
          <line className="dia-ink" x1="285" y1="228" x2="319" y2="228" />
          <text x="302" y="266" textAnchor="middle" className="dia-label">
            Kitchen printer
          </text>

          {/* The order, then the KOT, on their way */}
          <circle className="dia-order" cx="0" cy="0" r="5" />
        </svg>
      </PlayWhenVisible>
    </figure>
  );
}
