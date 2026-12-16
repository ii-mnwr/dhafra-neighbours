"use client";
import { fill, useI18n } from "@/lib/i18n";
import { Icon } from "./Icons";

// Day / Sundown / Auto in one compact button. Auto follows the real sunrise and sunset at Liwa.
export function GroundButton() {
  const { t, choice, ground, toggleGround } = useI18n();
  const label = choice === "auto" ? t.groundAuto : choice === "sabkha" ? t.day : t.sundown;
  const state = choice === "auto" ? fill(t.groundStates.auto, { g: t.groundNow[ground] }) : t.groundStates[choice];
  return (
    <button type="button" className="ctl" onClick={toggleGround} aria-label={fill(t.groundAria, { state })} title={state} data-choice={choice}>
      <Icon name={ground === "mudbrick" ? "lamp" : "sun"} size={16} className="gi" />{label}
    </button>
  );
}
