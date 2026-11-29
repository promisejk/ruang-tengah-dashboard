import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

/*
  Counts up from 0 the first time it appears, then glides to new values
  when a filter changes. With "reduce motion" on, it shows the final number.
*/
export default function CountUp({ value, format = (x) => x }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  const previous = useRef(reduce ? value : 0);
  const firstRun = useRef(true);

  useEffect(() => {
    if (value == null) return;
    if (reduce) {
      setShown(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current ?? 0, value, {
      duration: firstRun.current ? 0.9 : 0.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: setShown,
    });
    firstRun.current = false;
    previous.current = value;
    return () => controls.stop();
  }, [value, reduce]);

  return <span className="tabular-nums">{value == null ? "n/a" : format(shown)}</span>;
}
