async function generateFromPDF() {

    const file =
        document.getElementById("pdfFile").files[0];

    if (!file) {
        alert("Please select a PDF file.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    document.getElementById("loading").innerHTML =
"🤖 AI is generating smart notes...";

    try {

        const response = await fetch(
            "/generate-from-pdf",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        document.getElementById("loading").innerText = "";

        if (data.success) {

            document.getElementById("output").innerText =
                data.output;

        } else {

            document.getElementById("output").innerText =
                data.message;
        }

    } catch (error) {

        document.getElementById("loading").innerText = "";

        document.getElementById("output").innerText =
            "Error generating notes.";
    }
}

async function generateFromText() {

    const text =
        document.getElementById("textInput").value;

    if (!text.trim()) {

        alert("Please enter some text.");

        return;
    }

    document.getElementById("loading").innerHTML =
"🤖 AI is generating smart notes...";

    try {

        const response = await fetch(
            "/generate-from-text",
            {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    text: text
                })
            }
        );

        const data = await response.json();

        document.getElementById("loading").innerText = "";

        if (data.success) {

            document.getElementById("output").innerText =
                data.output;

        } else {

            document.getElementById("output").innerText =
                data.message;
        }

    } catch (error) {

        document.getElementById("loading").innerText = "";

        document.getElementById("output").innerText =
            "Error generating notes.";
    }
}

function downloadNotes() {

    const content =
        document.getElementById("output").innerText;

    if (!content.trim()) {

        alert("No notes available.");
        return;
    }

    const blob = new Blob(
        [content],
        { type: "text/plain" }
    );

    const url =
        window.URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        "Smart_Notes.txt";

    a.click();

    window.URL.revokeObjectURL(url);
}