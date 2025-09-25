 class IdeaCanvas {
    constructor() {
        this.currentProject = null;
        this.apiBase = 'http://localhost:3000/api';
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        document.getElementById('projectForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createProject();
        });
    }

    async createProject() {
        const title = document.getElementById('projectTitle').value;
        const concept = document.getElementById('initialConcept').value;

        try {
            const response = await fetch(`${this.apiBase}/projects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title, initialConcept: concept })
            });

            this.currentProject = await response.json();
            this.showWorkspace();
        } catch (error) {
            console.error('Error creating project:', error);
        }
    }

    showWorkspace() {
        document.getElementById('projectForm').reset();
        document.querySelector('.project-creator').classList.add('hidden');
        document.getElementById('projectWorkspace').classList.remove('hidden');
    }

    async generateConcept() {
        try {
            const response = await fetch(
                `${this.apiBase}/projects/${this.currentProject.id}/generate-concept`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        concept: this.currentProject.initial_concept
                    })
                }
            );

            const data = await response.json();
            this.displayConceptResults(data.concept);
        } catch (error) {
            console.error('Error generating concept:', error);
        }
    }

    async generateVisual() {
        try {
            const response = await fetch(
                `${this.apiBase}/projects/${this.currentProject.id}/generate-visual`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        prompt: this.currentProject.initial_concept + " creative mood board"
                    })
                }
            );

            const data = await response.json();
            this.displayVisualResults(data.image);
        } catch (error) {
            console.error('Error generating visual:', error);
        }
    }

    displayConceptResults(concept) {
        const resultsDiv = document.getElementById('conceptResults');
        resultsDiv.innerHTML = `
            <h4>Expanded Concept</h4>
            <p>${concept}</p>
        `;
    }

    displayVisualResults(imageData) {
        const resultsDiv = document.getElementById('visualResults');
        resultsDiv.innerHTML = `
            <h4>Visual Inspiration</h4>
            <img src="data:image/png;base64,${imageData}" alt="Generated visual inspiration">
        `;
    }

    async exportBrief() {
        try {
            const response = await fetch(
                `${this.apiBase}/projects/${this.currentProject.id}/brief`
            );
            const projectData = await response.json();
            
            const brief = this.formatCreativeBrief(projectData);
            this.displayBrief(brief);
        } catch (error) {
            console.error('Error exporting brief:', error);
        }
    }

    formatCreativeBrief(projectData) {
        return `
CREATIVE BRIEF
=============
Project: ${projectData.title}
Created: ${new Date().toLocaleDateString()}

INITIAL CONCEPT
---------------
${projectData.initial_concept}

AI-GENERATED INSIGHTS
---------------------
${projectData.ai_generations ? projectData.ai_generations.map(gen => 
    `Type: ${gen.generation_type}\nContent: ${JSON.stringify(gen.content, null, 2)}`
).join('\n\n') : 'No AI generations yet'}

NEXT STEPS
----------
1. Review AI-generated concepts
2. Refine target audience
3. Develop visual direction
4. Create implementation timeline
        `;
    }

    displayBrief(brief) {
        document.getElementById('briefContent').textContent = brief;
        document.getElementById('briefExport').classList.remove('hidden');
    }

    downloadBrief() {
        const briefContent = document.getElementById('briefContent').textContent;
        const blob = new Blob([briefContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `creative-brief-${this.currentProject.title}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Global functions for button clicks
const app = new IdeaCanvas();

function generateConcept() {
    app.generateConcept();
}

function generateVisual() {
    app.generateVisual();
}

function generateAudience() {
    // Placeholder for audience analysis feature
    alert('Audience analysis feature coming soon!');
}

function exportBrief() {
    app.exportBrief();
}

function downloadBrief() {
    app.downloadBrief();
}
