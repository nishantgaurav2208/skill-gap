const multer = require("multer")


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = new Set([
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ])

        if (!allowedMimeTypes.has(file.mimetype)) {
            return cb(new Error("Only PDF or DOCX files are allowed."))
        }

        cb(null, true)
    },
})


module.exports = upload