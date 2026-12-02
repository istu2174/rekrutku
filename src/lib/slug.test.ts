import { makeSlug } from "./slug";

test("makeSlug lowercases, strips symbols and appends the random part", () => {
  expect(makeSlug("Frontend Developer (React)!", () => "a1b2c3")).toBe("frontend-developer-react-a1b2c3");
});

test("makeSlug folds accents and caps the title part at 40 characters", () => {
  const slug = makeSlug("Café Barista ".repeat(10), () => "zzzzzz");
  expect(slug.startsWith("cafe-barista-")).toBe(true);
  expect(slug.length).toBeLessThanOrEqual(40 + 1 + 6);
  expect(slug).not.toMatch(/--|-\-zzzzzz/);
});

test("makeSlug default random part is 6 lowercase alphanumerics", () => {
  expect(makeSlug("Admin Gudang")).toMatch(/^admin-gudang-[a-z0-9]{6}$/);
});
