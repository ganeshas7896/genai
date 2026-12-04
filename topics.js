const TOPICS=[
{icon:'🐍',title:'Python fundamentals',intro:'The language of AI. Get comfortable with data types, control flow and functions.',subs:[
{name:'Variables, lists and dictionaries',text:'Store values and collections, then loop over them.',code:`scores = {"Asha": 82, "Ravi": 91}\nfor name, s in scores.items():\n    print(name, "passed" if s >= 40 else "failed")\nnums = [x**2 for x in range(1, 6)]\nprint(nums)`},
{name:'Functions and classes',text:'Reusable logic and objects.',code:`class Counter:\n    def __init__(self): self.n = 0\n    def add(self): self.n += 1; return self.n\nc = Counter(); c.add(); print(c.add())  # 2`},
{name:'Files and error handling',text:'Read data safely.',code:`try:\n    with open("data.txt") as f:\n        print(f.read())\nexcept FileNotFoundError:\n    print("File missing")`}]},
{icon:'📐',title:'Mathematics, statistics, NumPy, Pandas',intro:'The maths behind models, plus the tools to handle data.',subs:[
{name:'Linear algebra with NumPy',text:'Vectors and matrices are how models see data.',code:`import numpy as np\nA = np.array([[1, 2], [3, 4]])\nprint(A @ A, np.linalg.inv(A))`},
{name:'Statistics basics',text:'Mean, variance and correlation.',code:`import numpy as np\nx = np.array([2, 4, 4, 5, 9])\nprint(x.mean(), x.std(), np.median(x))`},
{name:'Pandas DataFrames',text:'Load, clean and group tabular data.',code:`import pandas as pd\ndf = pd.DataFrame({"city": ["A","B","A"], "sales": [10, 20, 30]})\nprint(df.groupby("city")["sales"].sum())`}]},
{icon:'🤖',title:'Machine Learning',intro:'Teach models to find patterns with scikit-learn.',subs:[
{name:'Linear regression',text:'Predict a number from features.',code:`from sklearn.linear_model import LinearRegression\nX = [[1],[2],[3],[4]]; y = [2,4,6,8]\nm = LinearRegression().fit(X, y)\nprint(m.predict([[5]]))  # ~10`},
{name:'Classification and evaluation',text:'Train, test and measure accuracy.',code:`from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.ensemble import RandomForestClassifier\nX, y = load_iris(return_X_y=True)\nXt, Xv, yt, yv = train_test_split(X, y, test_size=0.2)\nprint(RandomForestClassifier().fit(Xt, yt).score(Xv, yv))`},
{name:'Clustering',text:'Group data without labels.',code:`from sklearn.cluster import KMeans\nimport numpy as np\nX = np.array([[1,1],[1,2],[8,8],[9,8]])\nprint(KMeans(2, n_init=10).fit_predict(X))`}]},
{icon:'🧠',title:'Deep Learning',intro:'Neural networks with PyTorch.',subs:[
{name:'Your first neural network',text:'A small network that learns y = 2x.',code:`import torch, torch.nn as nn\nmodel = nn.Linear(1, 1)\nopt = torch.optim.SGD(model.parameters(), lr=0.01)\nx = torch.tensor([[1.],[2.],[3.]]); y = 2 * x\nfor _ in range(500):\n    loss = ((model(x) - y) ** 2).mean()\n    opt.zero_grad(); loss.backward(); opt.step()\nprint(model(torch.tensor([[4.]])))`},
{name:'CNN for images',text:'Convolutions detect edges and shapes.',code:`import torch.nn as nn\ncnn = nn.Sequential(\n    nn.Conv2d(1, 8, 3), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Flatten(), nn.Linear(8*13*13, 10))`}]},
{icon:'💬',title:'NLP and Transformers',intro:'Teach machines to read text.',subs:[
{name:'Tokenization and text cleaning',text:'Split text into pieces models understand.',code:`from transformers import AutoTokenizer\ntok = AutoTokenizer.from_pretrained("bert-base-uncased")\nprint(tok.tokenize("Learning AI is fun"))`},
{name:'Sentiment analysis pipeline',text:'Use a pretrained Transformer in 3 lines.',code:`from transformers import pipeline\nclf = pipeline("sentiment-analysis")\nprint(clf("I love this course!"))`}]},
{icon:'✨',title:'Generative AI and LLMs',intro:'Work with large language models and prompts.',subs:[
{name:'Calling an LLM API',text:'Send a prompt, read the reply.',code:`import anthropic\nclient = anthropic.Anthropic()  # needs ANTHROPIC_API_KEY\nr = client.messages.create(model="claude-sonnet-4-6", max_tokens=300,\n    messages=[{"role": "user", "content": "Explain overfitting simply."}])\nprint(r.content[0].text)`},
{name:'Prompt design',text:'Be specific: role, task, format, examples.',code:`prompt = """You are a maths tutor.\nExplain gradient descent in 3 bullet points for a beginner.\nEnd with one practice question."""`}]},
{icon:'🔎',title:'RAG and Vector Databases',intro:'Give an LLM your own documents.',subs:[
{name:'Embeddings and similarity',text:'Text becomes vectors; close vectors mean similar meaning.',code:`from sentence_transformers import SentenceTransformer, util\nm = SentenceTransformer("all-MiniLM-L6-v2")\na, b = m.encode(["cat on a mat", "a kitten on a rug"])\nprint(util.cos_sim(a, b))`},
{name:'Vector store with Chroma',text:'Store chunks, retrieve the best matches.',code:`import chromadb\nc = chromadb.Client().create_collection("docs")\nc.add(ids=["1","2"], documents=["Python is a language", "Paris is in France"])\nprint(c.query(query_texts=["Where is Paris?"], n_results=1)["documents"])`}]},
{icon:'🛠️',title:'AI Agents and deployment',intro:'Let models use tools, then ship them.',subs:[
{name:'A simple tool-using agent loop',text:'The model picks a tool; your code runs it.',code:`def calc(expr): return str(eval(expr, {"__builtins__": {}}))\ntools = {"calc": calc}\n# 1) ask LLM which tool + args  2) run tools[name](args)\n# 3) send the result back  4) repeat until final answer\nprint(tools["calc"]("2+3*4"))`},
{name:'Serve a model with FastAPI',text:'Expose predictions as an API.',code:`from fastapi import FastAPI\napp = FastAPI()\n@app.get("/predict")\ndef predict(x: float): return {"y": 2 * x}\n# run: uvicorn main:app --reload`}]},
{icon:'🗂️',title:'Projects and portfolio',intro:'Build proof of your skills.',subs:[
{name:'Project ideas',text:'Spam classifier, house price predictor, PDF chatbot (RAG), image classifier, expense-insight agent. Put each on GitHub with a README, results and a demo link.',lang:'Markdown',code:`# Project name\n## Problem\n## Data\n## Approach\n## Results\n## How to run`}]},
{icon:'👁️',title:'Computer Vision (more)',intro:'Teach computers to see.',subs:[
{name:'Image basics with OpenCV',text:'Load, convert and detect edges.',code:`import cv2\nimg = cv2.imread("photo.jpg", 0)\nedges = cv2.Canny(img, 100, 200)\ncv2.imwrite("edges.jpg", edges)`}]},
{icon:'📦',title:'MLOps and Data Engineering (more)',intro:'Keep models reliable in production.',subs:[
{name:'Save and load a model',text:'Persist trained models for deployment.',code:`import joblib\njoblib.dump(model, "model.pkl")\nmodel = joblib.load("model.pkl")`}]}
,{icon:'🔌',title:'Model Context Protocol (MCP)',intro:'Connect AI applications to tools and data sources through a standard protocol.',subs:[
{name:'MCP concepts',text:'MCP servers expose tools, resources, and prompts to compatible AI clients. Start by choosing one small, safe capability and documenting its inputs and outputs.',lang:'Concepts',code:`MCP server\n  ├─ Tools: actions the model can request\n  ├─ Resources: context the client can read\n  └─ Prompts: reusable task templates\n\nPractice: sketch an MCP tool that searches your own notes.`},
{name:'Plan a tool',text:'Define one focused tool, its input schema, expected output, and permission boundary before implementing it.',lang:'Planning',code:`Tool: find_learning_note\nInput: { query: string }\nOutput: matching note titles and excerpts\nBoundary: read-only access to the learning-notes folder\n\nExercise: add validation and a useful response for an empty query.`}]}
];
