# Number Match Puzzle – React Native (Expo)

A number-matching puzzle game built in **React Native** inspired by *Number Master* by KiwiFun.

---

## 🎮 Gameplay Rules

- Tap two cells to match.
- Cells match if:
  - They are **equal**, or
  - Their **sum = 10**.
- Matched cells stay visible but fade.
- Invalid matches cause the grid to **shake**.
- You can add new rows (max 3).
- Each level must be completed within **2 minutes**.

---

## 🧱 Levels

| Level | Grid Size | Description |
|-------|------------|--------------|
| 1 | 4 × 3 | Basic numbers |
| 2 | 5 × 3 | More cells |
| 3 | 6 × 3 | Hardest grid |

---

## ⚙️ Tech Stack

- React Native (Expo SDK)
- React Hooks for state
- Animated API for shake feedback
- Optional Expo AV for sound
- Functional component-based architecture

---

## 🕹️ Controls

| Action | Effect |
|---------|--------|
| Tap two equal numbers | Fades both cells |
| Tap numbers that sum to 10 | Fades both cells |
| Invalid match | Shake animation |
| “+ Add Row” button | Adds new random numbers |
| Time runs out | Level fails |
| All matched | Level complete popup |

---

## 🧩 Project Structure

