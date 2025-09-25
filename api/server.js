 const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// AI Service Integration
class AIService {
    static async generateConcept(initialIdea) {
        // Simulate OpenAI API call
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "gpt-4",
                messages: [{
                    role: "system",
                    content: "You are a creative director. Expand the given concept into 3 distinct creative directions with target audience, key messages, and visual style."
                }, {
                    role: "user",
                    content: initialIdea
                }]
            })
        });
        
        const data = await response.json();
        return data.choices[0].message.content;
    }

    static async generateImage(prompt) {
        // Simulate Stability AI API call
        const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.STABILITY_AI_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text_prompts: [{ text: prompt }],
                cfg_scale: 7,
                height: 1024,
                width: 1024,
                steps: 30,
                samples: 1
            })
        });
        
        const data = await response.json();
        return data.artifacts[0].base64;
    }
}

// API Routes
app.post('/api/projects', async (req, res) => {
    try {
        const { title, initialConcept } = req.body;
        const result = await pool.query(
            'INSERT INTO projects (title, initial_concept) VALUES ($1, $2) RETURNING *',
            [title, initialConcept]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/projects/:id/generate-concept', async (req, res) => {
    try {
        const { id } = req.params;
        const { concept } = req.body;
        
        const aiResponse = await AIService.generateConcept(concept);
        
        await pool.query(
            'INSERT INTO ai_generations (project_id, generation_type, content) VALUES ($1, $2, $3)',
            [id, 'concept', { response: aiResponse }]
        );
        
        res.json({ concept: aiResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/projects/:id/generate-visual', async (req, res) => {
    try {
        const { id } = req.params;
        const { prompt } = req.body;
        
        const imageData = await AIService.generateImage(prompt);
        
        await pool.query(
            'INSERT INTO ai_generations (project_id, generation_type, content) VALUES ($1, $2, $3)',
            [id, 'visual', { image: imageData, prompt: prompt }]
        );
        
        res.json({ image: imageData });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/projects/:id/brief', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            `SELECT p.*, 
                    json_agg(ag.content) as ai_generations
             FROM projects p
             LEFT JOIN ai_generations ag ON p.id = ag.project_id
             WHERE p.id = $1
             GROUP BY p.id`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`IdeaCanvas API running on port ${port}`);
});

// Check for required environment variables
const requiredEnvVars = ['DATABASE_URL', 'OPENAI_API_KEY', 'STABILITY_AI_KEY'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0 && process.env.NODE_ENV !== 'test') {
    console.error('Missing required environment variables:', missingEnvVars);
    console.error('Please check your .env file');
    process.exit(1);
}
