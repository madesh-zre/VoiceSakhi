const tests = [
  {
    name: "Tamil farmer",
    message: "\u0BB5\u0BBF\u0BB5\u0B9A\u0BBE\u0BAF\u0BBF\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B89\u0BA4\u0BB5\u0BBF \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD"
  },
  {
    name: "Tamil gas",
    message: "\u0BAA\u0BC6\u0BA3\u0BCD\u0B95\u0BB3\u0BC1\u0B95\u0BCD\u0B95\u0BC1 \u0B95\u0BC7\u0BB8\u0BCD \u0B87\u0BA3\u0BC8\u0BAA\u0BCD\u0BAA\u0BC1 \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD"
  }
];

async function run() {
  for (const test of tests) {
    const response = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ message: test.message })
    });

    const result = await response.json();

    console.log("\n-------------------------");
    console.log("Test:", test.name);
    console.log("Question:", test.message);
    console.log("Language:", result.language);
    console.log("Matched:", result.understanding.matched);
    console.log("Schemes:", result.matchCount);
    console.log("Answer:", result.answer);
  }
}

run().catch(console.error);
