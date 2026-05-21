# ResumeKIMI GitHub and Deployment Guide

This guide provides step-by-step instructions to create a GitHub repository, push your local code, and deploy the entire ResumeKIMI full-stack application (React frontend, Node/Express backend, MongoDB database).

---

## 1. Creating and Pushing to GitHub

Your local repository is already initialized and clean. The current Git remote is configured as:
`https://github.com/YashShips/Skill_GapAI.git`

> [!NOTE]
> If you have not created this repository on GitHub yet, follow the steps below first. If it is already created, you can skip to **Step B**.

### Step A: Create the Repository on GitHub
1. Open your browser and navigate to [GitHub](https://github.com).
2. Make sure you are logged in to your account (`YashShips`).
3. Click the **`+`** icon in the top-right corner and select **New repository**.
4. Configure the repository:
   * **Owner**: `YashShips`
   * **Repository name**: `Skill_GapAI` (or any name you prefer)
   * **Description**: Optional (e.g., *AI-powered interview preparation platform*)
   * **Visibility**: **Public** or **Private** (based on your preference)
   * **Initialize this repository with**: **Do NOT** check README, `.gitignore`, or License (we already have these locally).
5. Click **Create repository**.

### Step B: Push Your Code to GitHub
Open your terminal inside the project directory `/Users/pradeepyadav/Desktop/ResumeKIMI` and run the following command to push:
```bash
git push -u origin main
```

> [!IMPORTANT]
> **Authentication Options:**
> If you haven't set up GitHub credentials in your terminal, you will receive an authentication prompt. Choose one of the options below:
> 
> * **Option 1: Personal Access Token (PAT)**
>   1. Go to your GitHub **Settings** > **Developer Settings** > **Personal Access Tokens** > **Tokens (classic)**.
>   2. Click **Generate new token (classic)**.
>   3. Give it a name, set expiration, and check the **`repo`** scope checkbox.
>   4. Generate the token and **copy it** immediately (you won't be able to see it again).
>   5. When the terminal prompts you for your password during `git push`, paste this token.
> 
> * **Option 2: SSH Keys**
>   If you prefer SSH, change the git remote to the SSH URL and push:
>   ```bash
>   git remote set-url origin git@github.com:YashShips/Skill_GapAI.git
>   git push -u origin main
>   ```

---

## 2. Database Setup: MongoDB Atlas

Your application needs a cloud database to store user credentials and generated interview reports.

1. Navigate to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and log in or register.
2. Click **Create a new cluster** (Choose the **M0 Free** tier).
3. Set up **Security**:
   * **Database Access**: Create a database user. Save the **username** and **password** (avoid special characters in the password to prevent URI parsing errors).
   * **Network Access**: Add a new IP address. Select **Allow access from anywhere** (`0.0.0.0/0`). This is required so Render can connect to your database.
4. Retrieve the connection string:
   * Go to **Database** > **Connect** > **Drivers**.
   * Copy the connection string. It will look like this:
     ```text
     mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   * Replace `<username>` and `<password>` with your created database user credentials.

---

## 3. Backend Deployment: Render.com

Render is a developer-friendly platform to host Node.js servers for free.

1. Navigate to [Render](https://render.com) and sign up using your GitHub account.
2. Click the **New +** button in the top right and select **Web Service**.
3. Connect your GitHub repository `Skill_GapAI`.
4. Configure the Web Service:
   * **Name**: `resume-kimi-backend` (or similar)
   * **Language**: `Node`
   * **Root Directory**: `backend` (This is very important as the backend is in a subfolder!)
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
5. Click **Advanced** and add the following **Environment Variables**:

| Key | Value | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production cookie settings |
| `MONGO_URI` | *Your MongoDB Atlas connection string* | Prepared in Step 2 |
| `JWT_SECRET` | *Any long random secure string* | Secret key to sign JWTs |
| `JWT_EXPIRE` | `30d` | Token expiry duration |
| `GROQ_API_KEY` | *Your Groq API Key* | For AI analysis |
| `FRONTEND_URL` | `http://localhost:5173` | **Temporarily set to localhost**. You will update this with your production Vercel URL in Step 5. |

6. Click **Create Web Service**. 
7. Once deployed successfully, Render will provide a public URL for your API (e.g., `https://resume-kimi-backend.onrender.com`). Copy this URL.

---

## 4. Frontend Deployment: Vercel

Vercel is the optimal host for React static sites built with Vite.

1. Navigate to [Vercel](https://vercel.com) and sign up with GitHub.
2. Click **Add New** > **Project**.
3. Import your GitHub repository `Skill_GapAI`.
4. Configure the project:
   * **Framework Preset**: `Vite` (Vercel should automatically detect this)
   * **Root Directory**: Click **Edit** and select `frontend` (Crucial since the frontend is in a subfolder)
   * **Build and Output Settings**: Leave as default (`npm run build` and `dist`)
5. Open the **Environment Variables** section and add:

| Key | Value | Notes |
| :--- | :--- | :--- |
| `VITE_API_URL` | `https://resume-kimi-backend.onrender.com/api` | **Make sure to add `/api` to the end of your Render backend URL** |

6. Click **Deploy**. Vercel will build and host your frontend.
7. Once completed, Vercel will provide your live website URL (e.g., `https://skill-gap-ai.vercel.app`). Copy this URL.

---

## 5. Final Sync: CORS Configuration

To allow your frontend website to securely communicate with your backend server, you must update the CORS configuration on the backend.

1. Go back to your [Render Dashboard](https://dashboard.render.com).
2. Select your `resume-kimi-backend` service and go to the **Environment** tab.
3. Find the `FRONTEND_URL` environment variable and change its value to your live Vercel frontend URL (e.g., `https://skill-gap-ai.vercel.app` - **do not add a trailing slash**).
4. Save the changes. Render will automatically redeploy the backend with the new configuration.

Your application is now fully live and synchronized!
