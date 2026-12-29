"use client";
import { useState } from "react";
import { FilterSelect } from "./Filters";
import { FlashButton } from "./FlashButton";
export function FlashButtonPicker({
  options,
}: {
  options: Record<string, string>;
}) {
  const [path, select] = useState(Object.keys(options)[0]);
  return (
    <div className="workbench">
      <label className="grid gap-2">
        Choose firmware
        <FilterSelect
          label="Choose firmware"
          value={path}
          onSelect={select}
          options={options}
        />
      </label>
      <FlashButton path={path} name={options[path]} />
    </div>
  );
}
