import express    from 'express'
import projectsRouter from './routes/projects'
import contactRouter  from './routes/contact'
import authRouter     from './routes/auth'

const app  = express()
const PORT = 3001

app.use(express.json())

// Public routes — no auth needed
app.get('/health', (_, res) => res.json({ status: 'ok' }))
app.use('/auth',     authRouter)
app.use('/contact',  contactRouter)

// Semi-protected — anyone can GET projects
// but only authenticated users can POST
app.use('/projects', projectsRouter)

app.use((_, res) => res.status(404).json({ error: 'Route not found' }))

app.listen(PORT, () => console.log(`Server → http://localhost:${PORT}`))