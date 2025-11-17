/**
 * @jest-environment node
 */
jest.mock("../backend/src/services/blogParser", () => ({
  parse: jest.fn(async () => ({
    title: "Mock Fast Title",
    paragraphs: ["Paragraph 1", "Paragraph 2"],
  })),
}));

const request = require("supertest");
const app = require("../backend/src/server");
 // If your Express app export path is different, tell me!

jest.mock("../backend/src/services/puppeteerConverter", () => ({
  blogToPDF: jest.fn((url, timeout) => {
    if (url.includes("fast")) {
      return Promise.resolve("temp.pdf");
    }
    // Simulate timeout response
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout exceeded")), timeout + 5)
    );
  }),
}));

describe("PDF Generation Timeout Tests", () => {
  afterAll((done) => {
    try {
      app.close && app.close();
    } catch {}
    done();
  });

  test("should return 200 for fast page", async () => {
    const res = await request(app)
      .post("/api/pdf/generate")
      .send({ url: "https://example.com/fast" })
      .timeout(10000);

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/pdf/i);
  });

  test("should return 200 for slow pages", async () => {
  const res = await request(app)
    .post("/api/pdf/generate")
    .send({ url: "https://example.com/slow" })
    .timeout(15000);

  expect(res.status).toBe(200);  // now correct
});

});
