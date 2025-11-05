import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { isMatch } from "../utils/match";
import Popup from "../components/Popup";

type Cell = {
  id: string;
  value: number;
  matched: boolean;
};

export default function GameScreen() {
  // ---------- STATES ----------
  const [level, setLevel] = useState(1);
  const [grid, setGrid] = useState<Cell[][]>(() => generateGrid(1));
  const [selected, setSelected] = useState<Cell[]>([]);
  const [timeLeft, setTimeLeft] = useState(120);
  const [rowsAdded, setRowsAdded] = useState(0);
  const [score, setScore] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [popupType, setPopupType] = useState<"win" | "lose" | null>(null);
  const maxExtraRows = 3;

  const shakeAnim = useRef(new Animated.Value(0)).current;

  // ---------- TIMER ----------
  useEffect(() => {
    if (timeLeft === 0 && !showPopup) {
      setPopupType("lose");
      setShowPopup(true);
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // ---------- SHAKE ANIMATION ----------
  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 70, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 70, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 70, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 70, useNativeDriver: true }),
    ]).start();
  };

  // ---------- SELECTION + MATCH ----------
  const handleSelect = (cell: Cell) => {
    if (cell.matched) return;
    if (selected.length === 0) {
      setSelected([cell]);
    } else if (selected.length === 1) {
      const first = selected[0];
      const second = cell;
      if (first.id === second.id) return;

      if (isMatch(first.value, second.value)) {
        // ✅ Correct match
        setGrid((prev) =>
          prev.map((row) =>
            row.map((c) =>
              c.id === first.id || c.id === second.id ? { ...c, matched: true } : c
            )
          )
        );
        setScore((s) => s + 10); // +10 points
      } else {
        // ❌ Wrong match
        triggerShake();
      }
      setSelected([]);
    }
  };

  const isSelected = (id: string) => selected.some((c) => c.id === id);

  // ---------- TIME FORMAT ----------
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" + s : s}`;
  };

  // ---------- ADD ROW ----------
  const handleAddRow = () => {
    if (rowsAdded >= maxExtraRows) return;
    const newRow = generateRow(level);
    setGrid((prev) => [...prev, newRow]);
    setRowsAdded((r) => r + 1);
  };

  // ---------- LEVEL COMPLETE ----------
  const allMatched = grid.every((row) => row.every((c) => c.matched));
  useEffect(() => {
    if (allMatched && timeLeft > 0 && !showPopup) {
      setPopupType("win");
      setShowPopup(true);
    }
  }, [allMatched]);

  // ---------- HANDLE POPUP BUTTON ----------
  const handleNextLevel = () => {
    setShowPopup(false);

    if (popupType === "win" && level < 3) {
      // Go to next level
      setLevel((l) => l + 1);
      setGrid(generateGrid(level + 1));
      setRowsAdded(0);
      setTimeLeft(120);
      setSelected([]);
    } else if (popupType === "lose") {
      // Retry same level
      setGrid(generateGrid(level));
      setRowsAdded(0);
      setTimeLeft(120);
      setSelected([]);
    } else if (popupType === "win" && level === 3) {
      // Game complete reset
      setLevel(1);
      setGrid(generateGrid(1));
      setRowsAdded(0);
      setTimeLeft(120);
      setScore(0);
    }
  };

  // ---------- RENDER ----------
  return (
    <Animated.View style={[styles.container, { transform: [{ translateX: shakeAnim }] }]}>
      <Text style={styles.header}>Level {level}</Text>
      <Text style={styles.timer}>Time Left: {formatTime(timeLeft)}</Text>
      <Text style={styles.score}>Score: {score}</Text>

      {grid.map((row, rIdx) => (
        <View key={rIdx} style={styles.row}>
          {row.map((cell) => (
            <TouchableOpacity
              key={cell.id}
              onPress={() => handleSelect(cell)}
              style={[
                styles.cell,
                cell.matched && { opacity: 0.3 },
                isSelected(cell.id) && { backgroundColor: "#74b9ff" },
              ]}
            >
              <Text style={styles.num}>{cell.value}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ))}

      <TouchableOpacity
        style={[styles.button, rowsAdded >= maxExtraRows && { backgroundColor: "#b2bec3" }]}
        onPress={handleAddRow}
        disabled={rowsAdded >= maxExtraRows}
      >
        <Text style={styles.buttonText}>+ Add Row ({maxExtraRows - rowsAdded} left)</Text>
      </TouchableOpacity>

      {/* ---------- POPUP ---------- */}
      <Popup
        visible={showPopup}
        title={
          popupType === "win"
            ? level === 3
              ? "Game Complete!"
              : "Level Complete!"
            : "Time’s Up!"
        }
        message={
          popupType === "win"
            ? level === 3
              ? "You completed all levels! 🎉"
              : "Great job! Ready for the next one?"
            : "You ran out of time. Try again!"
        }
        buttonLabel={
          popupType === "win"
            ? level === 3
              ? "Restart"
              : "Next Level"
            : "Try Again"
        }
        onPress={handleNextLevel}
      />
    </Animated.View>
  );
}

// ---------- GRID GENERATION HELPERS ----------
function generateRow(level: number): Cell[] {
  const length = 4 + level;
  return Array.from({ length }, (_, i) => ({
    id: `new-${Date.now()}-${i}`,
    value: Math.floor(Math.random() * 9) + 1,
    matched: false,
  }));
}

function generateGrid(level: number): Cell[][] {
  const rows = 3;
  const cols = 4 + level;
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      id: `${r}-${c}`,
      value: Math.floor(Math.random() * 9) + 1,
      matched: false,
    }))
  );
}

// ---------- STYLES ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
  },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 6 },
  timer: { fontSize: 16, marginBottom: 4 },
  score: { fontSize: 18, fontWeight: "600", marginBottom: 15 },
  row: { flexDirection: "row" },
  cell: {
    width: 55,
    height: 55,
    margin: 3,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#dfe6e9",
    borderRadius: 10,
  },
  num: { fontSize: 18, fontWeight: "600" },
  button: {
    backgroundColor: "#0984e3",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
});
