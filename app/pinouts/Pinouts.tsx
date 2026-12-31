"use client";
import { Download } from "@/components/Download";
import { FilterChips, FilterSelect, ResultCount } from "@/components/Filters";
import { SectionHeading } from "@/components/LibraryKit";
import { useState } from "react";
import { boards, pinText } from "@/lib/wiring";
import { Copy } from "@/components/Copy";
const roles = [
  "All",
  "Safe GPIO",
  "Strapping / Boot",
  "Power / GND",
  "I2C / SPI / UART",
  "ADC",
];
export default function Pinouts() {
  const [board, setBoard] = useState(0),
    [role, setRole] = useState(0),
    [active, setActive] = useState(0);
  const b = boards[board],
    pin = b.pins[active],
    rows = b.pins.length / 2,
    height = rows * 30 + 36;
  return (
    <>
      <div className="controls">
        <FilterSelect
          label="Board"
          options={boards.map((x) => x.name)}
          value={b.name}
          onSelect={(value) => {
            setBoard(boards.findIndex((x) => x.name === value));
            setActive(0);
            setRole(0);
          }}
        />
        <Copy label="Copy Pinout for AI Agent" value={pinText(b)} />
      </div>
      <div className="controls">
        <FilterChips
          label="Pin function"
          options={roles}
          value={roles[role]}
          onSelect={(r) => {
            const i = roles.indexOf(r);
            setRole(i);
            const first = b.pins.findIndex(
              (p) => [true, p.safe, p.strap, p.power, p.serial, p.adc][i],
            );
            if (first >= 0) setActive(first);
          }}
        />
      </div>
      <p aria-live="polite">
        <ResultCount
          noun="matching contacts"
          count={
            b.pins.filter(
              (p) => [true, p.safe, p.strap, p.power, p.serial, p.adc][role],
            ).length
          }
        />{" "}
        · Hover or select a pin to inspect it.
      </p>
      <div className="split">
        <div className="box">
          <small>
            {board === 5 ? "CN1 / P3" : "HEADER INDEX"} · {b.pins.length}{" "}
            CONTACTS
          </small>
          <svg
            className="board"
            viewBox={`0 0 370 ${height}`}
            aria-label={b.name + " contacts"}
          >
            <rect
              x="126"
              y="6"
              width="118"
              height={height - 12}
              rx="9"
              fill="var(--void)"
              stroke="var(--green)"
            />
            <path
              d={`M174 10h22v${height - 20}h-22z`}
              stroke="var(--line)"
              fill="none"
            />
            {b.pins.map((p, i) => {
              const right = i >= rows,
                hit = [true, p.safe, p.strap, p.power, p.serial, p.adc][role];
              const selected = i === active;
              return (
                <g
                  key={p.position}
                  transform={`translate(${right ? 203 : 1},${18 + (i % rows) * 30})`}
                  role="button"
                  aria-label={p.position + " " + p.label}
                  aria-pressed={selected}
                  tabIndex={0}
                  onFocus={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive(i);
                    }
                  }}
                >
                  <rect
                    width="166"
                    height="28"
                    rx="3"
                    fill={selected ? "var(--green)" : "transparent"}
                    stroke={role && hit ? "var(--green)" : "none"}
                  />
                  <circle
                    cx={right ? 22 : 144}
                    cy="14"
                    r="6"
                    fill={
                      selected
                        ? "var(--void)"
                        : hit
                          ? "var(--green)"
                          : "var(--line)"
                    }
                  />
                  <text
                    x={right ? 42 : 116}
                    y="19"
                    textAnchor={right ? "start" : "end"}
                    fill={
                      selected
                        ? "var(--void)"
                        : hit
                          ? "currentColor"
                          : "var(--dim)"
                    }
                  >
                    {p.position} / {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <p>
            Read by header ID and position. Confirm orientation on the{" "}
            <a href={b.url}>source diagram</a> before wiring.
          </p>
        </div>
        <div>
          <div className="box">
            <small>PIN INSPECTOR / {pin.position}</small>
            <h3>
              {pin.label} · {pin.type}
            </h3>
            <p>{pin.info}</p>
            <p>
              {pin.safe
                ? "General-purpose candidate"
                : "Check special functions before use"}
            </p>
            <p>{b.note}</p>
            <div className="controls">
              {[b.slug, ...b.aliases].map((s) => (
                <span key={s}>
                  <a href={"/products/" + s}>
                    {s === b.slug ? "Product" : "Pico"}
                  </a>{" "}
                  / <Download url={"/api/context/" + s}>AGENTS.md</Download>
                </span>
              ))}
            </div>
          </div>
          <SectionHeading>Wiring recipes</SectionHeading>
          <p>
            Use one recipe at a time. Numbers are GPIOs. Set the routes in
            firmware, share ground and disconnect power before wiring.
          </p>
          {b.recipes.map(([name, desc]) => (
            <div key={name} className="tile">
              <h3>{name}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
