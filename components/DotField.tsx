/**
 * 1,000 dots, 200 lit: the share of Nigerian couples who need IVF and ever begin it.
 * Positions are seeded so server and client render identically.
 */
const COLS = 40;
const ROWS = 25;
const LIT = 200;
const PITCH = 10;

function seededOrder(total: number, seed = 20) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const idx = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return idx;
}

const order = seededOrder(COLS * ROWS);
const litRank = new Map(order.slice(0, LIT).map((cell, rank) => [cell, rank]));

export default function DotField() {
  return (
    <figure className="dotfield" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${COLS * PITCH} ${ROWS * PITCH}`} role="img"
        aria-label="A grid of 1,000 dots. 200 are filled in, 800 are empty.">
        {Array.from({ length: COLS * ROWS }, (_, i) => {
          const rank = litRank.get(i);
          return (
            <circle
              key={i}
              cx={(i % COLS) * PITCH + PITCH / 2}
              cy={Math.floor(i / COLS) * PITCH + PITCH / 2}
              r={3}
              className={rank !== undefined ? 'lit' : undefined}
              style={rank !== undefined ? ({ '--i': rank } as React.CSSProperties) : undefined}
            />
          );
        })}
      </svg>
      <figcaption>
        <div className="dotfield-caption">
          <strong>200</strong>
          <p>Of every 1,000 couples in Nigeria who need IVF, only about 200 ever begin treatment. For most of the rest, the reason is cost.</p>
        </div>
        <div className="legend" aria-hidden="true">
          <span><i className="on" /> Begin treatment</span>
          <span><i /> Never get the chance</span>
        </div>
      </figcaption>
    </figure>
  );
}
