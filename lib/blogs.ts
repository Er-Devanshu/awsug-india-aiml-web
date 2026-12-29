/* Blog posts for /blogs (and the sample-content preview at /preview/blogs).
   The shapes below are what a database row can fill later: one row per post, the body stored as JSON blocks.
   REAL is empty until members start writing; SAMPLE is made-up content for the preview only (sample usernames,
   sample dates). Inline `code` in any text is written between backticks and drawn as code (components/blogs/Rich.tsx). */

export const TOPICS = ["Generative AI", "Agents", "Machine learning", "MLOps", "Responsible AI"] as const;
export type Topic = (typeof TOPICS)[number];

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "code"; language: string; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "quote"; text: string };

export type Post = {
  slug: string;
  title: string;
  summary: string;
  topic: Topic;
  /** The writer's member username, never their full name. */
  author: string;
  /** ISO date, e.g. "2026-12-04". */
  publishedAt: string;
  body: Block[];
};

/* ---------- Pure helpers (lib/blogs.test.ts) ---------- */

const WORDS_PER_MINUTE = 200;
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** Whole minutes, at least 1. Code counts too: people read it slower, not faster. */
export function readingMinutes(body: Block[]): number {
  let n = 0;
  for (const b of body) {
    if (b.type === "list") n += b.items.reduce((t, i) => t + words(i), 0);
    else n += words(b.text);
  }
  return Math.max(1, Math.ceil(n / WORDS_PER_MINUTE));
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";

export type HeadingRef = { id: string; text: string; level: 2 | 3; index: number };

/** The "On this page" list: every heading with a unique id and its place in the body. */
export function headings(body: Block[]): HeadingRef[] {
  const seen = new Map<string, number>();
  const out: HeadingRef[] = [];
  body.forEach((b, index) => {
    if (b.type !== "heading") return;
    const base = slugify(b.text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.push({ id: n ? `${base}-${n + 1}` : base, text: b.text, level: b.level, index });
  });
  return out;
}

/** Newest first; ties keep their order. */
export const sortPosts = (posts: Post[]) => [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

/** Reads a ?topic= value. Anything that is not a known topic means "all topics". */
export const asTopic = (v: string | string[] | undefined): Topic | null => {
  const s = Array.isArray(v) ? v[0] : v;
  return (TOPICS as readonly string[]).includes(s ?? "") ? (s as Topic) : null;
};

export const byTopic = (posts: Post[], topic: Topic | null) => (topic ? posts.filter((p) => p.topic === topic) : posts);

/** Topics that have at least one post, in the fixed order, with how many. */
export const topicCounts = (posts: Post[]) =>
  TOPICS.map((t) => ({ topic: t, count: posts.filter((p) => p.topic === t).length })).filter((t) => t.count > 0);

export const findPost = (posts: Post[], slug: string) => posts.find((p) => p.slug === slug) ?? null;

/** The post to read after this one: the next older post, or the newest when this is the oldest. Null if alone. */
export function nextPost(posts: Post[], slug: string): Post | null {
  const list = sortPosts(posts);
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0 || list.length < 2) return null;
  return list[(i + 1) % list.length];
}

/** "4 December 2026" */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/* ---------- Content ---------- */

/** Real, published posts. Empty today: the page says so. */
export const REAL: Post[] = [];

/** Sample posts for /preview/blogs only. Usernames and dates are made up; the AWS details are meant to be correct. */
export const SAMPLE: Post[] = [
  {
    slug: "rag-with-bedrock-knowledge-bases",
    title: "A small RAG app with Amazon Bedrock Knowledge Bases",
    summary: "Point a knowledge base at a folder in S3, let it handle chunking and embeddings, then ask questions with one API call and get answers with sources.",
    topic: "Generative AI",
    author: "sample_writer_1",
    publishedAt: "2026-12-18",
    body: [
      { type: "paragraph", text: "Retrieval-augmented generation, or RAG, means looking up the passages that matter before asking a model to answer. The model writes from your documents instead of from memory, and you can show where each answer came from." },
      { type: "paragraph", text: "You can build the whole pipeline yourself: split documents, call an embeddings model, store vectors, search them, then build a prompt. Amazon Bedrock Knowledge Bases does those steps for you, which makes it a good first version." },
      { type: "heading", level: 2, text: "What you set up" },
      { type: "list", items: [
        "A data source: an S3 bucket (or prefix) holding your files, such as PDFs, Word documents, HTML or plain text.",
        "An embeddings model, for example Amazon Titan Text Embeddings V2.",
        "A vector store. The console can create an Amazon OpenSearch Serverless collection for you; Aurora PostgreSQL with pgvector and others are options too.",
        "A chunking strategy: fixed-size, hierarchical, semantic, or none if your files are already split.",
      ] },
      { type: "paragraph", text: "When you add or change files, run a sync. That starts an ingestion job which reads the new files, chunks them and writes the vectors." },
      { type: "heading", level: 2, text: "Asking a question" },
      { type: "paragraph", text: "`RetrieveAndGenerate` searches the knowledge base and writes an answer in one call. Each part of the answer comes back with citations that point at the source files." },
      { type: "code", language: "python", text: `import boto3

client = boto3.client("bedrock-agent-runtime", region_name="us-east-1")

response = client.retrieve_and_generate(
    input={"text": "How long do refunds take?"},
    retrieveAndGenerateConfiguration={
        "type": "KNOWLEDGE_BASE",
        "knowledgeBaseConfiguration": {
            "knowledgeBaseId": "YOUR_KB_ID",
            "modelArn": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0",
        },
    },
)

print(response["output"]["text"])
for citation in response["citations"]:
    for ref in citation["retrievedReferences"]:
        print(ref["location"])` },
      { type: "heading", level: 3, text: "When you want more control" },
      { type: "paragraph", text: "`Retrieve` returns only the matching chunks and their scores. Use it when you want to write the prompt yourself, mix in other data, or call a model through the Converse API." },
      { type: "heading", level: 2, text: "Things that helped" },
      { type: "list", items: [
        "Start with fixed-size chunks and change one thing at a time. It is hard to tell what helped if you change chunking and the model together.",
        "Add metadata files next to your documents, then filter on them at query time, for example by product or year.",
        "Keep a short list of real questions and the answers you expect, and run them after every change.",
      ] },
      { type: "quote", text: "If an answer looks wrong, read the retrieved chunks first. Most of the time the right passage was never found." },
    ],
  },
  {
    slug: "sagemaker-real-time-or-serverless",
    title: "SageMaker real-time endpoints or serverless inference?",
    summary: "Both give you an HTTPS endpoint for your model. They differ in how they scale, what they cost when nobody is calling, and whether you can use a GPU.",
    topic: "Machine learning",
    author: "sample_writer_2",
    publishedAt: "2026-12-11",
    body: [
      { type: "paragraph", text: "Amazon SageMaker AI has several ways to serve a model. For requests that need an answer straight away, the two you will usually compare are real-time endpoints and serverless inference." },
      { type: "heading", level: 2, text: "Real-time endpoints" },
      { type: "paragraph", text: "You pick an instance type and count. The instances stay up, so latency is steady, and you can choose GPU instances for large models. You pay for the instances while the endpoint exists, whether or not it gets traffic. Auto scaling can add and remove instances as load changes." },
      { type: "heading", level: 2, text: "Serverless inference" },
      { type: "paragraph", text: "You pick a memory size, from 1024 MB to 6144 MB, and a maximum concurrency. SageMaker starts compute when requests arrive and you pay for the time spent handling them. After a quiet spell, the first request can be slow while a new container starts. Serverless endpoints run on CPU only." },
      { type: "paragraph", text: "If cold starts are a problem, you can set provisioned concurrency on a serverless endpoint to keep some capacity warm, and pay for it." },
      { type: "heading", level: 2, text: "The only change is the endpoint config" },
      { type: "paragraph", text: "The model is the same in both cases. What changes is the production variant in the endpoint configuration: an instance type and count, or a `ServerlessConfig`." },
      { type: "code", language: "python", text: `import boto3

sm = boto3.client("sagemaker")

sm.create_endpoint_config(
    EndpointConfigName="churn-serverless",
    ProductionVariants=[{
        "VariantName": "AllTraffic",
        "ModelName": "churn-model",
        "ServerlessConfig": {"MemorySizeInMB": 2048, "MaxConcurrency": 5},
    }],
)

sm.create_endpoint(EndpointName="churn", EndpointConfigName="churn-serverless")` },
      { type: "paragraph", text: "Calling it looks the same either way:" },
      { type: "code", language: "python", text: `runtime = boto3.client("sagemaker-runtime")

reply = runtime.invoke_endpoint(
    EndpointName="churn",
    ContentType="text/csv",
    Body="42,3,1,0,129.5",
)
print(reply["Body"].read().decode())` },
      { type: "heading", level: 2, text: "A rough way to choose" },
      { type: "list", items: [
        "Traffic comes in bursts with long gaps, and a slow first request is fine: serverless.",
        "Traffic is steady, latency must be predictable, or the model needs a GPU: real-time.",
        "Requests are large or slow and nobody waits on the answer: look at asynchronous inference.",
        "You score a whole dataset at once: batch transform.",
      ] },
    ],
  },
  {
    slug: "bedrock-agents-moving-parts",
    title: "Amazon Bedrock Agents, one moving part at a time",
    summary: "An agent is a model, some instructions, and the actions it is allowed to take. Here is how those pieces fit, with a Lambda function the agent can call.",
    topic: "Agents",
    author: "sample_writer_3",
    publishedAt: "2026-12-04",
    body: [
      { type: "paragraph", text: "An agent in Amazon Bedrock reads a request, decides which steps it needs, calls your code or a knowledge base for each step, and writes a reply. You describe what it may do; it works out the order." },
      { type: "heading", level: 2, text: "The pieces" },
      { type: "list", items: [
        "A foundation model that does the reasoning.",
        "Instructions: plain text telling the agent what it is for and how to behave.",
        "Action groups: the things it can do. Each one is described either as an OpenAPI schema or as a list of functions with parameters.",
        "Optionally, knowledge bases it can search for answers.",
      ] },
      { type: "paragraph", text: "An action group usually runs a Lambda function. You can also choose return of control, where the agent hands the chosen action and its parameters back to your application to run." },
      { type: "heading", level: 2, text: "A Lambda function for an action group" },
      { type: "paragraph", text: "With function details, the event tells you which function the agent picked and the parameter values it filled in. The reply must follow the shape the agent expects." },
      { type: "code", language: "python", text: `def lambda_handler(event, context):
    params = {p["name"]: p["value"] for p in event.get("parameters", [])}
    text = f"Room {params.get('room')} is booked for {params.get('time')}."

    return {
        "messageVersion": "1.0",
        "response": {
            "actionGroup": event["actionGroup"],
            "function": event["function"],
            "functionResponse": {
                "responseBody": {"TEXT": {"body": text}}
            },
        },
    }` },
      { type: "heading", level: 2, text: "Prepare, alias, invoke" },
      { type: "paragraph", text: "After changing an agent, prepare it so the working draft is ready to test. The draft can be called through the test alias. For an application, create an alias, which points at a fixed version of the agent." },
      { type: "code", language: "python", text: `import boto3

client = boto3.client("bedrock-agent-runtime")

response = client.invoke_agent(
    agentId="YOUR_AGENT_ID",
    agentAliasId="YOUR_ALIAS_ID",
    sessionId="session-001",
    inputText="Book the small meeting room for Friday at 3pm",
)

answer = ""
for event in response["completion"]:
    if "chunk" in event:
        answer += event["chunk"]["bytes"].decode("utf-8")
print(answer)` },
      { type: "paragraph", text: "The reply arrives as a stream of events. Keep the same `sessionId` for follow-up messages, so the agent remembers the conversation." },
      { type: "heading", level: 3, text: "Seeing what it decided" },
      { type: "paragraph", text: "Pass `enableTrace=True` to get trace events alongside the answer. They show each step the agent planned and each call it made, which is the quickest way to find out why it chose a different action than you expected." },
    ],
  },
  {
    slug: "guardrails-for-amazon-bedrock",
    title: "Putting Amazon Bedrock Guardrails in front of a chat app",
    summary: "One guardrail can screen both what users send and what the model writes back. You can attach it to a model call or run it on its own.",
    topic: "Responsible AI",
    author: "sample_writer_4",
    publishedAt: "2026-11-27",
    body: [
      { type: "paragraph", text: "A guardrail is a set of checks you define once and reuse across applications and models. It can block a message, or replace part of it, and tell you which check stepped in." },
      { type: "heading", level: 2, text: "What a guardrail can check" },
      { type: "list", items: [
        "Content filters for hate, insults, sexual content, violence and misconduct, plus prompt attacks, each with its own strength.",
        "Denied topics you describe in plain words, such as investment advice in a support bot.",
        "Word filters for exact words and phrases.",
        "Sensitive information filters that block or mask personal data, with your own patterns as regular expressions.",
        "Contextual grounding checks that flag answers not supported by the source text you supplied.",
      ] },
      { type: "heading", level: 2, text: "With a model call" },
      { type: "paragraph", text: "Add `guardrailConfig` to a Converse call. If the guardrail steps in, the stop reason is `guardrail_intervened` and the reply is the message you set for blocked content." },
      { type: "code", language: "python", text: `import boto3

runtime = boto3.client("bedrock-runtime")

response = runtime.converse(
    modelId="amazon.nova-lite-v1:0",
    messages=[{"role": "user", "content": [{"text": user_message}]}],
    guardrailConfig={
        "guardrailIdentifier": "YOUR_GUARDRAIL_ID",
        "guardrailVersion": "1",
    },
)

if response["stopReason"] == "guardrail_intervened":
    print("Blocked by the guardrail")
print(response["output"]["message"]["content"][0]["text"])` },
      { type: "heading", level: 2, text: "On its own" },
      { type: "paragraph", text: "`ApplyGuardrail` checks any text without calling a model. That is useful for screening input before it reaches a model hosted somewhere else, or for checking text your own code produced." },
      { type: "code", language: "python", text: `result = runtime.apply_guardrail(
    guardrailIdentifier="YOUR_GUARDRAIL_ID",
    guardrailVersion="1",
    source="INPUT",
    content=[{"text": {"text": user_message}}],
)

if result["action"] == "GUARDRAIL_INTERVENED":
    print(result["outputs"][0]["text"])` },
      { type: "heading", level: 3, text: "Versions" },
      { type: "paragraph", text: "Test against the working draft, then create a numbered version and point your application at that. Changing the draft later does not change what is live." },
      { type: "quote", text: "A guardrail is one layer. Still check what your application does with the model's reply." },
    ],
  },
  {
    slug: "first-sagemaker-pipeline",
    title: "A first SageMaker Pipeline, from parameter to training job",
    summary: "Turn a notebook training run into a pipeline you can start again with new data, using parameters and a pipeline session.",
    topic: "MLOps",
    author: "sample_writer_2",
    publishedAt: "2026-11-20",
    body: [
      { type: "paragraph", text: "A model trained once in a notebook is hard to train again the same way. SageMaker Pipelines describes the steps as code, runs them as one execution, and keeps a record of every run." },
      { type: "heading", level: 2, text: "Steps and parameters" },
      { type: "paragraph", text: "A pipeline is a list of steps, such as processing, training, evaluation and registering a model. Parameters are values you can change for each run without editing the code, such as where the training data lives." },
      { type: "heading", level: 2, text: "The pipeline session" },
      { type: "paragraph", text: "With a `PipelineSession`, calling `fit()` does not start a training job. It returns the step's arguments instead, and the pipeline runs the job later." },
      { type: "code", language: "python", text: `from sagemaker.estimator import Estimator
from sagemaker.inputs import TrainingInput
from sagemaker.workflow.parameters import ParameterString
from sagemaker.workflow.pipeline import Pipeline
from sagemaker.workflow.pipeline_context import PipelineSession
from sagemaker.workflow.steps import TrainingStep

session = PipelineSession()
train_data = ParameterString(name="TrainData", default_value="s3://your-bucket/train/")

estimator = Estimator(
    image_uri=image_uri,
    role=role,
    instance_count=1,
    instance_type="ml.m5.xlarge",
    output_path="s3://your-bucket/models/",
    sagemaker_session=session,
)

train = TrainingStep(
    name="Train",
    step_args=estimator.fit({"train": TrainingInput(s3_data=train_data)}),
)

pipeline = Pipeline(name="churn-pipeline", parameters=[train_data], steps=[train], sagemaker_session=session)
pipeline.upsert(role_arn=role)
execution = pipeline.start(parameters={"TrainData": "s3://your-bucket/train-2026-11/"})` },
      { type: "heading", level: 2, text: "What to add next" },
      { type: "list", ordered: true, items: [
        "A processing step that prepares the data, so the pipeline starts from raw files.",
        "An evaluation step that writes a metrics file.",
        "A condition step that registers the model in the Model Registry only when the metric is good enough.",
        "Step caching, so a rerun skips steps whose inputs have not changed.",
      ] },
      { type: "paragraph", text: "Registered models get a version and an approval status. Deployment can then start from an approved model version instead of from whatever was trained last." },
    ],
  },
  {
    slug: "one-request-many-models-converse",
    title: "One request shape for many models: the Bedrock Converse API",
    summary: "Converse lets you send the same messages to different models in Amazon Bedrock, so trying another model is a one-line change.",
    topic: "Generative AI",
    author: "sample_writer_5",
    publishedAt: "2026-11-13",
    body: [
      { type: "paragraph", text: "Models in Amazon Bedrock each have their own native request format for `InvokeModel`. The Converse API gives them one shared format for messages, system prompts, settings and tool use." },
      { type: "code", language: "python", text: `import boto3

runtime = boto3.client("bedrock-runtime")

response = runtime.converse(
    modelId="amazon.nova-lite-v1:0",
    system=[{"text": "Answer in two sentences."}],
    messages=[{"role": "user", "content": [{"text": "What is a vector index?"}]}],
    inferenceConfig={"maxTokens": 300, "temperature": 0.2},
)

print(response["output"]["message"]["content"][0]["text"])
print(response["usage"])` },
      { type: "heading", level: 2, text: "Trying another model" },
      { type: "paragraph", text: "Change `modelId` and run it again. Some models are called through a cross-Region inference profile, whose ID starts with a geography such as `us.` or `eu.`. Check the model's page in the console for the ID to use." },
      { type: "heading", level: 2, text: "Keeping a conversation" },
      { type: "paragraph", text: "Converse does not remember earlier turns. Send the whole conversation each time: the user's messages and the model's replies, in order." },
      { type: "code", language: "python", text: `messages.append(response["output"]["message"])
messages.append({"role": "user", "content": [{"text": "And how is it different from a database index?"}]})

response = runtime.converse(modelId=model_id, messages=messages)` },
      { type: "heading", level: 3, text: "Streaming" },
      { type: "paragraph", text: "`ConverseStream` takes the same request and returns the reply in pieces, so you can show text as it arrives." },
    ],
  },
];
