require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const upload = multer({
  dest: "uploads/",
});

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

async function generateStudyNotes(content) {

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const prompt = `
You are an educational assistant.

Analyze the content and provide:

1. SUMMARY
2. KEY POINTS (bullet format)
3. 5 MCQs with answers
4. 5 FLASHCARDS

Content:

${content}
`;

  const result = await model.generateContent(prompt);

  return result.response.text();
}

app.post(
  "/generate-from-pdf",
  upload.single("file"),
  async (req, res) => {

    try {

      const buffer = fs.readFileSync(
        req.file.path
      );

      const pdfData = await pdfParse(buffer);

      const output =
        await generateStudyNotes(
          pdfData.text
        );

      fs.unlinkSync(req.file.path);

      res.json({
        success: true,
        output,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        success: false,
        message: "PDF Processing Error",
      });
    }
  }
);

app.post("/generate-from-text", async (req, res) => {

  try {

    const text = req.body.text;

    const output =
      await generateStudyNotes(text);

    res.json({
      success: true,
      output,
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Text Processing Error",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );

});