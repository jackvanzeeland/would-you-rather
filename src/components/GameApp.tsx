"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { parseCategories, readSavedCategories, saveCategories } from "@/lib/categories";
import { QUESTIONS } from "@/lib/data";
import { CATEGORY_ORDER } from "@/lib/theme";
import { shuffle } from "@/lib/shuffle";
import type { CategoryName, OptionKey, Question } from "@/lib/types";
import CategoryPicker from "./CategoryPicker";
import DuelStage from "./DuelStage";

type Phase = "setup" | "playing";

/** How long a pick stays on screen before auto-advancing to the next round. */
export const AUTO_ADVANCE_MS = 1000;

const subscribeNever = () => () => {};

export default function GameApp() {
  const [phase, setPhase] = useState<Phase>("setup");
  // The categories from the last game on this device, until they're changed.
  const saved = useSyncExternalStore(subscribeNever, readSavedCategories, () => null);
  const [changed, setSelected] = useState<Set<CategoryName> | null>(null);
  const selected = useMemo(() => changed ?? parseCategories(saved), [changed, saved]);
  const [current, setCurrent] = useState<Question | null>(null);
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const [round, setRound] = useState(0);
  const [entryKey, setEntryKey] = useState(0);
  const [hasPlayedBefore, setHasPlayedBefore] = useState(false);

  // The dilemma before this one, so a mis-tap can be taken back. Memory only.
  const [previous, setPrevious] = useState<{ question: Question; round: number } | null>(null);

  const queueRef = useRef<Question[]>([]);

  const pool = useMemo(
    () => QUESTIONS.filter((q) => selected.has(q.category)),
    [selected]
  );

  const advance = useCallback(() => {
    if (pool.length === 0) return;
    if (queueRef.current.length === 0) {
      const deck = shuffle(pool);
      // A fresh deck contains the question still on screen — make sure it
      // isn't the very next card, or it would show twice in a row.
      if (deck.length > 1 && deck[deck.length - 1] === current) {
        const j = Math.floor(Math.random() * (deck.length - 1));
        [deck[deck.length - 1], deck[j]] = [deck[j], deck[deck.length - 1]];
      }
      queueRef.current = deck;
    }
    const next = queueRef.current.pop() ?? null;
    setPrevious(current && { question: current, round });
    setCurrent(next);
    setPicked(null);
    setEntryKey((k) => k + 1);
  }, [pool, current, round]);

  const goBack = useCallback(() => {
    if (!previous || !current) return;
    queueRef.current.push(current);
    setCurrent(previous.question);
    setRound(previous.round);
    setPrevious(null);
    setPicked(null);
    setEntryKey((k) => k + 1);
  }, [previous, current]);

  function toggleCategory(name: CategoryName) {
    setSelected((prev) => {
      const next = new Set(prev ?? selected);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function startGame() {
    if (pool.length === 0) return;
    saveCategories(selected);
    queueRef.current = shuffle(pool);
    setRound(0);
    setHasPlayedBefore(true);
    setPhase("playing");
    advance();
    setPrevious(null);
  }

  function handlePick(key: OptionKey) {
    // Tapping the other side during the countdown changes the pick, which
    // also restarts the countdown.
    setPicked(key);
  }

  function handleNext() {
    setRound((r) => r + 1);
    advance();
  }

  // Once an option is picked, move on by itself after a beat — no extra
  // click. Cleanup covers the fast-forward paths (Enter, ring click) and
  // leaving for settings, since both clear `picked` or `phase`.
  useEffect(() => {
    if (phase !== "playing" || picked === null) return;
    const id = setTimeout(() => {
      setRound((r) => r + 1);
      advance();
    }, AUTO_ADVANCE_MS);
    return () => clearTimeout(id);
  }, [phase, picked, advance]);

  useEffect(() => {
    if (phase !== "playing") return;

    function onKeyDown(e: KeyboardEvent) {
      // Leave browser chords (⌘S, ⌘D, ⌘1…) alone.
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "ArrowLeft" || e.key === "1") {
        handlePick("option1");
      } else if (e.key === "ArrowRight" || e.key === "2") {
        handlePick("option2");
      } else if (e.key.toLowerCase() === "s") {
        if (!picked) advance();
      } else if (e.key.toLowerCase() === "b") {
        if (!picked) goBack();
      } else if (e.key === "Enter" || e.key === " ") {
        // A focused control (theme, share, settings, Next) keeps its own
        // Enter/Space activation; the shortcut only fires from the page.
        const target = e.target as HTMLElement | null;
        if (target?.closest("button, a, input, select, textarea, [role='button']")) return;
        if (picked) {
          e.preventDefault();
          handleNext();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, picked, advance, goBack]);

  if (phase === "setup" || !current) {
    return (
      <CategoryPicker
        selected={selected}
        onToggle={toggleCategory}
        onSelectAll={() => setSelected(new Set(CATEGORY_ORDER))}
        onSelectNone={() => setSelected(new Set())}
        poolSize={pool.length}
        onStart={startGame}
        hasPlayedBefore={hasPlayedBefore}
      />
    );
  }

  return (
    <DuelStage
      question={current}
      picked={picked}
      round={round}
      poolSize={pool.length}
      entryKey={entryKey}
      onPick={handlePick}
      onSkip={advance}
      onBack={previous ? goBack : undefined}
      onNext={handleNext}
      onOpenSettings={() => setPhase("setup")}
    />
  );
}
