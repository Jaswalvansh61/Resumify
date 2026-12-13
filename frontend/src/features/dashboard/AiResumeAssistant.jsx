import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";

const AiResumeAssistant = () => {
  const { token } = useAuth();
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${import.meta.env.VITE_BE_URL}/ai/status`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`AI status check failed (${response.status}).`);
        }
        const status = await response.json();
        setAiStatus(status);
      })
      .catch((statusError) => {
        if (statusError.name !== "AbortError") {
          setAiStatus({
            configured: false,
            provider: "ollama",
            model: "llama3.2:3b",
          });
        }
      });

    return () => controller.abort();
  }, []);

  const generateResume = async (event) => {
    event.preventDefault();
    setError("");
    setCopyMessage("");
    setResult(null);
    setIsGenerating(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_BE_URL}/ai/resume`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ jobDescription }),
      });

      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || "Resume generation failed. Please try again.");
      }

      if (!body?.data?.resumeText) {
        throw new Error("The AI service returned an incomplete resume. Please try again.");
      }
      setResult(body.data);
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? "Could not connect to the server. Check that the backend is running and try again."
          : requestError.message,
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const copyResume = async () => {
    try {
      await navigator.clipboard.writeText(result.resumeText);
      setCopyMessage("Resume copied to clipboard.");
    } catch {
      setCopyMessage("Could not access the clipboard. Select and copy the resume text below.");
    }
  };

  const downloadResume = () => {
    const file = new Blob([result.resumeText], { type: "text/plain;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "resumify-tailored-resume.txt";
    link.click();
    URL.revokeObjectURL(downloadUrl);
  };

  return (
    <section className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          Resumify AI
        </p>
        <h2 className="mt-2 text-3xl font-bold text-gray-900">Build a tailored resume</h2>
        <p className="mt-2 text-gray-600">
          Add a job description and AI will tailor your profile, rewrite experience bullets,
          and suggest relevant skills and ATS keywords.
        </p>
        <p className="mt-3 text-sm text-gray-500">
          Your saved profile and job description are sent to the configured AI provider
          to create this draft. Review suggestions for accuracy and avoid adding sensitive
          personal information.
        </p>
        {aiStatus?.configured === false && (
          <p role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {aiStatus.provider === "ollama"
              ? `Local AI is not ready. Start Ollama and install the ${aiStatus.model || "configured"} model (run: ollama pull ${aiStatus.model || "llama3.2:3b"}), then refresh this page.`
              : "AI resume generation is not configured. Add OPENAI_API_KEY to backend/.env and restart the backend."}
          </p>
        )}
      </header>

      <form onSubmit={generateResume} className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <label htmlFor="job-description" className="block text-sm font-semibold text-gray-800">
          Job description
        </label>
        <textarea
          id="job-description"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          minLength={30}
          maxLength={10000}
          required
          rows={9}
          placeholder="Paste the role description here, including responsibilities and requirements..."
          className="w-full rounded-lg border border-gray-300 p-4 text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">{jobDescription.length}/10,000 characters</p>
          <button
            type="submit"
            disabled={isGenerating || jobDescription.trim().length < 30 || aiStatus?.configured === false}
            className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? "Creating your resume..." : "Generate tailored resume"}
          </button>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="space-y-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900">Tailored professional summary</h3>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-700">
              {result.professionalSummary}
            </p>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900">Rewritten experience</h3>
            {result.experience.length ? (
              <div className="mt-4 space-y-5">
                {result.experience.map((experience, index) => (
                  <article key={`${experience.company}-${experience.role}-${index}`}>
                    <h4 className="font-semibold text-indigo-700">
                      {experience.role} {experience.company && `at ${experience.company}`}
                    </h4>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-gray-700">
                      {experience.bullets.map((bullet, bulletIndex) => (
                        <li key={`${bulletIndex}-${bullet}`}>{bullet}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-gray-600">Add experience to your profile for tailored bullet suggestions.</p>
            )}
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">Skills to consider</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.suggestedSkills.map((skill) => (
                  <span key={skill} className="rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">ATS keywords</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.keywords.map((keyword) => (
                  <span key={keyword} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Complete resume draft</h3>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={copyResume}
                  className="rounded-lg border border-indigo-200 px-4 py-2 font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={downloadResume}
                  className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
                >
                  Download .txt
                </button>
              </div>
            </div>
            {copyMessage && <p className="mt-3 text-sm text-gray-600">{copyMessage}</p>}
            <pre className="mt-4 max-h-[36rem] overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-5 font-sans leading-7 text-gray-800">
              {result.resumeText}
            </pre>
          </section>
          <p className="text-sm text-gray-500">
            Review AI suggestions for accuracy before using them. Suggested skills are not automatically added to your profile.
          </p>
        </div>
      )}
    </section>
  );
};

export default AiResumeAssistant;
