import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import userRoutes from './routes/userRoutes.js'
import courseRoutes from './routes/courseRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'
import miscRoutes from './routes/miscellaneousRoutes.js'
import lessonRoutes from './routes/lessonRoutes.js'
import quizRoutes from './routes/quizRoutes.js'
import progressRoutes from './routes/progressRoutes.js'
import certificateRoutes from './routes/certificateRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import reportExtendedRoutes from './routes/reportExtendedRoutes.js'
import organizationRoutes from './routes/organizationRoutes.js'
import courseExtendedRoutes from './routes/courseExtendedRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import errorMiddleware from './middleware/errorMiddleware.js'
import NodeCache from 'node-cache'

dotenv.config()
const app = express()
export const myCache = new NodeCache();

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))
app.use("/api/v1/user", userRoutes)
app.use("/api/v1/course", courseRoutes)
app.use("/api/v1/payments", paymentRoutes)
app.use("/api/v1", miscRoutes)
app.use("/api/v1/lessons", lessonRoutes)
app.use("/api/v1/quizzes", quizRoutes)
app.use("/api/v1/progress", progressRoutes)
app.use("/api/v1/certificates", certificateRoutes)
app.use("/api/v1/reports", reportRoutes)
app.use("/api/v1/analytics", reportExtendedRoutes)
app.use("/api/v1", organizationRoutes)
app.use("/api/v1/course", courseExtendedRoutes)
app.use("/api/v1/notifications", notificationRoutes)

app.use("/ping", (req, res) => {
    res.send("Server is working")
})

app.all("*", (req, res) => {
    res.status(404).send(`!oops page not found`)
})
app.use(errorMiddleware)
export default app