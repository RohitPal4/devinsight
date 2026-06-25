import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GithubService } from './services/github.service';
import { ParserService } from './services/parser.service';


dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.send("Devinsite api is running");

})

app.post("/api/analyze", async (req, res) => {
    try {
        const parserService = new ParserService();
        const { url } = req.body;
        if (!url) {

            return res.status(400).json({ error: "GitHub URL is required" });
        }

        console.log(`\n--- Received request to analyze: ${url} ---`);
        const summary = await parserService.processRepository(url);
        res.json({
            success: true,
            summary: summary
        });

    } catch (error: any) {
        console.error("Error analyzing repository:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });

    }
})

app.get("/test-github", async (req, res) => {
    try {
        // instance of github serevice
        const githubService = new GithubService();

        // call github api
        const tree = await githubService.fetchRepositoryTree('https://github.com/facebook/react');

        res.json({
            message: "successfullu fetched data from github",
            totalFilesFound: tree.length,
            firstFiveFiles: tree.slice(0, 5)
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }


})

app.listen(port, () => {
    console.log(`Server is running on port ${port}  `)
})

