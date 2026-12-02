import { validateApplication } from "./validate";

const pdf = new TextEncoder().encode("%PDF-1.7");
const ok = { name: "Rina", email: "rina@contoh.id", consent: true, jobOpen: true, file: { size: 1000, head: pdf } };

test("accepts a complete application", () => {
  expect(validateApplication(ok)).toEqual({ ok: true });
});

test("rejects a file over 4 MB", () => {
  expect(validateApplication({ ...ok, file: { size: 4_194_305, head: pdf } })).toMatchObject({ ok: false, field: "file" });
});

test("accepts a file of exactly 4 MB", () => {
  expect(validateApplication({ ...ok, file: { size: 4_194_304, head: pdf } })).toEqual({ ok: true });
});

test("rejects a non-PDF even when it is renamed", () => {
  const zip = new TextEncoder().encode("PK\x03\x04");
  expect(validateApplication({ ...ok, file: { size: 10, head: zip } })).toMatchObject({ ok: false, field: "file" });
});

test("rejects a missing file", () => {
  expect(validateApplication({ ...ok, file: null })).toMatchObject({ ok: false, field: "file" });
});

test("rejects a closed job before anything else", () => {
  expect(validateApplication({ ...ok, jobOpen: false, name: "" })).toMatchObject({ ok: false, field: "job" });
});

test("rejects missing consent", () => {
  expect(validateApplication({ ...ok, consent: false })).toMatchObject({ ok: false, field: "consent" });
});

test("rejects an invalid email", () => {
  expect(validateApplication({ ...ok, email: "bukan-email" })).toMatchObject({ ok: false, field: "email" });
});

test("rejects a blank name", () => {
  expect(validateApplication({ ...ok, name: "   " })).toMatchObject({ ok: false, field: "name" });
});

test("rejects a phone number with letters", () => {
  expect(validateApplication({ ...ok, phone: "08abc" })).toMatchObject({ ok: false, field: "phone" });
});

test("accepts an empty optional phone", () => {
  expect(validateApplication({ ...ok, phone: "" })).toEqual({ ok: true });
});

test("a women-only job asks for the applicant's gender", () => {
  expect(validateApplication({ ...ok, genderReq: "perempuan" })).toMatchObject({ ok: false, field: "gender", message: "Pilih jenis kelamin kamu." });
});

test("a women-only job refuses a male applicant", () => {
  expect(validateApplication({ ...ok, genderReq: "perempuan", gender: "laki-laki" })).toMatchObject({
    ok: false,
    field: "gender",
    message: "Lowongan ini khusus pelamar perempuan.",
  });
});

test("a men-only job accepts a male applicant", () => {
  expect(validateApplication({ ...ok, genderReq: "laki-laki", gender: "laki-laki" })).toEqual({ ok: true });
});

test("a job open to everyone ignores the gender field", () => {
  expect(validateApplication({ ...ok, genderReq: "semua", gender: "apa saja" })).toEqual({ ok: true });
});
