"use client";

import { useId, useState } from "react";
import bins from "@/data/cohortHistogram.json";

const windows = ["All records", "0–27 days", "28–364 days"];
// Height uses the same square-root count scale in all three views.
export default function CohortPlate() {
  const [group, setGroup] = useState(0);
  const id = useId();
  return (
    <figure className="plate">
      <div className="plate-heading">
        <span>FIG. 01</span>
        <span>19,468 PAIRED RECORDS</span>
      </div>
      <svg
        key={group}
        className="terrain"
        viewBox="0 0 460 235"
        role="img"
        aria-labelledby={id}
      >
        <title
          id={id}
        >{`Birth weight by week of gestation for ${windows[group].toLowerCase()}. Each line represents one week from 17 to 47. Height shows the square root of the record count per 200 gram bin.`}</title>
        {bins[0].map((row, i) => {
          const x = 115 - i * 2.9,
            y = 114 + i * 2.4;
          const points = row
            .map((n, j) => {
              const count =
                group === 1
                  ? bins[1][i][j]
                  : group === 2
                    ? n
                    : n + bins[1][i][j];
              return (
                (x + j * 7.7).toFixed(1) +
                "," +
                (y - Math.sqrt(count) * 4.7).toFixed(1)
              );
            })
            .join(" ");
          return (
            <polygon
              key={i}
              className="cohort-ridge"
              style={{ animationDelay: `${i * 9}ms` }}
              points={x + "," + y + " " + points + " " + (x + 308) + "," + y}
              fill="#213e36"
              stroke={i % 5 === 0 ? "#e0f2ae" : "#a7c790"}
              strokeWidth={i % 5 === 0 ? 1.35 : 0.85}
            />
          );
        })}
        <g fill="#dbe6d5" fontSize="11" fontFamily="monospace">
          <text x="22" y="208">
            0
          </text>
          <text x="151" y="208">
            Birth weight (g)
          </text>
          <text x="311" y="208">
            8,000
          </text>
          <text x="339" y="194">
            47
          </text>
          <text x="426" y="118">
            17
          </text>
          <text transform="translate(365 185) rotate(-40)">Gestation (wk)</text>
        </g>
      </svg>
      <figcaption>
        <b>Birth weight × gestation</b>
        <div className="segments" aria-label="Select outcome window">
          {windows.map((label, i) => (
            <button
              key={label}
              aria-pressed={group === i}
              onClick={() => setGroup(i)}
            >
              {label}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
