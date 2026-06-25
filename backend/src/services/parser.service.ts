import { GithubService } from "./github.service";
import { GeminiService } from "./gemini.service";

export class ParserService{
    private githubService: GithubService;
    private geminiService: GeminiService;
    constructor(){
        this.githubService = new GithubService();
        this.geminiService = new GeminiService();
    }

    public async processRepository(url: string){
        console.log(`starting the process repository${url}`);

        const {owner, repo} = this.githubService.parseRepoUrl(url);

        // fetching list of files(tree)

        const tree = await this.githubService.fetchRepositoryTree(url);

        console.log(`Found ${tree.length} valid files. Downloading content...`);

        const fileContents = [];

                // We only take the first 5 files to avoid GitHub Rate Limits while testing!
        const limitedTree = tree.slice(0, 5);

        for(const item of limitedTree){
            console.log(`Downloading: ${item.path}`);
            const content = await this.githubService.fetchFileContent(owner, repo, item.sha);
            fileContents.push({
                path: item.path,
                content: content
            });
        }


        console.log("Sending code to Gemini for analysis...");
        const summary = await this.geminiService.analyzeCodeBase(fileContents);

        console.log("Analysis complete!");
        return summary;
        
    }




}