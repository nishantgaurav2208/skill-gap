const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

app.use(express.json())
app.use(cookieParser())
const allowedOrigin = process.env.CLIENT_URL
app.use(cors({
    origin: (origin, cb) => {
        // Allow non-browser tools (no Origin header)
        if (!origin) return cb(null, true)

        if (allowedOrigin && origin === allowedOrigin) return cb(null, true)

        // Dev-friendly: allow any localhost port
        if (/^https?:\/\/localhost:\d+$/.test(origin)) return cb(null, true)
        if (/^https?:\/\/127\.0\.0\.1:\d+$/.test(origin)) return cb(null, true)

        return cb(new Error("CORS: Origin not allowed"))
    },
    credentials: true
}))

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")


/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

// Basic error handler (e.g. multer file upload errors)
app.use((err, req, res, next) => {
    if (!err) return next()
    const message = err.message || "Something went wrong."
    return res.status(400).json({ message })
})



module.exports = app