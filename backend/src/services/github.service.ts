import axios from 'axios'


export class GithubService{
    // helper to extract owner and repo from url
    // Example: "https://github.com/facebook/react" -> { owner: 'facebook', repo: 'react' }

    public parseRepoUrl(url: string){
        // remove the base url 
        const cleanUrl = url.replace("https://github.com/", "");
        // split the string by slash

        const parts = cleanUrl.split("/");

        return {
            owner: parts[0],
            repo: parts[1].replace(".git", "")
        };
    }

    //  fetch the entire file tree of the repository
    public async fetchRepositoryTree(url: string){

        // - Call this.parseRepoUrl(url) to get the owner and repo
        // - Use axios.get() to fetch from: `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`
        // - Return the data.tree array from the response

        try {
            
            const {owner, repo} = this.parseRepoUrl(url);
            const config = {
                headers: {
                    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`
                }
            };

            // Make the GET request to the GitHub API
            const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`, config);


            // filter 
            const filteredFiles = response.data.tree.filter((item: any)=>{
                return item.type === 'blob' && this.isValidCodeFile(item.path);
            })

            
            return filteredFiles;

        } catch (error) {
            console.error("Error in fetching repo tree", error);
            throw new Error("failed to fetch repository tree");
        }
         
         

    
    }

    // 3. fetch the raw code content of the specific file 

    public async fetchFileContent(owner: string, repo: string, fileSha: string){
        //
        // - Use axios.get() to fetch from: `https://api.github.com/repos/${owner}/${repo}/git/blobs/${fileSha}`
    // - The GitHub API returns file content encoded in Base64. 
    // - You will need to decode it using: Buffer.from(content, 'base64').toString('utf-8')
    // - Return the decoded string
        try {

            const config = {
                headers: {
                    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`
                }
            };


            const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/git/blobs/${fileSha}`, config);

            const base64Content = response.data.content;

            // decode its into normal String
            const decodedContent = Buffer.from(base64Content, 'base64').toString('utf-8');

            return decodedContent;
        } catch (error) {
            console.error("Error in fetching file content", error);
            throw new Error("failed to fetch file content");

        }
        
    }

    public isValidCodeFile(path: string): boolean {

        const lowerCasePath = path.toLowerCase();

        // 1. Extensions we DO NOT want to analyze
        const ignoredExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.pdf', '.zip', '.mp4'];

        // 2. Folders we DO NOT want to look inside
        const ignoredDirectories = ['node_modules', 'dist', 'build', '.git', '.github', '.claude'];

        if(ignoredExtensions.some(ext => lowerCasePath.endsWith(ext))){
            return false;
        }

        if(ignoredDirectories.some(dir => lowerCasePath.includes(dir))){
            return false
        }

        return true;
 
    } 

}