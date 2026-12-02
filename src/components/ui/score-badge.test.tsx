import { render, screen } from "@testing-library/react";
import { ScoreBadge, scoreTone } from "./score-badge";

test("scoreTone ranges", () => {
  expect(scoreTone(80)).toBe("high");
  expect(scoreTone(79)).toBe("mid");
  expect(scoreTone(60)).toBe("mid");
  expect(scoreTone(59)).toBe("low");
});

test("ScoreBadge always shows the number, not only a colour", () => {
  render(<ScoreBadge score={92} />);
  expect(screen.getByText("92")).toBeTruthy();
});

test("ScoreBadge shows a dash while there is no score", () => {
  render(<ScoreBadge score={null} />);
  expect(screen.getByText("–")).toBeTruthy();
});
