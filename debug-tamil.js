function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const tests = [
  {
    name: "Tamil farmer",
    message: "\u{bb5}\u{bbf}\u{bb5}\u{b9a}\u{bbe}\u{baf}\u{bbf}\u{b95}\u{bb3}\u{bc1}\u{b95}\u{cd}\u{b95}\u{bc1} \u{b89}\u{ba4}\u{bb5}\u{bbf} \u{bb5}\u{bc7}\u{ba3}\u{cd}\u{b9f}\u{bc1}\u{bae}\u{cd}",
    keyword: "\u{bb5}\u{bbf}\u{bb5}\u{b9a}\u{bbe}\u{baf}\u{bbf}\u{95}\u{bb3}\u{bc1}\u{b95}\u{cd}\u{b95}\u{bc1}"
  },
  {
    name: "Tamil gas",
    message: "\u{baa}\u{bc6}\u{ba3}\u{cd}\u{b95}\u{bb3}\u{bc1}\u{b95}\u{cd}\u{b95}\u{bc1} \u{b95}\u{bc7}\u{bb8}\u{cd} \u{b87}\u{ba3}\u{bc8}\u{baa}\u{cd}\u{baa}\u{bc1} \u{bb5}\u{bc7}\u{ba3}\u{cd}\u{b9f}\u{bc1}\u{bae}\u{cd}",
    keyword: "\u{baa}\u{bc6}\u{ba3}\u{cd}\u{b95}\u{bb3}\u{bc1}\u{b95}\u{cd}\u{b95}\u{bc1}"
  }
];

for (const test of tests) {
  const question = normalizeText(test.message);
  const keyword = normalizeText(test.keyword);

  console.log("\n-------------------------");
  console.log(test.name);
  console.log("Question:", question);
  console.log("Keyword:", keyword);
  console.log("Contains keyword:", question.includes(keyword));
  console.log("Exact word match:", question.split(" ").includes(keyword));
}
