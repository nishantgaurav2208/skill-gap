const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")




/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {

    try {
        const { selfDescription, jobDescription } = req.body

        if (!jobDescription) {
            return res.status(400).json({ message: "jobDescription is required." })
        }

        if (!req.file && !selfDescription) {
            return res.status(400).json({ message: "Please upload a resume (PDF/DOCX) or provide selfDescription." })
        }

        let resumeText = ""

        try {
            if (req.file) {
                const isPdf =
                    req.file.mimetype === "application/pdf" ||
                    (req.file.originalname || "").toLowerCase().endsWith(".pdf")

                const isDocx =
                    req.file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
                    (req.file.originalname || "").toLowerCase().endsWith(".docx")

                if (isPdf) {
                    // Some PDFs fail when parsed as Buffer; try a Uint8Array fallback.
                    try {
                        const parsed = await pdfParse(req.file.buffer)
                        resumeText = parsed.text || ""
                    } catch (e1) {
                        const parsed = await pdfParse(Uint8Array.from(req.file.buffer))
                        resumeText = parsed.text || ""
                    }
                } else if (isDocx) {
                    const mammoth = require("mammoth")
                    const result = await mammoth.extractRawText({ buffer: req.file.buffer })
                    resumeText = result.value || ""
                }
            }
        } catch (err) {
            // If parsing fails (e.g. scanned/image-only or password-protected PDF),
            // log the error but don't block the flow – we'll fall back to selfDescription.
            console.log("Resume parse error (non-fatal):", err)
        }

        // If we couldn't parse resume (or none uploaded), fall back to selfDescription as context.
        if (!resumeText) {
            resumeText = selfDescription || ""
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        })

        res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (err) {
        return res.status(500).json({
            message: err?.message || "Failed to generate interview report."
        })
    }

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        const interviewReport = await interviewReportModel.findById(interviewReportId)

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        const { resume, jobDescription, selfDescription } = interviewReport

        const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
        })

        res.send(pdfBuffer)
    } catch (error) {
        console.error("Resume Generation Error:", error)
        res.status(500).json({
            message: `Developer Error Detail:\n\n${error.message}\n\n${error.stack}`
        })
    }
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }